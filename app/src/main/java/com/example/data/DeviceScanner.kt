package com.example.data

import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.os.Build
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class DeviceScanner(private val context: Context) {

    suspend fun scanInstalledApps(malwareDb: MalwareDb): List<ScannedApp> = withContext(Dispatchers.IO) {
        val pm = context.packageManager
        val packages = try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                pm.getInstalledPackages(PackageManager.PackageInfoFlags.of(PackageManager.GET_PERMISSIONS.toLong()))
            } else {
                @Suppress("DEPRECATION")
                pm.getInstalledPackages(PackageManager.GET_PERMISSIONS)
            }
        } catch (_: Exception) {
            emptyList()
        }

        val sevenDaysAgo = System.currentTimeMillis() - (7L * 24L * 60L * 60L * 1000L)
        val selfPkg = context.packageName

        packages.mapNotNull { pkgInfo ->
            val appInfo = pkgInfo.applicationInfo ?: return@mapNotNull null
            val pkgName = pkgInfo.packageName ?: return@mapNotNull null
            if (pkgName == selfPkg) return@mapNotNull null

            val label = try {
                pm.getApplicationLabel(appInfo).toString()
            } catch (_: Exception) {
                pkgName
            }
            val isSystem = (appInfo.flags and ApplicationInfo.FLAG_SYSTEM) != 0 ||
                (appInfo.flags and ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) != 0

            val installer = try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    pm.getInstallSourceInfo(pkgName).installingPackageName ?: ""
                } else {
                    @Suppress("DEPRECATION")
                    pm.getInstallerPackageName(pkgName) ?: ""
                }
            } catch (_: Exception) {
                ""
            }

            val officialStore = ProtectionEngine.isOfficialStore(installer)
            val protectedCat = ProtectionEngine.getProtectedCategory(pkgName, label)
            val requestedPerms = pkgInfo.requestedPermissions?.toList().orEmpty()
            val riskyPerms = requestedPerms.mapNotNull { p ->
                val short = p.substringAfterLast(".")
                if (short in malwareDb.highRiskPermissions.keys) short else null
            }

            val lowPkg = pkgName.lowercase()
            val exactReason = malwareDb.exactPackages[lowPkg]
            val inSig = lowPkg in malwareDb.signatureIndex
            val matchedKw = malwareDb.suspiciousKeywords.firstOrNull { lowPkg.contains(it) }
            val isRogueLauncher = !isSystem && malwareDb.rogueLauncherKeywords.any { lowPkg.contains(it) }
            val isHiddenIcon = !isSystem && pm.getLaunchIntentForPackage(pkgName) == null && !officialStore && protectedCat == null
            val isSideload = !isSystem && !officialStore && installer.isNotBlank() && installer != "system"
            val isRecentlyInstalled = !isSystem && pkgInfo.lastUpdateTime >= sevenDaysAgo

            val hasOverlay = "SYSTEM_ALERT_WINDOW" in riskyPerms
            val hasAccess = "BIND_ACCESSIBILITY_SERVICE" in riskyPerms
            val hasAdmin = "BIND_DEVICE_ADMIN" in riskyPerms

            val score = when {
                isSystem -> 0
                protectedCat != null -> 0
                exactReason != null -> 98
                inSig -> 94
                isRogueLauncher -> 95
                matchedKw != null -> 86
                else -> riskyPerms.sumOf { malwareDb.highRiskPermissions[it] ?: 0 }.coerceAtMost(75) +
                    if (isSideload && isHiddenIcon) 25 else if (isSideload) 15 else 0
            }.coerceIn(0, 100)

            val sourceType = when {
                isSystem -> AppSourceType.SYSTEM
                installer == "com.android.vending" -> AppSourceType.PLAY_STORE
                officialStore -> AppSourceType.OEM_STORE
                else -> AppSourceType.APK_SIDELOAD
            }

            val isProtected = isSystem || protectedCat != null || (officialStore && exactReason == null && !isRogueLauncher && matchedKw == null)
            val riskLevel = when {
                isSystem -> RiskLevel.SYSTEM
                isProtected -> RiskLevel.PROTECTED
                score >= 70 -> RiskLevel.HIGH
                score >= 25 -> RiskLevel.MEDIUM
                else -> RiskLevel.PROTECTED
            }

            val reason = when {
                isSystem -> "แอพระบบของตัวเครื่อง (ป้องกันห้ามลบ 100%)"
                protectedCat != null -> protectedCat.labelTh
                exactReason != null -> exactReason
                isRogueLauncher -> "Launcher แปลกปลอมนอกสโตร์ (ไม่กระทบแอพลูกค้า)"
                inSig -> "ตรงดัชนีลายเซ็นมัลแวร์ V${malwareDb.version}"
                matchedKw != null -> "พบคำค้นเสี่ยงโฆษณา/มัลแวร์ ($matchedKw)"
                officialStore -> "ติดตั้งจากร้านค้าทางการ (ปลอดภัย 100%)"
                isSideload && riskyPerms.isNotEmpty() -> "ไฟล์ APK นอกสโตร์และขอสิทธิ์เสี่ยง: ${riskyPerms.joinToString(", ")}"
                isSideload -> "ติดตั้งนอกสโตร์ (โปรดตรวจสอบก่อนลบ)"
                else -> "ไม่พบพฤติกรรมเสี่ยง"
            }

            ScannedApp(
                packageName = pkgName,
                appName = label,
                isSystem = isSystem,
                risk = riskLevel,
                riskPercent = score,
                sourceType = sourceType,
                installer = installer.ifBlank { if (isSystem) "system" else "unknown" },
                isSideload = isSideload,
                isOfficialStore = officialStore,
                confirmedAdware = riskLevel == RiskLevel.HIGH,
                isPopupRisk = hasOverlay || matchedKw?.contains("ad") == true,
                isRogueLauncher = isRogueLauncher,
                isHiddenIcon = isHiddenIcon,
                hasDeviceAdmin = hasAdmin || hasAccess,
                isProtected = isProtected,
                protectedCategory = protectedCat ?: if (officialStore) ProtectedCategory.OFFICIAL_STORE else null,
                reason = reason,
                perms = if (riskyPerms.isEmpty()) "-" else riskyPerms.joinToString(", "),
                versionName = pkgInfo.versionName ?: "1.0",
                installTimeMs = pkgInfo.firstInstallTime,
                lastUpdateTimeMs = pkgInfo.lastUpdateTime,
                isRecentlyInstalled = isRecentlyInstalled
            )
        }.sortedWith(
            compareBy<ScannedApp> {
                when (it.risk) {
                    RiskLevel.HIGH -> 0
                    RiskLevel.MEDIUM -> 1
                    RiskLevel.PROTECTED -> 2
                    RiskLevel.SYSTEM -> 3
                }
            }.thenByDescending { it.riskPercent }
                .thenBy { it.appName.lowercase() }
        )
    }
}
