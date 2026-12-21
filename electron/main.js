const { app, BrowserWindow, ipcMain, shell, dialog } = require("electron");
const path = require("path");
const {
  getDbStats,
  listDevices,
  scanAllPackages,
  getPackageDetail,
  scanAndDestroyMalware,
  uninstallPackage,
  clearCache,
  restartAdb,
  disableDevMode,
  openDevSettingsOnPhone,
  detectActivePopupAdware,
  detectRogueLaunchers,
  restoreSystemLauncher,
  detectConnectedUsbNoDebug,
  getHardwareDiagnostics,
  rebootDevice,
  toggleTouchTest,
  openPhoneSetting,
  installApkFile,
  inspectSystemHealth,
  repairSystemFiles,
  factoryResetDevice,
  cleanBrowserPushAdware
} = require("./adbEngine");
const { startScrcpy, stopScrcpy } = require("./scrcpyEmbed");
const { bindLicenseKey, licenseActivate, adminLogin, adminGetDashboard, adminGenerateKeys, adminCreateUser, adminUpdateUser, adminRevokeKey, adminSaveSettings } = require("./licenseService");

app.commandLine.appendSwitch("high-dpi-support", "1");
app.commandLine.appendSwitch("enable-font-antialiasing");

let mainWindow;

if (process.defaultApp) {
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient("androidshield", process.execPath, [path.resolve(process.argv[1])]);
  }
} else {
  app.setAsDefaultProtocolClient("androidshield");
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1120,
    minHeight: 700,
    autoHideMenuBar: true,
    backgroundColor: "#050A17",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      zoomFactor: 1.0,
    },
  });
  mainWindow.maximize();
  mainWindow.webContents.on("did-finish-load", () => {
    try { mainWindow.webContents.setZoomFactor(1.0); } catch (_) {}
    lastAuthorizedSerial = null;
    lastNoDebugKey = null;
    setTimeout(() => runSingleUsbPoll(), 600);
  });

  if (process.env.NODE_ENV === "development") {
    mainWindow.loadURL("http://localhost:5173");
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => stopScrcpy());
}

ipcMain.handle("auth:google", async () => ({
  name: "Google User",
  email: "user@gmail.com",
  plan: "FREE",
  daysRemaining: 0,
  expiresAt: "-",
}));

ipcMain.handle("auth:email", async (_e, { name, email }) => ({
  name: name || email.split("@")[0],
  email,
  plan: "GOLD 180D",
  daysRemaining: 180,
  expiresAt: new Date(Date.now() + 180 * 86400000).toLocaleDateString("th-TH"),
}));

ipcMain.handle("license:bind", (_e, payload) => bindLicenseKey(payload));
ipcMain.handle("license:activate", (_e, payload) => licenseActivate(payload));
ipcMain.handle("admin:login", (_e, payload) => adminLogin(payload));
ipcMain.handle("admin:dashboard", () => adminGetDashboard());
ipcMain.handle("admin:generate-keys", (_e, payload) => adminGenerateKeys(payload));
ipcMain.handle("admin:create-user", (_e, payload) => adminCreateUser(payload));
ipcMain.handle("admin:update-user", (_e, payload) => adminUpdateUser(payload));
ipcMain.handle("admin:revoke-key", (_e, payload) => adminRevokeKey(payload));
ipcMain.handle("admin:save-settings", (_e, payload) => adminSaveSettings(payload));
ipcMain.handle("adb:db-stats", () => getDbStats());
ipcMain.handle("adb:list-devices", () => listDevices());
ipcMain.handle("adb:scan-all", (_e, serial) =>
  scanAllPackages(serial, (progress) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("scan-progress", progress);
    }
  })
);
ipcMain.handle("adb:pkg-detail", (_e, { serial, pkg }) => getPackageDetail(serial, pkg));
ipcMain.handle("adb:restart", () => restartAdb());
ipcMain.handle("adb:uninstall", (_e, { serial, pkg }) => uninstallPackage(serial, pkg));
ipcMain.handle("adb:clear-cache", (_e, serial) => clearCache(serial));
ipcMain.handle("adb:disable-dev-mode", (_e, serial) => disableDevMode(serial));
ipcMain.handle("adb:open-dev-settings", (_e, serial) => openDevSettingsOnPhone(serial));
ipcMain.handle("adb:detect-popup", (_e, serial) => detectActivePopupAdware(serial));
ipcMain.handle("adb:detect-launchers", (_e, serial) => detectRogueLaunchers(serial));
ipcMain.handle("adb:restore-launcher", (_e, { serial, component }) => restoreSystemLauncher(serial, component));
ipcMain.handle("adb:detect-usb-nodebug", () => detectConnectedUsbNoDebug());
ipcMain.handle("adb:hw-diag", (_e, serial) => getHardwareDiagnostics(serial));
ipcMain.handle("adb:reboot", (_e, { serial, mode }) => rebootDevice(serial, mode));
ipcMain.handle("adb:touch-test", (_e, { serial, enabled }) => toggleTouchTest(serial, enabled));
ipcMain.handle("adb:open-setting", (_e, { serial, action }) => openPhoneSetting(serial, action));
ipcMain.handle("adb:pick-install-apk", async (_e, serial) => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: "เลือกไฟล์ APK เพื่อติดตั้งลงมือถือ",
    filters: [{ name: "Android APK", extensions: ["apk"] }],
    properties: ["openFile"]
  });
  if (res.canceled || !res.filePaths || !res.filePaths[0]) return { canceled: true };
  return installApkFile(serial, res.filePaths[0]);
});

ipcMain.handle("adb:quick-scan", async (_e, { serial, includeSystem }) => {
  return scanAndDestroyMalware(serial, includeSystem, (progress) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("destroy-progress", progress);
    }
  });
});

ipcMain.on("scrcpy:sync-bounds", (_e, payload) => {
  try {
    if (payload && payload.serial && mainWindow && !mainWindow.isDestroyed()) {
      startScrcpy(payload.serial, mainWindow, payload.bounds);
    }
  } catch (_) {}
});
ipcMain.on("scrcpy:stop", () => stopScrcpy());

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  stopScrcpy();
  if (process.platform !== "darwin") app.quit();
});

let lastAuthorizedSerial = null;
let lastNoDebugKey = null;
let usbPollRunning = false;
let usbPollTimer = null;

async function runSingleUsbPoll() {
  if (usbPollRunning || !mainWindow || mainWindow.isDestroyed()) return;
  usbPollRunning = true;
  try {
    const devices = await listDevices();
    const usbDev = devices.find((d) => d.mode === "USB");
    if (usbDev && usbDev.serial !== lastAuthorizedSerial) {
      lastAuthorizedSerial = usbDev.serial;
      lastNoDebugKey = null;
      mainWindow.webContents.send("usb-debug-ready", usbDev);
    } else if (!usbDev) {
      if (lastAuthorizedSerial) {
        lastAuthorizedSerial = null;
        mainWindow.webContents.send("usb-disconnected");
      }
      const noDbg = await detectConnectedUsbNoDebug().catch(() => []);
      if (noDbg && noDbg.length > 0) {
        const d0 = noDbg[0];
        const key = `${d0.brand}|${d0.model}|${d0.vid}|${d0.pid}|${d0.serial}`;
        if (key !== lastNoDebugKey) {
          lastNoDebugKey = key;
          mainWindow.webContents.send("usb-nodebug-detected", d0);
        }
      } else if (lastNoDebugKey) {
        lastNoDebugKey = null;
        mainWindow.webContents.send("usb-nodebug-disconnected");
      }
    }
  } catch (_) {
  } finally {
    usbPollRunning = false;
  }
}

function startUsbDebugWatcher() {
  const tick = async () => {
    await runSingleUsbPoll();
    usbPollTimer = setTimeout(tick, 2200);
  };
  usbPollTimer = setTimeout(tick, 1000);
}

ipcMain.handle("adb:inspect-system-health", async (_e, serial) => {
  return await inspectSystemHealth(serial);
});
ipcMain.handle("adb:repair-system-files", async (_e, serial) => {
  return await repairSystemFiles(serial);
});
ipcMain.handle("adb:clean-browser-push", async (_e, serial) => {
  return await cleanBrowserPushAdware(serial);
});
ipcMain.handle("adb:factory-reset", async (_e, { serial, mode }) => {
  return await factoryResetDevice(serial, mode || "recovery");
});

app.whenReady().then(() => startUsbDebugWatcher());

