package com.example.data

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.example.R

object NotificationHelper {
    private const val CHANNEL_SECURITY = "fixit_security_alerts"
    private const val CHANNEL_BACKUP = "fixit_backup_status"

    fun ensureChannels(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val secChannel = NotificationChannel(
                CHANNEL_SECURITY,
                "แจ้งเตือนความปลอดภัย & Wi-Fi Debug",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = "แจ้งเตือนผลการสแกนไวรัส ภัยคุกคามที่พบ และสถานะเชื่อมต่อ Wi-Fi Debug"
            }
            val backupChannel = NotificationChannel(
                CHANNEL_BACKUP,
                "แจ้งเตือนการสำรองข้อมูล & กู้คืน",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "แจ้งเตือนเมื่อสำรองข้อมูลอัตโนมัติหรือล้างข้อมูลสำรองที่ครบ 1 ชั่วโมง"
            }
            manager.createNotificationChannel(secChannel)
            manager.createNotificationChannel(backupChannel)
        }
    }

    fun hasPermission(context: Context): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
    }

    fun postSecurityAlert(context: Context, title: String, message: String, id: Int = 1001) {
        if (!hasPermission(context)) return
        ensureChannels(context)
        val notif = NotificationCompat.Builder(context, CHANNEL_SECURITY)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(message)
            .setStyle(NotificationCompat.BigTextStyle().bigText(message))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)
            .build()
        try {
            NotificationManagerCompat.from(context).notify(id, notif)
        } catch (_: SecurityException) {
            // Permission revoked at runtime
        }
    }

    fun postBackupAlert(context: Context, title: String, message: String, id: Int = 2001) {
        if (!hasPermission(context)) return
        ensureChannels(context)
        val notif = NotificationCompat.Builder(context, CHANNEL_BACKUP)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(message)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setAutoCancel(true)
            .build()
        try {
            NotificationManagerCompat.from(context).notify(id, notif)
        } catch (_: SecurityException) {
            // Permission revoked at runtime
        }
    }
}
