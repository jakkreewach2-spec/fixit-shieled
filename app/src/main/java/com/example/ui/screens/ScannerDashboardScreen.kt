package com.example.ui.screens

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Assessment
import androidx.compose.material.icons.rounded.Backup
import androidx.compose.material.icons.rounded.BatterySaver
import androidx.compose.material.icons.rounded.BugReport
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.DeleteSweep
import androidx.compose.material.icons.rounded.History
import androidx.compose.material.icons.rounded.HourglassTop
import androidx.compose.material.icons.rounded.QrCode2
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Restore
import androidx.compose.material.icons.rounded.Science
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.PipelineStep
import com.example.data.PipelineStepStatus
import com.example.data.RiskLevel
import com.example.data.ScannedApp
import com.example.ui.MainUiState
import com.example.ui.components.FixitShieldLogo
import com.example.ui.components.GlassPanel
import com.example.ui.components.MetricCard
import com.example.ui.components.StatusPill
import com.example.ui.theme.FixitAmber
import com.example.ui.theme.FixitBlue
import com.example.ui.theme.FixitEmerald
import com.example.ui.theme.FixitPurple
import com.example.ui.theme.FixitRose
import com.example.ui.theme.FixitSky

@Composable
fun ScannerDashboardScreen(
    state: MainUiState,
    onRescanReal: () -> Unit,
    onRunSandboxScan: () -> Unit,
    onToggleAutoScan: () -> Unit,
    onDeleteApp: (ScannedApp) -> Unit,
    onCleanAllThreats: (List<String>) -> Unit,
    onOptimizeBattery: () -> Unit,
    onOpenWifiQr: () -> Unit,
    onOpenRollback: () -> Unit,
    onOpenRecent: () -> Unit,
    onOpenReport: () -> Unit,
    onOpenAllApps: () -> Unit,
    onOpenSandboxTests: () -> Unit,
    modifier: Modifier = Modifier
) {
    val activeThreats = state.apps.filter { it.risk == RiskLevel.HIGH && it.status == "active" }
    val suspicious = state.apps.filter { it.risk == RiskLevel.MEDIUM && it.status == "active" }
    val securityScore = when {
        state.isScanning -> (state.scanProgress * 100).toInt()
        activeThreats.isEmpty() -> 100
        else -> (100 - activeThreats.size * 22 - suspicious.size * 5).coerceIn(15, 90)
    }
    val statusColor = when {
        state.isScanning -> FixitSky
        activeThreats.isNotEmpty() -> FixitRose
        else -> FixitEmerald
    }
    val progressAnim by animateFloatAsState(targetValue = state.scanProgress, label = "scanProg")

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Real-Time Security Hero Card
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.2.dp, statusColor.copy(alpha = 0.55f))
            ) {
                Box(
                    modifier = Modifier
                        .background(
                            Brush.horizontalGradient(
                                listOf(
                                    statusColor.copy(alpha = 0.14f),
                                    Color.Transparent
                                )
                            )
                        )
                        .padding(16.dp)
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            Box(
                                modifier = Modifier.size(64.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                CircularProgressIndicator(
                                    progress = { securityScore / 100f },
                                    modifier = Modifier.size(64.dp),
                                    color = statusColor,
                                    trackColor = statusColor.copy(alpha = 0.18f),
                                    strokeWidth = 5.dp
                                )
                                FixitShieldLogo(size = 36.dp)
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Text(
                                        text = if (state.isScanning) "กำลังตรวจสอบ..."
                                        else if (activeThreats.isNotEmpty()) "พบแอพเสี่ยง ${activeThreats.size} ตัว"
                                        else "ปลอดภัย 100%",
                                        style = MaterialTheme.typography.titleLarge,
                                        color = MaterialTheme.colorScheme.onSurface,
                                        fontWeight = FontWeight.Bold
                                    )
                                    StatusPill(text = "$securityScore%", accent = statusColor)
                                }
                                Text(
                                    text = state.scanStatusText,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = "${state.deviceModelName} • ${state.androidVersion}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = FixitSky,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }

                        if (state.isScanning) {
                            LinearProgressIndicator(
                                progress = { progressAnim },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(6.dp)
                                    .clip(RoundedCornerShape(99.dp)),
                                color = FixitSky,
                                trackColor = MaterialTheme.colorScheme.outlineVariant
                            )
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Button(
                                onClick = onRescanReal,
                                enabled = !state.isScanning,
                                modifier = Modifier
                                    .weight(1f)
                                    .height(48.dp)
                                    .testTag("rescan_button"),
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = FixitBlue)
                            ) {
                                Icon(Icons.Rounded.Refresh, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text("สแกนเครื่องจริง", maxLines = 1)
                            }
                            OutlinedButton(
                                onClick = onRunSandboxScan,
                                enabled = !state.isScanning,
                                modifier = Modifier
                                    .weight(1f)
                                    .height(48.dp)
                                    .testTag("sandbox_scan_button"),
                                shape = RoundedCornerShape(14.dp),
                                border = BorderStroke(1.dp, FixitPurple.copy(alpha = 0.7f))
                            ) {
                                Icon(Icons.Rounded.Science, contentDescription = null, tint = FixitPurple, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text("จำลองตรวจไวรัส", color = FixitPurple, maxLines = 1)
                            }
                        }
                    }
                }
            }
        }

        // Quick Actions Horizontal Row
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                QuickActionChip(
                    icon = Icons.Rounded.BatterySaver,
                    label = if (state.isOptimizingBattery) "กำลังปิด..." else "ปิดแอพกินแบต",
                    accent = FixitEmerald,
                    tag = "quick_battery_stop",
                    onClick = onOptimizeBattery
                )
                QuickActionChip(
                    icon = Icons.Rounded.QrCode2,
                    label = "Wi-Fi QR Debug",
                    accent = FixitSky,
                    tag = "quick_wifi_qr",
                    onClick = onOpenWifiQr
                )
                QuickActionChip(
                    icon = Icons.Rounded.Restore,
                    label = "กู้คืน (${state.rollbackHistory.size})",
                    accent = FixitAmber,
                    tag = "quick_rollback",
                    onClick = onOpenRollback
                )
                QuickActionChip(
                    icon = Icons.Rounded.History,
                    label = "ติดตั้งล่าสุด",
                    accent = FixitRose,
                    tag = "quick_recent",
                    onClick = onOpenRecent
                )
                QuickActionChip(
                    icon = Icons.Rounded.Assessment,
                    label = "รายงานก่อน/หลัง",
                    accent = FixitBlue,
                    tag = "quick_report",
                    onClick = onOpenReport
                )
                QuickActionChip(
                    icon = Icons.Rounded.Science,
                    label = "ทดสอบ 7 ระบบ",
                    accent = FixitPurple,
                    tag = "quick_sandbox",
                    onClick = onOpenSandboxTests
                )
            }
        }

        // 2x2 Real-Time Telemetry Metrics
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    MetricCard(
                        title = "ไวรัส/โฆษณาที่พบ",
                        value = "${state.activeThreatCount}",
                        subtitle = "ตัว",
                        accent = FixitRose,
                        modifier = Modifier.weight(1f)
                    )
                    MetricCard(
                        title = "กำจัด/กักกันแล้ว",
                        value = "${state.cleanedCount}",
                        subtitle = "ตัว",
                        accent = FixitEmerald,
                        modifier = Modifier.weight(1f)
                    )
                }
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    MetricCard(
                        title = "แอพลูกค้าปลอดภัย",
                        value = "${state.protectedCount}",
                        subtitle = "แอพ",
                        accent = FixitSky,
                        modifier = Modifier.weight(1f)
                    )
                    MetricCard(
                        title = "สำรองข้อมูล (DB)",
                        value = "${state.backups.size}",
                        subtitle = "ชุด",
                        accent = FixitAmber,
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }

        // Auto-Scan & Strict Protection Policy Toggle Card
        item {
            GlassPanel {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "สแกนอัตโนมัติเมื่อเปิดแอป",
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "DB V${state.malwareDbVersion} • ${state.totalSignatures} ลายเซ็น • สแกนล่าสุด ${state.lastScanTimeLabel}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Switch(
                        checked = state.settings.autoScanEnabled,
                        onCheckedChange = { onToggleAutoScan() },
                        modifier = Modifier.testTag("auto_scan_switch"),
                        colors = SwitchDefaults.colors(checkedTrackColor = FixitEmerald)
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = FixitEmerald.copy(alpha = 0.1f),
                    border = BorderStroke(1.dp, FixitEmerald.copy(alpha = 0.35f))
                ) {
                    Row(
                        modifier = Modifier.padding(10.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Rounded.Shield, contentDescription = null, tint = FixitEmerald, modifier = Modifier.size(18.dp))
                        Text(
                            text = "ล็อกห้ามลบ 100%: True • AIS • dtac • ธนาคาร (MyMo, ธ.ก.ส., TrueMoney) • CCTV • Social • Play Store / OS",
                            style = MaterialTheme.typography.bodySmall,
                            color = FixitEmerald
                        )
                    }
                }
            }
        }

        // 6-Step Auto Pipeline Status
        item {
            GlassPanel {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "ขั้นตอนสแกนอัตโนมัติ (6 ขั้นตอน)",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    StatusPill(
                        text = if (state.settings.autoBackupEnabled) "Auto-Backup ON" else "Manual Backup",
                        accent = if (state.settings.autoBackupEnabled) FixitEmerald else FixitAmber
                    )
                }
                Spacer(modifier = Modifier.height(10.dp))
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    state.pipelineSteps.forEach { step ->
                        PipelineStepRow(step)
                    }
                }
            }
        }

        // Detected Threats Header + 1-Tap Clean Confirmed Threats
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "รายการที่ตรวจพบ (${activeThreats.size + suspicious.size})",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = "ดูทั้งหมด →",
                        style = MaterialTheme.typography.labelLarge,
                        color = FixitSky,
                        modifier = Modifier
                            .clickable { onOpenAllApps() }
                            .padding(horizontal = 8.dp, vertical = 6.dp)
                    )
                }
                val confirmedPkgs = activeThreats.filter { !it.isProtected && it.confirmedAdware }.map { it.packageName }
                if (confirmedPkgs.isNotEmpty()) {
                    Button(
                        onClick = { onCleanAllThreats(confirmedPkgs) },
                        colors = ButtonDefaults.buttonColors(containerColor = FixitRose),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .testTag("clean_all_confirmed_button")
                    ) {
                        Icon(Icons.Rounded.DeleteSweep, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("กำจัดไวรัสที่ยืนยันทั้งหมด (${confirmedPkgs.size} ตัว)", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        if (activeThreats.isEmpty() && suspicious.isEmpty()) {
            item {
                GlassPanel(borderColor = FixitEmerald.copy(alpha = 0.4f)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Icon(
                            Icons.Rounded.CheckCircle,
                            contentDescription = null,
                            tint = FixitEmerald,
                            modifier = Modifier.size(32.dp)
                        )
                        Column {
                            Text(
                                "ไม่พบไวรัสหรือแอดแวร์ที่กำลังทำงาน",
                                style = MaterialTheme.typography.titleSmall,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                "กด 'จำลองตรวจไวรัส' เพื่อทดสอบระบบกักกัน กู้คืน 1 ชม. และรายงานก่อน/หลังได้ทันที",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        } else {
            items(activeThreats + suspicious, key = { it.packageName }) { app ->
                ThreatSummaryCard(app = app, onDeleteClick = { onDeleteApp(app) })
            }
        }
    }
}

@Composable
private fun QuickActionChip(
    icon: ImageVector,
    label: String,
    accent: Color,
    tag: String,
    onClick: () -> Unit
) {
    Surface(
        modifier = Modifier
            .height(48.dp)
            .testTag(tag),
        onClick = onClick,
        shape = RoundedCornerShape(14.dp),
        color = accent.copy(alpha = 0.14f),
        border = BorderStroke(1.dp, accent.copy(alpha = 0.45f))
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Icon(icon, contentDescription = null, tint = accent, modifier = Modifier.size(18.dp))
            Text(
                text = label,
                color = accent,
                style = MaterialTheme.typography.labelLarge,
                maxLines = 1
            )
        }
    }
}

@Composable
private fun PipelineStepRow(step: PipelineStep) {
    val (icon, color) = when (step.status) {
        PipelineStepStatus.DONE -> Icons.Rounded.CheckCircle to FixitEmerald
        PipelineStepStatus.RUNNING -> Icons.Rounded.HourglassTop to FixitSky
        PipelineStepStatus.WARNING -> Icons.Rounded.Warning to FixitAmber
        PipelineStepStatus.PENDING -> Icons.Rounded.Backup to MaterialTheme.colorScheme.outline
    }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.surfaceVariant, RoundedCornerShape(12.dp))
            .padding(horizontal = 12.dp, vertical = 9.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Box(
            modifier = Modifier
                .size(28.dp)
                .background(color.copy(alpha = 0.16f), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(16.dp))
        }
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = step.title,
                style = MaterialTheme.typography.titleSmall,
                color = MaterialTheme.colorScheme.onSurface,
                maxLines = 1
            )
            Text(
                text = step.detail,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
private fun ThreatSummaryCard(
    app: ScannedApp,
    onDeleteClick: () -> Unit
) {
    val accent = if (app.risk == RiskLevel.HIGH) FixitRose else FixitAmber
    GlassPanel(borderColor = accent.copy(alpha = 0.55f)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .background(accent.copy(alpha = 0.16f), RoundedCornerShape(12.dp)),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Rounded.BugReport, contentDescription = null, tint = accent)
            }
            Column(modifier = Modifier.weight(1f)) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text(
                        text = app.appName,
                        style = MaterialTheme.typography.titleSmall,
                        color = MaterialTheme.colorScheme.onSurface,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f, fill = false)
                    )
                    StatusPill(text = "${app.riskPercent}%", accent = accent)
                }
                Text(
                    text = app.packageName,
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = app.reason,
                    style = MaterialTheme.typography.bodySmall,
                    color = accent,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
        Spacer(modifier = Modifier.height(10.dp))
        Button(
            onClick = onDeleteClick,
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
                .testTag("remove_threat_${app.packageName}"),
            shape = RoundedCornerShape(12.dp),
            colors = ButtonDefaults.buttonColors(containerColor = accent)
        ) {
            Text(
                if (app.risk == RiskLevel.HIGH) "ยืนยันกักกัน / ลบ (สำรอง 1 ชม.)" else "ตรวจสอบก่อนลบ",
                fontWeight = FontWeight.Bold
            )
        }
    }
}
