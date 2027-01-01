package com.example.data

import android.app.ActivityManager
import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.os.Build
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

data class BackgroundStopResult(
    val stoppedCount: Int,
    val stoppedPackages: List<String>,
    val skippedProtectedCount: Int,
    val availRamBeforeMb: Long,
    val availRamAfterMb: Long
) {
    val freedRamMb: Long get() = (availRamAfterMb - availRamBeforeMb).coerceAtLeast(0L)
}

/**
 * Battery-safe background process stopper.
 * Uses ActivityManager.killBackgroundProcesses() ONLY on non-system, non-protected apps
 * (NEVER kills banks, CCTV, telecom, social/messaging apps, official stores, or system ROM).
 * Zero persistent services, zero wake locks, zero background polling.
 */
object BackgroundOptimizer {

    fun getAvailableRamMb(context: Context): Long {
        return try {
            val am = context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager ?: return 0L
            val info = ActivityManager.MemoryInfo()
            am.getMemoryInfo(info)
            info.availMem / (1024L * 1024L)
        } catch (_: Exception) {
            0L
        }
    }

    suspend fun stopBackgroundBatteryDrainers(
        context: Context,
        scannedApps: List<ScannedApp>
    ): BackgroundStopResult = withContext(Dispatchers.IO) {
        val am = context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
            ?: return@withContext BackgroundStopResult(0, emptyList(), 0, 0L, 0L)
        val pm = context.packageManager
        val selfPkg = context.packageName
        val beforeMb = getAvailableRamMb(context)

        val candidates = mutableSetOf<String>()
        var skippedProtected = 0

        // 1) Target confirmed threats first (always stop immediately)
        for (app in scannedApps) {
            if (app.packageName == selfPkg) continue
            if (app.isSystem || app.risk == RiskLevel.SYSTEM) {
                skippedProtected++
                continue
            }
            if (app.risk == RiskLevel.HIGH && !ProtectionEngine.isStrictlyProtected(app)) {
                candidates.add(app.packageName)
            } else if (ProtectionEngine.getProtectedCategory(app.packageName, app.appName) != null) {
                skippedProtected++
            }
        }

        // 2) Add non-system, non-protected third-party apps that are NOT core messaging/bank/CCTV/telecom/store
        val installed = try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                pm.getInstalledApplications(PackageManager.ApplicationInfoFlags.of(0L))
            } else {
                @Suppress("DEPRECATION")
                pm.getInstalledApplications(0)
            }
        } catch (_: Exception) {
            emptyList()
        }

        for (appInfo in installed) {
            val pkg = appInfo.packageName ?: continue
            if (pkg == selfPkg) continue
            val isSys = (appInfo.flags and ApplicationInfo.FLAG_SYSTEM) != 0 ||
                (appInfo.flags and ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) != 0
            if (isSys) continue
            if ((appInfo.flags and ApplicationInfo.FLAG_STOPPED) != 0) continue

            val label = runCatching { pm.getApplicationLabel(appInfo).toString() }.getOrDefault(pkg)
            if (ProtectionEngine.getProtectedCategory(pkg, label) != null) {
                skippedProtected++
                continue
            }
            val installer = runCatching {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    pm.getInstallSourceInfo(pkg).installingPackageName ?: ""
                } else {
                    @Suppress("DEPRECATION")
                    pm.getInstallerPackageName(pkg) ?: ""
                }
            }.getOrDefault("")
            // Protect everyday apps installed from official stores unless already flagged high-risk
            if (ProtectionEngine.isOfficialStore(installer) && pkg !in candidates) {
                continue
            }
            candidates.add(pkg)
        }

        val stopped = mutableListOf<String>()
        for (pkg in candidates) {
            try {
                am.killBackgroundProcesses(pkg)
                stopped.add(pkg)
            } catch (_: Exception) {
                // Ignore restricted packages
            }
        }

        val afterMb = getAvailableRamMb(context)
        BackgroundStopResult(
            stoppedCount = stopped.size,
            stoppedPackages = stopped,
            skippedProtectedCount = skippedProtected,
            availRamBeforeMb = beforeMb,
            availRamAfterMb = afterMb
        )
    }

    fun killSingleBackgroundProcess(context: Context, packageName: String) {
        if (packageName.isBlank() || packageName == context.packageName) return
        if (ProtectionEngine.getProtectedCategory(packageName) != null) return
        runCatching {
            val am = context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
            am?.killBackgroundProcesses(packageName)
        }
    }
}
