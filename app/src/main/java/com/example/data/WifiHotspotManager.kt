package com.example.data

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.wifi.WifiManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import androidx.core.content.ContextCompat

/**
 * Manages broadcasting a real local Wi-Fi Hotspot on the device via
 * WifiManager.startLocalOnlyHotspot (Android 8.0+ / API 26+) so a second phone
 * can connect and pair via Wireless Debugging (Wi-Fi Debug).
 */
object WifiHotspotManager {

    const val TARGET_SSID = "Fixit-Shield-Pro"

    private var activeReservation: WifiManager.LocalOnlyHotspotReservation? = null

    fun requiredPermissions(): Array<String> {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            arrayOf(Manifest.permission.NEARBY_WIFI_DEVICES)
        } else {
            arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION)
        }
    }

    fun hasPermissions(context: Context): Boolean {
        return requiredPermissions().all { perm ->
            ContextCompat.checkSelfPermission(context, perm) == PackageManager.PERMISSION_GRANTED
        }
    }

    fun buildWifiJoinQr(ssid: String, password: String): String {
        val escSsid = ssid.replace("\\", "\\\\").replace(";", "\\;").replace(":", "\\:")
        val escPass = password.replace("\\", "\\\\").replace(";", "\\;").replace(":", "\\:")
        return if (password.isBlank()) {
            "WIFI:T:nopass;S:$escSsid;;"
        } else {
            "WIFI:T:WPA;S:$escSsid;P:$escPass;;"
        }
    }

    @SuppressLint("MissingPermission")
    fun startHotspot(
        context: Context,
        onStarted: (ssid: String, password: String, isSystemRandomized: Boolean) -> Unit,
        onStopped: () -> Unit,
        onFailed: (reasonMessage: String) -> Unit
    ) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            onFailed("Android เวอร์ชั่นนี้ไม่รองรับการปล่อย Hotspot จากในแอป กรุณาเปิดจากตั้งค่าระบบ")
            return
        }
        if (!hasPermissions(context)) {
            onFailed("กรุณาอนุญาตสิทธิ์อุปกรณ์ Wi-Fi ใกล้เคียง / ตำแหน่งก่อนเริ่มปล่อยสัญญาณ")
            return
        }

        stopHotspot()
        val wifiManager = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as? WifiManager
        if (wifiManager == null) {
            onFailed("ไม่พบระบบจัดการ Wi-Fi ในอุปกรณ์นี้")
            return
        }

        try {
            wifiManager.startLocalOnlyHotspot(
                object : WifiManager.LocalOnlyHotspotCallback() {
                    override fun onStarted(reservation: WifiManager.LocalOnlyHotspotReservation) {
                        activeReservation = reservation
                        val actualSsid: String
                        val actualPass: String
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                            val softAp = reservation.softApConfiguration
                            actualSsid = softAp.ssid?.takeIf { it.isNotBlank() } ?: TARGET_SSID
                            actualPass = softAp.passphrase.orEmpty()
                        } else {
                            @Suppress("DEPRECATION")
                            val cfg = reservation.wifiConfiguration
                            @Suppress("DEPRECATION")
                            actualSsid = cfg?.SSID?.trim('"')?.takeIf { it.isNotBlank() } ?: TARGET_SSID
                            @Suppress("DEPRECATION")
                            actualPass = cfg?.preSharedKey?.trim('"').orEmpty()
                        }
                        val randomized = !actualSsid.equals(TARGET_SSID, ignoreCase = true)
                        onStarted(actualSsid, actualPass, randomized)
                    }

                    override fun onStopped() {
                        activeReservation = null
                        onStopped()
                    }

                    override fun onFailed(reason: Int) {
                        activeReservation = null
                        val msg = when (reason) {
                            ERROR_NO_CHANNEL -> "ไม่สามารถเลือกช่องสัญญาณ Wi-Fi ได้ (ลองปิด/เปิด Wi-Fi แล้วเริ่มใหม่)"
                            ERROR_GENERIC -> "ระบบปฏิเสธการเปิด Hotspot (อาจมี Hotspot เปิดอยู่แล้ว หรือเปิดใช้งานไม่ได้ใน Emulator)"
                            ERROR_INCOMPATIBLE_MODE -> "อุปกรณ์อยู่ในโหมด Wi-Fi ที่ไม่สามารถปล่อย Hotspot พร้อมกันได้"
                            ERROR_TETHERING_DISALLOWED -> "นโยบายเครื่องไม่อนุญาตให้ปล่อย Hotspot จากแอป"
                            else -> "เริ่มปล่อย Wi-Fi ไม่สำเร็จ (รหัส $reason)"
                        }
                        onFailed(msg)
                    }
                },
                Handler(Looper.getMainLooper())
            )
        } catch (e: SecurityException) {
            onFailed("ไม่มีสิทธิ์เปิด Hotspot: ${e.message}")
        } catch (e: Exception) {
            onFailed("ไม่สามารถเปิด Hotspot ได้: ${e.message}")
        }
    }

    fun stopHotspot() {
        try {
            activeReservation?.close()
        } catch (_: Exception) {
            // Safe cleanup
        }
        activeReservation = null
    }

    fun openSystemHotspotSettings(context: Context) {
        val candidates = listOf(
            Intent("android.settings.WIFI_TETHER_SETTINGS"),
            Intent("android.settings.TETHER_SETTINGS"),
            Intent(Settings.ACTION_WIRELESS_SETTINGS),
            Intent(Settings.ACTION_WIFI_SETTINGS)
        )
        for (intent in candidates) {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            val resolved = intent.resolveActivity(context.packageManager)
            if (resolved != null) {
                runCatching { context.startActivity(intent) }
                return
            }
        }
    }
}
