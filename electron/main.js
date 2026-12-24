const { app, BrowserWindow, ipcMain, shell, dialog } = require("electron");
const path = require("path");
const {
  getDbStats,
  warmUpAdb,
  listDevicesFast,
  listDevices,
  getDeviceMeta,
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
  cleanBrowserPushAdware,
  inspectMonthlyDebugStatus,
  pairWirelessAdb,
  connectWirelessAdb,
  discoverWirelessAdb,
  autoConnectWirelessAdb,
  pairAndConnectWirelessAdb,
  startQrWirelessPairing,
  pollQrWirelessPairing,
  stopQrWirelessPairing,
  checkAdbMdns,
  restartAdbMdns,
  autoRepairAndConnect,
  getProgramWifiInfo,
  createProgramWifiHotspot,
  getLocalLanInfo,
  probeLanEndpoint,
  connectSavedProfilesAuto,
  isValidIpPort,
  classifyMtpFile,
  scanMtpStorageNoDebug,
  deleteMtpFilesNoDebug
} = require("./adbEngine");
const { startNoDebugBridge, getNoDebugBridgeStatus, stopNoDebugBridge } = require("./noDebugBridge");
const { startScrcpy, stopScrcpy } = require("./scrcpyEmbed");
const { bindLicenseKey, licenseActivate, adminLogin, adminGetDashboard, adminGenerateKeys, adminCreateUser, adminUpdateUser, adminRevokeKey, adminSaveSettings } = require("./licenseService");

app.commandLine.appendSwitch("high-dpi-support", "1");
app.commandLine.appendSwitch("enable-font-antialiasing");

let mainWindow;

process.on("uncaughtException", (err) => {
  try { console.error("Main uncaughtException:", err); } catch (_) {}
});
process.on("unhandledRejection", (reason) => {
  try { console.error("Main unhandledRejection:", reason); } catch (_) {}
});

try {
  if (process.defaultApp) {
    if (process.argv.length >= 2) {
      app.setAsDefaultProtocolClient("androidshield", process.execPath, [path.resolve(process.argv[1])]);
    }
  } else {
    app.setAsDefaultProtocolClient("androidshield");
  }
} catch (_) {}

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
    setTimeout(() => {
      runFastAdbPoll();
      setTimeout(() => runNoDebugUsbPoll(), 150);
    }, 150);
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
ipcMain.handle("adb:list-devices-fast", () => listDevicesFast());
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

function initBridge() {
  return startNoDebugBridge({
    getLocalLanInfo,
    classifyMtpFile,
    isValidIpPort,
    onPaired: (dev) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send("nodebug-bridge-paired", dev);
      }
    },
    onFileChecked: (payload) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send("nodebug-bridge-files", payload);
      }
    },
    onAdbIpReported: (payload) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send("nodebug-bridge-adb-ip", payload);
      }
    },
    onChecklistUpdated: (payload) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send("nodebug-bridge-checklist", payload);
      }
    }
  }).catch(() => ({ running: false }));
}

app.whenReady().then(async () => {
  warmUpAdb();
  await initBridge();
  createWindow();
  startUsbDebugWatcher();
});
app.on("window-all-closed", () => {
  if (adbPollTimer) clearTimeout(adbPollTimer);
  if (noDebugPollTimer) clearTimeout(noDebugPollTimer);
  stopNoDebugBridge();
  stopScrcpy();
  if (process.platform !== "darwin") app.quit();
});

let lastAuthorizedSerial = null;
let lastNoDebugKey = null;
let adbPollRunning = false;
let noDebugPollRunning = false;
let adbPollTimer = null;
let noDebugPollTimer = null;

// FAST NON-BLOCKING ADB POLL (~40ms per check, runs every 400ms — NEVER blocked by PowerShell)
async function runFastAdbPoll() {
  if (adbPollRunning || !mainWindow || mainWindow.isDestroyed()) return;
  adbPollRunning = true;
  try {
    const devices = await listDevicesFast();
    const usbDev = devices.find((d) => d.mode === "USB") || devices[0];
    if (usbDev && usbDev.serial !== lastAuthorizedSerial) {
      lastAuthorizedSerial = usbDev.serial;
      lastNoDebugKey = null;
      // 1) Emit immediately (< 0.4s) so the action popup & workspace open right away!
      mainWindow.webContents.send("usb-debug-ready", usbDev);
      // 2) Enrich full marketing name, Android version & package count asynchronously in background
      const targetSerial = usbDev.serial;
      getDeviceMeta(targetSerial, usbDev.rawModel)
        .then((fullMeta) => {
          if (
            lastAuthorizedSerial === targetSerial &&
            mainWindow &&
            !mainWindow.isDestroyed()
          ) {
            mainWindow.webContents.send("usb-meta-updated", {
              serial: targetSerial,
              mode: usbDev.mode,
              ...fullMeta,
            });
          }
        })
        .catch(() => {});
    } else if (!usbDev && lastAuthorizedSerial) {
      lastAuthorizedSerial = null;
      mainWindow.webContents.send("usb-disconnected");
    }
  } catch (_) {
  } finally {
    adbPollRunning = false;
  }
}

// INDEPENDENT BACKGROUND NO-DEBUG / MTP / AT-MODEM WATCHER (skipped while ADB is connected)
async function runNoDebugUsbPoll() {
  if (noDebugPollRunning || lastAuthorizedSerial || !mainWindow || mainWindow.isDestroyed()) return;
  noDebugPollRunning = true;
  try {
    const noDbg = await detectConnectedUsbNoDebug().catch(() => []);
    if (lastAuthorizedSerial || !mainWindow || mainWindow.isDestroyed()) return;
    if (noDbg && noDbg.length > 0) {
      const d0 = noDbg[0];
      const key = `${d0.brand}|${d0.model}|${d0.vid}|${d0.pid}|${d0.serial}|${d0.mode || ""}|${d0.sourceMethod || ""}`;
      if (key !== lastNoDebugKey) {
        lastNoDebugKey = key;
        mainWindow.webContents.send("usb-nodebug-detected", d0);
      }
    } else if (lastNoDebugKey) {
      lastNoDebugKey = null;
      mainWindow.webContents.send("usb-nodebug-disconnected");
    }
  } catch (_) {
  } finally {
    noDebugPollRunning = false;
  }
}

function startUsbDebugWatcher() {
  const adbTick = async () => {
    await runFastAdbPoll();
    adbPollTimer = setTimeout(adbTick, 400);
  };
  const noDebugTick = async () => {
    await runNoDebugUsbPoll();
    noDebugPollTimer = setTimeout(noDebugTick, 900);
  };
  adbPollTimer = setTimeout(adbTick, 200);
  noDebugPollTimer = setTimeout(noDebugTick, 300);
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
ipcMain.handle("adb:monthly-debug-status", async (_e, serial) => {
  return await inspectMonthlyDebugStatus(serial);
});
ipcMain.handle("adb:pair-wireless", async (_e, { ipPort, pairingCode }) => {
  return await pairWirelessAdb(ipPort, pairingCode);
});
ipcMain.handle("adb:connect-wireless", async (_e, ipPort) => {
  const res = await connectWirelessAdb(ipPort);
  if (res && res.ok) {
    setTimeout(() => runFastAdbPoll(), 250);
  }
  return res;
});
ipcMain.handle("adb:discover-wireless", async () => {
  return await discoverWirelessAdb();
});
ipcMain.handle("adb:auto-connect-wireless", async (_e, preferredConnectIp) => {
  const res = await autoConnectWirelessAdb(preferredConnectIp);
  if (res && res.ok && res.connected) {
    setTimeout(() => runFastAdbPoll(), 200);
  }
  return res;
});
ipcMain.handle("adb:pair-and-connect-wireless", async (_e, { pairIpPort, pairingCode, connectIpPort }) => {
  const res = await pairAndConnectWirelessAdb(pairIpPort, pairingCode, connectIpPort);
  if (res && res.ok && res.connected) {
    setTimeout(() => runFastAdbPoll(), 200);
  }
  return res;
});
ipcMain.handle("mtp:scan-malware", async () => {
  return await scanMtpStorageNoDebug();
});
ipcMain.handle("mtp:delete-files", async (_e, targetIds) => {
  return await deleteMtpFilesNoDebug(targetIds);
});
ipcMain.handle("net:get-lan-info", async () => {
  return getLocalLanInfo();
});
ipcMain.handle("net:probe-endpoint", async (_e, ipPort) => {
  return await probeLanEndpoint(ipPort, 1800);
});
ipcMain.handle("adb:auto-connect-profiles", async (_e, profiles) => {
  const res = await connectSavedProfilesAuto(profiles);
  if (res && res.ok && res.connected) {
    setTimeout(() => runFastAdbPoll(), 200);
  }
  return res;
});
ipcMain.handle("bridge:status", async () => {
  return getNoDebugBridgeStatus();
});
ipcMain.handle("bridge:restart", async () => {
  return await initBridge();
});
ipcMain.handle("adb:qr-start", async () => {
  return await startQrWirelessPairing();
});
ipcMain.handle("adb:qr-poll", async () => {
  const res = await pollQrWirelessPairing();
  if (res && res.ok && res.status === "connected") {
    setTimeout(() => runFastAdbPoll(), 200);
  }
  return res;
});
ipcMain.handle("adb:qr-stop", async () => {
  return stopQrWirelessPairing();
});
ipcMain.handle("adb:mdns-check", async () => {
  return await checkAdbMdns();
});
ipcMain.handle("adb:mdns-restart", async (_e, opts) => {
  return await restartAdbMdns(opts || {});
});
ipcMain.handle("adb:auto-repair-connect", async (_e, payload) => {
  const res = await autoRepairAndConnect({
    profiles: (payload && payload.profiles) || [],
    bridgeStatus: getNoDebugBridgeStatus(),
    ensureBridge: async () => await initBridge(),
    onStep: (step) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send("conn-diag-step", step);
      }
    }
  });
  if (res && res.connected) {
    setTimeout(() => runFastAdbPoll(), 200);
  }
  return res;
});
ipcMain.handle("net:program-wifi-info", async () => {
  return await getProgramWifiInfo();
});
ipcMain.handle("net:start-program-hotspot", async () => {
  return await createProgramWifiHotspot();
});
