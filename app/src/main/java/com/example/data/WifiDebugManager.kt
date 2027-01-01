package com.example.data

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import android.net.nsd.NsdManager
import android.net.nsd.NsdServiceInfo
import android.net.wifi.WifiManager
import android.os.Handler
import android.os.Looper
import com.google.zxing.BarcodeFormat
import com.google.zxing.EncodeHintType
import com.google.zxing.qrcode.QRCodeWriter
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.net.Inet4Address
import java.net.InetSocketAddress
import java.net.NetworkInterface
import java.net.Socket
import java.security.SecureRandom
import java.util.ArrayDeque
import java.util.concurrent.atomic.AtomicBoolean

/**
 * V1.0.2 Enhanced Android Wireless Debugging helper:
 * - Generates official Android 11+ QR payloads (WIFI:T:ADB;S:<service>;P:<password>;;)
 *   using bulk IntArray setPixels() for fast, low-battery rendering.
 * - Serializes NsdManager.resolveService calls so concurrent mDNS results never fail with FAILURE_ALREADY_ACTIVE.
 * - Auto-stops mDNS discovery after 60 seconds to prevent background battery drain.
 * - Prefers Wi-Fi / Hotspot LAN IPv4 addresses over cellular/VPN interfaces.
 * - Validates IP:Port & 6-digit pairing codes and probes real TCP reachability.
 */
object WifiDebugManager {

    const val SERVICE_PAIRING = "_adb-tls-pairing._tcp."
    const val SERVICE_CONNECT = "_adb-tls-connect._tcp."
    private const val DISCOVERY_TIMEOUT_MS = 60_000L

    private var nsdManager: NsdManager? = null
    private var pairingListener: NsdManager.DiscoveryListener? = null
    private var connectListener: NsdManager.DiscoveryListener? = null
    private var multicastLock: WifiManager.MulticastLock? = null

    private val mainHandler = Handler(Looper.getMainLooper())
    private var timeoutRunnable: Runnable? = null

    private val resolveQueue = ArrayDeque<Pair<NsdServiceInfo, String>>()
    private val isResolving = AtomicBoolean(false)
    private val discoveryLock = Any()

    fun createPairingSession(): Triple<String, String, String> {
        val random = SecureRandom()
        val chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"
        val password = buildString { repeat(10) { append(chars[random.nextInt(chars.length)]) } }
        val serviceName = "studio-FixitShield-${1000 + random.nextInt(8999)}"
        val payload = "WIFI:T:ADB;S:$serviceName;P:$password;;"
        return Triple(serviceName, password, payload)
    }

    /**
     * Fast, battery-friendly QR code generation using a single IntArray bulk write
     * instead of 270,000 individual Bitmap.setPixel() calls.
     */
    fun generateQrBitmap(content: String, sizePx: Int = 512): Bitmap? {
        if (content.isBlank() || sizePx <= 0) return null
        return try {
            val hints = mapOf(
                EncodeHintType.MARGIN to 2,
                EncodeHintType.CHARACTER_SET to "UTF-8"
            )
            val matrix = QRCodeWriter().encode(content, BarcodeFormat.QR_CODE, sizePx, sizePx, hints)
            val pixels = IntArray(sizePx * sizePx)
            var offset = 0
            for (y in 0 until sizePx) {
                for (x in 0 until sizePx) {
                    pixels[offset++] = if (matrix.get(x, y)) Color.BLACK else Color.WHITE
                }
            }
            Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888).apply {
                setPixels(pixels, 0, sizePx, 0, 0, sizePx, sizePx)
            }
        } catch (_: Exception) {
            null
        }
    }

    /**
     * Returns the best LAN IPv4 address, strongly preferring active Wi-Fi / Hotspot interfaces
     * (wlan*, ap*, swlan*, softap*) over cellular (rmnet*) or VPN (tun*) interfaces.
     */
    fun getLocalIpv4(): String {
        return try {
            val interfaces = NetworkInterface.getNetworkInterfaces()?.toList().orEmpty()
            var fallbackPrivate: String? = null
            var fallbackAny: String? = null

            for (intf in interfaces) {
                if (!intf.isUp || intf.isLoopback) continue
                val name = intf.name.lowercase()
                val isCellularOrVpn = name.startsWith("rmnet") || name.startsWith("ccmni") ||
                    name.startsWith("tun") || name.startsWith("ppp") || name.startsWith("dummy")
                val isWifiOrAp = name.startsWith("wlan") || name.startsWith("ap") ||
                    name.startsWith("swlan") || name.startsWith("softap")

                for (addr in intf.inetAddresses) {
                    if (addr !is Inet4Address || addr.isLoopbackAddress) continue
                    val ip = addr.hostAddress ?: continue
                    if (ip.startsWith("169.254.")) continue
                    if (isWifiOrAp) return ip
                    if (!isCellularOrVpn && addr.isSiteLocalAddress && fallbackPrivate == null) {
                        fallbackPrivate = ip
                    } else if (!isCellularOrVpn && fallbackAny == null) {
                        fallbackAny = ip
                    }
                }
            }
            fallbackPrivate ?: fallbackAny ?: "-"
        } catch (_: Exception) {
            "-"
        }
    }

    /**
     * Validates an endpoint string in host:port format and returns (host, port) or null.
     */
    fun parseEndpoint(raw: String): Pair<String, Int>? {
        val clean = raw.trim().removePrefix("http://").removePrefix("https://").substringBefore("/")
        val colonIdx = clean.lastIndexOf(':')
        if (colonIdx <= 0 || colonIdx >= clean.lastIndex) return null
        val host = clean.substring(0, colonIdx).trim()
        val port = clean.substring(colonIdx + 1).trim().toIntOrNull() ?: return null
        if (host.isBlank() || port !in 1..65535) return null
        val ipv4Ok = Regex("""^(\d{1,3}\.){3}\d{1,3}$""").matches(host) &&
            host.split(".").all { it.toIntOrNull() in 0..255 }
        val hostOk = ipv4Ok || Regex("""^[a-zA-Z0-9.-]+$""").matches(host)
        return if (hostOk) host to port else null
    }

    fun isValidPairingCode(code: String): Boolean {
        val clean = code.trim()
        return clean.isEmpty() || Regex("""^\d{6}$""").matches(clean)
    }

    /**
     * Lightweight TCP reachability probe (2.5s timeout) so Wi-Fi Debug confirms the target
     * host:port is actually listening before reporting a connection.
     */
    suspend fun probeEndpoint(host: String, port: Int, timeoutMs: Int = 2500): Result<Long> =
        withContext(Dispatchers.IO) {
            val start = System.currentTimeMillis()
            val socket = Socket()
            try {
                socket.connect(InetSocketAddress(host, port), timeoutMs)
                Result.success((System.currentTimeMillis() - start).coerceAtLeast(1L))
            } catch (e: Exception) {
                Result.failure(e)
            } finally {
                runCatching { socket.close() }
            }
        }

    fun startDiscovery(
        context: Context,
        onFound: (WifiDebugService) -> Unit,
        onLost: (String) -> Unit,
        onStatus: (String) -> Unit,
        onAutoStopped: (() -> Unit)? = null
    ) {
        stopDiscovery()
        val appCtx = context.applicationContext
        val manager = appCtx.getSystemService(Context.NSD_SERVICE) as? NsdManager
        if (manager == null) {
            onStatus("ไม่พบบริการ mDNS/NSD บนเครื่องนี้")
            return
        }
        nsdManager = manager

        try {
            val wifi = appCtx.getSystemService(Context.WIFI_SERVICE) as? WifiManager
            multicastLock = wifi?.createMulticastLock("fixit_adb_nsd")?.apply {
                setReferenceCounted(false)
                acquire()
            }
        } catch (_: Exception) {
            // Optional lock on some OEMs
        }

        fun drainQueue() {
            val next = synchronized(discoveryLock) {
                if (!isResolving.compareAndSet(false, true)) return
                resolveQueue.pollFirst() ?: run {
                    isResolving.set(false)
                    return
                }
            }
            val (serviceInfo, type) = next
            try {
                @Suppress("DEPRECATION")
                manager.resolveService(serviceInfo, object : NsdManager.ResolveListener {
                    override fun onResolveFailed(info: NsdServiceInfo, errorCode: Int) {
                        synchronized(discoveryLock) {
                            if (errorCode == NsdManager.FAILURE_ALREADY_ACTIVE) {
                                resolveQueue.addFirst(info to type)
                            }
                            isResolving.set(false)
                        }
                        mainHandler.postDelayed({ drainQueue() }, 180L)
                    }

                    override fun onServiceResolved(resolved: NsdServiceInfo) {
                        @Suppress("DEPRECATION")
                        val host = resolved.host?.hostAddress
                        val port = resolved.port
                        if (!host.isNullOrBlank() && port in 1..65535) {
                            val svc = WifiDebugService(
                                serviceName = resolved.serviceName,
                                host = host,
                                port = port,
                                serviceType = type
                            )
                            mainHandler.post { onFound(svc) }
                        }
                        synchronized(discoveryLock) { isResolving.set(false) }
                        mainHandler.postDelayed({ drainQueue() }, 50L)
                    }
                })
            } catch (_: Exception) {
                synchronized(discoveryLock) { isResolving.set(false) }
                mainHandler.postDelayed({ drainQueue() }, 180L)
            }
        }

        fun makeListener(type: String) = object : NsdManager.DiscoveryListener {
            override fun onDiscoveryStarted(regType: String) {
                mainHandler.post {
                    onStatus("กำลังค้นหาอุปกรณ์ Wi-Fi Debug บนเครือข่ายเดียวกัน (หยุดอัตโนมัติใน 60 วิ เพื่อประหยัดแบต)...")
                }
            }

            override fun onServiceFound(serviceInfo: NsdServiceInfo) {
                val normalized = serviceInfo.serviceType?.trimEnd('.') ?: ""
                val expected = type.trimEnd('.')
                if (normalized.isNotEmpty() && !normalized.equals(expected, ignoreCase = true)) return
                synchronized(discoveryLock) {
                    if (resolveQueue.none { it.first.serviceName == serviceInfo.serviceName }) {
                        resolveQueue.addLast(serviceInfo to type)
                    }
                }
                drainQueue()
            }

            override fun onServiceLost(serviceInfo: NsdServiceInfo) {
                val lostName = serviceInfo.serviceName
                mainHandler.post { onLost(lostName) }
            }

            override fun onDiscoveryStopped(serviceType: String) {}
            override fun onStartDiscoveryFailed(serviceType: String, errorCode: Int) {
                val msg = when (errorCode) {
                    NsdManager.FAILURE_MAX_LIMIT -> "คำขอค้นหา mDNS เต็ม — กรุณารอสักครู่แล้วกดค้นหาใหม่"
                    else -> "ไม่สามารถเริ่มค้นหา mDNS (รหัส $errorCode) — ตรวจสอบว่าเปิด Wi-Fi และอนุญาตสิทธิ์แล้ว"
                }
                mainHandler.post { onStatus(msg) }
            }

            override fun onStopDiscoveryFailed(serviceType: String, errorCode: Int) {}
        }

        try {
            val pairL = makeListener(SERVICE_PAIRING)
            val connL = makeListener(SERVICE_CONNECT)
            pairingListener = pairL
            connectListener = connL
            manager.discoverServices(SERVICE_PAIRING, NsdManager.PROTOCOL_DNS_SD, pairL)
            manager.discoverServices(SERVICE_CONNECT, NsdManager.PROTOCOL_DNS_SD, connL)

            // Battery-saving auto-stop timer (60 seconds)
            val timer = Runnable {
                stopDiscovery()
                onStatus("หยุดค้นหาอัตโนมัติครบ 60 วินาทีเพื่อประหยัดแบต — กด 'ค้นหา' อีกครั้งได้ตลอด")
                onAutoStopped?.invoke()
            }
            timeoutRunnable = timer
            mainHandler.postDelayed(timer, DISCOVERY_TIMEOUT_MS)
        } catch (e: Exception) {
            stopDiscovery()
            onStatus("ค้นหา Wi-Fi Debug ไม่สำเร็จ: ${e.message}")
        }
    }

    fun stopDiscovery() {
        timeoutRunnable?.let { mainHandler.removeCallbacks(it) }
        timeoutRunnable = null
        synchronized(discoveryLock) {
            resolveQueue.clear()
            isResolving.set(false)
        }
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
