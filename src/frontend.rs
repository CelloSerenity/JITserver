use serde_json::{Value, json};

use crate::{
    device_services::RequiresScriptsStatus,
    targets::{AppInfo, ProcessInfo},
};

pub fn apps(apps: &[AppInfo]) -> Vec<Value> {
    apps.iter()
        .map(|app| json!({ "name": app.name, "id": app.bundle_id }))
        .collect()
}

pub fn processes(processes: &[ProcessInfo]) -> Vec<Value> {
    processes
        .iter()
        .map(|process| json!({ "name": process.name, "id": process.pid }))
        .collect()
}

pub fn requires_text(status: &RequiresScriptsStatus) -> String {
    match status {
        RequiresScriptsStatus::Checking => "Checking".into(),
        RequiresScriptsStatus::Yes => "Yes".into(),
        RequiresScriptsStatus::No(reason) => format!("No ({reason})"),
        RequiresScriptsStatus::Unknown(_) => "Unknown".into(),
    }
}

pub fn parse_pid(value: &str) -> Option<u32> {
    value.trim().parse().ok().filter(|pid| *pid != 0)
}

pub fn requires_error(status: &RequiresScriptsStatus) -> Option<&str> {
    match status {
        RequiresScriptsStatus::Unknown(error) => Some(error),
        _ => None,
    }
}
