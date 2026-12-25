package com.fixitshield.mobile

import android.content.Context
import android.os.Build
import io.github.muntashirakon.adb.AbsAdbConnectionManager
import org.bouncycastle.asn1.x500.X500Name
import org.bouncycastle.cert.jcajce.JcaX509CertificateConverter
import org.bouncycastle.cert.jcajce.JcaX509v3CertificateBuilder
import org.bouncycastle.operator.jcajce.JcaContentSignerBuilder
import java.io.ByteArrayOutputStream
import java.io.File
import java.math.BigInteger
import java.nio.charset.StandardCharsets
import java.security.KeyFactory
import java.security.KeyPairGenerator
import java.security.PrivateKey
import java.security.cert.Certificate
import java.security.cert.CertificateFactory
import java.security.spec.PKCS8EncodedKeySpec
import java.util.Date

/**
 * Pure-Android Wireless Debugging ADB client backed by libadb-android (ADB-over-TLS + SPAKE2 pairing).
 * Runs directly on the technician's Android phone — NO PC required.
 */
class AdbClientManager private constructor(context: Context) : AbsAdbConnectionManager() {

    private val privateKeyObj: PrivateKey
    private val certificateObj: Certificate

    init {
        setApi(Build.VERSION.SDK_INT)
        val keyDir = File(context.applicationContext.filesDir, "adb_keys").apply { mkdirs() }
        val keyFile = File(keyDir, "adb_key.pk8")
        val certFile = File(keyDir, "adb_cert.der")

        if (keyFile.exists() && certFile.exists()) {
            val pkcs8 = keyFile.readBytes()
            privateKeyObj = KeyFactory.getInstance("RSA").generatePrivate(PKCS8EncodedKeySpec(pkcs8))
            val cf = CertificateFactory.getInstance("X.509")
            certificateObj = cf.generateCertificate(certFile.inputStream())
        } else {
            val kpg = KeyPairGenerator.getInstance("RSA")
            kpg.initialize(2048)
            val keyPair = kpg.generateKeyPair()
            val now = System.currentTimeMillis()
            val issuer = X500Name("CN=FixitShieldMobile")
            val serial = BigInteger.valueOf(now)
            val certBuilder = JcaX509v3CertificateBuilder(
                issuer,
                serial,
                Date(now - 86_400_000L),
                Date(now + 10L * 365 * 86_400_000L),
                issuer,
                keyPair.public
            )
            val signer = JcaContentSignerBuilder("SHA256withRSA").build(keyPair.private)
            val cert = JcaX509CertificateConverter().getCertificate(certBuilder.build(signer))

            keyFile.writeBytes(keyPair.private.encoded)
            certFile.writeBytes(cert.encoded)
            privateKeyObj = keyPair.private
            certificateObj = cert
        }
    }

    override fun getPrivateKey(): PrivateKey = privateKeyObj
    override fun getCertificate(): Certificate = certificateObj
    override fun getDeviceName(): String = "FixitShieldMobile"

    fun pairAndVerify(host: String, pairingPort: Int, pairingCode: String): Boolean {
        return pair(host, pairingPort, pairingCode)
    }

    fun connectRemote(host: String, connectPort: Int): Boolean {
        return try {
            disconnect()
            connect(host, connectPort)
        } catch (_: Exception) {
            false
        }
    }

    fun runShell(command: String): String {
        val stream = openStream("shell:$command")
        return try {
            val input = stream.openInputStream()
            val out = ByteArrayOutputStream()
            val buf = ByteArray(4096)
            while (true) {
                val read = try {
                    input.read(buf)
                } catch (_: Exception) {
                    -1
                }
                if (read <= 0) break
                out.write(buf, 0, read)
            }
            out.toString(StandardCharsets.UTF_8.name()).trim()
        } finally {
            try { stream.close() } catch (_: Exception) {}
        }
    }

    companion object {
        @Volatile
        private var INSTANCE: AdbClientManager? = null

        fun getInstance(context: Context): AdbClientManager {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: AdbClientManager(context.applicationContext).also { INSTANCE = it }
            }
        }
    }
}
