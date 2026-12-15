#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod device;
mod device_services;
mod desktop_frontend;
mod frontend;
mod jit_memory;
mod script_catalog;
mod scripts;
mod targets;

use std::{
    env, fs,
    path::{Path, PathBuf},
    sync::mpsc,
    time::Instant,
};

use device::{
    CheckStatus, DeviceConnection, DeviceInfo, DeviceStatus, DiskImageAction, WorkerActivity,
    WorkerCommand, WorkerEvent,
};
use rfd::FileDialog;
use script_catalog::{BundledScript, script_name_key};
use targets::{AppInfo, PROCESS_REFRESH_INTERVAL, ProcessInfo};

fn main() -> tauri::Result<()> {
    desktop_frontend::run()
}

#[derive(Clone, Debug)]
enum ScriptLocation {
    Bundled(&'static str),
    File(PathBuf),
}

#[derive(Clone, Debug)]
struct ScriptEntry {
    name: String,
    location: ScriptLocation,
    editable: bool,
}

struct DebuggerApp {
    command_tx: mpsc::Sender<WorkerCommand>,
    event_rx: mpsc::Receiver<WorkerEvent>,
    devices: Vec<DeviceInfo>,
    apps: Vec<AppInfo>,
    processes: Vec<ProcessInfo>,
    selected_device: Option<usize>,
    device_selected_manually: bool,
    selected_app: Option<String>,
    selected_process: Option<u32>,
    manual_pid: String,
    scripts_dir: PathBuf,
    script_entries: Vec<ScriptEntry>,
    selected_script: Option<usize>,
    script_name: String,
    script_source: String,
    device_status: Option<Result<DeviceStatus, String>>,
    logs: Vec<String>,
    worker_activity: WorkerActivity,
    disk_image_pending: bool,
    attached: bool,
    script_running: bool,
    last_pid_refresh: Instant,
    has_successful_process_list: bool,
    has_logged_process_list: bool,
}

impl DebuggerApp {
    fn new() -> Self {
        let (command_tx, event_rx) = device::spawn_worker();

        let scripts_dir = custom_scripts_dir();
        let mut app = Self {
            command_tx,
            event_rx,
            devices: Vec::new(),
            apps: Vec::new(),
            processes: Vec::new(),
            selected_device: None,
            device_selected_manually: false,
            selected_app: None,
            selected_process: None,
            manual_pid: String::new(),
            scripts_dir,
            script_entries: Vec::new(),
            selected_script: None,
            script_name: String::new(),
            script_source: String::new(),
            device_status: None,
            logs: Vec::new(),
            worker_activity: WorkerActivity::Idle,
            disk_image_pending: false,
            attached: false,
            script_running: false,
            last_pid_refresh: Instant::now(),
            has_successful_process_list: false,
            has_logged_process_list: false,
        };
        app.refresh_scripts();
        app.select_script_by_name(BundledScript::default().name());
        app
    }

    fn drain_events(&mut self) {
        while let Ok(event) = self.event_rx.try_recv() {
            match event {
                WorkerEvent::Activity(activity) => self.worker_activity = activity,
                WorkerEvent::Devices(result) => match result {
                    Ok(devices) => {
                        let previous_device = self
                            .selected_device
                            .and_then(|index| self.devices.get(index))
                            .cloned();
                        self.devices = devices;
                        self.selected_device = previous_device.as_ref().and_then(|previous| {
                            self.devices.iter().position(|device| {
                                device.udid == previous.udid
                                    && device.connection == previous.connection
                            })
                        });
                        if self.selected_device.is_none()
                            && let Some(index) = previous_device.as_ref().and_then(|previous| {
                                self.devices
                                    .iter()
                                    .position(|device| device.udid == previous.udid)
                            })
                        {
                            self.select_device(index, true);
                        }
                        if previous_device.is_some() && self.selected_device.is_none() {
                            self.apps.clear();
                            self.processes.clear();
                            self.selected_app = None;
                            self.selected_process = None;
                            self.device_status = None;
                            self.has_successful_process_list = false;
                            self.has_logged_process_list = false;
                        }
                        if let Some(index) = default_device_index(&self.devices)
                            && self.selected_device != Some(index)
                            && (self.selected_device.is_none() || !self.device_selected_manually)
                        {
                            self.select_device(index, true);
                        }
                    }
                    Err(error) => self.logs.push(format!(
                        "Device refresh failed: {}",
                        format_device_refresh_error(&error)
                    )),
                },
                WorkerEvent::DeviceStatus {
                    udid,
                    connection,
                    status,
                } => {
                    if self
                        .selected_device
                        .and_then(|index| self.devices.get(index))
                        .is_some_and(|device| {
                            device.udid == udid && device.connection == connection
                        })
                    {
                        self.device_status = Some(status);
                    }
                }
                WorkerEvent::Apps(result) => match result {
                    Ok(apps) => {
                        self.logs
                            .push(format!("Loaded {} app(s) with get-task-allow", apps.len()));
                        self.apps = apps;
                        targets::filter_debuggable_processes(&mut self.processes, &self.apps);
                        self.selected_app = None;
                    }
                    Err(error) => self.logs.push(format!("App listing failed: {error}")),
                },
                WorkerEvent::Processes(result) => match result {
                    Ok(mut processes) => {
                        targets::filter_debuggable_processes(&mut processes, &self.apps);
                        let previous_pid = self.selected_process;
                        if !self.has_logged_process_list {
                            self.logs
                                .push(format!("Loaded {} matching process(es)", processes.len()));
                            self.has_logged_process_list = true;
                        }
                        self.has_successful_process_list = true;
                        self.last_pid_refresh = Instant::now();
                        self.selected_process = previous_pid
                            .filter(|pid| processes.iter().any(|process| process.pid == *pid));
                        self.processes = processes;
                    }
                    Err(error) => {
                        self.has_successful_process_list = false;
                        self.logs.push(format!("Process listing failed: {error}"));
                    }
                },
                WorkerEvent::DeveloperDiskImage {
                    udid,
                    connection,
                    action,
                    result,
                } => {
                    self.disk_image_pending = false;
                    let selected = self
                        .selected_device
                        .and_then(|index| self.devices.get(index))
                        .is_some_and(|device| device.udid == udid && device.connection == connection);
                    let (disk_image_status, log) = match (action, result) {
                        (DiskImageAction::Mount, Ok(())) => (
                            Some(CheckStatus::Success),
                            "Developer Disk Image mounted".to_string(),
                        ),
                        (DiskImageAction::Mount, Err(error)) => {
                            let log = format!("Developer Disk Image mount failed: {error}");
                            (Some(CheckStatus::Failed(error)), log)
                        }
                        (DiskImageAction::Unmount, Ok(())) => (
                            Some(CheckStatus::Disabled),
                            "Developer Disk Image unmounted".to_string(),
                        ),
                        (DiskImageAction::Unmount, Err(error)) => (
                            None,
                            format!("Developer Disk Image unmount failed: {error}"),
                        ),
                    };
                    self.logs.push(log);
                    if selected
                        && let Some(new_status) = disk_image_status
                        && let Some(Ok(status)) = self.device_status.as_mut()
                    {
                        let mounted = matches!(new_status, CheckStatus::Success);
                        status.developer_disk_image = new_status;
                        if mounted {
                            self.refresh_processes();
                        }
                    }
                }
                WorkerEvent::Launched(result) => match result {
                    Ok(pid) => {
                        self.manual_pid = pid.to_string();
                        self.selected_process = Some(pid);
                        self.logs.push(format!("Launched process pid={pid}"));
                    }
                    Err(error) => self.logs.push(format!("Launch failed: {error}")),
                },
                WorkerEvent::Attached(result) => match result {
                    Ok(response) => {
                        self.attached = true;
                        self.logs.push(format!("Attached: {response}"));
                    }
                    Err(error) => {
                        self.script_running = false;
                        self.logs.push(format!("Attach failed: {error}"));
                    }
                },
                WorkerEvent::DebugResponse(result) => match result {
                    Ok(response) => {
                        self.attached = false;
                        self.logs.push(format!("debugserver: {response}"));
                    }
                    Err(error) => self.logs.push(format!("Command failed: {error}")),
                },
                WorkerEvent::ScriptFinished(result) => match result {
                    Ok(()) => {
                        self.script_running = false;
                        self.logs.push("Script finished".to_string());
                    }
                    Err(error) => {
                        self.script_running = false;
                        self.logs.push(format!("Script failed: {error}"));
                    }
                },
                WorkerEvent::Log(message) => self.logs.push(message),
            }
        }
    }

    fn selected_udid(&self) -> Option<String> {
        self.selected_device
            .and_then(|index| self.devices.get(index))
            .map(|device| device.udid.clone())
    }

    fn refresh_scripts(&mut self) {
        let previously_selected = self
            .selected_script
            .and_then(|index| self.script_entries.get(index))
            .map(|entry| entry.name.clone());
        match read_script_entries(&self.scripts_dir) {
            Ok(entries) => {
                self.script_entries = entries;
                self.selected_script = previously_selected.and_then(|name| {
                    self.script_entries
                        .iter()
                        .position(|entry| entry.name == name)
                });

                if self.selected_script.is_none() && !self.script_entries.is_empty() {
                    self.load_script(0);
                } else if let Some(index) = self.selected_script {
                    self.load_script(index);
                }
            }
            Err(error) => self.logs.push(format!("Failed to load scripts: {error}")),
        }
    }

    fn load_script(&mut self, index: usize) {
        let Some(entry) = self.script_entries.get(index).cloned() else {
            return;
        };
        match read_script_source(&entry) {
            Ok(source) => {
                self.selected_script = Some(index);
                self.script_name = entry.name;
                self.script_source = source;
            }
            Err(error) => self
                .logs
                .push(format!("Failed to read script {}: {error}", entry.name)),
        }
    }

    fn select_script_by_name(&mut self, script_name: &str) -> bool {
        let Some(index) = self
            .script_entries
            .iter()
            .position(|entry| entry.name.eq_ignore_ascii_case(script_name))
        else {
            return false;
        };
        self.load_script(index);
        true
    }

    fn selected_script_entry(&self) -> Option<&ScriptEntry> {
        self.selected_script
            .and_then(|index| self.script_entries.get(index))
    }

    fn selected_script_is_editable(&self) -> bool {
        self.selected_script_entry()
            .map(|entry| entry.editable)
            .unwrap_or(false)
    }

    fn has_script(&self) -> bool {
        !self.script_name.trim().is_empty()
    }

    fn current_script(&self) -> Option<(String, String)> {
        let name = self.script_name.trim();
        if !self.has_script() {
            return None;
        }
        Some((name.to_string(), self.script_source.clone()))
    }

    fn import_script(&mut self) {
        if let Err(error) = fs::create_dir_all(&self.scripts_dir) {
            self.logs.push(format!(
                "Failed to create scripts directory {}: {error}",
                self.scripts_dir.display()
            ));
            return;
        }

        let Some(source_path) = FileDialog::new()
            .add_filter("JavaScript", &["js"])
            .set_title("Import Script")
            .pick_file()
        else {
            return;
        };

        let source = match fs::read_to_string(&source_path) {
            Ok(source) => source,
            Err(error) => {
                self.logs.push(format!(
                    "Failed to read imported script {}: {error}",
                    source_path.display()
                ));
                return;
            }
        };

        let file_name = match source_path.file_name().and_then(|name| name.to_str()) {
            Some(name) => name.to_string(),
            None => {
                self.logs
                    .push("Imported script must have a valid file name".to_string());
                return;
            }
        };

        if is_built_in_script_name(&file_name) {
            self.logs.push(format!(
                "Cannot import {} because that name is reserved for a built-in script",
                file_name
            ));
            return;
        }

        let target_path = self.scripts_dir.join(&file_name);
        if target_path.exists() {
            self.logs.push(format!(
                "Cannot import {} because a script with that name already exists",
                file_name
            ));
            return;
        }

        if let Err(error) = fs::write(&target_path, source) {
            self.logs.push(format!(
                "Failed to import script to {}: {error}",
                target_path.display()
            ));
            return;
        }

        self.logs.push(format!(
            "Imported script {}",
            target_path
                .file_name()
                .and_then(|name| name.to_str())
                .unwrap_or("custom.js")
        ));
        self.refresh_scripts();
        self.selected_script = self.script_entries.iter().position(
            |entry| matches!(&entry.location, ScriptLocation::File(path) if *path == target_path),
        );
        if let Some(index) = self.selected_script {
            self.load_script(index);
        }
    }

    fn delete_selected_script(&mut self) {
        let Some(entry) = self.selected_script_entry().cloned() else {
            self.logs.push("Select a script first".to_string());
            return;
        };

        if !entry.editable {
            self.logs
                .push(format!("Built-in script {} cannot be deleted", entry.name));
            return;
        }

        let path = match &entry.location {
            ScriptLocation::File(path) => path,
            ScriptLocation::Bundled(_) => {
                self.logs
                    .push(format!("Built-in script {} cannot be deleted", entry.name));
                return;
            }
        };

        if let Err(error) = fs::remove_file(path) {
            self.logs.push(format!(
                "Failed to delete script {}: {error}",
                path.display()
            ));
            return;
        }

        self.logs.push(format!("Deleted script {}", entry.name));
        self.selected_script = None;
        self.refresh_scripts();
    }

    fn select_device(&mut self, index: usize, background: bool) {
        self.selected_device = Some(index);
        self.device_selected_manually = !background;
        self.logs.clear();
        self.apps.clear();
        self.processes.clear();
        self.selected_app = None;
        self.selected_process = None;
        self.device_status = Some(Ok(DeviceStatus::default()));
        self.has_successful_process_list = false;
        self.has_logged_process_list = false;
        self.last_pid_refresh = Instant::now();
        if let Some(device) = self.devices.get(index) {
            self.send(WorkerCommand::ListApps {
                udid: device.udid.clone(),
                connection: device.connection,
                background,
            });
        }
    }

    fn send(&mut self, command: WorkerCommand) {
        let manages_disk_image = matches!(&command, WorkerCommand::ManageDeveloperDiskImage { .. });
        if matches!(
            &command,
            WorkerCommand::LaunchAndAttachAndRunScript { .. } | WorkerCommand::AttachAndRun { .. }
        ) {
            self.script_running = true;
        }
        if matches!(&command, WorkerCommand::Stop) {
            self.script_running = false;
            self.attached = false;
        }
        if self.command_tx.send(command).is_err() {
            self.script_running = false;
            self.logs.push("Worker is unavailable".to_string());
        } else if manages_disk_image {
            self.disk_image_pending = true;
        }
    }

    fn refresh_selected_device_lists(&mut self) {
        if let Some(device) = self.selected_device.and_then(|index| self.devices.get(index)) {
            self.send(WorkerCommand::ListApps {
                udid: device.udid.clone(),
                connection: device.connection,
                background: false,
            });
        } else {
            self.logs.push("Select a device first".to_string());
        }
    }

    fn refresh_processes(&mut self) {
        if let Some(udid) = self.selected_udid() {
            self.send(WorkerCommand::ListProcesses { udid });
            self.last_pid_refresh = Instant::now();
        }
    }

    fn maybe_refresh_processes(&mut self) {
        if !matches!(self.worker_activity, WorkerActivity::Idle)
            || self.selected_device.is_none()
            || !self.has_successful_process_list
        {
            return;
        }

        if self.last_pid_refresh.elapsed() >= PROCESS_REFRESH_INTERVAL {
            self.refresh_processes();
        }
    }

    fn auto_select_script_for_target(&mut self, target_name: &str) {
        let Some(script_name) = BundledScript::recommended(target_name) else {
            return;
        };

        if self.select_script_by_name(script_name.name()) {
            self.logs.push(format!(
                "Auto-selected script {} for {}",
                script_name.name(), target_name
            ));
        }
    }

    fn maybe_log_livecontainer_selected(&mut self, target_name: &str) {
        if target_name.eq_ignore_ascii_case("LiveContainer") {
            self.logs.push(
                "LiveContainer selected. Ensure you select the corresponding script for your containerized app."
                    .to_string(),
            );
        }
    }
}

fn default_device_index(devices: &[DeviceInfo]) -> Option<usize> {
    match devices {
        [_] => Some(0),
        [first, second] if first.udid == second.udid => match (first.connection, second.connection) {
            (DeviceConnection::Usb, DeviceConnection::Network) => Some(0),
            (DeviceConnection::Network, DeviceConnection::Usb) => Some(1),
            _ => None,
        },
        _ => None,
    }
}

fn device_label(device: &DeviceInfo) -> String {
    let transport = match device.connection {
        DeviceConnection::Network => "Wi-Fi",
        connection => connection.label(),
    };
    format!("{} · {transport}", device.name)
}

fn read_script_entries(dir: &Path) -> std::io::Result<Vec<ScriptEntry>> {
    let mut entries = BundledScript::ALL
        .into_iter()
        .map(|script| ScriptEntry {
            editable: false,
            name: script.name().to_owned(),
            location: ScriptLocation::Bundled(script.source()),
        })
        .collect::<Vec<_>>();

    if dir.exists() {
        entries.extend(
            fs::read_dir(dir)?
                .filter_map(|entry| entry.ok())
                .map(|entry| entry.path())
                .filter(|path| path.extension().and_then(|ext| ext.to_str()) == Some("js"))
                .map(|path| {
                    let name = path
                        .file_name()
                        .and_then(|name| name.to_str())
                        .unwrap_or("script.js")
                        .to_string();
                    ScriptEntry {
                        editable: !is_built_in_script_name(&name),
                        name,
                        location: ScriptLocation::File(path),
                    }
                }),
        );
    }

    let mut entries = entries;
    entries.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    Ok(entries)
}

fn read_script_source(entry: &ScriptEntry) -> std::io::Result<String> {
    match &entry.location {
        ScriptLocation::Bundled(source) => Ok((*source).to_string()),
        ScriptLocation::File(path) => fs::read_to_string(path),
    }
}

fn custom_scripts_dir() -> PathBuf {
    app_support_dir().join("scripts")
}

fn format_device_refresh_error(error: &str) -> String {
    #[allow(unused_mut)]
    let mut message = error.to_string();
    if error.contains("device socket io failed") {
        #[cfg(target_os = "windows")]
        {
            message.push_str(". Make sure you have Apple Devices/iTunes installed and that you have accepted Apple's Terms of Service.");
        }
        #[cfg(target_os = "linux")]
        {
            message.push_str(". Make sure you have usbmuxd installed and running.");
        }
    }
    message
}

fn app_support_dir() -> PathBuf {
    if cfg!(target_os = "macos") {
        if let Some(home) = env::var_os("HOME") {
            return PathBuf::from(home)
                .join("Library")
                .join("Application Support")
                .join("JITserver");
        }
    }

    if cfg!(target_os = "windows") {
        if let Some(appdata) = env::var_os("APPDATA") {
            return PathBuf::from(appdata).join("JITserver");
        }
    }

    if let Some(xdg_data_home) = env::var_os("XDG_DATA_HOME") {
        return PathBuf::from(xdg_data_home).join("JITserver");
    }

    if let Some(home) = env::var_os("HOME") {
        return PathBuf::from(home)
            .join(".local")
            .join("share")
            .join("JITserver");
    }

    PathBuf::from(".jitserver")
}

fn is_built_in_script_name(name: &str) -> bool {
    let key = script_name_key(name);
    BundledScript::ALL.into_iter().any(|script| script_name_key(script.name()) == key)
}
