package com.example.ui.screens

import android.content.Intent
import android.provider.Settings
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AdminPanelSettings
import androidx.compose.material.icons.rounded.Apps
import androidx.compose.material.icons.rounded.Backup
import androidx.compose.material.icons.rounded.BatterySaver
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.DeveloperMode
import androidx.compose.material.icons.rounded.Key
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.RestartAlt
import androidx.compose.material.icons.rounded.Restore
import androidx.compose.material.icons.rounded.Storage
import androidx.compose.material.icons.rounded.Sync
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.ui.MainUiState
import com.example.ui.components.GlassPanel
import com.example.ui.components.StatusPill
import com.example.ui.theme.FixitAmber
import com.example.ui.theme.FixitBlue
import com.example.ui.theme.FixitEmerald
import com.example.ui.theme.FixitPurple
import com.example.ui.theme.FixitRose
import com.example.ui.theme.FixitSky
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun ToolsAndSettingsScreen(
    state: MainUiState,
    onToggleDarkMode: () -> Unit,
    onToggleAutoBackup: () -> Unit,
    onToggleNotifications: () -> Unit,
    onCreateBackup: () -> Unit,
    onDeleteBackup: (String) -> Unit,
    onOptimizeBattery: () -> Unit,
    onOpenRollback: () -> Unit,
    onOpenLicense: () -> Unit,
    onOpenAdmin: () -> Unit,
    onRunSandboxTest: (Int) -> Unit,
    onRunAllSandbox: () -> Unit,
    onResetSandbox: () -> Unit,
    onClearLogs: () -> Unit,
    onRequestNotificationPermission: () -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val dateFmt = remember { SimpleDateFormat("dd/MM HH:mm", Locale.getDefault()) }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Account & License Tier Card
        item {
            GlassPanel(borderColor = FixitPurple.copy(alpha = 0.55f)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        StatusPill(text = "PREMIUM • ${state.session.tier}", accent = FixitPurple)
                        Spacer(Modifier.height(4.dp))
                        Text(state.session.name, style = MaterialTheme.typography.titleMedium)
                        Text(
                            "${state.session.email} • คงเหลือ ${state.session.daysRemaining} วัน",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Text(
                            "หมดอายุ ${state.session.expiresAt}",
                            style = MaterialTheme.typography.labelSmall,
                            color = FixitSky
                        )
                    }
                }
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = onOpenLicense,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .testTag("open_license_button"),
                        colors = ButtonDefaults.buttonColors(containerColor = FixitBlue),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.Key, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("เติมวัน/คีย์")
                    }
                    OutlinedButton(
                        onClick = onOpenAdmin,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .testTag("open_admin_button"),
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, FixitAmber)
                    ) {
                        Icon(Icons.Rounded.AdminPanelSettings, contentDescription = null, tint = FixitAmber, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("แอดมิน", color = FixitAmber)
                    }
                }
            }
        }

        // System Settings (Dark Mode, Notifications, Auto-Backup)
        item {
            GlassPanel {
                Text("การตั้งค่าแอปและแจ้งเตือน", style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(8.dp))
                SettingToggleRow(
                    icon = if (state.settings.isDarkMode) Icons.Rounded.DarkMode else Icons.Rounded.LightMode,
                    title = "โหมดมืด (Midnight Sapphire)",
                    subtitle = if (state.settings.isDarkMode) "เปิดใช้งานโหมดมืดสบายตา" else "โหมดสว่าง Crisp White",
                    checked = state.settings.isDarkMode,
                    tag = "dark_mode_switch",
                    onToggle = onToggleDarkMode
                )
                SettingToggleRow(
                    icon = Icons.Rounded.Notifications,
                    title = "แจ้งเตือนความปลอดภัย & สำรองข้อมูล",
                    subtitle = "แจ้งเตือนเมื่อพบไวรัส, เชื่อมต่อ Wi-Fi Debug, และ Auto-Purge",
                    checked = state.settings.notificationsEnabled,
                    tag = "notif_switch",
                    onToggle = {
                        if (!state.settings.notificationsEnabled) onRequestNotificationPermission()
                        onToggleNotifications()
                    }
                )
                SettingToggleRow(
                    icon = Icons.Rounded.Backup,
                    title = "สำรองข้อมูลอัตโนมัติ (Auto-Backup)",
                    subtitle = "บันทึกจุดย้อนกลับอัตโนมัติทุกครั้งหลังสแกน",
                    checked = state.settings.autoBackupEnabled,
                    tag = "autobackup_switch",
                    onToggle = onToggleAutoBackup
                )
            }
        }

        // Battery Saver & Background App Stopper Card
        item {
            GlassPanel(borderColor = FixitEmerald.copy(alpha = 0.55f)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Rounded.BatterySaver, contentDescription = null, tint = FixitEmerald, modifier = Modifier.size(20.dp))
                    Text("ประหยัดแบตเตอรี่ & ปิดแอพเบื้องหลัง", style = MaterialTheme.typography.titleMedium)
                }
                Spacer(Modifier.height(4.dp))
                Text(
                    if (state.lastStoppedBgCount > 0) {
                        "ปิดล่าสุด ${state.lastStoppedBgCount} แอพ • คืน RAM ~${state.lastFreedRamMb} MB (ไม่แตะแอพธนาคาร/CCTV/Social/ระบบ)"
                    } else {
                        "ปิดเฉพาะแอพเบื้องหลังที่กินแบตโดยไม่แตะแอพระบบ ธนาคาร CCTV และโซเชียล"
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = onOptimizeBattery,
                        enabled = !state.isOptimizingBattery,
                        colors = ButtonDefaults.buttonColors(containerColor = FixitEmerald),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .testTag("optimize_battery_button")
                    ) {
                        Icon(Icons.Rounded.BatterySaver, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(if (state.isOptimizingBattery) "กำลังปิด..." else "ปิดแอพกินแบตทันที")
                    }
                    OutlinedButton(
                        onClick = {
                            runCatching {
                                context.startActivity(
                                    Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                )
                            }
                        },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.height(48.dp)
                    ) {
                        Text("ตั้งค่าแบต")
                    }
                }
            }
        }

        // Local Database & Auto-Backup Manager
        item {
            GlassPanel(borderColor = FixitEmerald.copy(alpha = 0.5f)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Rounded.Storage, contentDescription = null, tint = FixitEmerald, modifier = Modifier.size(18.dp))
                            Text("ฐานข้อมูลภายในเครื่อง & สำรองอัตโนมัติ", style = MaterialTheme.typography.titleMedium)
                        }
                        Text(
                            "ขนาด DB: ${state.dbSizeKb} KB • เก็บข้อมูล ${state.backups.size} ชุด • Rollback 1 ชม.: ${state.rollbackHistory.size} รายการ",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = onCreateBackup,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .testTag("manual_backup_button"),
                        colors = ButtonDefaults.buttonColors(containerColor = FixitEmerald),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.Backup, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("สำรองทันที")
                    }
                    OutlinedButton(
                        onClick = onOpenRollback,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.Restore, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("กู้คืน (${state.rollbackHistory.size})")
                    }
                }
            }
        }

        items(state.backups.take(4), key = { it.id }) { snap ->
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("${snap.label} • ${dateFmt.format(Date(snap.createdAtMs))}", style = MaterialTheme.typography.titleSmall)
                        Text(
                            "แอพ ${snap.totalAppsCount} • เสี่ยง ${snap.threatsFoundCount} • ลบ ${snap.removedCount} • อะไหล่ร้าน ${snap.customPartsCount}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    IconButton(onClick = { onDeleteBackup(snap.id) }) {
                        Icon(Icons.Rounded.DeleteOutline, contentDescription = "ลบชุดสำรอง", tint = FixitRose)
                    }
                }
            }
        }

        // System Shortcuts & Device Info
        item {
            GlassPanel {
                Text("ข้อมูลเครื่องและทางลัดซ่อมแซม", style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(6.dp))
                Text(
                    "รุ่น: ${state.deviceModelName}\nระบบ: ${state.androidVersion}\nBuild: ${state.buildId}",
                    style = MaterialTheme.typography.labelSmall,
                    color = FixitSky
                )
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(
                        onClick = {
                            runCatching {
                                context.startActivity(
                                    Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                )
                            }
                        },
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.DeveloperMode, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("นักพัฒนา", maxLines = 1)
                    }
                    OutlinedButton(
                        onClick = {
                            runCatching {
                                context.startActivity(
                                    Intent(Settings.ACTION_MANAGE_APPLICATIONS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                )
                            }
                        },
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.Apps, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("จัดการแอพ", maxLines = 1)
                    }
                    OutlinedButton(
                        onClick = {
                            runCatching {
                                context.startActivity(
                                    Intent(Settings.ACTION_SYNC_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                )
                            }
                        },
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.Sync, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("บัญชี", maxLines = 1)
                    }
                }
            }
        }

        // 7-Function Safe Sandbox Test Suite
        item {
            GlassPanel(borderColor = FixitPurple.copy(alpha = 0.5f)) {
                Text("ทดสอบฟังก์ชันใหม่ V.1.0.2 (Safe Sandbox)", style = MaterialTheme.typography.titleMedium)
                Text(
                    "ทดสอบระบบป้องกัน ลบแบบยืนยัน Launcher ปลอม และการลบสำรอง 1 ชม. โดยไม่กระทบมือถือจริง",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = onRunAllSandbox,
                        colors = ButtonDefaults.buttonColors(containerColor = FixitEmerald),
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .testTag("run_all_sandbox_button"),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("รันครบ 7 ระบบ")
                    }
                    OutlinedButton(
                        onClick = onResetSandbox,
                        modifier = Modifier.height(48.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.RestartAlt, contentDescription = null)
                    }
                }
                Spacer(Modifier.height(10.dp))
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    state.sandboxTests.forEach { t ->
                        val accent = when (t.passed) {
                            true -> FixitEmerald
                            false -> FixitRose
                            null -> MaterialTheme.colorScheme.outline
                        }
                        Surface(
                            onClick = { onRunSandboxTest(t.id) },
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            border = BorderStroke(1.dp, accent.copy(alpha = 0.6f))
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 12.dp, vertical = 10.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(t.title, style = MaterialTheme.typography.titleSmall)
                                    Text(t.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                StatusPill(text = t.badgeText, accent = if (t.passed == null) FixitSky else accent)
                            }
                        }
                    }
                }
            }
        }

        // Real-time Logs Panel
        item {
            GlassPanel {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("บันทึกการทำงาน (Logs ${state.logs.size})", style = MaterialTheme.typography.titleMedium)
                    OutlinedButton(onClick = onClearLogs, modifier = Modifier.height(48.dp)) {
                        Text("ล้าง")
                    }
                }
                Spacer(Modifier.height(8.dp))
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(MaterialTheme.colorScheme.background, RoundedCornerShape(12.dp))
                        .padding(10.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    if (state.logs.isEmpty()) {
                        Text("ยังไม่มีบันทึกการทำงาน", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    } else {
                        state.logs.take(15).forEach { log ->
                            val color = when (log.level) {
                                "SUCCESS" -> FixitEmerald
                                "WARN" -> FixitAmber
                                "ERROR" -> FixitRose
                                else -> MaterialTheme.colorScheme.onSurfaceVariant
                            }
                            Text("[${log.time}] ${log.message}", style = MaterialTheme.typography.labelSmall, color = color)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SettingToggleRow(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    title: String,
    subtitle: String,
    checked: Boolean,
    tag: String,
    onToggle: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Icon(icon, contentDescription = null, tint = FixitSky, modifier = Modifier.size(22.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.titleSmall)
            Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        Switch(
            checked = checked,
            onCheckedChange = { onToggle() },
            modifier = Modifier.testTag(tag),
            colors = SwitchDefaults.colors(checkedTrackColor = FixitEmerald)
        )
    }
}
