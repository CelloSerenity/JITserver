fn main() {
    println!("cargo:rerun-if-changed=Windows.ico");
    tauri_build::build();
}
