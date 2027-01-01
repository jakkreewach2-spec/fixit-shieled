package com.example.data

import androidx.compose.runtime.Immutable

enum class RiskLevel { HIGH, MEDIUM, PROTECTED, SYSTEM }

enum class AppSourceType(val labelTh: String) {
    PLAY_STORE("Google Play Store"),
    OEM_STORE("ร้านค้าทางการ OS"),
    APK_SIDELOAD("ไฟล์ APK นอกสโตร์"),
    SYSTEM("แอพระบบ (System ROM)")
}

enum class ProtectedCategory(val labelTh: String) {
    BANK_WALLET("ธนาคาร / MyMo / ธ.ก.ส. / TrueMoney (ห้ามลบ 100%)"),
    TELECOM("ค่ายมือถือ True / AIS / dtac / 3BB (ห้ามลบ 100%)"),
    CCTV("กล้องวงจรปิด / CCTV (ห้ามลบ 100%)"),
    SOCIAL("โซเชียล / แชท (ห้ามลบ 100%)"),
    SYSTEM("แอพระบบ Android (ห้ามลบ 100%)"),
    OFFICIAL_STORE("โหลดจาก Play Store / OS Store (ห้ามลบ 100%)"),
    CUSTOMER_CORE("แอพหลักของลูกค้า (ห้ามลบ 100%)")
}

@Immutable
data class ScannedApp(
    val packageName: String,
    val appName: String,
    val isSystem: Boolean = false,
    val risk: RiskLevel = RiskLevel.PROTECTED,
    val riskPercent: Int = 0,
    val sourceType: AppSourceType = AppSourceType.PLAY_STORE,
    val installer: String = "com.android.vending",
    val isSideload: Boolean = false,
    val isOfficialStore: Boolean = true,
    val confirmedAdware: Boolean = false,
    val isPopupRisk: Boolean = false,
    val isRogueLauncher: Boolean = false,
    val isHiddenIcon: Boolean = false,
    val hasDeviceAdmin: Boolean = false,
    val isProtected: Boolean = true,
    val protectedCategory: ProtectedCategory? = null,
    val reason: String = "",
    val perms: String = "-",
    val versionName: String = "1.0",
    val installTimeMs: Long = System.currentTimeMillis(),
    val lastUpdateTimeMs: Long = System.currentTimeMillis(),
    val isRecentlyInstalled: Boolean = false,
    val status: String = "active", // active | cleaned
    val threatCategory: String = "",
    val threatCategoryLabel: String = ""
)

@Immutable
data class RollbackEntry(
    val id: String,
    val packageName: String,
    val appName: String,
    val deviceSerial: String,
    val reason: String,
    val installer: String,
    val method: String = "pm uninstall -k --user 0",
    val removedAtMs: Long,
    val expiresAtMs: Long = removedAtMs + ONE_HOUR_MS
) {
    companion object {
        const val ONE_HOUR_MS = 60L * 60L * 1000L
    }
}

@Immutable
data class BackupSnapshot(
    val id: String,
    val createdAtMs: Long,
    val label: String,
    val totalAppsCount: Int,
    val threatsFoundCount: Int,
    val removedCount: Int,
    val customPartsCount: Int,
    val note: String
)

@Immutable
data class PartEntry(
    val id: String,
    val brand: String,
    val model: String,
    val codes: String,
    val screen: String,
    val batteryCode: String,
    val batteryCompat: String,
    val note: String = "",
    val isCustom: Boolean = false
)

enum class PipelineStepStatus { PENDING, RUNNING, DONE, WARNING }

@Immutable
data class PipelineStep(
    val id: Int,
    val title: String,
    val status: PipelineStepStatus = PipelineStepStatus.PENDING,
    val detail: String = ""
)

@Immutable
data class LicenseUser(
    val id: String,
    val name: String,
    val email: String,
    val phone: String,
    val licenseKey: String,
    val tier: String,
    val expiresAtTs: Long,
    val hwid: String,
    val status: String, // ACTIVE | SUSPENDED | EXPIRED
    val createdAt: String
)

@Immutable
data class LicenseKeyItem(
    val key: String,
    val tier: String,
    val days: Int,
    val status: String, // AVAILABLE | USED | REVOKED
    val assignedEmail: String,
    val note: String,
    val createdAt: String
)

@Immutable
data class UserSession(
    val name: String = "FIXIT SHOP DEV",
    val email: String = "fixit.shop@gmail.com",
    val tier: String = "ROYAL",
    val daysRemaining: Int = 800,
    val expiresAt: String = "17/01/2029",
    val licenseKey: String = "FIXIT-ROYAL-2026-OWNER"
)

@Immutable
data class WifiDebugService(
    val serviceName: String,
    val host: String,
    val port: Int,
    val serviceType: String
)

@Immutable
data class WifiDebugState(
    val isDiscovering: Boolean = false,
    val isConnected: Boolean = false,
    val serviceName: String = "ADB_WIFI_FixitShield",
    val pairingCode: String = "",
    val pairingPassword: String = "",
    val connectedEndpoint: String = "",
    val localIp: String = "-",
    val qrPayload: String = "",
    val discoveredServices: List<WifiDebugService> = emptyList(),
    val statusMessage: String = "พร้อมสร้าง QR Code สำหรับจับคู่ Wi-Fi Debugging",
    val hotspotActive: Boolean = false,
    val hotspotDesiredSsid: String = "Fixit-Shield-Pro",
    val hotspotActiveSsid: String = "Fixit-Shield-Pro",
    val hotspotPassword: String = "",
    val hotspotQrPayload: String = "",
    val hotspotStatusMessage: String = "แตะ 'เริ่มปล่อย Wi-Fi' เพื่อสร้างเครือข่ายให้เครื่องเป้าหมายเชื่อมต่อ",
    val hotspotIsSystemRandomSsid: Boolean = false
)

@Immutable
data class LogEntry(
    val time: String,
    val message: String,
    val level: String = "INFO" // INFO | SUCCESS | WARN | ERROR
)

@Immutable
data class SandboxTestResult(
    val id: Int,
    val title: String,
    val description: String,
    val passed: Boolean? = null,
    val badgeText: String = "รอทดสอบ"
)

data class AppSettings(
    val isDarkMode: Boolean = true,
    val autoScanEnabled: Boolean = true,
    val autoBackupEnabled: Boolean = true,
    val notificationsEnabled: Boolean = true,
    val adminPin: String = "FIXIT-2026",
    val downloadUrl: String = "https://github.com/fixit-shop/fixit-shield-pro/releases/latest"
)
