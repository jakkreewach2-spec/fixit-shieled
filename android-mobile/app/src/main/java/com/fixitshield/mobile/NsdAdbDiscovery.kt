package com.fixitshield.mobile

import android.content.Context
import android.net.nsd.NsdManager
import android.net.nsd.NsdServiceInfo
import android.net.wifi.WifiManager
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.coroutines.resume

data class DiscoveredAdbEndpoint(
    val serviceName: String,
    val hostIp: String,
    val port: Int
)

/**
 * Discovers Android 11+ Wireless Debugging mDNS services on the same Wi-Fi LAN:
 * - _adb-tls-pairing._tcp (matches QR code S:<serviceName>)
 * - _adb-tls-connect._tcp (auto-finds live ADB TLS connect port after pairing)
 */
class NsdAdbDiscovery(private val context: Context) {

    companion object {
        const val SERVICE_PAIRING = "_adb-tls-pairing._tcp."
        const val SERVICE_CONNECT = "_adb-tls-connect._tcp."
    }

    suspend fun discoverService(
        serviceType: String,
        preferredServiceName: String? = null,
        preferredHostIp: String? = null,
        timeoutMs: Long = 12_000L
    ): DiscoveredAdbEndpoint? = withTimeoutOrNull(timeoutMs) {
        val nsdManager = context.getSystemService(Context.NSD_SERVICE) as? NsdManager
            ?: return@withTimeoutOrNull null
        val wifiManager = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as? WifiManager
        val multicastLock = wifiManager?.createMulticastLock("FixitShieldAdbNsd")?.apply {
            setReferenceCounted(false)
            try { acquire() } catch (_: Exception) {}
        }

        suspendCancellableCoroutine<DiscoveredAdbEndpoint?> { cont ->
            var resumed = false
            var listener: NsdManager.DiscoveryListener? = null

            fun finish(endpoint: DiscoveredAdbEndpoint?) {
                if (resumed) return
                resumed = true
                try { listener?.let { nsdManager.stopServiceDiscovery(it) } } catch (_: Exception) {}
                try { if (multicastLock?.isHeld == true) multicastLock.release() } catch (_: Exception) {}
                if (cont.isActive) cont.resume(endpoint)
            }

            listener = object : NsdManager.DiscoveryListener {
                override fun onDiscoveryStarted(regType: String) {}
                override fun onDiscoveryStopped(serviceType: String) {}
                override fun onStartDiscoveryFailed(serviceType: String, errorCode: Int) {
                    finish(null)
                }
                override fun onStopDiscoveryFailed(serviceType: String, errorCode: Int) {}
                override fun onServiceLost(service: NsdServiceInfo) {}

                override fun onServiceFound(service: NsdServiceInfo) {
                    if (resumed) return
                    val name = service.serviceName.orEmpty()
                    if (!preferredServiceName.isNullOrBlank() &&
                        !name.equals(preferredServiceName, ignoreCase = true) &&
                        !name.startsWith(preferredServiceName, ignoreCase = true)
                    ) {
                        return
                    }
                    try {
                        @Suppress("DEPRECATION")
                        nsdManager.resolveService(service, object : NsdManager.ResolveListener {
                            override fun onResolveFailed(serviceInfo: NsdServiceInfo, errorCode: Int) {}
                            override fun onServiceResolved(resolved: NsdServiceInfo) {
                                if (resumed) return
                                @Suppress("DEPRECATION")
                                val hostAddr = resolved.host?.hostAddress ?: return
                                if (!preferredHostIp.isNullOrBlank() && hostAddr != preferredHostIp) {
                                    return
                                }
                                if (resolved.port > 0) {
                                    finish(
                                        DiscoveredAdbEndpoint(
                                            serviceName = resolved.serviceName.orEmpty(),
                                            hostIp = hostAddr,
                                            port = resolved.port
                                        )
                                    )
                                }
                            }
                        })
                    } catch (_: Exception) {}
                }
            }

            try {
                nsdManager.discoverServices(serviceType, NsdManager.PROTOCOL_DNS_SD, listener)
            } catch (_: Exception) {
                finish(null)
            }

            cont.invokeOnCancellation {
                try { listener?.let { nsdManager.stopServiceDiscovery(it) } } catch (_: Exception) {}
                try { if (multicastLock?.isHeld == true) multicastLock.release() } catch (_: Exception) {}
            }
        }
    }
}
