package com.fixitshield.mobile

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Locale
import java.util.TimeZone

data class ScannedAppItem(
    val pkg: String,
    val installer: String,
    val installTimeText: String,
    val installTs: Long,
    val isRecentlyInstalled: Boolean,
    val protectedCategory: String?,
    val isRogueLauncher: Boolean,
    val isPopupRisk: Boolean,
    val threatReason: String,
    var selected: Boolean = false
) {
    val isProtected: Boolean get() = protectedCategory != null
    val isFlagged: Boolean get() = !isProtected && (isRogueLauncher || isPopupRisk)
}

data class RemovedAppRecord(
    val pkg: String,
    val reason: String,
    val removedAtMs: Long,
    val method: String = "pm uninstall -k --user 0"
)

data class RemoteDeviceInfo(
    val model: String,
    val manufacturer: String,
    val androidVersion: String,
    val serial: String
)

class RemoteScanner(
    private val context: Context,
    private val adb: AdbClientManager
) {
    private val prefs = context.getSharedPreferences("fixit_shield_mobile_history", Context.MODE_PRIVATE)
    private val dateFormat = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).apply {
        timeZone = TimeZone.getDefault()
    }

    fun fetchDeviceInfo(): RemoteDeviceInfo {
        val mfg = adb.runShell("getprop ro.product.manufacturer").ifBlank { "Android" }
        val model = adb.runShell("getprop ro.product.model").ifBlank { "Unknown Model" }
        val ver = adb.runShell("getprop ro.build.version.release").ifBlank { "-" }
        val serial = adb.runShell("getprop ro.serialno").ifBlank { "Wi-Fi Debug" }
        val fullName = if (model.lowercase().startsWith(mfg.lowercase())) model else "$mfg $model"
        return RemoteDeviceInfo(fullName, mfg, ver, serial)
    }

    fun scanAllThirdPartyApps(): List<ScannedAppItem> {
        val listOut = adb.runShell("pm list packages -3 -i")
        val launcherOut = adb.runShell("cmd package query-activities -a android.intent.action.MAIN -c android.intent.category.HOME --brief")
        val dumpsysOut = adb.runShell("dumpsys package packages")

        val launcherSet = mutableSetOf<String>()
        for (line in launcherOut.lineSequence()) {
            val t = line.trim()
            if (t.contains("/")) {
                val pkg = t.substringBefore("/").trim()
                if (pkg.matches(Regex("[a-zA-Z0-9._]+"))) {
                    launcherSet.add(pkg)
                }
            }
        }

        val installTimes = mutableMapOf<String, String>()
        val overlaySet = mutableSetOf<String>()
        var currentPkg: String? = null
        var inPkgBlock = false
        for (rawLine in dumpsysOut.lineSequence()) {
            val line = rawLine.trim()
            val pkgMatch = Regex("^Package \\[([a-zA-Z0-9._]+)]").find(line)
            if (pkgMatch != null) {
                currentPkg = pkgMatch.groupValues[1]
                inPkgBlock = true
                continue
            }
            if (inPkgBlock && currentPkg != null) {
                if (line.startsWith("firstInstallTime=")) {
                    installTimes[currentPkg] = line.removePrefix("firstInstallTime=").trim()
                } else if (line.startsWith("lastUpdateTime=") && !installTimes.containsKey(currentPkg)) {
                    installTimes[currentPkg] = line.removePrefix("lastUpdateTime=").trim()
                } else if (line.contains("android.permission.SYSTEM_ALERT_WINDOW") && line.contains("granted=true")) {
                    overlaySet.add(currentPkg)
                }
            }
        }

        val nowMs = System.currentTimeMillis()
        val fourteenDaysMs = 14L * 24 * 60 * 60 * 1000
        val results = mutableListOf<ScannedAppItem>()

        for (rawLine in listOut.lineSequence()) {
            val line = rawLine.trim()
            if (!line.startsWith("package:")) continue
            val rest = line.removePrefix("package:")
            val pkg = rest.substringBefore(" ").trim()
            if (pkg.isBlank()) continue
            val instMatch = Regex("installer=([^\\s]+)").find(rest)
            val installer = instMatch?.groupValues?.get(1)?.trim().orEmpty().ifBlank { "null" }

            val installTimeText = installTimes[pkg].orEmpty()
            val installTs = try {
                if (installTimeText.isNotBlank()) dateFormat.parse(installTimeText)?.time ?: 0L else 0L
            } catch (_: Exception) { 0L }
            val isRecent = installTs > 0L && (nowMs - installTs) <= fourteenDaysMs

            val protectedCat = ProtectionRules.getProtectedCategory(pkg, "", installer)
            val isRogue = ProtectionRules.isRogueLauncher(pkg, launcherSet, installer)
            val isPopup = ProtectionRules.isPopupAdwareRisk(
                pkg = pkg,
                label = "",
                hasOverlay = overlaySet.contains(pkg),
                installer = installer
            )

            val reason = when {
                protectedCat != null -> ProtectionRules.getProtectedLabel(protectedCat)
                isRogue -> "🏠 Launcher ปลอม / แทนที่หน้าโฮม (ไม่ได้มาจาก Store ทางการ)"
                isPopup -> "🚨 เสี่ยงโฆษณาเด้งบังหน้าจอ (สิทธิ์ทับซ้อน/รูปแบบ Adware)"
                isRecent && !ProtectionRules.isOfficialStore(installer) -> "🕒 ติดตั้งล่าสุดนอก Store (ตรวจสอบก่อนลบ)"
                !ProtectionRules.isOfficialStore(installer) -> "⚠ APK นอก Store (ไม่ติ๊กอัตโนมัติ)"
                else -> "✅ ปลอดภัย"
            }

            results.add(
                ScannedAppItem(
                    pkg = pkg,
                    installer = installer,
                    installTimeText = installTimeText,
                    installTs = installTs,
                    isRecentlyInstalled = isRecent,
                    protectedCategory = protectedCat,
                    isRogueLauncher = isRogue,
                    isPopupRisk = isPopup,
                    threatReason = reason,
                    // Always pre-check ONLY pop-up adware & fake launchers; NEVER protected apps or generic APKs!
                    selected = (protectedCat == null) && (isRogue || isPopup)
                )
            )
        }

        return results.sortedWith(
            compareByDescending<ScannedAppItem> { it.isFlagged }
                .thenByDescending { it.installTs }
                .thenBy { it.pkg }
        )
    }

    /**
     * Reversibly removes confirmed packages via `pm uninstall -k --user 0` (100% customer data preserved).
     * Physically blocks any protected app even if forced.
     */
    fun removeConfirmedPackages(items: List<ScannedAppItem>): Pair<List<RemovedAppRecord>, List<String>> {
        val removed = mutableListOf<RemovedAppRecord>()
        val skipped = mutableListOf<String>()
        for (item in items) {
            if (ProtectionRules.getProtectedCategory(item.pkg, "", item.installer) != null) {
                skipped.add("${item.pkg} (ป้องกันห้ามลบ)")
                continue
            }
            val out = adb.runShell("pm uninstall -k --user 0 ${item.pkg}")
            if (out.contains("Success", ignoreCase = true)) {
                val rec = RemovedAppRecord(
                    pkg = item.pkg,
                    reason = item.threatReason,
                    removedAtMs = System.currentTimeMillis()
                )
                removed.add(rec)
                saveRemovedRecord(rec)
            } else {
                skipped.add("${item.pkg} (${out.ifBlank { "ไม่สำเร็จ" }})")
            }
        }
        return removed to skipped
    }

    /**
     * Restores customer app with 100% data preserved, then IMMEDIATELY purges the record
     * from technician phone storage (never keeps customer app copies on device).
     */
    fun restoreAndPurge(pkg: String): Boolean {
        val installOut = adb.runShell("cmd package install-existing --user 0 $pkg")
        val ok = installOut.contains("installed", ignoreCase = true) ||
            installOut.contains("Success", ignoreCase = true)
        val finalOk = if (ok) true else {
            val enableOut = adb.runShell("pm enable --user 0 $pkg")
            enableOut.contains("enabled", ignoreCase = true) || enableOut.contains("new state", ignoreCase = true)
        }
        if (finalOk) {
            purgeHistoryRecord(pkg)
        }
        return finalOk
    }

    fun getRemovedHistory(): List<RemovedAppRecord> {
        val raw = prefs.getString("removed_json", "[]") ?: "[]"
        return try {
            val arr = JSONArray(raw)
            (0 until arr.length()).map { i ->
                val o = arr.getJSONObject(i)
                RemovedAppRecord(
                    pkg = o.optString("pkg"),
                    reason = o.optString("reason"),
                    removedAtMs = o.optLong("removedAtMs"),
                    method = o.optString("method", "pm uninstall -k --user 0")
                )
            }
        } catch (_: Exception) {
            emptyList()
        }
    }

    private fun saveRemovedRecord(record: RemovedAppRecord) {
        val current = getRemovedHistory().filterNot { it.pkg == record.pkg }.toMutableList()
        current.add(0, record)
        val arr = JSONArray()
        current.forEach {
            arr.put(JSONObject().apply {
                put("pkg", it.pkg)
                put("reason", it.reason)
                put("removedAtMs", it.removedAtMs)
                put("method", it.method)
            })
        }
        prefs.edit().putString("removed_json", arr.toString()).apply()
    }

    fun purgeHistoryRecord(pkg: String) {
        val filtered = getRemovedHistory().filterNot { it.pkg == pkg }
        val arr = JSONArray()
        filtered.forEach {
            arr.put(JSONObject().apply {
                put("pkg", it.pkg)
                put("reason", it.reason)
                put("removedAtMs", it.removedAtMs)
                put("method", it.method)
            })
        }
        prefs.edit().putString("removed_json", arr.toString()).apply()
    }

    fun clearAllHistory() {
        prefs.edit().remove("removed_json").apply()
    }
}
