package com.example.data

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import android.net.nsd.NsdManager
import android.net.nsd.NsdServiceInfo
import android.net.wifi.WifiManager
import com.google.zxing.BarcodeFormat
import com.google.zxing.EncodeHintType
import com.google.zxing.qrcode.QRCodeWriter
import java.net.Inet4Address
import java.net.NetworkInterface
import java.security.SecureRandom

/**
 * Generates real Android Wireless Debugging QR codes (WIFI:T:ADB;S:<service>;P:<password>;;)
 * and discovers real _adb-tls-pairing._tcp / _adb-tls-connect._tcp services via NsdManager.
 */
object WifiDebugManager {

    private const val SERVICE_PAIRING = "_adb-tls-pairing._tcp."
    private const val SERVICE_CONNECT = "_adb-tls-connect._tcp."

    private var nsdManager: NsdManager? = null
    private var pairingListener: NsdManager.DiscoveryListener? = null
    private var connectListener: NsdManager.DiscoveryListener? = null
    private var multicastLock: WifiManager.MulticastLock? = null

    fun createPairingSession(): Triple<String, String, String> {
        val random = SecureRandom()
        val chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"
        val password = buildString { repeat(10) { append(chars[random.nextInt(chars.length)]) } }
        val serviceName = "studio-FixitShield-${1000 + random.nextInt(8999)}"
        // Official Android 11+ Wireless Debugging QR payload format
        val payload = "WIFI:T:ADB;S:$serviceName;P:$password;;"
        return Triple(serviceName, password, payload)
    }

    fun generateQrBitmap(content: String, sizePx: Int = 512): Bitmap? {
        if (content.isBlank()) return null
        return try {
            val hints = mapOf(
                EncodeHintType.MARGIN to 2,
                EncodeHintType.CHARACTER_SET to "UTF-8"
            )
            val matrix = QRCodeWriter().encode(content, BarcodeFormat.QR_CODE, sizePx, sizePx, hints)
            val bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
            for (x in 0 until sizePx) {
                for (y in 0 until sizePx) {
                    bmp.setPixel(x, y, if (matrix.get(x, y)) Color.BLACK else Color.WHITE)
                }
            }
            bmp
        } catch (_: Exception) {
            null
        }
    }

    fun getLocalIpv4(): String {
        return try {
            val interfaces = NetworkInterface.getNetworkInterfaces() ?: return "-"
            for (intf in interfaces) {
                if (!intf.isUp || intf.isLoopback) continue
                for (addr in intf.inetAddresses) {
                    if (addr is Inet4Address && !addr.isLoopbackAddress) {
                        return addr.hostAddress ?: continue
                    }
                }
            }
            "-"
        } catch (_: Exception) {
            "-"
        }
    }

    fun startDiscovery(
        context: Context,
        onFound: (WifiDebugService) -> Unit,
        onLost: (String) -> Unit,
        onStatus: (String) -> Unit
    ) {
        stopDiscovery()
        val appCtx = context.applicationContext
        val manager = appCtx.getSystemService(Context.NSD_SERVICE) as? NsdManager ?: return
        nsdManager = manager

        try {
            val wifi = appCtx.getSystemService(Context.WIFI_SERVICE) as? WifiManager
            multicastLock = wifi?.createMulticastLock("fixit_adb_nsd")?.apply {
                setReferenceCounted(false)
                acquire()
            }
        } catch (_: Exception) {
            // Optional lock
        }

        fun makeListener(type: String) = object : NsdManager.DiscoveryListener {
            override fun onDiscoveryStarted(regType: String) {
                onStatus("กำลังค้นหาอุปกรณ์ Wi-Fi Debug บนเครือข่ายเดียวกัน...")
            }

            override fun onServiceFound(serviceInfo: NsdServiceInfo) {
                try {
                    @Suppress("DEPRECATION")
                    manager.resolveService(serviceInfo, object : NsdManager.ResolveListener {
                        override fun onResolveFailed(info: NsdServiceInfo, errorCode: Int) {}
                        override fun onServiceResolved(resolved: NsdServiceInfo) {
                            @Suppress("DEPRECATION")
                            val host = resolved.host?.hostAddress ?: return
                            onFound(
                                WifiDebugService(
                                    serviceName = resolved.serviceName,
                                    host = host,
                                    port = resolved.port,
                                    serviceType = type
                                )
                            )
                        }
                    })
                } catch (_: Exception) {
                    // Ignore busy resolve errors
                }
            }

            override fun onServiceLost(serviceInfo: NsdServiceInfo) {
                onLost(serviceInfo.serviceName)
            }

            override fun onDiscoveryStopped(serviceType: String) {}
            override fun onStartDiscoveryFailed(serviceType: String, errorCode: Int) {
                onStatus("ไม่สามารถเริ่มค้นหา mDNS ($errorCode) — ตรวจสอบว่าเปิด Wi-Fi แล้ว")
            }

            override fun onStopDiscoveryFailed(serviceType: String, errorCode: Int) {}
        }

        try {
            pairingListener = makeListener(SERVICE_PAIRING)
            connectListener = makeListener(SERVICE_CONNECT)
            manager.discoverServices(SERVICE_PAIRING, NsdManager.PROTOCOL_DNS_SD, pairingListener)
            manager.discoverServices(SERVICE_CONNECT, NsdManager.PROTOCOL_DNS_SD, connectListener)
        } catch (e: Exception) {
            onStatus("ค้นหา Wi-Fi Debug ไม่สำเร็จ: ${e.message}")
        }
    }

    fun stopDiscovery() {
        val manager = nsdManager
        try {
            pairingListener?.let { manager?.stopServiceDiscovery(it) }
        } catch (_: Exception) {}
        try {
            connectListener?.let { manager?.stopServiceDiscovery(it) }
        } catch (_: Exception) {}
        pairingListener = null
        connectListener = null
        try {
            if (multicastLock?.isHeld == true) multicastLock?.release()
        } catch (_: Exception) {}
        multicastLock = null
    }
}
