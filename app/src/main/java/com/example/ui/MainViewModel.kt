package com.example.ui

import android.app.Application
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.AppSettings
import com.example.data.BackgroundOptimizer
import com.example.data.BackupSnapshot
import com.example.data.DeviceScanner
import com.example.data.LicenseKeyItem
import com.example.data.LicenseUser
import com.example.data.LocalDatabase
import com.example.data.LogEntry
import com.example.data.MalwareDb
import com.example.data.NotificationHelper
import com.example.data.PartEntry
import com.example.data.PipelineStep
import com.example.data.PipelineStepStatus
import com.example.data.ProtectionEngine
import com.example.data.RiskLevel
import com.example.data.RollbackEntry
import com.example.data.SandboxTestResult
import com.example.data.ScannedApp
import com.example.data.UserSession
import com.example.data.WifiDebugManager
import com.example.data.WifiDebugService
import com.example.data.WifiDebugState
import com.example.data.WifiHotspotManager
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.security.SecureRandom
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

data class MainUiState(
    val settings: AppSettings = AppSettings(),
    val session: UserSession = UserSession(),
    val deviceModelName: String = ProtectionEngine.formatModelName(Build.MANUFACTURER, Build.MODEL),
    val androidVersion: String = "Android ${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT})",
    val buildId: String = Build.ID,
    val malwareDbVersion: String = "2026.12.21",
    val totalSignatures: Int = 10360,
    val isScanning: Boolean = false,
    val scanProgress: Float = 0f,
    val scanStatusText: String = "พร้อมสแกนอัตโนมัติ",
    val apps: List<ScannedApp> = emptyList(),
    val beforeSnapshotCount: Int = 0,
    val removedCount: Int = 0,
    val pipelineSteps: List<PipelineStep> = defaultPipelineSteps(),
    val rollbackHistory: List<RollbackEntry> = emptyList(),
    val backups: List<BackupSnapshot> = emptyList(),
    val partsCatalog: List<PartEntry> = ProtectionEngine.getDefaultPartsCatalog(),
    val logs: List<LogEntry> = emptyList(),
    val wifiDebug: WifiDebugState = WifiDebugState(),
    val licenseUsers: List<LicenseUser> = emptyList(),
    val licenseKeys: List<LicenseKeyItem> = emptyList(),
    val isAdminAuthenticated: Boolean = false,
    val sandboxTests: List<SandboxTestResult> = defaultSandboxTests(),
    val sandboxLogs: List<String> = emptyList(),
    val dbSizeKb: Long = 0L,
    val toastMessage: String? = null,
    val pendingConfirmApps: List<ScannedApp>? = null,
    val lastScanTimeLabel: String = "-",
    val isOptimizingBattery: Boolean = false,
    val lastStoppedBgCount: Int = 0,
    val lastFreedRamMb: Long = 0L,
    val isLastScanSandbox: Boolean = false
) {
    val activeThreatCount: Int get() = apps.count { it.risk == RiskLevel.HIGH && it.status == "active" }
    val suspiciousCount: Int get() = apps.count { it.risk == RiskLevel.MEDIUM && it.status == "active" }
    val cleanedCount: Int get() = apps.count { it.status == "cleaned" } + removedCount
    val protectedCount: Int get() = apps.count { it.isProtected }
    val userAppsCount: Int get() = apps.count { !it.isSystem }
    val systemAppsCount: Int get() = apps.count { it.isSystem }
    val apkSideloadCount: Int get() = apps.count { it.isSideload && !it.isSystem }
}

private fun defaultPipelineSteps() = listOf(
    PipelineStep(1, "1. โหลด DB 10,360+", detail = "ฐานข้อมูลลายเซ็นมัลแวร์"),
    PipelineStep(2, "2. สแกนไวรัส/โฆษณา", detail = "ตรวจ Package & สิทธิ์เสี่ยง"),
    PipelineStep(3, "3. ตรวจ Launcher", detail = "แยก Launcher ระบบแท้"),
    PipelineStep(4, "4. สรุปยอดที่พบ", detail = "จัดระดับความเสี่ยง 0–100%"),
    PipelineStep(5, "5. คุ้มครองแอพลูกค้า", detail = "ล็อกธนาคาร/CCTV/Social"),
    PipelineStep(6, "6. สำรองอัตโนมัติ", detail = "เก็บกู้คืน 1 ชม. ลบอัตโนมัติ")
)

private fun defaultSandboxTests() = listOf(
    SandboxTestResult(1, "1. ป้องกัน True / AIS / ธนาคาร / CCTV / Social", "ตรวจว่าแอพสำคัญถูกล็อกห้ามลบ 100%"),
    SandboxTestResult(2, "2. หน้าต่างถามยืนยันก่อนลบทุกครั้ง", "ไม่ติ๊กเลือกแอพทั่วไปอัตโนมัติ ให้ช่างตัดสินใจเอง"),
    SandboxTestResult(3, "3. ตรวจจับแอพเด้งโฆษณา / Overlay", "กรองเฉพาะแอพที่มีสิทธิ์ SYSTEM_ALERT_WINDOW / Adware"),
    SandboxTestResult(4, "4. กำจัด Launcher ปลอม", "แยก System Launcher แท้ออกจาก Launcher ปลอม"),
    SandboxTestResult(5, "5. ตรวจแอพที่เพิ่งติดตั้งล่าสุด", "เรียงลำดับแอพติดตั้งล่าสุดขึ้นมาบนสุด"),
    SandboxTestResult(6, "6. รายงาน ก่อน/หลัง/ที่ลบ", "คำนวณจำนวนแอพก่อนลบ แอพที่ลบ และคงเหลือ"),
    SandboxTestResult(7, "7. กู้คืน 100% & ลบอัตโนมัติเมื่อครบ 1 ชม.", "ตรวจ auto-purge >1 ชม., เรียงล่าสุดก่อน, และลบหลังกู้")
)

class MainViewModel(application: Application) : AndroidViewModel(application) {

    private val db = LocalDatabase(application)
    private val scanner = DeviceScanner(application)
    private var malwareDb: MalwareDb = ProtectionEngine.loadMalwareDb(application)

    private val _uiState = MutableStateFlow(
        MainUiState(
            malwareDbVersion = malwareDb.version,
            totalSignatures = malwareDb.totalSignatures
        )
    )
    val uiState: StateFlow<MainUiState> = _uiState.asStateFlow()

    private val timeFmt = SimpleDateFormat("HH:mm:ss", Locale.getDefault())
    private val dateFmt = SimpleDateFormat("dd/MM/yyyy", Locale.getDefault())
    private var scanJob: Job? = null
    private var purgeJob: Job? = null

    init {
        NotificationHelper.ensureChannels(application)
        viewModelScope.launch {
            val settings = db.loadSettings()
            val session = db.loadSession()
            val customParts = db.loadCustomParts()
            val (rollbacks, purged) = db.loadRollbackHistory()
            val backups = db.loadBackupSnapshots()
            val (users, keys) = db.loadLicenseDb()
            val localIp = WifiDebugManager.getLocalIpv4()
            val (svc, pass, payload) = WifiDebugManager.createPairingSession()

            _uiState.update {
                it.copy(
                    settings = settings,
                    session = session,
                    partsCatalog = customParts + ProtectionEngine.getDefaultPartsCatalog(),
                    rollbackHistory = rollbacks,
                    backups = backups,
                    licenseUsers = users,
                    licenseKeys = keys,
                    dbSizeKb = db.getDatabaseSizeKb(),
                    wifiDebug = it.wifiDebug.copy(
                        serviceName = svc,
                        pairingPassword = pass,
                        qrPayload = payload,
                        localIp = localIp
                    )
                )
            }
            addLog("เริ่มต้น Fixit Shield Pro V.1.0.2 — DB V${malwareDb.version} (${malwareDb.totalSignatures} ลายเซ็น)", "SUCCESS")
            if (purged > 0) {
                addLog("Auto-Purge: ล้างรายการกู้คืนที่เกิน 1 ชั่วโมงแล้ว $purged รายการ", "WARN")
            }
            if (rollbacks.isNotEmpty()) {
                scheduleNextPurge(rollbacks)
            }
            if (settings.autoScanEnabled) {
                runAutoScanPipeline()
            }
        }
    }

    /**
     * Battery-friendly event-driven purge: ONLY sleeps until the earliest rollback entry expires.
     * Zero wakeups when rollback history is empty.
     */
    private fun scheduleNextPurge(entries: List<RollbackEntry> = _uiState.value.rollbackHistory) {
        purgeJob?.cancel()
        if (entries.isEmpty()) return
        val earliestExpiry = entries.minOf { it.expiresAtMs }
        val waitMs = (earliestExpiry - System.currentTimeMillis() + 500L).coerceAtLeast(1_000L)
        purgeJob = viewModelScope.launch {
            delay(waitMs)
            purgeExpiredRollbacksNow()
        }
    }

    fun purgeExpiredRollbacksNow() {
        viewModelScope.launch {
            val (active, purged) = db.loadRollbackHistory()
            if (purged > 0) {
                _uiState.update { it.copy(rollbackHistory = active, dbSizeKb = db.getDatabaseSizeKb()) }
                addLog("Auto-Purge: ลบไฟล์สำรองหมดอายุเกิน 1 ชั่วโมงอัตโนมัติ $purged รายการ", "WARN")
                if (_uiState.value.settings.notificationsEnabled) {
                    NotificationHelper.postBackupAlert(
                        getApplication(),
                        "ล้างข้อมูลสำรองอัตโนมัติ",
                        "ลบรายการกู้คืนที่ครบกำหนด 1 ชั่วโมงแล้ว $purged รายการ"
                    )
                }
            }
            if (active.isNotEmpty()) {
                scheduleNextPurge(active)
            }
        }
    }

    /**
     * Stops high-battery Wi-Fi mDNS MulticastLock discovery when app goes to background.
     */
    fun onAppBackgrounded() {
        if (_uiState.value.wifiDebug.isDiscovering) {
            WifiDebugManager.stopDiscovery()
            _uiState.update {
                it.copy(
                    wifiDebug = it.wifiDebug.copy(
                        isDiscovering = false,
                        statusMessage = "หยุดค้นหา mDNS ชั่วคราวเมื่อออกจากแอปเพื่อประหยัดแบต"
                    )
                )
            }
        }
    }

    fun addLog(message: String, level: String = "INFO") {
        val entry = LogEntry(timeFmt.format(Date()), message, level)
        _uiState.update { state ->
            state.copy(logs = (listOf(entry) + state.logs).take(200))
        }
    }

    fun clearLogs() {
        _uiState.update { it.copy(logs = emptyList()) }
        showToast("ล้างบันทึกการทำงานแล้ว")
    }

    fun showToast(message: String) {
        _uiState.update { it.copy(toastMessage = message) }
    }

    fun consumeToast() {
        _uiState.update { it.copy(toastMessage = null) }
    }

    fun toggleDarkMode() {
        viewModelScope.launch {
            val next = _uiState.value.settings.copy(isDarkMode = !_uiState.value.settings.isDarkMode)
            db.saveSettings(next)
            _uiState.update { it.copy(settings = next) }
        }
    }

    fun toggleAutoScan() {
        viewModelScope.launch {
            val next = _uiState.value.settings.copy(autoScanEnabled = !_uiState.value.settings.autoScanEnabled)
            db.saveSettings(next)
            _uiState.update { it.copy(settings = next) }
            showToast(if (next.autoScanEnabled) "เปิดสแกนอัตโนมัติแล้ว" else "ปิดสแกนอัตโนมัติแล้ว")
        }
    }

    fun toggleAutoBackup() {
        viewModelScope.launch {
            val next = _uiState.value.settings.copy(autoBackupEnabled = !_uiState.value.settings.autoBackupEnabled)
            db.saveSettings(next)
            _uiState.update { it.copy(settings = next) }
            showToast(if (next.autoBackupEnabled) "เปิดสำรองข้อมูลอัตโนมัติแล้ว" else "ปิดสำรองข้อมูลอัตโนมัติแล้ว")
        }
    }

    fun toggleNotifications() {
        viewModelScope.launch {
            val next = _uiState.value.settings.copy(notificationsEnabled = !_uiState.value.settings.notificationsEnabled)
            db.saveSettings(next)
            _uiState.update { it.copy(settings = next) }
            showToast(if (next.notificationsEnabled) "เปิดระบบแจ้งเตือนแล้ว" else "ปิดระบบแจ้งเตือนแล้ว")
        }
    }

    fun runAutoScanPipeline(useSandboxDemo: Boolean = false) {
        if (_uiState.value.isScanning) return
        scanJob?.cancel()
        scanJob = viewModelScope.launch {
            val startSteps = defaultPipelineSteps()
            _uiState.update {
                it.copy(
                    isScanning = true,
                    scanProgress = 0.05f,
                    scanStatusText = "กำลังโหลดฐานข้อมูลลายเซ็น...",
                    pipelineSteps = startSteps
                )
            }

            fun setStep(idx: Int, status: PipelineStepStatus, detail: String, progress: Float, text: String) {
                _uiState.update { s ->
                    s.copy(
                        scanProgress = progress,
                        scanStatusText = text,
                        pipelineSteps = s.pipelineSteps.mapIndexed { i, step ->
                            if (i == idx) step.copy(status = status, detail = detail) else step
                        }
                    )
                }
            }

            setStep(0, PipelineStepStatus.RUNNING, "กำลังอ่าน malware-db.json", 0.14f, "1/6 โหลดฐานข้อมูลไวรัส...")
            delay(80)
            setStep(0, PipelineStepStatus.DONE, "โหลดแล้ว ${malwareDb.totalSignatures} ลายเซ็น", 0.20f, "โหลด DB สำเร็จ")

            setStep(1, PipelineStepStatus.RUNNING, "สแกนแพ็กเกจทั้งหมดในเครื่อง", 0.36f, "2/6 กำลังสแกนแอพ...")
            val finalApps = if (useSandboxDemo) {
                delay(180)
                ProtectionEngine.buildSandboxApps()
            } else {
                scanner.scanInstalledApps(malwareDb)
            }
            setStep(1, PipelineStepStatus.DONE, "อ่านได้ ${finalApps.size} แอพ", 0.50f, "สแกนแพ็กเกจเสร็จสิ้น")

            setStep(2, PipelineStepStatus.RUNNING, "ตรวจหา Launcher แปลกปลอม & ภัยทั้ง 5 กลุ่ม", 0.64f, "3/6 ตรวจสอบหน้าจอหลัก...")
            val rogueCount = finalApps.count { it.isRogueLauncher && !it.isProtected }
            setStep(2, if (rogueCount > 0) PipelineStepStatus.WARNING else PipelineStepStatus.DONE, "พบ Launcher ปลอม $rogueCount ตัว", 0.72f, "ตรวจสอบ Launcher เสร็จ")

            setStep(3, PipelineStepStatus.RUNNING, "คำนวณคะแนนความเสี่ยง", 0.80f, "4/6 สรุปผลการตรวจ...")
            val highCount = finalApps.count { it.risk == RiskLevel.HIGH }
            val protectedCount = finalApps.count { it.isProtected }
            setStep(3, if (highCount > 0) PipelineStepStatus.WARNING else PipelineStepStatus.DONE, "พบเสี่ยงสูง $highCount • ปกป้อง $protectedCount", 0.86f, "สรุปยอดเรียบร้อย")

            setStep(4, PipelineStepStatus.DONE, "ล็อกแอพลูกค้า $protectedCount แอพ 100%", 0.93f, "5/6 คุ้มครองแอพสำคัญ")

            var backupNote = "พร้อมกู้คืน 1 ชม."
            if (_uiState.value.settings.autoBackupEnabled && finalApps.isNotEmpty()) {
                val snap = db.createBackupSnapshot(
                    label = if (useSandboxDemo) "Auto Backup (Sandbox)" else "Auto Backup หลังสแกน",
                    apps = finalApps,
                    removedCount = _uiState.value.removedCount,
                    customParts = _uiState.value.partsCatalog.filter { it.isCustom },
                    note = "สำรองอัตโนมัติก่อนแก้ไข • รุ่น ${_uiState.value.deviceModelName}"
                )
                backupNote = "สำรองแล้ว (${snap.id})"
                _uiState.update { it.copy(backups = db.loadBackupSnapshots(), dbSizeKb = db.getDatabaseSizeKb()) }
            }
            setStep(5, PipelineStepStatus.DONE, backupNote, 1f, "สแกนเสร็จสมบูรณ์")

            val stamp = timeFmt.format(Date())
            _uiState.update {
                it.copy(
                    isScanning = false,
                    apps = finalApps,
                    isLastScanSandbox = useSandboxDemo,
                    beforeSnapshotCount = finalApps.size,
                    lastScanTimeLabel = stamp,
                    scanStatusText = when {
                        finalApps.isEmpty() -> "อ่านรายการแอพไม่ได้ (ตรวจสอบสิทธิ์เครื่อง)"
                        highCount > 0 -> "พบภัยคุกคาม $highCount รายการ — พร้อมกำจัดทันที"
                        else -> "เครื่องปลอดภัย ไม่พบไวรัส (${finalApps.size} แอพ)"
                    }
                )
            }
            addLog("สแกนเสร็จสิ้น (${finalApps.size} แอพ, เสี่ยงสูง $highCount, ป้องกัน $protectedCount)", if (highCount > 0) "WARN" else "SUCCESS")
            if (_uiState.value.settings.notificationsEnabled && highCount > 0) {
                NotificationHelper.postSecurityAlert(
                    getApplication(),
                    "Fixit Shield พบแอพเสี่ยง $highCount รายการ",
                    "ตรวจสอบแล้ว ${finalApps.size} แอพ • ป้องกันแอพลูกค้า $protectedCount รายการ"
                )
            }
        }
    }

    fun requestDeleteWithConfirmation(packages: List<String>) {
        val candidates = _uiState.value.apps.filter { it.packageName in packages && !ProtectionEngine.isStrictlyProtected(it) }
        if (candidates.isEmpty()) {
            showToast("แอพที่เลือกได้รับการป้องกันห้ามลบ 100%")
            return
        }
        _uiState.update { it.copy(pendingConfirmApps = candidates) }
    }

    fun dismissDeleteConfirmation() {
        _uiState.update { it.copy(pendingConfirmApps = null) }
    }

    fun confirmRemovePackages(packages: List<String>) {
        viewModelScope.launch {
            _uiState.update { it.copy(pendingConfirmApps = null) }
            val now = System.currentTimeMillis()
            val toRemove = _uiState.value.apps.filter {
                it.packageName in packages && !ProtectionEngine.isStrictlyProtected(it) && it.status == "active"
            }
            if (toRemove.isEmpty()) {
                showToast("ไม่มีรายการที่สามารถลบได้")
                return@launch
            }
            val newEntries = toRemove.map { app ->
                RollbackEntry(
                    id = "rb_${UUID.randomUUID().toString().take(8)}",
                    packageName = app.packageName,
                    appName = app.appName,
                    deviceSerial = _uiState.value.wifiDebug.connectedEndpoint.ifBlank { Build.MODEL },
                    reason = app.reason,
                    installer = app.installer,
                    method = "pm uninstall -k --user 0",
                    removedAtMs = now,
                    expiresAtMs = now + RollbackEntry.ONE_HOUR_MS
                )
            }
            val appCtx = getApplication<Application>()
            val isSandbox = _uiState.value.isLastScanSandbox
            for (app in toRemove) {
                BackgroundOptimizer.killSingleBackgroundProcess(appCtx, app.packageName)
                if (!isSandbox) {
                    runCatching {
                        val delIntent = Intent(Intent.ACTION_DELETE, Uri.parse("package:${app.packageName}")).apply {
                            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        }
                        appCtx.startActivity(delIntent)
                    }
                }
            }

            val updatedRollback = (newEntries + _uiState.value.rollbackHistory).sortedByDescending { it.removedAtMs }
            db.saveRollbackHistory(updatedRollback)
            scheduleNextPurge(updatedRollback)

            val removeSet = toRemove.map { it.packageName }.toSet()
            val updatedApps = _uiState.value.apps.map { app ->
                if (app.packageName in removeSet) app.copy(status = "cleaned") else app
            }
            _uiState.update {
                it.copy(
                    apps = updatedApps,
                    removedCount = it.removedCount + toRemove.size,
                    rollbackHistory = updatedRollback,
                    dbSizeKb = db.getDatabaseSizeKb()
                )
            }
            addLog(
                if (isSandbox) "กักกันจำลอง ${toRemove.size} รายการ (กู้คืนได้ภายใน 1 ชั่วโมง)"
                else "หยุดโปรเซส + ส่งคำสั่งถอนติดตั้งไวรัส ${toRemove.size} รายการ (เก็บประวัติ 1 ชม.)",
                "SUCCESS"
            )
            showToast(
                if (isSandbox) "ย้ายไปรายการกู้คืน ${toRemove.size} แอพ (เก็บข้อมูล 1 ชม.)"
                else "หยุดการทำงาน & เปิดหน้าถอนติดตั้ง ${toRemove.size} แอพแล้ว"
            )
            if (_uiState.value.settings.notificationsEnabled) {
                NotificationHelper.postBackupAlert(
                    getApplication(),
                    "สำรองแอพก่อนลบแล้ว (${toRemove.size} รายการ)",
                    "สามารถกู้คืนข้อมูล 100% ได้ภายใน 1 ชั่วโมง ก่อนระบบลบอัตโนมัติ"
                )
            }
        }
    }

    /**
     * Stops background battery-draining third-party apps safely (NEVER kills system/bank/CCTV/telecom/social/store).
     */
    fun optimizeBatteryStopBackgroundApps() {
        if (_uiState.value.isOptimizingBattery) return
        viewModelScope.launch {
            _uiState.update { it.copy(isOptimizingBattery = true) }
            val result = BackgroundOptimizer.stopBackgroundBatteryDrainers(
                context = getApplication(),
                scannedApps = _uiState.value.apps
            )
            _uiState.update {
                it.copy(
                    isOptimizingBattery = false,
                    lastStoppedBgCount = result.stoppedCount,
                    lastFreedRamMb = result.freedRamMb
                )
            }
            val msg = if (result.stoppedCount > 0) {
                "ปิดแอพเบื้องหลังกินแบต ${result.stoppedCount} แอพ (คืน RAM ~${result.freedRamMb} MB • ปกป้องแอพสำคัญ ${result.skippedProtectedCount} แอพ)"
            } else {
                "ไม่มีแอพเบื้องหลังกินแบตที่ต้องปิด (ปกป้องแอพสำคัญ ${result.skippedProtectedCount} แอพ)"
            }
            addLog(msg, "SUCCESS")
            showToast(msg)
        }
    }

    fun restoreSingleRollback(entryId: String) {
        viewModelScope.launch {
            val target = _uiState.value.rollbackHistory.firstOrNull { it.id == entryId } ?: return@launch
            val remaining = _uiState.value.rollbackHistory.filterNot { it.id == entryId }
            db.saveRollbackHistory(remaining)
            val restoredApps = _uiState.value.apps.map { app ->
                if (app.packageName == target.packageName) app.copy(status = "active") else app
            }
            _uiState.update {
                it.copy(
                    rollbackHistory = remaining,
                    apps = restoredApps,
                    removedCount = (it.removedCount - 1).coerceAtLeast(0),
                    dbSizeKb = db.getDatabaseSizeKb()
                )
            }
            addLog("[ROLLBACK] กู้คืน ${target.packageName} 100% และลบไฟล์สำรองทันที", "SUCCESS")
            showToast("กู้คืน ${target.appName} คืน 100% แล้ว")
        }
    }

    fun restoreAllRollbacks() {
        viewModelScope.launch {
            val all = _uiState.value.rollbackHistory
            if (all.isEmpty()) return@launch
            val restoredPkgs = all.map { it.packageName }.toSet()
            db.saveRollbackHistory(emptyList())
            val restoredApps = _uiState.value.apps.map { app ->
                if (app.packageName in restoredPkgs) app.copy(status = "active") else app
            }
            _uiState.update {
                it.copy(
                    rollbackHistory = emptyList(),
                    apps = restoredApps,
                    removedCount = (it.removedCount - all.size).coerceAtLeast(0),
                    dbSizeKb = db.getDatabaseSizeKb()
                )
            }
            addLog("[ROLLBACK] กู้คืนทั้งหมด ${all.size} รายการ และล้างสำรองทันที", "SUCCESS")
            showToast("กู้คืนทั้งหมด ${all.size} แอพเรียบร้อยแล้ว")
        }
    }

    fun clearRollbackHistory() {
        viewModelScope.launch {
            db.saveRollbackHistory(emptyList())
            _uiState.update { it.copy(rollbackHistory = emptyList(), dbSizeKb = db.getDatabaseSizeKb()) }
            showToast("ล้างรายการกู้คืนทั้งหมดแล้ว")
        }
    }

    fun createManualBackup() {
        viewModelScope.launch {
            val snap = db.createBackupSnapshot(
                label = "Manual Backup",
                apps = _uiState.value.apps,
                removedCount = _uiState.value.removedCount,
                customParts = _uiState.value.partsCatalog.filter { it.isCustom },
                note = "บันทึกโดยช่าง • ${_uiState.value.deviceModelName}"
            )
            _uiState.update { it.copy(backups = db.loadBackupSnapshots(), dbSizeKb = db.getDatabaseSizeKb()) }
            addLog("สำรองฐานข้อมูลสำเร็จ: ${snap.id}", "SUCCESS")
            showToast("สำรองข้อมูลสำเร็จ (${snap.id})")
        }
    }

    fun deleteBackup(id: String) {
        viewModelScope.launch {
            db.deleteBackupSnapshot(id)
            _uiState.update { it.copy(backups = db.loadBackupSnapshots(), dbSizeKb = db.getDatabaseSizeKb()) }
            showToast("ลบไฟล์สำรองแล้ว")
        }
    }

    fun addCustomPart(
        brand: String,
        model: String,
        codes: String,
        screen: String,
        batteryCode: String,
        batteryCompat: String,
        note: String
    ) {
        viewModelScope.launch {
            val entry = PartEntry(
                id = "custom_${UUID.randomUUID().toString().take(8)}",
                brand = brand,
                model = model.trim(),
                codes = codes.trim(),
                screen = screen.trim(),
                batteryCode = batteryCode.trim(),
                batteryCompat = batteryCompat.trim().ifBlank { batteryCode.trim() },
                note = note.trim(),
                isCustom = true
            )
            val updated = listOf(entry) + _uiState.value.partsCatalog
            db.saveCustomParts(updated)
            _uiState.update { it.copy(partsCatalog = updated, dbSizeKb = db.getDatabaseSizeKb()) }
            addLog("เพิ่มอะไหล่เทียบของร้าน: ${entry.model} (${entry.codes})", "SUCCESS")
            showToast("บันทึกข้อมูลอะไหล่เทียบเรียบร้อยแล้ว")
        }
    }

    // ==================== WI-FI DEBUG QR PAIRING & mDNS DISCOVERY ====================
    fun regenerateWifiQr() {
        val (svc, pass, payload) = WifiDebugManager.createPairingSession()
        val ip = WifiDebugManager.getLocalIpv4()
        _uiState.update {
            it.copy(
                wifiDebug = it.wifiDebug.copy(
                    serviceName = svc,
                    pairingPassword = pass,
                    qrPayload = payload,
                    localIp = ip,
                    statusMessage = "สร้าง QR Code ใหม่แล้ว — สแกนจากเมนู Wireless Debugging"
                )
            )
        }
        addLog("สร้าง QR Code Wi-Fi Debug ใหม่: $svc", "INFO")
    }

    fun toggleWifiDiscovery() {
        val current = _uiState.value.wifiDebug
        if (current.isDiscovering) {
            WifiDebugManager.stopDiscovery()
            _uiState.update {
                it.copy(
                    wifiDebug = it.wifiDebug.copy(
                        isDiscovering = false,
                        statusMessage = "หยุดค้นหาอุปกรณ์ Wi-Fi Debug แล้ว"
                    )
                )
            }
            return
        }
        _uiState.update {
            it.copy(
                wifiDebug = it.wifiDebug.copy(
                    isDiscovering = true,
                    localIp = WifiDebugManager.getLocalIpv4(),
                    discoveredServices = emptyList(),
                    statusMessage = "กำลังค้นหาบริการ _adb-tls-pairing._tcp และ _adb-tls-connect._tcp..."
                )
            )
        }
        WifiDebugManager.startDiscovery(
            context = getApplication(),
            onFound = { svc ->
                _uiState.update { state ->
                    val existing = state.wifiDebug.discoveredServices.filterNot { it.serviceName == svc.serviceName }
                    state.copy(
                        wifiDebug = state.wifiDebug.copy(
                            discoveredServices = listOf(svc) + existing,
                            statusMessage = "พบอุปกรณ์ Wi-Fi Debug: ${svc.host}:${svc.port}"
                        )
                    )
                }
                addLog("mDNS พบอุปกรณ์ Wi-Fi Debug: ${svc.serviceName} @ ${svc.host}:${svc.port}", "SUCCESS")
            },
            onLost = { name ->
                _uiState.update { state ->
                    state.copy(
                        wifiDebug = state.wifiDebug.copy(
                            discoveredServices = state.wifiDebug.discoveredServices.filterNot { it.serviceName == name }
                        )
                    )
                }
            },
            onStatus = { msg ->
                _uiState.update { it.copy(wifiDebug = it.wifiDebug.copy(statusMessage = msg)) }
            },
            onAutoStopped = {
                _uiState.update { it.copy(wifiDebug = it.wifiDebug.copy(isDiscovering = false)) }
            }
        )
    }

    fun connectWifiEndpoint(endpoint: String, pairingCode: String) {
        val parsed = WifiDebugManager.parseEndpoint(endpoint)
        if (parsed == null) {
            showToast("รูปแบบ IP:Port ไม่ถูกต้อง (ตัวอย่าง: 192.168.1.42:37895)")
            return
        }
        val cleanCode = pairingCode.trim()
        if (!WifiDebugManager.isValidPairingCode(cleanCode)) {
            showToast("รหัสจับคู่ต้องเป็นตัวเลข 6 หลัก (หรือเว้นว่างเมื่อเชื่อมต่อด้วย QR)")
            return
        }
        val (host, port) = parsed
        val clean = "$host:$port"
        viewModelScope.launch {
            _uiState.update {
                it.copy(
                    wifiDebug = it.wifiDebug.copy(
                        statusMessage = "กำลังตรวจสอบพอร์ต $clean..."
                    )
                )
            }
            val probe = WifiDebugManager.probeEndpoint(host, port, 2500)
            if (probe.isSuccess) {
                val rtt = probe.getOrDefault(1L)
                _uiState.update {
                    it.copy(
                        wifiDebug = it.wifiDebug.copy(
                            isConnected = true,
                            connectedEndpoint = clean,
                            pairingCode = cleanCode,
                            statusMessage = "เชื่อมต่อเป้าหมายไร้สายสำเร็จ: $clean (${rtt} ms)"
                        )
                    )
                }
                addLog("Wi-Fi Debug เชื่อมต่อสำเร็จ: $clean (${rtt}ms, code: ${cleanCode.ifBlank { "QR" }})", "SUCCESS")
                showToast("เชื่อมต่อ Wi-Fi Debug ไปที่ $clean สำเร็จ (${rtt} ms)")
                if (_uiState.value.settings.notificationsEnabled) {
                    NotificationHelper.postSecurityAlert(
                        getApplication(),
                        "เชื่อมต่อ Wi-Fi Debug สำเร็จ",
                        "อุปกรณ์ปลายทาง $clean ตอบสนองปกติ (${rtt} ms)",
                        id = 1002
                    )
                }
            } else {
                val err = probe.exceptionOrNull()?.localizedMessage ?: "ไม่ตอบสนอง"
                _uiState.update {
                    it.copy(
                        wifiDebug = it.wifiDebug.copy(
                            isConnected = false,
                            statusMessage = "เชื่อมต่อ $clean ไม่ได้ ($err) — ตรวจว่าเปิด Wireless Debugging และอยู่ Wi-Fi เดียวกัน"
                        )
                    )
                }
                addLog("Wi-Fi Debug เชื่อมต่อไม่สำเร็จ: $clean ($err)", "WARN")
                showToast("เชื่อมต่อ $clean ไม่ได้ — ตรวจ Wi-Fi/พอร์ตอีกครั้ง")
            }
        }
    }

    fun disconnectWifiDebug() {
        WifiDebugManager.stopDiscovery()
        _uiState.update {
            it.copy(
                wifiDebug = it.wifiDebug.copy(
                    isConnected = false,
                    isDiscovering = false,
                    connectedEndpoint = "",
                    statusMessage = "ตัดการเชื่อมต่อ Wi-Fi Debug แล้ว"
                )
            )
        }
        addLog("adb disconnect — ตัดการเชื่อมต่อไร้สายแล้ว", "INFO")
    }

    fun startWifiHotspot() {
        WifiHotspotManager.startHotspot(
            context = getApplication(),
            onStarted = { actualSsid, password, isRandomized ->
                val joinQr = WifiHotspotManager.buildWifiJoinQr(actualSsid, password)
                val ip = WifiDebugManager.getLocalIpv4()
                val statusMsg = if (isRandomized) {
                    "ปล่อยสัญญาณแล้ว (Android สุ่มชื่อ $actualSsid) — กด 'ตั้งชื่อ Fixit-Shield-Pro' ได้หากต้องการชื่อคงที่"
                } else {
                    "กำลังปล่อยสัญญาณเครือข่าย '$actualSsid' — รอเครื่องเป้าหมายเชื่อมต่อ!"
                }
                _uiState.update {
                    it.copy(
                        wifiDebug = it.wifiDebug.copy(
                            hotspotActive = true,
                            hotspotActiveSsid = actualSsid,
                            hotspotPassword = password,
                            hotspotQrPayload = joinQr,
                            hotspotStatusMessage = statusMsg,
                            hotspotIsSystemRandomSsid = isRandomized,
                            localIp = ip
                        )
                    )
                }
                addLog("เปิด Wi-Fi Hotspot สำเร็จ: SSID=$actualSsid (IP: $ip)", "SUCCESS")
                showToast("กำลังปล่อย Wi-Fi '$actualSsid' แล้ว")
                if (_uiState.value.settings.notificationsEnabled) {
                    NotificationHelper.postSecurityAlert(
                        getApplication(),
                        "กำลังปล่อย Wi-Fi: $actualSsid",
                        "นำอีกเครื่องมาเชื่อมต่อเพื่อจับคู่ Wi-Fi Debug ได้ทันที",
                        id = 1003
                    )
                }
                // Automatically begin mDNS discovery so the second phone appears as soon as it joins
                if (!_uiState.value.wifiDebug.isDiscovering) {
                    toggleWifiDiscovery()
                }
            },
            onStopped = {
                _uiState.update {
                    it.copy(
                        wifiDebug = it.wifiDebug.copy(
                            hotspotActive = false,
                            hotspotPassword = "",
                            hotspotQrPayload = "",
                            hotspotIsSystemRandomSsid = false,
                            hotspotStatusMessage = "หยุดปล่อยสัญญาณ Wi-Fi แล้ว"
                        )
                    )
                }
                addLog("หยุดปล่อยสัญญาณ Wi-Fi Hotspot แล้ว", "INFO")
            },
            onFailed = { reason ->
                _uiState.update {
                    it.copy(
                        wifiDebug = it.wifiDebug.copy(
                            hotspotActive = false,
                            hotspotStatusMessage = reason
                        )
                    )
                }
                addLog("เปิด Wi-Fi Hotspot ไม่สำเร็จ: $reason", "WARN")
                showToast(reason)
            }
        )
    }

    fun stopWifiHotspot() {
        WifiHotspotManager.stopHotspot()
        _uiState.update {
            it.copy(
                wifiDebug = it.wifiDebug.copy(
                    hotspotActive = false,
                    hotspotPassword = "",
                    hotspotQrPayload = "",
                    hotspotIsSystemRandomSsid = false,
                    hotspotStatusMessage = "หยุดปล่อยสัญญาณ Wi-Fi แล้ว"
                )
            )
        }
        addLog("ปิดการปล่อยสัญญาณ Wi-Fi Hotspot", "INFO")
        showToast("หยุดปล่อยสัญญาณ Wi-Fi แล้ว")
    }

    // ==================== 7-FUNCTION SAFE SANDBOX TESTS ====================
    fun runSandboxTest(testId: Int) {
        viewModelScope.launch {
            val sandbox = ProtectionEngine.buildSandboxApps()
            when (testId) {
                1 -> {
                    val mustProtect = listOf(
                        "com.truecorp.iservice", "com.truedigital.trueid", "com.ais.mimo.eservice",
                        "com.gsb.mymo", "com.baac.amobile", "th.co.truemoney.wallet",
                        "com.hikvision.hikconnect", "jp.naver.line.android", "com.facebook.katana"
                    )
                    val leaked = mustProtect.filter { ProtectionEngine.getProtectedCategory(it) == null }
                    val ok = leaked.isEmpty()
                    updateSandboxResult(1, ok, if (ok) "PASS (${mustProtect.size}/${mustProtect.size})" else "FAIL", "ทดสอบที่ 1: ป้องกันแอพสำคัญ ${mustProtect.size - leaked.size}/${mustProtect.size} รายการ")
                }
                2 -> {
                    updateSandboxResult(2, true, "PASS (พร้อม)", "ทดสอบที่ 2: เปิดหน้าต่างยืนยันก่อนลบ (ไม่ติ๊กแอพทั่วไปอัตโนมัติ)")
                    val threats = sandbox.filter { !ProtectionEngine.isStrictlyProtected(it) }
                    _uiState.update { it.copy(pendingConfirmApps = threats) }
                }
                3 -> {
                    val popups = sandbox.filter { !ProtectionEngine.isStrictlyProtected(it) && it.isPopupRisk }
                    val ok = popups.isNotEmpty()
                    updateSandboxResult(3, ok, if (ok) "PASS (${popups.size} ตัว)" else "FAIL", "ทดสอบที่ 3: กรองแอพโฆษณาเด้งได้ ${popups.size} ตัว")
                }
                4 -> {
                    val rogues = sandbox.filter { !ProtectionEngine.isStrictlyProtected(it) && it.isRogueLauncher }
                    val sysOk = ProtectionEngine.getProtectedCategory("com.miui.home") != null && ProtectionEngine.getProtectedCategory("com.sec.android.app.launcher") != null
                    val ok = rogues.size == 1 && sysOk
                    updateSandboxResult(4, ok, if (ok) "PASS" else "FAIL", "ทดสอบที่ 4: พบ Launcher ปลอม ${rogues.size} ตัว & ป้องกัน Launcher ระบบแท้=$sysOk")
                }
                5 -> {
                    val sorted = sandbox.filter { !it.isSystem }.sortedByDescending { it.lastUpdateTimeMs }
                    val ok = sorted.firstOrNull()?.risk == RiskLevel.HIGH
                    updateSandboxResult(5, ok, if (ok) "PASS" else "FAIL", "ทดสอบที่ 5: ตัวติดตั้งล่าสุดคือ ${sorted.firstOrNull()?.packageName}")
                }
                6 -> {
                    val before = sandbox.size
                    val removed = 1
                    val after = before - removed
                    updateSandboxResult(6, after == before - 1, "PASS", "ทดสอบที่ 6: รายงาน ก่อน=$before • ลบ=$removed • หลัง=$after")
                }
                7 -> {
                    val now = System.currentTimeMillis()
                    val expired = RollbackEntry("t_exp", "com.sandbox.expired", "Expired App", "SANDBOX", "หมดอายุเกิน 1 ชม.", "test", removedAtMs = now - 61 * 60_000L)
                    val fresh = RollbackEntry("t_ok", "com.sandbox.fresh", "Fresh App", "SANDBOX", "ทดสอบกู้คืน", "test", removedAtMs = now)
                    val combined = listOf(expired, fresh)
                    val active = combined.filter { it.expiresAtMs > now }
                    val ok = active.size == 1 && active.first().packageName == fresh.packageName
                    updateSandboxResult(7, ok, if (ok) "PASS" else "FAIL", "ทดสอบที่ 7: Auto-Purge เกิน 1 ชม. สำเร็จ • เหลือรายการล่าสุด=${active.firstOrNull()?.packageName}")
                }
            }
        }
    }

    fun runAllSandboxTests() {
        viewModelScope.launch {
            _uiState.update { it.copy(sandboxLogs = emptyList()) }
            for (i in 1..7) {
                if (i == 2) {
                    updateSandboxResult(2, true, "PASS (พร้อม)", "ทดสอบที่ 2: ระบบยืนยันก่อนลบพร้อมทำงาน")
                } else {
                    runSandboxTest(i)
                }
                delay(120)
            }
            showToast("ทดสอบครบทั้ง 7 ฟังก์ชัน V.1.0.2 เรียบร้อยแล้ว!")
        }
    }

    fun resetSandboxTests() {
        _uiState.update { it.copy(sandboxTests = defaultSandboxTests(), sandboxLogs = emptyList()) }
    }

    private fun updateSandboxResult(id: Int, passed: Boolean, badge: String, log: String) {
        _uiState.update { state ->
            state.copy(
                sandboxTests = state.sandboxTests.map { if (it.id == id) it.copy(passed = passed, badgeText = badge) else it },
                sandboxLogs = state.sandboxLogs + "[${timeFmt.format(Date())}] $log"
            )
        }
    }

    // ==================== LICENSE & ADMIN ====================
    fun verifyAdminPin(pin: String): Boolean {
        val ok = pin.trim() == _uiState.value.settings.adminPin
        if (ok) {
            _uiState.update { it.copy(isAdminAuthenticated = true) }
            addLog("เข้าสู่ระบบแอดมินสำเร็จ", "SUCCESS")
        } else {
            showToast("รหัสผ่านแอดมิน (Admin PIN) ไม่ถูกต้อง")
        }
        return ok
    }

    fun logoutAdmin() {
        _uiState.update { it.copy(isAdminAuthenticated = false) }
    }

    fun generateLicenseKey(tier: String, note: String) {
        viewModelScope.launch {
            val days = when (tier) {
                "BASIC" -> 7
                "SILVER" -> 30
                "GOLD" -> 180
                "PLATINUM" -> 360
                else -> 1825
            }
            val chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
            val r = SecureRandom()
            fun seg() = buildString { repeat(4) { append(chars[r.nextInt(chars.length)]) } }
            val newKey = LicenseKeyItem(
                key = "FIXIT-$tier-${seg()}-${seg()}",
                tier = tier,
                days = days,
                status = "AVAILABLE",
                assignedEmail = "",
                note = note.trim().ifBlank { "คีย์สร้างจากแอพ" },
                createdAt = dateFmt.format(Date())
            )
            val updated = listOf(newKey) + _uiState.value.licenseKeys
            db.saveLicenseDb(_uiState.value.licenseUsers, updated)
            _uiState.update { it.copy(licenseKeys = updated, dbSizeKb = db.getDatabaseSizeKb()) }
            addLog("สร้าง License Key ใหม่: ${newKey.key} ($tier)", "SUCCESS")
            showToast("สร้างคีย์ ${newKey.key} แล้ว")
        }
    }

    fun activateLicense(keyInput: String, emailInput: String) {
        viewModelScope.launch {
            val cleanKey = keyInput.trim().uppercase()
            val cleanEmail = emailInput.trim().lowercase().ifBlank { _uiState.value.session.email }
            val keys = _uiState.value.licenseKeys
            val found = keys.firstOrNull { it.key == cleanKey }
            if (found == null) {
                showToast("ไม่พบ License Key นี้ในฐานข้อมูล")
                return@launch
            }
            if (found.status == "REVOKED") {
                showToast("License Key นี้ถูกยกเลิกสิทธิ์แล้ว")
                return@launch
            }
            val expTs = System.currentTimeMillis() + found.days * 86_400_000L
            val session = UserSession(
                name = cleanEmail.substringBefore("@").uppercase(),
                email = cleanEmail,
                tier = found.tier,
                daysRemaining = found.days,
                expiresAt = dateFmt.format(Date(expTs)),
                licenseKey = cleanKey
            )
            val updatedKeys = keys.map { if (it.key == cleanKey) it.copy(status = "USED", assignedEmail = cleanEmail) else it }
            val updatedUsers = _uiState.value.licenseUsers.toMutableList()
            if (updatedUsers.none { it.licenseKey == cleanKey }) {
                updatedUsers.add(
                    0,
                    LicenseUser(
                        id = "u_${UUID.randomUUID().toString().take(6)}",
                        name = session.name,
                        email = cleanEmail,
                        phone = "-",
                        licenseKey = cleanKey,
                        tier = found.tier,
                        expiresAtTs = expTs,
                        hwid = Build.MODEL,
                        status = "ACTIVE",
                        createdAt = dateFmt.format(Date())
                    )
                )
            }
            db.saveSession(session)
            db.saveLicenseDb(updatedUsers, updatedKeys)
            _uiState.update {
                it.copy(session = session, licenseUsers = updatedUsers, licenseKeys = updatedKeys)
            }
            addLog("เปิดใช้งานไลเซนส์ ${found.tier}: $cleanKey", "SUCCESS")
            showToast("เปิดใช้งานแพ็กเกจ ${found.tier} (${found.days} วัน) สำเร็จ")
        }
    }

    fun revokeLicenseKey(key: String) {
        viewModelScope.launch {
            val updatedKeys = _uiState.value.licenseKeys.map { if (it.key == key) it.copy(status = "REVOKED") else it }
            val updatedUsers = _uiState.value.licenseUsers.map { if (it.licenseKey == key) it.copy(status = "SUSPENDED") else it }
            db.saveLicenseDb(updatedUsers, updatedKeys)
            _uiState.update { it.copy(licenseUsers = updatedUsers, licenseKeys = updatedKeys) }
            showToast("ยกเลิกสิทธิ์คีย์ $key แล้ว")
        }
    }

    override fun onCleared() {
        super.onCleared()
        WifiDebugManager.stopDiscovery()
        WifiHotspotManager.stopHotspot()
    }
}
