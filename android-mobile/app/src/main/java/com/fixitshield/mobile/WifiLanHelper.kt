package com.fixitshield.mobile

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import java.net.Inet4Address

data class WifiAdbQrPayload(
    val serviceName: String,
    val pairingCode: String,
    val raw: String
)

data class LocalWifiInfo(
    val connected: Boolean,
    val ipv4: String?,
    val prefixLength: Int,
    val networkCidr: String
)

object WifiLanHelper {

    /**
     * Parses Android 11+ Wireless Debugging QR code format:
     * WIFI:T:ADB;S:<serviceName>;P:<pairingCode>;;
     */
    fun parseAdbQrCode(raw: String?): WifiAdbQrPayload? {
        if (raw.isNullOrBlank()) return null
        val trimmed = raw.trim()
        if (!trimmed.startsWith("WIFI:", ignoreCase = true)) return null

        val fields = mutableMapOf<String, String>()
        val body = trimmed.removePrefix("WIFI:").removePrefix("wifi:")
        val tokens = body.split(";")
        for (token in tokens) {
            val idx = token.indexOf(':')
            if (idx > 0) {
                val key = token.substring(0, idx).uppercase()
                val value = token.substring(idx + 1)
                fields[key] = value
            }
        }
        if (fields["T"]?.uppercase() != "ADB") return null
        val serviceName = fields["S"]?.trim().orEmpty()
        val pairingCode = fields["P"]?.trim().orEmpty()
        if (serviceName.isEmpty() || pairingCode.isEmpty()) return null
        return WifiAdbQrPayload(serviceName = serviceName, pairingCode = pairingCode, raw = trimmed)
    }

    /**
     * Checks active Wi-Fi IPv4 address and CIDR prefix length.
     */
    fun getLocalWifiInfo(context: Context): LocalWifiInfo {
        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
            ?: return LocalWifiInfo(false, null, 24, "ไม่พบ Wi-Fi")
        val network = cm.activeNetwork
            ?: return LocalWifiInfo(false, null, 24, "ยังไม่ได้เชื่อมต่อ Wi-Fi")
        val caps = cm.getNetworkCapabilities(network)
            ?: return LocalWifiInfo(false, null, 24, "ยังไม่ได้เชื่อมต่อ Wi-Fi")
        if (!caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) {
            return LocalWifiInfo(false, null, 24, "กรุณาเชื่อมต่อ Wi-Fi วงแลนเดียวกับเครื่องลูกค้า")
        }
        val linkProps = cm.getLinkProperties(network)
            ?: return LocalWifiInfo(false, null, 24, "ไม่พบ IP Wi-Fi")
        for (linkAddr in linkProps.linkAddresses) {
            val addr = linkAddr.address
            if (addr is Inet4Address && !addr.isLoopbackAddress) {
                val ip = addr.hostAddress ?: continue
                val prefix = linkAddr.prefixLength.coerceIn(8, 30)
                return LocalWifiInfo(true, ip, prefix, "$ip/$prefix")
            }
        }
        return LocalWifiInfo(false, null, 24, "ไม่พบ IPv4 ของ Wi-Fi")
    }

    /**
     * Verifies both technician phone and customer phone share the exact same Wi-Fi LAN subnet.
     */
    fun isSameSubnet(localIp: String?, targetIp: String?, prefixLength: Int = 24): Boolean {
        if (localIp.isNullOrBlank() || targetIp.isNullOrBlank()) return false
        val a = ipv4ToInt(localIp) ?: return false
        val b = ipv4ToInt(targetIp) ?: return false
        val mask = if (prefixLength <= 0) 0 else (-1 shl (32 - prefixLength.coerceIn(1, 32)))
        return (a and mask) == (b and mask)
    }

    private fun ipv4ToInt(ip: String): Int? {
        val parts = ip.trim().split(".")
        if (parts.size != 4) return null
        var result = 0
        for (p in parts) {
            val n = p.toIntOrNull() ?: return null
            if (n !in 0..255) return null
            result = (result shl 8) or n
        }
        return result
    }
}
