package com.example.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

/**
 * Atomic on-device JSON database stored in app private filesDir.
 * Persists settings, license DB, custom shop parts, 1-hour auto-expiring rollback records,
 * auto-backup snapshots, and real-time logs across app restarts.
 */
class LocalDatabase(private val context: Context) {

    private val dbFile = File(context.filesDir, "fixit_shield_local_db.json")
    private val backupsDir = File(context.filesDir, "auto_backups").apply { mkdirs() }
    private val dateFmt = SimpleDateFormat("dd/MM/yyyy", Locale.getDefault())
    private val ioLock = Any()

    suspend fun loadSettings(): AppSettings = withContext(Dispatchers.IO) {
        val root = readRoot()
        val s = root.optJSONObject("settings") ?: return@withContext AppSettings()
        AppSettings(
            isDarkMode = s.optBoolean("isDarkMode", true),
            autoScanEnabled = s.optBoolean("autoScanEnabled", true),
            autoBackupEnabled = s.optBoolean("autoBackupEnabled", true),
            notificationsEnabled = s.optBoolean("notificationsEnabled", true),
            adminPin = s.optString("adminPin", "FIXIT-2026"),
            downloadUrl = s.optString("downloadUrl", "https://github.com/fixit-shop/fixit-shield-pro/releases/latest")
        )
    }

    suspend fun saveSettings(settings: AppSettings) = withContext(Dispatchers.IO) {
        val root = readRoot()
        val obj = JSONObject()
            .put("isDarkMode", settings.isDarkMode)
            .put("autoScanEnabled", settings.autoScanEnabled)
            .put("autoBackupEnabled", settings.autoBackupEnabled)
            .put("notificationsEnabled", settings.notificationsEnabled)
            .put("adminPin", settings.adminPin)
            .put("downloadUrl", settings.downloadUrl)
        root.put("settings", obj)
        writeRoot(root)
    }

    suspend fun loadSession(): UserSession = withContext(Dispatchers.IO) {
        val root = readRoot()
        val u = root.optJSONObject("session") ?: return@withContext UserSession()
        UserSession(
            name = u.optString("name", "FIXIT SHOP DEV"),
            email = u.optString("email", "fixit.shop@gmail.com"),
            tier = u.optString("tier", "ROYAL"),
            daysRemaining = u.optInt("daysRemaining", 800),
            expiresAt = u.optString("expiresAt", "17/01/2029"),
            licenseKey = u.optString("licenseKey", "FIXIT-ROYAL-2026-OWNER")
        )
    }

    suspend fun saveSession(session: UserSession) = withContext(Dispatchers.IO) {
        val root = readRoot()
        val obj = JSONObject()
            .put("name", session.name)
            .put("email", session.email)
            .put("tier", session.tier)
            .put("daysRemaining", session.daysRemaining)
            .put("expiresAt", session.expiresAt)
            .put("licenseKey", session.licenseKey)
        root.put("session", obj)
        writeRoot(root)
    }

    suspend fun loadCustomParts(): List<PartEntry> = withContext(Dispatchers.IO) {
        val arr = readRoot().optJSONArray("customParts") ?: return@withContext emptyList()
        buildList {
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                add(
                    PartEntry(
                        id = o.optString("id"),
                        brand = o.optString("brand"),
                        model = o.optString("model"),
                        codes = o.optString("codes"),
                        screen = o.optString("screen"),
                        batteryCode = o.optString("batteryCode"),
                        batteryCompat = o.optString("batteryCompat"),
                        note = o.optString("note"),
                        isCustom = true
                    )
                )
            }
        }
    }

    suspend fun saveCustomParts(parts: List<PartEntry>) = withContext(Dispatchers.IO) {
        val root = readRoot()
        val arr = JSONArray()
        parts.filter { it.isCustom }.forEach { p ->
            arr.put(
                JSONObject()
                    .put("id", p.id)
                    .put("brand", p.brand)
                    .put("model", p.model)
                    .put("codes", p.codes)
                    .put("screen", p.screen)
                    .put("batteryCode", p.batteryCode)
                    .put("batteryCompat", p.batteryCompat)
                    .put("note", p.note)
            )
        }
        root.put("customParts", arr)
        writeRoot(root)
    }

    suspend fun loadRollbackHistory(nowMs: Long = System.currentTimeMillis()): Pair<List<RollbackEntry>, Int> =
        withContext(Dispatchers.IO) {
            val root = readRoot()
            val arr = root.optJSONArray("rollback") ?: return@withContext emptyList<RollbackEntry>() to 0
            val active = mutableListOf<RollbackEntry>()
            var purgedCount = 0
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                val expiresAt = o.optLong("expiresAtMs", 0L)
                if (expiresAt <= nowMs) {
                    purgedCount++
                    continue
                }
                active.add(
                    RollbackEntry(
                        id = o.optString("id"),
                        packageName = o.optString("packageName"),
                        appName = o.optString("appName"),
                        deviceSerial = o.optString("deviceSerial"),
                        reason = o.optString("reason"),
                        installer = o.optString("installer"),
                        method = o.optString("method", "pm uninstall -k --user 0"),
                        removedAtMs = o.optLong("removedAtMs"),
                        expiresAtMs = expiresAt
                    )
                )
            }
            val sorted = active.sortedByDescending { it.removedAtMs }
            if (purgedCount > 0) {
                writeRollbackInternal(root, sorted)
            }
            sorted to purgedCount
        }

    suspend fun saveRollbackHistory(list: List<RollbackEntry>) = withContext(Dispatchers.IO) {
        val root = readRoot()
        writeRollbackInternal(root, list.sortedByDescending { it.removedAtMs })
    }

    private fun writeRollbackInternal(root: JSONObject, list: List<RollbackEntry>) {
        val arr = JSONArray()
        list.forEach { e ->
            arr.put(
                JSONObject()
                    .put("id", e.id)
                    .put("packageName", e.packageName)
                    .put("appName", e.appName)
                    .put("deviceSerial", e.deviceSerial)
                    .put("reason", e.reason)
                    .put("installer", e.installer)
                    .put("method", e.method)
                    .put("removedAtMs", e.removedAtMs)
                    .put("expiresAtMs", e.expiresAtMs)
            )
        }
        root.put("rollback", arr)
        writeRoot(root)
    }

    suspend fun loadBackupSnapshots(): List<BackupSnapshot> = withContext(Dispatchers.IO) {
        val arr = readRoot().optJSONArray("backups") ?: return@withContext emptyList()
        buildList {
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                add(
                    BackupSnapshot(
                        id = o.optString("id"),
                        createdAtMs = o.optLong("createdAtMs"),
                        label = o.optString("label"),
                        totalAppsCount = o.optInt("totalAppsCount"),
                        threatsFoundCount = o.optInt("threatsFoundCount"),
                        removedCount = o.optInt("removedCount"),
                        customPartsCount = o.optInt("customPartsCount"),
                        note = o.optString("note")
                    )
                )
            }
        }.sortedByDescending { it.createdAtMs }
    }

    suspend fun createBackupSnapshot(
        label: String,
        apps: List<ScannedApp>,
        removedCount: Int,
        customParts: List<PartEntry>,
        note: String
    ): BackupSnapshot = withContext(Dispatchers.IO) {
        val id = "bk_${UUID.randomUUID().toString().take(8)}"
        val now = System.currentTimeMillis()
        val snap = BackupSnapshot(
            id = id,
            createdAtMs = now,
            label = label,
            totalAppsCount = apps.size,
            threatsFoundCount = apps.count { it.risk == RiskLevel.HIGH && it.status == "active" },
            removedCount = removedCount,
            customPartsCount = customParts.size,
            note = note
        )
        // Write standalone snapshot file for recovery durability
        val snapJson = JSONObject()
            .put("id", id)
            .put("createdAtMs", now)
            .put("label", label)
            .put("note", note)
            .put("appPackages", JSONArray(apps.map { it.packageName }))
            .put("customPartsCount", customParts.size)
        File(backupsDir, "$id.json").writeText(snapJson.toString(2))

        val current = loadBackupSnapshots().toMutableList()
        current.add(0, snap)
        val trimmed = current.take(15)
        val root = readRoot()
        val arr = JSONArray()
        trimmed.forEach { b ->
            arr.put(
                JSONObject()
                    .put("id", b.id)
                    .put("createdAtMs", b.createdAtMs)
                    .put("label", b.label)
                    .put("totalAppsCount", b.totalAppsCount)
                    .put("threatsFoundCount", b.threatsFoundCount)
                    .put("removedCount", b.removedCount)
                    .put("customPartsCount", b.customPartsCount)
                    .put("note", b.note)
            )
        }
        root.put("backups", arr)
        writeRoot(root)
        snap
    }

    suspend fun deleteBackupSnapshot(id: String) = withContext(Dispatchers.IO) {
        File(backupsDir, "$id.json").delete()
        val remaining = loadBackupSnapshots().filterNot { it.id == id }
        val root = readRoot()
        val arr = JSONArray()
        remaining.forEach { b ->
            arr.put(
                JSONObject()
                    .put("id", b.id)
                    .put("createdAtMs", b.createdAtMs)
                    .put("label", b.label)
                    .put("totalAppsCount", b.totalAppsCount)
                    .put("threatsFoundCount", b.threatsFoundCount)
                    .put("removedCount", b.removedCount)
                    .put("customPartsCount", b.customPartsCount)
                    .put("note", b.note)
            )
        }
        root.put("backups", arr)
        writeRoot(root)
    }

    suspend fun loadLicenseDb(): Pair<List<LicenseUser>, List<LicenseKeyItem>> = withContext(Dispatchers.IO) {
        val root = readRoot()
        val usersArr = root.optJSONArray("licenseUsers")
        val keysArr = root.optJSONArray("licenseKeys")
        if (usersArr == null || keysArr == null) {
            val now = System.currentTimeMillis()
            val today = dateFmt.format(Date(now))
            val defaultUsers = listOf(
                LicenseUser(
                    id = "u_owner",
                    name = "FIXIT.SHOP (เจ้าของร้าน)",
                    email = "fixit.shop@gmail.com",
                    phone = "089-000-0000",
                    licenseKey = "FIXIT-ROYAL-2026-OWNER",
                    tier = "ROYAL",
                    expiresAtTs = now + 1825L * 86_400_000L,
                    hwid = "ANDROID-OWNER",
                    status = "ACTIVE",
                    createdAt = today
                )
            )
            val defaultKeys = listOf(
                LicenseKeyItem("FIXIT-ROYAL-2026-OWNER", "ROYAL", 1825, "USED", "fixit.shop@gmail.com", "คีย์หลักเจ้าของร้าน", today),
                LicenseKeyItem("FIXIT-BASIC-7D-DEMO1", "BASIC", 7, "AVAILABLE", "", "คีย์พร้อมใช้งาน 7 วัน", today),
                LicenseKeyItem("FIXIT-GOLD-180D-DEMO2", "GOLD", 180, "AVAILABLE", "", "คีย์พร้อมใช้งาน 180 วัน", today),
                LicenseKeyItem("FIXIT-ROYAL-5Y-DEMO3", "ROYAL", 1825, "AVAILABLE", "", "คีย์พร้อมใช้งาน 5 ปี", today)
            )
            saveLicenseDb(defaultUsers, defaultKeys)
            return@withContext defaultUsers to defaultKeys
        }

        val users = buildList {
            for (i in 0 until usersArr.length()) {
                val o = usersArr.optJSONObject(i) ?: continue
                add(
                    LicenseUser(
                        id = o.optString("id"),
                        name = o.optString("name"),
                        email = o.optString("email"),
                        phone = o.optString("phone"),
                        licenseKey = o.optString("licenseKey"),
                        tier = o.optString("tier"),
                        expiresAtTs = o.optLong("expiresAtTs"),
                        hwid = o.optString("hwid"),
                        status = o.optString("status"),
                        createdAt = o.optString("createdAt")
                    )
                )
            }
        }
        val keys = buildList {
            for (i in 0 until keysArr.length()) {
                val o = keysArr.optJSONObject(i) ?: continue
                add(
                    LicenseKeyItem(
                        key = o.optString("key"),
                        tier = o.optString("tier"),
                        days = o.optInt("days"),
                        status = o.optString("status"),
                        assignedEmail = o.optString("assignedEmail"),
                        note = o.optString("note"),
                        createdAt = o.optString("createdAt")
                    )
                )
            }
        }
        users to keys
    }

    suspend fun saveLicenseDb(users: List<LicenseUser>, keys: List<LicenseKeyItem>) = withContext(Dispatchers.IO) {
        val root = readRoot()
        val uArr = JSONArray()
        users.forEach { u ->
            uArr.put(
                JSONObject()
                    .put("id", u.id)
                    .put("name", u.name)
                    .put("email", u.email)
                    .put("phone", u.phone)
                    .put("licenseKey", u.licenseKey)
                    .put("tier", u.tier)
                    .put("expiresAtTs", u.expiresAtTs)
                    .put("hwid", u.hwid)
                    .put("status", u.status)
                    .put("createdAt", u.createdAt)
            )
        }
        val kArr = JSONArray()
        keys.forEach { k ->
            kArr.put(
                JSONObject()
                    .put("key", k.key)
                    .put("tier", k.tier)
                    .put("days", k.days)
                    .put("status", k.status)
                    .put("assignedEmail", k.assignedEmail)
                    .put("note", k.note)
                    .put("createdAt", k.createdAt)
            )
        }
        root.put("licenseUsers", uArr)
        root.put("licenseKeys", kArr)
        writeRoot(root)
    }

    fun getDatabaseSizeKb(): Long {
        val backupsSize = backupsDir.listFiles()?.sumOf { it.length() } ?: 0L
        return (dbFile.length() + backupsSize) / 1024L
    }

    private fun readRoot(): JSONObject = synchronized(ioLock) {
        if (!dbFile.exists()) return@synchronized JSONObject()
        return@synchronized try {
            JSONObject(dbFile.readText())
        } catch (_: Exception) {
            JSONObject()
        }
    }

    private fun writeRoot(root: JSONObject) = synchronized(ioLock) {
        val tmp = File(dbFile.parentFile, "${dbFile.name}.tmp")
        tmp.writeText(root.toString())
        if (!tmp.renameTo(dbFile)) {
            dbFile.writeText(root.toString())
            tmp.delete()
        }
    }
}
