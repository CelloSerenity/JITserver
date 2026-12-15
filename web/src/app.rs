use std::{
    cell::Cell,
    rc::Rc,
    sync::mpsc::{self, Receiver},
    time::Duration,
};

use futures::future::{AbortHandle, Abortable};
use netmuxd::usb::provider::UsbMuxProvider;
use serde_json::json;
use tokio::sync::watch;
use wasm_bindgen::JsValue;
use wasm_bindgen::prelude::wasm_bindgen;
use wasm_bindgen_futures::spawn_local;

use crate::{
    Device, DeviceInfo,
    device_services::{self, RequiresScriptsStatus},
    script_catalog::BundledScript as Script,
    targets::{self, AppInfo, PROCESS_REFRESH_INTERVAL, ProcessInfo},
};

#[derive(Default)]
struct Session {
    device: Option<Device>,
    paired: Rc<Cell<bool>>,
    device_info: Option<DeviceInfo>,
    apps: Rc<[AppInfo]>,
    processes: Rc<[ProcessInfo]>,
    has_process_list: bool,
    developer_mode: Option<bool>,
    disk_image: Option<Result<bool, String>>,
    requires_scripts: RequiresScriptsStatus,
}

enum Command {
    Connect,
    Disconnect,
    Pair,
    ExportPairingFile,
    MountDeveloperDiskImage,
    UnmountDeveloperDiskImage,
    Refresh,
    RefreshProcesses,
    Launch(String),
    Attach(u32),
    RunScript {
        bundle_id: Option<String>,
        pid: u32,
        script: Script,
    },
}

impl Command {
    fn label(&self) -> &'static str {
        match self {
            Self::Connect => "Connecting over USB…",
            Self::Disconnect => "Disconnecting…",
            Self::Pair => "Pairing… Accept the trust prompt on your device.",
            Self::ExportPairingFile => "Creating remote pairing file…",
            Self::MountDeveloperDiskImage => "Mounting developer disk image…",
            Self::UnmountDeveloperDiskImage => "Unmounting developer disk image…",
            Self::Refresh => "Refreshing apps and processes…",
            Self::RefreshProcesses => "Refreshing processes…",
            Self::Launch(_) => "Launching and attaching debugger…",
            Self::Attach(_) => "Attaching debugger…",
            Self::RunScript { .. } => "Running JIT script…",
        }
    }

    async fn run(
        self,
        session: &mut Session,
        log: Rc<dyn Fn(String)>,
        stop: Option<watch::Receiver<bool>>,
        attached: Rc<Cell<bool>>,
    ) -> Result<String, JsValue> {
        if matches!(self, Self::Connect) {
            session.device = Some(Device::connect().await?);
        }
        match self {
            Self::Connect
                if session
                    .device
                    .as_ref()
                    .is_some_and(|device| device.pairing.is_none()) =>
            {
                if let Some(device) = &session.device {
                    session.device_info = device.info().await.ok();
                }
                return Ok("USB device connected. Click Pair and accept the trust prompt.".into());
            }
            Self::Disconnect => {
                if let Some(device) = session.device.take() {
                    device.disconnect().await;
                }
                *session = Session::default();
                return Ok("Device disconnected.".into());
            }
            _ => {}
        }

        let device = session
            .device
            .as_mut()
            .ok_or("Connect a USB device first.")?;
        let pairing_status = match self {
            Self::Connect => "Using saved pairing. ",
            Self::Pair => {
                let saved = device.pair().await?;
                session.paired.set(true);
                if saved {
                    "Pairing saved. "
                } else {
                    "Paired for this session. The browser could not save the record. "
                }
            }
            Self::ExportPairingFile => {
                device.export_pairing_file().await?;
                return Ok("Download started for pairingFile.plist.".into());
            }
            Self::MountDeveloperDiskImage => {
                if let Err(error) = mount_disk_image(device, log.as_ref()).await {
                    session.disk_image = Some(Err(error_text(&error)));
                    return Err(error);
                }
                session.disk_image = Some(Ok(true));
                match list_processes(device.provider()?, &session.apps).await {
                    Ok(processes) => {
                        session.processes = processes.into();
                        session.has_process_list = true;
                    }
                    Err(error) => {
                        return Ok(format!(
                            "Developer disk image mounted. Process refresh failed: {}",
                            error_text(&error)
                        ));
                    }
                }
                return Ok("Developer disk image mounted.".into());
            }
            Self::UnmountDeveloperDiskImage => {
                wasmtimer::tokio::timeout(
                    Duration::from_secs(30),
                    crate::ddi::unmount(&device.provider()?),
                )
                .await
                .map_err(|_| JsValue::from_str("Developer disk image unmount timed out"))??;
                session.disk_image = Some(Ok(false));
                return Ok("Developer disk image unmounted.".into());
            }
            Self::Refresh => "",
            Self::RefreshProcesses => {
                session.has_process_list = false;
                session.processes = list_processes(device.provider()?, &session.apps)
                    .await?
                    .into();
                session.has_process_list = true;
                return Ok(format!(
                    "Found {} matching process(es).",
                    session.processes.len()
                ));
            }
            Self::Attach(pid) => {
                device.attach_to_pid(pid).await?;
                return Ok(format!(
                    "Debugger attached and detached from process {pid}."
                ));
            }
            Self::Launch(bundle_id) => {
                let pid = device.launch_with_jit(bundle_id).await?;
                return Ok(format!(
                    "Debugger attached and detached from process {pid}."
                ));
            }
            Self::RunScript {
                bundle_id,
                pid,
                script,
            } => {
                let stop = stop.ok_or("Script stop control unavailable")?;
                let result = device
                    .run_script(bundle_id, pid, script, log, stop, attached)
                    .await?;
                return Ok(match result {
                    Some(pid) => format!("Script {} finished for process {pid}.", script.name()),
                    None => "Script stopped.".into(),
                });
            }
            Self::Disconnect => unreachable!(),
        };

        session.apps = Rc::default();
        session.processes = Rc::default();
        session.has_process_list = false;
        session.developer_mode = None;
        session.disk_image = None;
        session.requires_scripts = match device.info().await {
            Ok(info) => {
                session.paired.set(true);
                let status = device_services::requires_scripts(&info.model, &info.version)
                    .unwrap_or_else(|error| RequiresScriptsStatus::Unknown(format!("{error:?}")));
                session.device_info = Some(info);
                status
            }
            Err(error) => RequiresScriptsStatus::Unknown(error_text(&error)),
        };
        session.developer_mode = Some(match device.developer_mode().await {
            Ok(enabled) => {
                session.paired.set(true);
                enabled
            }
            Err(error) if matches!(self, Self::Connect) && !session.paired.get() => {
                return Err(format!(
                    "Could not use saved pairing: {}. Unlock the device and refresh, or click Pair.",
                    error_text(&error)
                ).into());
            }
            Err(error) => {
                return Err(format!(
                    "{pairing_status}Device status refresh failed: {}",
                    error_text(&error)
                )
                .into());
            }
        });
        session.disk_image = Some(if session.developer_mode == Some(true) {
            match mount_disk_image(device, log.as_ref()).await {
                Ok(()) => Ok(true),
                Err(error) => {
                    let error = error_text(&error);
                    log(format!("Developer disk image mount failed: {error}"));
                    Err(error)
                }
            }
        } else {
            Ok(false)
        });
        session.apps = device
            .apps()
            .await
            .map_err(|error| {
                JsValue::from_str(&format!(
                    "{pairing_status}App refresh failed: {}",
                    error_text(&error)
                ))
            })?
            .into();
        let apps = session.apps.len();
        log(format!("{pairing_status}Found {apps} debuggable app(s)."));
        if session.developer_mode == Some(true) {
            match list_processes(device.provider()?, &session.apps).await {
                Ok(processes) => {
                    session.processes = processes.into();
                    session.has_process_list = true;
                }
                Err(error) => {
                    return Ok(format!("Process refresh failed: {}", error_text(&error)));
                }
            }
        }
        Ok(String::new())
    }
}

async fn mount_disk_image(device: &Device, log: &dyn Fn(String)) -> Result<(), JsValue> {
    wasmtimer::tokio::timeout(
        Duration::from_secs(240),
        crate::ddi::mount(&device.provider()?, log),
    )
    .await
    .map_err(|_| JsValue::from_str("Developer disk image mount timed out"))?
}

async fn list_processes(
    provider: UsbMuxProvider,
    apps: &[AppInfo],
) -> Result<Vec<ProcessInfo>, JsValue> {
    let mut processes =
        wasmtimer::tokio::timeout(Duration::from_secs(8), Device::processes(provider))
            .await
            .map_err(|_| JsValue::from_str("Process refresh timed out"))??;
    targets::filter_debuggable_processes(&mut processes, apps);
    Ok(processes)
}

type Completion = (Session, Result<String, JsValue>);

struct Pending {
    receiver: Receiver<Completion>,
    connected: bool,
    stop: Option<watch::Sender<bool>>,
    attached: Rc<Cell<bool>>,
}

struct ProcessRefresh {
    abort: AbortHandle,
    receiver: Receiver<Result<Vec<ProcessInfo>, JsValue>>,
}

#[wasm_bindgen]
#[derive(Default)]
pub struct BrowserApp {
    session: Session,
    pending: Option<Pending>,
    status: String,
    logs: Vec<String>,
    selected: Option<String>,
    pid: String,
    script: Script,
    script_logs: Option<Receiver<String>>,
    next_process_refresh: Option<f64>,
    process_refresh: Option<ProcessRefresh>,
}

impl BrowserApp {
    fn send(&mut self, command: Command) {
        if let Some(refresh) = self.process_refresh.take() {
            refresh.abort.abort();
        }
        let (tx, rx) = mpsc::channel();
        let mut session = Session {
            device: self.session.device.take(),
            paired: Rc::clone(&self.session.paired),
            device_info: self.session.device_info.clone(),
            apps: Rc::clone(&self.session.apps),
            processes: Rc::clone(&self.session.processes),
            has_process_list: self.session.has_process_list,
            developer_mode: self.session.developer_mode,
            disk_image: self.session.disk_image.clone(),
            requires_scripts: self.session.requires_scripts.clone(),
        };
        let (stop_tx, stop_rx) = if matches!(command, Command::RunScript { .. }) {
            let (tx, rx) = watch::channel(false);
            (Some(tx), Some(rx))
        } else {
            (None, None)
        };
        let attached = Rc::new(Cell::new(false));
        self.status = command.label().into();
        self.pending = Some(Pending {
            receiver: rx,
            connected: session.device.is_some(),
            stop: stop_tx,
            attached: Rc::clone(&attached),
        });
        let (log_tx, log_rx) = mpsc::channel();
        self.script_logs = Some(log_rx);
        let log = Rc::new(move |message| {
            let _ = log_tx.send(message);
        });
        spawn_local(async move {
            let mut result = command.run(&mut session, log, stop_rx, attached).await;
            if session
                .device
                .as_mut()
                .is_some_and(|device| device.transport.ended())
            {
                session = Session::default();
                result = Err("The USB connection closed. Unlock the device, then click Connect to reconnect.".into());
            }
            let _ = tx.send((session, result));
        });
    }
    fn schedule_process_refresh(&mut self) {
        self.next_process_refresh = self
            .session
            .has_process_list
            .then(|| (js_sys::Date::now() / 1000.0) + PROCESS_REFRESH_INTERVAL.as_secs_f64());
    }

    fn maybe_refresh_processes(&mut self) {
        if self.pending.is_some() || self.process_refresh.is_some() {
            return;
        }
        let Some(next) = self.next_process_refresh else {
            return;
        };
        let now = js_sys::Date::now() / 1000.0;
        if now < next {
            return;
        }

        self.next_process_refresh = None;
        let Some(provider) = self
            .session
            .device
            .as_ref()
            .and_then(|device| device.provider().ok())
        else {
            return;
        };
        let (tx, receiver) = mpsc::channel();
        let (abort, registration) = AbortHandle::new_pair();
        self.process_refresh = Some(ProcessRefresh { abort, receiver });
        let apps = Rc::clone(&self.session.apps);
        spawn_local(async move {
            if let Ok(result) = Abortable::new(list_processes(provider, &apps), registration).await
            {
                let _ = tx.send(result);
            }
        });
    }

    fn finish_process_refresh(&mut self) {
        let Some(result) = self
            .process_refresh
            .as_ref()
            .and_then(|refresh| refresh.receiver.try_recv().ok())
        else {
            return;
        };
        self.process_refresh = None;
        if self
            .session
            .device
            .as_mut()
            .is_some_and(|device| device.transport.ended())
        {
            self.session = Session::default();
            self.selected = None;
            self.pid.clear();
            self.status =
                "The USB connection closed. Unlock the device, then click Connect to reconnect."
                    .into();
            self.logs.push(self.status.clone());
            return;
        }
        match result {
            Ok(processes) => self.session.processes = processes.into(),
            Err(error) => {
                self.session.has_process_list = false;
                self.logs.push(format!(
                    "Automatic process refresh failed: {}",
                    error_text(&error)
                ));
            }
        }
        self.schedule_process_refresh();
    }

    fn drain_events(&mut self) {
        if let Some(receiver) = &self.script_logs {
            self.logs.extend(receiver.try_iter());
        }
        self.finish_process_refresh();
        let Some(pending) = &self.pending else {
            return;
        };
        let Ok((session, result)) = pending.receiver.try_recv() else {
            return;
        };
        self.session = session;
        self.pending = None;
        self.schedule_process_refresh();
        if self.session.device.is_none() {
            self.pid.clear();
        }
        self.status = result.unwrap_or_else(|error| error_text(&error));
        if !self.status.is_empty() {
            self.logs.push(self.status.clone());
        }
        if self
            .selected
            .as_ref()
            .is_some_and(|id| !self.session.apps.iter().any(|app| &app.bundle_id == id))
        {
            self.selected = None;
        }
    }
}

#[wasm_bindgen]
impl BrowserApp {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Self {
        console_error_panic_hook::set_once();
        Self::default()
    }

    pub fn snapshot(&mut self) -> String {
        self.drain_events();
        self.maybe_refresh_processes();
        let connected = self.pending.as_ref().map_or_else(
            || self.session.device.is_some(),
            |pending| pending.connected,
        );
        let paired = self.session.paired.get();
        let busy = self.pending.is_some();
        let info = self.session.device_info.as_ref();
        let device = info.map(|info| {
            json!({
                "name": info.name, "model": info.model, "version": info.version,
                "build": info.build, "udid": info.udid,
            })
        });
        let disk = match &self.session.disk_image {
            Some(Ok(true)) => "Mounted",
            Some(Ok(false)) => "Unmounted",
            Some(Err(_)) => "Mount failed",
            None => "Unknown",
        };
        let script_running = self.pending.as_ref().is_some_and(|p| p.stop.is_some());
        let attached = self.pending.as_ref().is_some_and(|p| p.attached.get());
        let mode = self.session.developer_mode;
        let requires = &self.session.requires_scripts;
        json!({
            "app_version": env!("CARGO_PKG_VERSION"),
            "build_label": option_env!("JITSERVER_WEB_BUILD_LABEL"),
            "connected": connected, "paired": paired, "busy": busy, "device": device,
            "message": self.status,
            "unsupported_version": info.is_some_and(|info| device_services::unsupported_ios_version(&info.version)),
            "wireless": (connected && paired).then(|| flag(info.and_then(|i| i.wireless_debugging), "Off")),
            "developer": (connected && paired).then(|| flag(mode, "Disabled")),
            "disk": (connected && paired).then_some(disk),
            "disk_error": self.session.disk_image.as_ref().and_then(|status| status.as_ref().err()),
            "requires": (connected && paired).then(|| crate::frontend::requires_text(requires)),
            "requires_error": crate::frontend::requires_error(requires),
            "can_mount": paired && !busy && mode == Some(true) && matches!(disk, "Unmounted" | "Mount failed"),
            "can_unmount": paired && !busy && disk == "Mounted",
            "can_jit": !busy && mode == Some(true),
            "script_required": matches!(requires, RequiresScriptsStatus::Yes),
            "script_running": script_running, "attached": attached,
            "can_stop": script_running && self.pending.as_ref().and_then(|p| p.stop.as_ref()).is_some_and(|s| !*s.borrow()),
            "apps": crate::frontend::apps(&self.session.apps),
            "processes": crate::frontend::processes(&self.session.processes),
            "app": self.selected, "pid": self.pid,
            "scripts": Script::ALL.map(|script| script.name()),
            "script": self.script.name(), "logs": self.logs,
        }).to_string()
    }

    pub fn dispatch(&mut self, action: &str, value: &str) {
        if action == "stop" {
            if let Some(stop) = self.pending.as_ref().and_then(|p| p.stop.as_ref()) {
                let _ = stop.send(true);
                self.status = "Stopping script…".into();
            }
            return;
        }
        if action == "clear_logs" {
            self.logs.clear();
            return;
        }
        if self.pending.is_some() {
            return;
        }
        let command = match action {
            "connect" => Command::Connect,
            "disconnect" => Command::Disconnect,
            "pair" => Command::Pair,
            "export" => Command::ExportPairingFile,
            "refresh" => Command::Refresh,
            "refresh_processes" => Command::RefreshProcesses,
            "mount" => Command::MountDeveloperDiskImage,
            "unmount" => Command::UnmountDeveloperDiskImage,
            "select_app" => {
                if let Some(app) = self.session.apps.iter().find(|app| app.bundle_id == value) {
                    self.selected = Some(app.bundle_id.clone());
                    if let Some(script) = Script::recommended(&app.name) {
                        self.script = script;
                    }
                }
                return;
            }
            "select_process" => {
                if let Some(process) = self
                    .session
                    .processes
                    .iter()
                    .find(|p| p.pid.to_string() == value)
                {
                    self.pid = value.into();
                    if let Some(script) = Script::recommended(&process.name) {
                        self.script = script;
                    }
                }
                return;
            }
            "pid" => {
                self.pid = value.into();
                return;
            }
            "script" => {
                if let Some(script) = Script::ALL
                    .into_iter()
                    .find(|script| script.name() == value)
                {
                    self.script = script;
                }
                return;
            }
            "jit_app" | "jit_pid" if self.session.developer_mode == Some(true) => {
                let bundle_id = if action == "jit_app" {
                    let Some(bundle_id) = self.selected.clone() else {
                        return;
                    };
                    Some(bundle_id)
                } else {
                    None
                };
                let pid = if bundle_id.is_none() {
                    let Some(pid) = crate::frontend::parse_pid(self.pid.as_str()) else {
                        return;
                    };
                    pid
                } else {
                    0
                };
                if matches!(self.session.requires_scripts, RequiresScriptsStatus::Yes) {
                    Command::RunScript {
                        bundle_id,
                        pid,
                        script: self.script,
                    }
                } else if let Some(bundle_id) = bundle_id {
                    Command::Launch(bundle_id)
                } else {
                    Command::Attach(pid)
                }
            }
            _ => return,
        };
        self.send(command);
    }
}

fn flag(value: Option<bool>, off: &str) -> &str {
    match value {
        Some(true) => "Enabled",
        Some(false) => off,
        None => "Unknown",
    }
}

fn error_text(error: &JsValue) -> String {
    error
        .as_string()
        .or_else(|| {
            js_sys::Reflect::get(error, &"message".into())
                .ok()?
                .as_string()
        })
        .unwrap_or_else(|| "Device operation failed.".into())
}
