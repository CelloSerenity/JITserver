use std::sync::Mutex;
use std::time::Duration;

use serde_json::{Value, json};

use crate::{
    CheckStatus, DebuggerApp, DeviceConnection, DeviceInfo, DiskImageAction, WorkerActivity,
    WorkerCommand, device_services::RequiresScriptsStatus, frontend,
};

pub fn run() -> tauri::Result<()> {
    tauri::Builder::default()
        .manage(Mutex::new(DebuggerApp::new()))
        .invoke_handler(tauri::generate_handler![snapshot, dispatch])
        .run(tauri::generate_context!())
}

fn device_key(device: &DeviceInfo) -> String {
    format!("{}:{}", device.udid, device.connection.label())
}

fn check_text(check: &CheckStatus, yes: &str, no: &str, failed: &str) -> String {
    match check {
        CheckStatus::Checking => "Checking",
        CheckStatus::Downloading => "Downloading",
        CheckStatus::Success => yes,
        CheckStatus::Disabled => no,
        CheckStatus::Failed(_) => failed,
    }
    .into()
}

#[tauri::command]
fn snapshot(state: tauri::State<'_, Mutex<DebuggerApp>>) -> Result<Value, String> {
    let mut app = state.lock().map_err(|error| error.to_string())?;
    app.drain_events();
    app.maybe_refresh_processes();
    let selected = app.selected_device.and_then(|index| app.devices.get(index));
    let device = selected.map(|device| {
        json!({
            "name": device.name, "model": device.model, "version": device.version,
            "build": device.build, "udid": device.udid, "transport": device.connection.label(),
        })
    });
    let status = app
        .device_status
        .as_ref()
        .and_then(|status| status.as_ref().ok());
    let busy = matches!(app.worker_activity, WorkerActivity::Foreground { .. });
    let working = matches!(app.worker_activity, WorkerActivity::Foreground { started }
        if started.elapsed() >= Duration::from_millis(250));
    let can_manage = !busy && !app.disk_image_pending && !app.attached && !app.script_running;
    let disk = status.map(|status| {
        check_text(
            &status.developer_disk_image,
            "Mounted",
            "Unmounted",
            "Mount failed",
        )
    });
    let script_required =
        status.is_some_and(|status| matches!(status.requires_scripts, RequiresScriptsStatus::Yes));
    Ok(json!({
        "app_version": env!("CARGO_PKG_VERSION"),
        "devices": app.devices.iter().map(|device| json!({ "id": device_key(device), "name": crate::device_label(device) })).collect::<Vec<_>>(),
        "selected_device": selected.map(device_key), "device": device, "connected": selected.is_some(),
        "busy": busy, "message": app.device_status.as_ref().and_then(|status| status.as_ref().err())
            .map(String::as_str).or_else(|| working.then_some("Working…")),
        "unsupported_version": selected.and_then(|device| device.version.as_deref())
            .is_some_and(crate::device_services::unsupported_ios_version),
        "wireless": status.filter(|_| selected.is_some_and(|device| device.connection == DeviceConnection::Usb))
            .map(|status| check_text(&status.wireless_debugging, "Enabled", "Off", "Failed")),
        "developer": status.map(|status| check_text(&status.developer_mode, "Enabled", "Disabled", "Failed")),
        "disk": disk,
        "disk_error": status.and_then(|status| match &status.developer_disk_image {
            CheckStatus::Failed(error) => Some(error),
            _ => None,
        }),
        "requires": status.map(|status| frontend::requires_text(&status.requires_scripts)),
        "requires_error": status.and_then(|status| frontend::requires_error(&status.requires_scripts)),
        "can_mount": can_manage && status.is_some_and(|status| {
            matches!(status.developer_disk_image, CheckStatus::Disabled | CheckStatus::Failed(_))
                && !matches!(status.developer_mode, CheckStatus::Disabled)
        }),
        "can_unmount": can_manage && disk.as_deref() == Some("Mounted"),
        "can_jit": selected.is_some() && !busy && !app.script_running && (!script_required || app.has_script()),
        "script_required": script_required, "script_running": app.script_running,
        "attached": app.attached, "can_stop": app.attached || app.script_running,
        "apps": frontend::apps(&app.apps), "processes": frontend::processes(&app.processes),
        "app": app.selected_app, "pid": app.manual_pid,
        "scripts": app.script_entries.iter().map(|entry| &entry.name).collect::<Vec<_>>(),
        "script": app.script_name, "script_editable": app.selected_script_is_editable(),
        "logs": app.logs,
    }))
}

#[tauri::command]
fn dispatch(
    action: &str,
    value: &str,
    state: tauri::State<'_, Mutex<DebuggerApp>>,
) -> Result<(), String> {
    let mut app = state.lock().map_err(|error| error.to_string())?;
    app.drain_events();
    match action {
        "device" => {
            if let Some(index) = app
                .devices
                .iter()
                .position(|device| device_key(device) == value)
            {
                app.select_device(index, false);
            }
        }
        "refresh" => app.refresh_selected_device_lists(),
        "refresh_processes" => app.refresh_processes(),
        "clear_logs" => app.logs.clear(),
        "stop" => app.send(WorkerCommand::Stop),
        "import" if !app.script_running => app.import_script(),
        "delete" if !app.script_running => app.delete_selected_script(),
        "script" if !app.script_running => {
            app.select_script_by_name(value);
        }
        "select_app" => {
            if let Some(target) = app.apps.iter().find(|entry| entry.bundle_id == value) {
                let name = target.name.clone();
                app.selected_app = Some(value.into());
                app.auto_select_script_for_target(&name);
                app.maybe_log_livecontainer_selected(&name);
            }
        }
        "select_process" => {
            if let Some(pid) = frontend::parse_pid(value)
                && let Some(target) = app.processes.iter().find(|target| target.pid == pid)
            {
                let name = target.name.clone();
                app.selected_process = Some(pid);
                app.manual_pid = value.into();
                app.auto_select_script_for_target(&name);
                app.maybe_log_livecontainer_selected(&name);
            }
        }
        "pid" => {
            app.manual_pid = value.into();
            app.selected_process = frontend::parse_pid(value);
        }
        "mount" | "unmount"
            if !app.disk_image_pending
                && !app.attached
                && !app.script_running
                && !matches!(app.worker_activity, WorkerActivity::Foreground { .. }) =>
        {
            if let Some(device) = app.selected_device.and_then(|index| app.devices.get(index))
                && let Some(Ok(status)) = app.device_status.as_ref()
            {
                let action = match (action, &status.developer_disk_image) {
                    ("mount", CheckStatus::Disabled | CheckStatus::Failed(_))
                        if !matches!(status.developer_mode, CheckStatus::Disabled) =>
                    {
                        DiskImageAction::Mount
                    }
                    ("unmount", CheckStatus::Success) => DiskImageAction::Unmount,
                    _ => return Ok(()),
                };
                let command = WorkerCommand::ManageDeveloperDiskImage {
                    udid: device.udid.clone(),
                    connection: device.connection,
                    action,
                };
                app.send(command);
            }
        }
        "jit_app" | "jit_pid"
            if !app.script_running
                && !matches!(app.worker_activity, WorkerActivity::Foreground { .. }) =>
        {
            let Some(udid) = app.selected_udid() else {
                return Ok(());
            };
            let script_needed = matches!(&app.device_status, Some(Ok(status))
                if matches!(status.requires_scripts, RequiresScriptsStatus::Yes));
            let script = if script_needed {
                let Some(script) = app.current_script() else {
                    return Ok(());
                };
                Some(script)
            } else {
                None
            };
            let command = if action == "jit_app" {
                let Some(bundle_id) = app.selected_app.clone() else {
                    return Ok(());
                };
                match script {
                    Some((name, source)) => WorkerCommand::LaunchAndAttachAndRunScript {
                        udid,
                        bundle_id,
                        name,
                        source,
                    },
                    None => WorkerCommand::LaunchAndAttach { udid, bundle_id },
                }
            } else {
                let Some(pid) = frontend::parse_pid(&app.manual_pid) else {
                    return Ok(());
                };
                match script {
                    Some((name, source)) => WorkerCommand::AttachAndRun {
                        udid,
                        pid,
                        name,
                        source,
                    },
                    None => WorkerCommand::Attach { udid, pid },
                }
            };
            app.send(command);
        }
        _ => {}
    }
    Ok(())
}
