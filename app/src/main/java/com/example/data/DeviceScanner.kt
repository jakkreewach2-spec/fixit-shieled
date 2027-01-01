package com.example.data

import android.accessibilityservice.AccessibilityServiceInfo
import android.app.admin.DevicePolicyManager
import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.os.Build
import android.view.accessibility.AccessibilityManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * V1.0.2 High-Accuracy Local Device Scanner (matching Fixit-Shield-Pro V1.9 / V3.8 5-Threat Classifier).
 * - Checks real enabled Accessibility services & active Device Admin apps on the device.
 * - Classifies ROGUE_LAUNCHER, POPUP_ADWARE, SPYWARE_ADWARE, BROWSER_HIJACKER, MALVERTISING.
 * - HARD-LOCKS system apps, banks, wallets, CCTV, telecom, social, Play Store / OEM Store apps,
 *   and benign user-installed APKs (NEVER falsely flags or deletes customer apps).
 */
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

        // Real runtime checks: currently active Accessibility Services & Device Admins
        val enabledAccessibilityPkgs = runCatching {
            val am = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as? AccessibilityManager
            am?.getEnabledAccessibilityServiceList(AccessibilityServiceInfo.FEEDBACK_ALL_MASK)
                ?.mapNotNull { it.resolveInfo?.serviceInfo?.packageName }
                ?.toSet()
                .orEmpty()
        }.getOrDefault(emptySet())

        val activeDeviceAdminPkgs = runCatching {
            val dpm = context.getSystemService(Context.DEVICE_POLICY_SERVICE) as? DevicePolicyManager
            dpm?.activeAdmins?.map { it.packageName }?.toSet().orEmpty()
        }.getOrDefault(emptySet())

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
            val sourceType = when {
                isSystem -> AppSourceType.SYSTEM
                installer == "com.android.vending" -> AppSourceType.PLAY_STORE
                officialStore -> AppSourceType.OEM_STORE
                else -> AppSourceType.APK_SIDELOAD
            }

            // HARD LOCK 1 & 2: System apps, protected categories (bank/CCTV/telecom/social/core),
            // and ALL apps installed from Play Store / Official OEM Stores are ALWAYS protected 100%.
            if (isSystem || protectedCat != null || officialStore) {
                return@mapNotNull ScannedApp(
                    packageName = pkgName,
                    appName = label,
                    isSystem = isSystem,
                    risk = if (isSystem) RiskLevel.SYSTEM else RiskLevel.PROTECTED,
                    riskPercent = 0,
                    sourceType = sourceType,
                    installer = installer.ifBlank { if (isSystem) "system" else "unknown" },
                    isSideload = false,
                    isOfficialStore = officialStore,
                    confirmedAdware = false,
                    isPopupRisk = false,
                    isRogueLauncher = false,
                    isHiddenIcon = false,
                    hasDeviceAdmin = false,
                    isProtected = true,
                    protectedCategory = protectedCat ?: if (isSystem) ProtectedCategory.SYSTEM else ProtectedCategory.OFFICIAL_STORE,
                    reason = when {
                        isSystem -> "แอพระบบของตัวเครื่อง (ป้องกันห้ามลบ 100%)"
                        protectedCat != null -> protectedCat.labelTh
                        else -> "ติดตั้งจากร้านค้าทางการ (ป้องกันห้ามลบ 100%)"
                    },
                    perms = "-",
                    versionName = pkgInfo.versionName ?: "1.0",
                    installTimeMs = pkgInfo.firstInstallTime,
                    lastUpdateTimeMs = pkgInfo.lastUpdateTime,
                    isRecentlyInstalled = !isSystem && pkgInfo.lastUpdateTime >= sevenDaysAgo
                )
            }

            val exactReason = malwareDb.exactPackages[lowPkg]
            val inSig = lowPkg in malwareDb.signatureIndex
            val matchedKw = malwareDb.suspiciousKeywords.firstOrNull { lowPkg.contains(it) }
            val isRogueLauncher = malwareDb.rogueLauncherKeywords.any { lowPkg.contains(it) }
            val isBrowserHijacker = ProtectionEngine.HIJACKER_KWS.any { lowPkg.contains(it) }
            val isMalvertisingKw = ProtectionEngine.MALVERTISING_KWS.any { lowPkg.contains(it) }
            val isSpywareKw = ProtectionEngine.SPYWARE_KWS.any { lowPkg.contains(it) }

            val hasOverlay = "SYSTEM_ALERT_WINDOW" in riskyPerms
            val hasAccessPerm = "BIND_ACCESSIBILITY_SERVICE" in riskyPerms
            val hasAdminPerm = "BIND_DEVICE_ADMIN" in riskyPerms
            val hasReqInstall = "REQUEST_INSTALL_PACKAGES" in riskyPerms
            val hasActiveAccess = pkgName in enabledAccessibilityPkgs
            val hasActiveAdmin = pkgName in activeDeviceAdminPkgs

            val isSideload = installer.isNotBlank() && installer != "system"
            val isHiddenIcon = pm.getLaunchIntentForPackage(pkgName) == null && isSideload
            val isRecentlyInstalled = pkgInfo.lastUpdateTime >= sevenDaysAgo

            val isStealthAdware = isHiddenIcon && (hasOverlay || hasActiveAccess || hasActiveAdmin || hasAdminPerm)
            val isSpyware = hasActiveAdmin || isSpywareKw ||
                (hasActiveAccess && (isHiddenIcon || matchedKw != null || exactReason != null || inSig))
            val isMalvertising = isMalvertisingKw ||
                (hasReqInstall && (isHiddenIcon || matchedKw != null || exactReason != null || inSig))
            val isPopupAdware = isRogueLauncher || isStealthAdware || exactReason != null || inSig || matchedKw != null

            val isConfirmedThreat = isPopupAdware || isMalvertising || isBrowserHijacker || isSpyware

            var score = 0
            if (exactReason != null) score += 98
            else if (inSig) score += 94
            if (isRogueLauncher) score += 92
            if (matchedKw != null && exactReason == null) score += 82
            if (isStealthAdware) score += 90
            if (hasActiveAccess) score += 88
            if (hasActiveAdmin) score += 85
            if (isBrowserHijacker || isMalvertisingKw || isSpywareKw) score += 84
            if (score == 0) {
                score = riskyPerms.sumOf { malwareDb.highRiskPermissions[it] ?: 0 }.coerceAtMost(60) +
                    if (isSideload && isHiddenIcon) 20 else if (isSideload) 10 else 0
            }
            score = score.coerceIn(0, 100)

            val (threatCat, threatCatLabel) = when {
                !isConfirmedThreat -> "" to ""
                isRogueLauncher -> "ROGUE_LAUNCHER" to "Launcher ปลอม (ไม่กระทบแอพลูกค้า)"
                isPopupAdware -> "POPUP_ADWARE" to "แอพเด้งโฆษณา / แจ้งเตือนบังหน้าจอ"
                isSpyware -> "SPYWARE_ADWARE" to "แอดแวร์แฝงสปายแวร์ (ดักสิทธิ์ระบบ)"
                isBrowserHijacker -> "BROWSER_HIJACKER" to "เบราว์เซอร์ไฮแจ็กเกอร์ (เด้งโฆษณา)"
                isMalvertising -> "MALVERTISING" to "มัลแวร์ที่มากับโฆษณา (ดรอปเปอร์)"
                else -> "POPUP_ADWARE" to "แอพเสี่ยงโฆษณา"
            }

            // Benign sideloaded user APKs stay protected from auto-delete (MEDIUM / manual review only)
            val riskLevel = when {
                isConfirmedThreat -> RiskLevel.HIGH
                score >= 30 && isSideload -> RiskLevel.MEDIUM
                else -> RiskLevel.PROTECTED
            }

            val reason = when {
                exactReason != null -> exactReason
                isRogueLauncher -> "Launcher แปลกปลอมนอกสโตร์ (ไม่กระทบแอพลูกค้า)"
                inSig -> "ตรงดัชนีลายเซ็นมัลแวร์ V${malwareDb.version}"
                isStealthAdware -> "ซ่อนไอคอนและขอสิทธิ์ซ้อนทับ/ควบคุมหน้าจอ (Adware แฝง)"
                hasActiveAdmin -> "ถือสิทธิ์ Device Admin ป้องกันการลบ"
                hasActiveAccess -> "เปิดสิทธิ์ Accessibility ควบคุมหน้าจอเบื้องหลัง"
                isSpywareKw -> "ตรงคำค้นสปายแวร์/ดักข้อมูล"
                isBrowserHijacker -> "ตรงคำค้นไฮแจ็กเบราว์เซอร์/เปลี่ยนหน้าเว็บ"
                isMalvertisingKw -> "ตรงคำค้นมัลแวร์แฝงโฆษณา/ตัวติดตั้งแอบแฝง"
                matchedKw != null -> "พบคำค้นเสี่ยงโฆษณา/มัลแวร์ ($matchedKw)"
                isSideload && riskyPerms.isNotEmpty() -> "ไฟล์ APK นอกสโตร์และขอสิทธิ์: ${riskyPerms.joinToString(", ")} (ตรวจสอบก่อนลบ)"
                isSideload -> "ติดตั้งนอกสโตร์ (แอพผู้ใช้ทั่วไป — ไม่ลบอัตโนมัติ)"
                else -> "ไม่พบพฤติกรรมเสี่ยง"
            }

            val activePermTags = buildList {
                addAll(riskyPerms)
                if (hasActiveAccess && "ACTIVE_ACCESSIBILITY" !in this) add("ACTIVE_ACCESSIBILITY")
                if (hasActiveAdmin && "ACTIVE_DEVICE_ADMIN" !in this) add("ACTIVE_DEVICE_ADMIN")
                if (isHiddenIcon && "HIDDEN_ICON" !in this) add("HIDDEN_ICON")
                if (isRogueLauncher && "ROGUE_LAUNCHER" !in this) add("ROGUE_LAUNCHER")
            }

            ScannedApp(
                packageName = pkgName,
                appName = label,
                isSystem = false,
                risk = riskLevel,
                riskPercent = if (riskLevel == RiskLevel.PROTECTED) 0 else score,
                sourceType = sourceType,
                installer = installer.ifBlank { "unknown" },
                isSideload = isSideload,
                isOfficialStore = false,
                confirmedAdware = isConfirmedThreat,
                isPopupRisk = isPopupAdware || isStealthAdware || (hasOverlay && isSideload),
                isRogueLauncher = isRogueLauncher,
                isHiddenIcon = isHiddenIcon,
                hasDeviceAdmin = hasActiveAdmin || hasAdminPerm || hasActiveAccess,
                isProtected = riskLevel == RiskLevel.PROTECTED,
                protectedCategory = null,
                reason = reason,
                perms = if (activePermTags.isEmpty()) "-" else activePermTags.joinToString(", "),
                versionName = pkgInfo.versionName ?: "1.0",
                installTimeMs = pkgInfo.firstInstallTime,
                lastUpdateTimeMs = pkgInfo.lastUpdateTime,
                isRecentlyInstalled = isRecentlyInstalled,
                threatCategory = threatCat,
                threatCategoryLabel = threatCatLabel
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
