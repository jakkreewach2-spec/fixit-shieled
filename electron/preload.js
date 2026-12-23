const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  loginWithGoogle: () => ipcRenderer.invoke("auth:google"),
  authWithEmail: (payload) => ipcRenderer.invoke("auth:email", payload),
  bindLicenseKey: (payload) => ipcRenderer.invoke("license:bind", payload),
  licenseActivate: (payload) => ipcRenderer.invoke("license:activate", payload),
  adminLogin: (payload) => ipcRenderer.invoke("admin:login", payload),
  adminGetDashboard: () => ipcRenderer.invoke("admin:dashboard"),
  adminGenerateKeys: (payload) => ipcRenderer.invoke("admin:generate-keys", payload),
  adminCreateUser: (payload) => ipcRenderer.invoke("admin:create-user", payload),
  adminUpdateUser: (payload) => ipcRenderer.invoke("admin:update-user", payload),
  adminRevokeKey: (payload) => ipcRenderer.invoke("admin:revoke-key", payload),
  adminSaveSettings: (payload) => ipcRenderer.invoke("admin:save-settings", payload),
  getDbStats: () => ipcRenderer.invoke("adb:db-stats"),
  listDevicesFast: () => ipcRenderer.invoke("adb:list-devices-fast"),
  listDevices: () => ipcRenderer.invoke("adb:list-devices"),
  scanAllPackages: (serial) => ipcRenderer.invoke("adb:scan-all", serial),
  getPackageDetail: (payload) => ipcRenderer.invoke("adb:pkg-detail", payload),
  restartAdb: () => ipcRenderer.invoke("adb:restart"),
  startQuickScan: (payload) => ipcRenderer.invoke("adb:quick-scan", payload),
  uninstallPackage: (payload) => ipcRenderer.invoke("adb:uninstall", payload),
  clearCache: (serial) => ipcRenderer.invoke("adb:clear-cache", serial),
  disableDevMode: (serial) => ipcRenderer.invoke("adb:disable-dev-mode", serial),
  openDevSettingsOnPhone: (serial) => ipcRenderer.invoke("adb:open-dev-settings", serial),
  detectActivePopupAdware: (serial) => ipcRenderer.invoke("adb:detect-popup", serial),
  detectRogueLaunchers: (serial) => ipcRenderer.invoke("adb:detect-launchers", serial),
  restoreSystemLauncher: (payload) => ipcRenderer.invoke("adb:restore-launcher", payload),
  detectUsbNoDebug: () => ipcRenderer.invoke("adb:detect-usb-nodebug"),
  getHardwareDiagnostics: (serial) => ipcRenderer.invoke("adb:hw-diag", serial),
  rebootDevice: (payload) => ipcRenderer.invoke("adb:reboot", payload),
  toggleTouchTest: (payload) => ipcRenderer.invoke("adb:touch-test", payload),
  openPhoneSetting: (payload) => ipcRenderer.invoke("adb:open-setting", payload),
  pickAndInstallApk: (serial) => ipcRenderer.invoke("adb:pick-install-apk", serial),
  inspectSystemHealth: (serial) => ipcRenderer.invoke("adb:inspect-system-health", serial),
  repairSystemFiles: (serial) => ipcRenderer.invoke("adb:repair-system-files", serial),
  cleanBrowserPushAdware: (serial) => ipcRenderer.invoke("adb:clean-browser-push", serial),
  factoryResetDevice: (payload) => ipcRenderer.invoke("adb:factory-reset", payload),
  inspectMonthlyDebugStatus: (serial) => ipcRenderer.invoke("adb:monthly-debug-status", serial),
  pairWirelessAdb: (payload) => ipcRenderer.invoke("adb:pair-wireless", payload),
  connectWirelessAdb: (ipPort) => ipcRenderer.invoke("adb:connect-wireless", ipPort),
  discoverWirelessAdb: () => ipcRenderer.invoke("adb:discover-wireless"),
  autoConnectWirelessAdb: (preferredConnectIp) => ipcRenderer.invoke("adb:auto-connect-wireless", preferredConnectIp),
  pairAndConnectWirelessAdb: (payload) => ipcRenderer.invoke("adb:pair-and-connect-wireless", payload),
  getLocalLanInfo: () => ipcRenderer.invoke("net:get-lan-info"),
  probeLanEndpoint: (ipPort) => ipcRenderer.invoke("net:probe-endpoint", ipPort),
  autoConnectSavedProfiles: (profiles) => ipcRenderer.invoke("adb:auto-connect-profiles", profiles),
  getNoDebugBridgeStatus: () => ipcRenderer.invoke("bridge:status"),
  restartNoDebugBridge: () => ipcRenderer.invoke("bridge:restart"),
  onNoDebugBridgePaired: (cb) => {
    const h = (_e, dev) => cb(dev);
    ipcRenderer.on("nodebug-bridge-paired", h);
    return () => ipcRenderer.removeListener("nodebug-bridge-paired", h);
  },
  onNoDebugBridgeFiles: (cb) => {
    const h = (_e, payload) => cb(payload);
    ipcRenderer.on("nodebug-bridge-files", h);
    return () => ipcRenderer.removeListener("nodebug-bridge-files", h);
  },
  onNoDebugBridgeAdbIp: (cb) => {
    const h = (_e, payload) => cb(payload);
    ipcRenderer.on("nodebug-bridge-adb-ip", h);
    return () => ipcRenderer.removeListener("nodebug-bridge-adb-ip", h);
  },
  onNoDebugBridgeChecklist: (cb) => {
    const h = (_e, payload) => cb(payload);
    ipcRenderer.on("nodebug-bridge-checklist", h);
    return () => ipcRenderer.removeListener("nodebug-bridge-checklist", h);
  },
  startQrWirelessPairing: () => ipcRenderer.invoke("adb:qr-start"),
  pollQrWirelessPairing: () => ipcRenderer.invoke("adb:qr-poll"),
  stopQrWirelessPairing: () => ipcRenderer.invoke("adb:qr-stop"),
  checkAdbMdns: () => ipcRenderer.invoke("adb:mdns-check"),
  restartAdbMdns: (opts) => ipcRenderer.invoke("adb:mdns-restart", opts),
  autoRepairAndConnect: (payload) => ipcRenderer.invoke("adb:auto-repair-connect", payload),
  onConnDiagStep: (cb) => {
    const h = (_e, step) => cb(step);
    ipcRenderer.on("conn-diag-step", h);
    return () => ipcRenderer.removeListener("conn-diag-step", h);
  },
  getProgramWifiInfo: () => ipcRenderer.invoke("net:program-wifi-info"),
  startProgramHotspot: () => ipcRenderer.invoke("net:start-program-hotspot"),
  scanMtpStorageNoDebug: () => ipcRenderer.invoke("mtp:scan-malware"),
  deleteMtpFilesNoDebug: (targetIds) => ipcRenderer.invoke("mtp:delete-files", targetIds),
  syncScrcpyBounds: (payload) => ipcRenderer.send("scrcpy:sync-bounds", payload),
  stopScrcpy: () => ipcRenderer.send("scrcpy:stop"),
  onUsbDebugReady: (cb) => {
    const h = (_e, dev) => cb(dev);
    ipcRenderer.on("usb-debug-ready", h);
    return () => ipcRenderer.removeListener("usb-debug-ready", h);
  },
  onUsbMetaUpdated: (cb) => {
    const h = (_e, dev) => cb(dev);
    ipcRenderer.on("usb-meta-updated", h);
    return () => ipcRenderer.removeListener("usb-meta-updated", h);
  },
  onUsbNoDebugDetected: (cb) => {
    const h = (_e, dev) => cb(dev);
    ipcRenderer.on("usb-nodebug-detected", h);
    return () => ipcRenderer.removeListener("usb-nodebug-detected", h);
  },
  onUsbNoDebugDisconnected: (cb) => {
    const h = () => cb();
    ipcRenderer.on("usb-nodebug-disconnected", h);
    return () => ipcRenderer.removeListener("usb-nodebug-disconnected", h);
  },
  onUsbDisconnected: (cb) => {
    const h = () => cb();
    ipcRenderer.on("usb-disconnected", h);
    return () => ipcRenderer.removeListener("usb-disconnected", h);
  },
  onScanProgress: (callback) => {
    const handler = (_event, data) => callback(data);
    ipcRenderer.on("scan-progress", handler);
    return () => ipcRenderer.removeListener("scan-progress", handler);
  },
  onDestroyProgress: (callback) => {
    const handler = (_event, data) => callback(data);
    ipcRenderer.on("destroy-progress", handler);
    return () => ipcRenderer.removeListener("destroy-progress", handler);
  },
});

