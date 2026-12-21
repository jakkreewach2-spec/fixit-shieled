const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

const IS_PACKAGED = process.resourcesPath && fs.existsSync(path.join(process.resourcesPath, "bin", "scrcpy.exe"));
const BIN_DIR = IS_PACKAGED
  ? path.join(process.resourcesPath, "bin")
  : path.join(__dirname, "../resources/bin");
const SCRCPY_PATH = path.join(BIN_DIR, "scrcpy.exe");
const ADB_PATH = path.join(BIN_DIR, "adb.exe");

let scrcpyProc = null;

function resolveServerPath() {
  const exact = path.join(BIN_DIR, "scrcpy-server");
  if (fs.existsSync(exact)) return exact;
  try {
    const match = fs.readdirSync(BIN_DIR).find((f) => f.includes("scrcpy-server"));
    if (match) return path.join(BIN_DIR, match);
  } catch (_) {}
  return "";
}

function startScrcpy(serial, mainWindow, domBounds) {
  try {
    stopScrcpy();
    if (!serial || !mainWindow || mainWindow.isDestroyed() || !domBounds) return;
    if (!fs.existsSync(SCRCPY_PATH)) return;

    const contentBounds = typeof mainWindow.getContentBounds === "function"
      ? mainWindow.getContentBounds()
      : { x: 0, y: 0 };
    const x = Math.round((contentBounds.x || 0) + (domBounds.x || 0));
    const y = Math.round((contentBounds.y || 0) + (domBounds.y || 0));
    const width = Math.max(200, Math.round(domBounds.width || 280));
    const height = Math.max(360, Math.round(domBounds.height || 580));

    const env = { ...process.env };
    if (fs.existsSync(ADB_PATH)) env.ADB = ADB_PATH;
    const serverPath = resolveServerPath();
    if (serverPath) env.SCRCPY_SERVER_PATH = serverPath;

    scrcpyProc = spawn(SCRCPY_PATH, [
      "-s", serial,
      "--window-borderless",
      "--always-on-top",
      "--window-x", String(x),
      "--window-y", String(y),
      "--window-width", String(width),
      "--window-height", String(height),
      "--max-size", "1440",
      "--video-bit-rate", "12M",
      "--max-fps", "60",
      "--stay-awake",
    ], {
      cwd: BIN_DIR,
      env,
      windowsHide: true,
    });

    scrcpyProc.on("error", () => {
      scrcpyProc = null;
    });
    scrcpyProc.on("exit", () => {
      scrcpyProc = null;
    });
  } catch (_) {
    scrcpyProc = null;
  }
}

function stopScrcpy() {
  try {
    if (scrcpyProc && !scrcpyProc.killed) {
      scrcpyProc.kill();
    }
  } catch (_) {}
  scrcpyProc = null;
}

module.exports = { startScrcpy, stopScrcpy };

