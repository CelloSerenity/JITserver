# <img height="35" src="/web/frontend/app-icon.png" alt="Logo"> JITserver

A cross-platform GUI application that enables JIT for iOS devices.

## Features

- **Device Management**: Automatically discover and connect to iOS devices via USB
- **JIT Enabling**: Exposing developer mode, mounting Developer Disk Image, attaching debugger, and running scripts (iOS 26 TXM)

## Supported apps

Desktop and web recommend bundled scripts for these apps on devices that require a script. The mappings follow [StikDebug’s script compatibility list](https://github.com/StikDebug/StikDebug/blob/main/SUPPORTED_APPS.md).

| Bundled script | Apps |
| --- | --- |
| [universal.js](scripts/universal.js) | Amethyst, Andarium, Applesauce, DukeX, Henge, Husk, Manic EMU, MeloCafé, MeloNX, RPCS3, Swipterm, Utsuro, XeniOS |
| [legacy.js](scripts/legacy.js) | ARMSX2 iOS, DolphiniOS, Flycast, UTM |
| [Geode.js](scripts/Geode.js) | Geode |

For apps that enable JIT internally, see StikDebug’s separate [Built-in JIT list](https://github.com/StikDebug/StikDebug/blob/main/SUPPORTED_APPS.md#built-in-jit).

## Installation

### Web

Open [JITserver Web](https://celloserenity.github.io/JITserver/) in a Chromium-based browser with WebUSB on macOS, Linux, or Android. [Helium](https://helium.computer/) is recommended on desktop. Use the desktop app for Wi-Fi connections.

### macOS

1. Download the disk image for your Mac.
   - [Apple Silicon (arm64)](https://github.com/CelloSerenity/JITserver/releases/latest/download/JITserver-macos-arm64.dmg)
   - [Intel (x86_64)](https://github.com/CelloSerenity/JITserver/releases/latest/download/JITserver-macos-x86_64.dmg)
2. Open the disk image, drag JITserver into **Applications**, and launch it from there.

### Windows

1. Install [Apple Devices](https://apps.microsoft.com/detail/9np83lwlpz9k) or [iTunes](https://apple.com/itunes/download/win64) for USB device support. Open it once and accept the terms and conditions if prompted.
2. Download and run JITserver for your architecture. The WebView2 runtime typically comes with Microsoft Edge.
   - [x64](https://github.com/CelloSerenity/JITserver/releases/latest/download/JITserver-windows-x86_64.exe)
   - [ARM64](https://github.com/CelloSerenity/JITserver/releases/latest/download/JITserver-windows-arm64.exe)

### Linux

1. Install usbmuxd. On Debian or Ubuntu, run the following command.
   ```bash
   sudo apt install usbmuxd
   ```
2. Download the AppImage for your architecture.
   - [x86_64](https://github.com/CelloSerenity/JITserver/releases/latest/download/JITserver-linux-x86_64.AppImage)
   - [AArch64](https://github.com/CelloSerenity/JITserver/releases/latest/download/JITserver-linux-aarch64.AppImage)
3. Mark the AppImage executable in its file properties, then open it.

## Usage

### Prepare your device

1. Use an iPhone or iPad running iOS or iPadOS 17.4 or later with a passcode set.
2. Sideload an app signed with `get-task-allow` using [AltStore Classic](https://faq.altstore.io/) or a signer with a developer certificate.
3. Turn on **Developer Mode** under **Settings → Privacy & Security**.

### Connect your device

Unlock your device and plug it in over USB. If prompted, tap **Trust** and enter your passcode.

- **Desktop** — Open JITserver and select your device from the dropdown if it was not selected automatically. A previously connected device can also appear over Wi-Fi when it is on the same network.
- **Web** — Click **Connect** and select your device in the USB picker. Click **Pair** if the toolbar shows **Not paired**, then follow the prompt on your device. The browser saves the pairing for future connections. Use **Pair again** to replace it or **Export pairing file** to download a remote `pairingFile.plist`. Clearing the site's data removes saved pairings.

### Enable JIT

1. JITserver mounts the Developer Disk Image automatically when Developer Mode is enabled. In **Device Status**, click **Mount** if you need to retry.
2. Select an app in **Apps** to launch it with JIT, or select a running process or enter its process ID in **PID**.
3. Click **Enable JIT**. If the device requires a script, choose the appropriate script and click **Enable JIT via Script**. Keep JITserver open while the script runs. Script output appears in **Logs**.

## Building from Source

Install Rust before building. The browser and Tauri desktop builds share the HTML, CSS, and JavaScript in `web/frontend`.

### Browser build

The **Build & Bundle** workflow builds the desktop packages and the static web app. A version tag such as `v1.2.3` runs **Release & Deploy**, which creates the GitHub release and publishes the stable build at `/JITserver/`. On branch pushes, **Publish Branch Build** runs after the web build finishes. Pushes to `main` publish at `/JITserver/nightly/`, and other branches publish at `/JITserver/<branch-name>/`. A slash in a branch name becomes `~` in the URL, and names reserved by the stable site get a leading `~`.

Each deployment updates its own path and preserves the rest of the site using the workflow-managed `pages-content` branch. The first branch deployment can copy the live stable build from its release artifact. If that artifact has expired, the next tagged release initializes the site. Set **Settings → Pages → Source** to **GitHub Actions**. If the `github-pages` environment restricts deployments, allow each branch that should publish and keep the version-tag rule. A branch needs the current workflow to publish its build.

To enable Apple signing in a web build, deploy the Worker in `web/ddi-worker` with Wrangler and set the GitHub Actions repository variable `JITSERVER_TSS_PROXY_URL` to its HTTPS `/tss` URL. The Worker forwards Developer Disk Image signing requests to Apple’s TSS endpoint. Those requests can include device identifiers. The Worker’s `ALLOWED_ORIGINS` setting must include the web app’s origin. For a local build, supply the same URL as a build environment variable and include your local preview origin in the Worker configuration.

For a local preview, serve the built `web/dist` directory over HTTP on localhost. Opening the source HTML directly cannot load the generated WebAssembly module.

### Desktop build

Install the platform requirements above and the [Tauri build prerequisites](https://v2.tauri.app/start/prerequisites/). Then clone, build, and run JITserver.

```bash
git clone https://github.com/CelloSerenity/JITserver
cd JITserver
cargo run --release --locked
```

## Dependencies

This project uses several key dependencies:

- **[idevice](https://crates.io/crates/idevice)**: Core iOS device communication library
- **[Tauri](https://tauri.app/)**: Desktop host for the shared HTML frontend
- **[tokio](https://crates.io/crates/tokio)**: Asynchronous runtime

For a complete list of dependencies, see [`Cargo.toml`](Cargo.toml).

## Troubleshooting

### Device Not Detected

- Ensure your iOS device is connected via USB
- Check that the device is trusted on your computer
- Try disconnecting and reconnecting the device

## Contributing

Contributions are welcome! Please feel free to submit issues, feature requests, or pull requests.

## License

This project is licensed under the AGPL-3.0 License for non-commercial use. If you wish to use this code commercially, you must obtain a written and explicit license from CelloSerenity.

## Acknowledgments

- Built with the [idevice](https://crates.io/crates/idevice) library for iOS device communication
- Heavily based on [StikDebug](https://github.com/StephenDev0/StikDebug)'s JIT implementation
