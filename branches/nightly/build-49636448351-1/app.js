const get = (id) => document.getElementById(id);
const desktop = Boolean(window.__TAURI__?.core);
const theme = get("theme");
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme() {
  document.documentElement.dataset.theme = desktop || theme.value === "system"
    ? (systemTheme.matches ? "dark" : "light")
    : theme.value;
}

if (!desktop) {
  try {
    const saved = localStorage.getItem("jitserver:theme");
    if (saved === "light" || saved === "dark") theme.value = saved;
  } catch {
    // Theme selection still works in contexts where storage is blocked.
  }
  theme.hidden = false;
  theme.addEventListener("change", () => {
    applyTheme();
    try {
      localStorage.setItem("jitserver:theme", theme.value);
    } catch {
      // The selected theme remains active for this session.
    }
  });
}
systemTheme.addEventListener("change", applyTheme);
applyTheme();

if (!desktop) {
  const platform = navigator.userAgentData?.platform;
  const userAgent = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/i.test(userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const supportedOS = !ios && (platform
    ? ["macOS", "Linux", "Android"].includes(platform)
    : !/Windows|CrOS/i.test(userAgent) && /Macintosh|Linux|Android/i.test(userAgent));
  const hasWebUSB = typeof navigator.usb?.requestDevice === "function";
  const compatibilityIssues = [];
  if (!hasWebUSB) compatibilityIssues.push("WebUSB is unavailable in this browser.");
  if (!supportedOS) compatibilityIssues.push("Your operating system is outside the supported list.");
  if (compatibilityIssues.length) {
    const warning = document.getElementById("compatibility-warning");
    const message = document.getElementById("compatibility-message");
    warning.querySelector("button").addEventListener("click", () => {
      warning.hidden = true;
    });
    warning.hidden = false;
    message.textContent = `JITserver Web is unlikely to work here. ${compatibilityIssues.join(" ")} Use a Chromium-based browser with WebUSB on macOS, Linux, or Android.`;
  }
}

let adapter;
let state = {};
let previous;
let updating = false;
let actionPending = false;
const lists = new Map();

function setText(id, value, hidden = false) {
  const element = get(id);
  value = value ?? "";
  if (element.textContent !== value) element.textContent = value;
  element.hidden = hidden;
}

function row(id, value, detail = "") {
  get(id + "-row").hidden = !value;
  setText(id, value);
  const element = get(id);
  element.title = detail;
  element.dataset.tone = ["Enabled", "Mounted", "Yes"].includes(value) ? "good"
    : value?.includes("failed") || value === "Failed" ? "error"
    : ["Disabled", "Unmounted", "Off"].includes(value) ? "warn" : "";
}

function updateSelect(id, options, value, placeholder) {
  const select = get(id);
  const key = JSON.stringify(options);
  if (lists.get(id) !== key) {
    lists.set(id, key);
    const nodes = options.map(({ id, name }) => new Option(name, id));
    if (placeholder) nodes.unshift(new Option(placeholder, "", false, false));
    select.replaceChildren(...nodes);
  }
  select.value = value ?? "";
}

function renderTargets(id, entries, selected, filter, action) {
  const query = get(filter).value.trim().toLowerCase();
  const list = get(id);
  const visible = entries.filter(({ name, id }) =>
    name.toLowerCase().includes(query) || String(id).toLowerCase().includes(query));
  const key = JSON.stringify(visible);
  if (lists.get(id) !== key) {
    lists.set(id, key);
    const rows = visible.map(({ name, id }) => {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.dataset.action = action;
      button.dataset.value = id;
      button.textContent = action === "select_process" ? `${name} (${id})` : name;
      if (action === "select_app") {
        const bundle = document.createElement("small");
        bundle.textContent = id;
        button.append(bundle);
      }
      li.append(button);
      return li;
    });
    if (!rows.length) {
      const li = document.createElement("li");
      li.className = "muted";
      li.textContent = "No matches";
      rows.push(li);
    }
    list.replaceChildren(...rows);
  }
  for (const button of list.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.value === String(selected)));
  }
}

function render() {
  const { device, connected, paired, busy, apps = [], processes = [], logs = [] } = state;
  const browser = !desktop;
  const buildLabel = state.build_label || (state.app_version ? `v${state.app_version}` : "");
  setText("app-version", buildLabel, !buildLabel);
  get("devices").hidden = browser;
  if (desktop) updateSelect("devices", state.devices ?? [], state.selected_device, "Select a device");
  setText("connection", device?.name || "Apple Device", desktop || !connected);
  setText("paired", paired ? "Paired" : "Not paired", desktop || !connected);
  get("paired").dataset.tone = paired ? "good" : "warn";
  get("connect").hidden = desktop || connected;
  get("disconnect").hidden = desktop || !connected;
  get("connect").disabled = get("disconnect").disabled = Boolean(busy);
  setText("device-title", device?.name || "Device Status");
  setText("debug-state", state.script_running ? "Script running" : "Attached", !state.script_running && !state.attached);
  setText("status", state.message, !state.message);
  get("browser-guide").hidden = desktop || connected || busy;
  const identity = get("device-info");
  identity.hidden = !device;
  const identityKey = JSON.stringify(device ?? null);
  if (lists.get("identity") !== identityKey) {
    lists.set("identity", identityKey);
    identity.replaceChildren();
    if (device) {
      const os = Object.entries({ iPhone: "iOS", iPod: "iOS", iPad: "iPadOS", AppleTV: "tvOS",
        Watch: "watchOS", RealityDevice: "visionOS", AudioAccessory: "HomePod Software" })
        .find(([prefix]) => device.model?.startsWith(prefix))?.[1] ?? "OS";
      const version = device.build && device.version ? `${device.version} (${device.build})` : device.version;
      for (const [label, value] of [["Model", device.model], [os, version], ["UDID", device.udid]]) {
        const term = document.createElement("dt");
        const description = document.createElement("dd");
        term.textContent = label;
        description.textContent = value || "—";
        identity.append(term, description);
      }
    }
  }
  get("version-warning").hidden = !state.unsupported_version;
  get("checks").hidden = !(state.wireless || state.developer || state.disk || state.requires);
  row("wireless", state.wireless);
  row("developer", state.developer);
  row("disk", state.disk, state.disk_error);
  row("requires", state.requires, state.requires_error);
  const disk = get("disk");
  disk.title = state.can_unmount ? "Shift-click to unmount" : state.disk_error ?? "";
  get("mount").hidden = !["Unmounted", "Mount failed"].includes(state.disk);
  get("mount").disabled = !state.can_mount;
  get("pairing").hidden = desktop || !connected;
  setText("pair", paired ? "Pair again" : "Pair");
  get("pair").disabled = Boolean(busy);
  get("export").disabled = Boolean(busy || !paired);
  get("refresh").disabled = Boolean(busy || !(desktop ? connected : paired));
  get("refresh-processes").disabled = Boolean(busy || !(desktop ? connected : paired));
  renderTargets("apps", apps, state.app, "app-filter", "select_app");
  renderTargets("processes", processes, state.pid, "process-filter", "select_process");
  const pid = get("pid");
  if (document.activeElement !== pid) pid.value = state.pid ?? "";
  const jitLabel = state.script_required ? "Enable JIT via Script" : "Enable JIT";
  setText("jit-app", jitLabel);
  setText("jit-pid", jitLabel);
  get("jit-app").disabled = !(state.can_jit && state.app);
  const numericPid = Number(state.pid);
  get("jit-pid").disabled = !(state.can_jit && /^\d+$/.test((state.pid ?? "").trim()) && numericPid > 0 && numericPid <= 4294967295);
  get("stop").hidden = !(state.script_required || state.can_stop || state.script_running);
  get("stop").disabled = !state.can_stop;
  updateSelect("script", (state.scripts ?? []).map((name) => ({ id: name, name })), state.script);
  get("script").disabled = Boolean(state.script_running || busy);
  get("script-tools").hidden = browser;
  get("import").disabled = Boolean(state.script_running || busy);
  get("delete").disabled = Boolean(state.script_running || busy || !state.script_editable);
  const output = get("log-output");
  const text = logs.join("\n");
  if (output.textContent !== text) {
    const follow = output.scrollHeight - output.scrollTop - output.clientHeight < 8;
    output.textContent = text;
    if (follow) output.scrollTop = output.scrollHeight;
  }
}

async function update() {
  if (updating || actionPending) return;
  updating = true;
  try {
    const value = await adapter.snapshot();
    const serialized = JSON.stringify(value);
    if (serialized !== previous) {
      previous = serialized;
      state = value;
      render();
    }
  } finally {
    updating = false;
  }
}

async function dispatch(action, value = "") {
  actionPending = true;
  try {
    await adapter.dispatch(action, String(value));
  } catch (error) {
    setText("status", String(error?.message ?? error));
  } finally {
    actionPending = false;
    await update();
  }
}

try {
  if (desktop) {
    const { invoke } = window.__TAURI__.core;
    adapter = {
      snapshot: () => invoke("snapshot"),
      dispatch: (action, value) => invoke("dispatch", { action, value }),
    };
  } else {
    const { default: init, BrowserApp } = await import("./pkg/jitserver_web.js");
    await init();
    const app = new BrowserApp();
    adapter = {
      snapshot: () => JSON.parse(app.snapshot()),
      dispatch: (action, value) => app.dispatch(action, value),
    };
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("button[data-action]");
    if (target && !target.disabled) {
      if (target.dataset.action === "delete" && !window.confirm("Delete the selected imported script?")) return;
      dispatch(target.dataset.action, target.dataset.value);
    }
  });
  get("disk").addEventListener("click", (event) => {
    if (event.shiftKey && state.can_unmount) dispatch("unmount");
  });
  get("devices").addEventListener("change", (event) => dispatch("device", event.target.value));
  get("script").addEventListener("change", (event) => dispatch("script", event.target.value));
  get("pid").addEventListener("input", (event) => dispatch("pid", event.target.value));
  for (const id of ["app-filter", "process-filter"]) get(id).addEventListener("input", render);
  get("toggle-logs").addEventListener("click", (event) => {
    const logs = get("log-panel");
    logs.hidden = !logs.hidden;
    event.currentTarget.setAttribute("aria-pressed", String(!logs.hidden));
  });
  get("copy-logs").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText((state.logs ?? []).join("\n"));
    } catch {
      setText("status", "Clipboard unavailable. Select the log text to copy it.");
    }
  });
  await update();
  setInterval(() => update().catch((error) => setText("status", String(error))), 250);
} catch (error) {
  setText("status", `JITserver failed to load: ${error?.message ?? error}`);
}
