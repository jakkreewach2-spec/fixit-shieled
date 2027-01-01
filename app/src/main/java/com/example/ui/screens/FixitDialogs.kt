package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.RiskLevel
import com.example.data.RollbackEntry
import com.example.data.ScannedApp
import com.example.ui.MainUiState
import com.example.ui.components.StatusPill
import com.example.ui.theme.FixitAmber
import com.example.ui.theme.FixitBlue
import com.example.ui.theme.FixitEmerald
import com.example.ui.theme.FixitRose
import com.example.ui.theme.FixitSky
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun ConfirmDeleteDialog(
    candidates: List<ScannedApp>,
    onDismiss: () -> Unit,
    onConfirm: (List<String>) -> Unit
) {
    // Only auto-check confirmed high-risk adware/rogue launcher apps; never auto-check unknown suspicious APKs
    var selected by remember(candidates) {
        mutableStateOf(
            candidates.filter { it.confirmedAdware || it.isRogueLauncher || it.risk == RiskLevel.HIGH }
                .map { it.packageName }
                .toSet()
        )
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("ยืนยันก่อนลบ (${candidates.size} รายการ)", fontWeight = FontWeight.Bold) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    "แอพต้องสงสัยทั่วไปจะไม่ถูกติ๊กเลือกอัตโนมัติ ทุกแอพที่ลบจะสำรองกู้คืนได้ 1 ชั่วโมง",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                LazyColumn(
                    modifier = Modifier.heightIn(max = 300.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    items(candidates, key = { it.packageName }) { app ->
                        val isChecked = app.packageName in selected
                        val accent = if (app.risk == RiskLevel.HIGH) FixitRose else FixitAmber
                        Surface(
                            onClick = {
                                selected = if (isChecked) selected - app.packageName else selected + app.packageName
                            },
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            border = BorderStroke(1.dp, if (isChecked) accent else MaterialTheme.colorScheme.outline)
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Checkbox(
                                    checked = isChecked,
                                    onCheckedChange = {
                                        selected = if (isChecked) selected - app.packageName else selected + app.packageName
                                    }
                                )
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(app.appName, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    Text(app.packageName, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    Text(app.reason, style = MaterialTheme.typography.bodySmall, color = accent, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                }
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = { onConfirm(selected.toList()) },
                enabled = selected.isNotEmpty(),
                colors = ButtonDefaults.buttonColors(containerColor = FixitRose)
            ) {
                Text("ลบเฉพาะที่เลือก (${selected.size})")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("ข้าม") }
        }
    )
}

@Composable
fun RollbackDialog(
    entries: List<RollbackEntry>,
    onDismiss: () -> Unit,
    onRestoreOne: (String) -> Unit,
    onRestoreAll: () -> Unit,
    onClearAll: () -> Unit
) {
    var nowMs by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(entries.isEmpty()) {
        if (entries.isEmpty()) return@LaunchedEffect
        nowMs = System.currentTimeMillis()
        while (true) {
            delay(1000L)
            nowMs = System.currentTimeMillis()
        }
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("กู้คืนแอพ (เก็บไม่เกิน 1 ชม.)", fontWeight = FontWeight.Bold) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    "แสดงรายการล่าสุดไว้บนสุด กู้คืนข้อมูล 100% และลบไฟล์สำรองทันทีหลังครบ 1 ชม.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                if (entries.isEmpty()) {
                    Text(
                        "ไม่มีรายการรอการกู้คืน — แอพทั้งหมดปลอดภัย",
                        style = MaterialTheme.typography.bodyMedium,
                        color = FixitEmerald,
                        modifier = Modifier.padding(vertical = 16.dp)
                    )
                } else {
                    LazyColumn(
                        modifier = Modifier.heightIn(max = 300.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        items(entries, key = { it.id }) { entry ->
                            val remainSec = ((entry.expiresAtMs - nowMs) / 1000L).coerceAtLeast(0L)
                            val mm = remainSec / 60L
                            val ss = remainSec % 60L
                            val urgent = remainSec < 600L
                            val timerColor = if (urgent) FixitRose else FixitAmber
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant,
                                border = BorderStroke(1.dp, timerColor.copy(alpha = 0.55f))
                            ) {
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(10.dp),
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(entry.appName, style = MaterialTheme.typography.titleSmall, maxLines = 1, modifier = Modifier.weight(1f))
                                        StatusPill(text = String.format(Locale.getDefault(), "เหลือ %02d:%02d", mm, ss), accent = timerColor)
                                    }
                                    Text(entry.packageName, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.End
                                    ) {
                                        Button(
                                            onClick = { onRestoreOne(entry.id) },
                                            colors = ButtonDefaults.buttonColors(containerColor = FixitEmerald),
                                            modifier = Modifier.height(48.dp)
                                        ) {
                                            Text("กู้คืน 100%")
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            if (entries.isNotEmpty()) {
                Button(
                    onClick = onRestoreAll,
                    colors = ButtonDefaults.buttonColors(containerColor = FixitEmerald)
                ) {
                    Text("กู้คืนทั้งหมด")
                }
            } else {
                TextButton(onClick = onDismiss) { Text("ปิด") }
            }
        },
        dismissButton = {
            if (entries.isNotEmpty()) {
                TextButton(onClick = onClearAll) { Text("ล้างประวัติ", color = FixitRose) }
            }
        }
    )
}

@Composable
fun RecentAppsDialog(
    apps: List<ScannedApp>,
    onDismiss: () -> Unit,
    onDeleteApp: (ScannedApp) -> Unit
) {
    val dateFmt = remember { SimpleDateFormat("dd/MM HH:mm", Locale.getDefault()) }
    val sorted = remember(apps) {
        apps.filter { !it.isSystem && it.status == "active" }
            .sortedByDescending { it.lastUpdateTimeMs }
            .take(12)
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("แอพติดตั้งล่าสุด (${sorted.size})", fontWeight = FontWeight.Bold) },
        text = {
            LazyColumn(
                modifier = Modifier.heightIn(max = 320.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(sorted, key = { it.packageName }) { app ->
                    val isRisk = app.risk == RiskLevel.HIGH || app.risk == RiskLevel.MEDIUM
                    val accent = if (app.risk == RiskLevel.HIGH) FixitRose else if (app.risk == RiskLevel.MEDIUM) FixitAmber else FixitEmerald
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant,
                        border = BorderStroke(1.dp, accent.copy(alpha = 0.5f))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(app.appName, style = MaterialTheme.typography.titleSmall, maxLines = 1)
                                Text(dateFmt.format(Date(app.lastUpdateTimeMs)), style = MaterialTheme.typography.labelSmall, color = FixitSky)
                                Text(app.packageName, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1)
                            }
                            if (isRisk && !app.isProtected) {
                                TextButton(onClick = { onDeleteApp(app) }) {
                                    Text("ลบ", color = FixitRose, fontWeight = FontWeight.Bold)
                                }
                            } else {
                                StatusPill(text = "ปลอดภัย", accent = FixitEmerald)
                            }
                        }
                    }
                }
            }
        },
        confirmButton = { TextButton(onClick = onDismiss) { Text("ปิด") } }
    )
}

@Composable
fun BeforeAfterReportDialog(
    state: MainUiState,
    onDismiss: () -> Unit,
    onOpenRollback: () -> Unit
) {
    val before = if (state.beforeSnapshotCount > 0) state.beforeSnapshotCount else state.apps.size
    val removed = state.removedCount
    val after = (before - removed).coerceAtLeast(0)

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("รายงานก่อน / หลัง / ที่ลบ", fontWeight = FontWeight.Bold) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    ReportTile("ก่อนสแกน", "$before", FixitSky, Modifier.weight(1f))
                    ReportTile("ลบ/กักกัน", "$removed", FixitRose, Modifier.weight(1f))
                    ReportTile("คงเหลือ", "$after", FixitEmerald, Modifier.weight(1f))
                }
                Text(
                    "แอพลูกค้าที่ได้รับการปกป้องห้ามลบ: ${state.protectedCount} รายการ\n" +
                        "รายการรอการกู้คืน (เก็บ 1 ชม.): ${state.rollbackHistory.size} รายการ\n" +
                        "จุดสำรองอัตโนมัติใน DB: ${state.backups.size} ชุด",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    onDismiss()
                    onOpenRollback()
                },
                colors = ButtonDefaults.buttonColors(containerColor = FixitEmerald)
            ) {
                Text("กู้คืนแอพ")
            }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("ปิด") } }
    )
}

@Composable
private fun ReportTile(label: String, value: String, color: Color, modifier: Modifier) {
    Column(
        modifier = modifier
            .background(color.copy(alpha = 0.14f), RoundedCornerShape(12.dp))
            .padding(10.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(value, style = MaterialTheme.typography.titleLarge, color = color, fontWeight = FontWeight.Bold)
        Text(label, style = MaterialTheme.typography.labelMedium, color = color)
    }
}

@Composable
fun LicenseDialog(
    state: MainUiState,
    onDismiss: () -> Unit,
    onActivate: (String, String) -> Unit
) {
    var key by remember { mutableStateOf("") }
    var email by remember { mutableStateOf(state.session.email) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("เปิดใช้งาน / เติมวัน License Key", fontWeight = FontWeight.Bold) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("แพ็กเกจปัจจุบัน: ${state.session.tier} (${state.session.daysRemaining} วัน)", style = MaterialTheme.typography.bodySmall, color = FixitSky)
                OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text("อีเมล") }, singleLine = true)
                OutlinedTextField(value = key, onValueChange = { key = it }, label = { Text("License Key เช่น FIXIT-GOLD-180D-DEMO2") }, singleLine = true)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    OutlinedButton(onClick = { key = "FIXIT-BASIC-7D-DEMO1" }, modifier = Modifier.weight(1f)) { Text("7D") }
                    OutlinedButton(onClick = { key = "FIXIT-GOLD-180D-DEMO2" }, modifier = Modifier.weight(1f)) { Text("180D") }
                    OutlinedButton(onClick = { key = "FIXIT-ROYAL-5Y-DEMO3" }, modifier = Modifier.weight(1f)) { Text("5Y") }
                }
            }
        },
        confirmButton = {
            Button(onClick = {
                onActivate(key, email)
                onDismiss()
            }) { Text("ยืนยันคีย์") }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("ปิด") } }
    )
}

@Composable
fun AdminDialog(
    state: MainUiState,
    onDismiss: () -> Unit,
    onVerifyPin: (String) -> Boolean,
    onGenerateKey: (String, String) -> Unit,
    onRevokeKey: (String) -> Unit
) {
    var pinInput by remember { mutableStateOf("") }
    var noteInput by remember { mutableStateOf("") }
    var tier by remember { mutableStateOf("GOLD") }
    val clipboard = LocalClipboardManager.current

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("ระบบจัดการแอดมิน", fontWeight = FontWeight.Bold) },
        text = {
            if (!state.isAdminAuthenticated) {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("กรอกรหัสผ่านแอดมิน (Admin PIN: ค่าเริ่มต้น FIXIT-2026)", style = MaterialTheme.typography.bodySmall)
                    OutlinedTextField(
                        value = pinInput,
                        onValueChange = { pinInput = it },
                        label = { Text("Admin PIN") },
                        visualTransformation = PasswordVisualTransformation(),
                        singleLine = true
                    )
                }
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("สร้าง License Key ใหม่", style = MaterialTheme.typography.titleSmall)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("BASIC", "GOLD", "ROYAL").forEach { t ->
                            Surface(
                                onClick = { tier = t },
                                shape = RoundedCornerShape(10.dp),
                                color = if (tier == t) FixitBlue else MaterialTheme.colorScheme.surfaceVariant,
                                modifier = Modifier.height(40.dp)
                            ) {
                                Row(modifier = Modifier.padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Text(t, color = if (tier == t) Color.White else MaterialTheme.colorScheme.onSurface, style = MaterialTheme.typography.labelLarge)
                                }
                            }
                        }
                    }
                    OutlinedTextField(value = noteInput, onValueChange = { noteInput = it }, label = { Text("หมายเหตุลูกค้า") }, singleLine = true)
                    Button(
                        onClick = { onGenerateKey(tier, noteInput); noteInput = "" },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text("+ สร้างคีย์ $tier") }
                    Spacer(Modifier.height(4.dp))
                    Text("คีย์ทั้งหมด (${state.licenseKeys.size})", style = MaterialTheme.typography.titleSmall)
                    LazyColumn(modifier = Modifier.heightIn(max = 180.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(state.licenseKeys, key = { it.key }) { item ->
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant,
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(8.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(item.key, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                                        Text("${item.tier} • ${item.status}", style = MaterialTheme.typography.bodySmall, color = if (item.status == "AVAILABLE") FixitEmerald else FixitAmber)
                                    }
                                    Row {
                                        TextButton(onClick = { clipboard.setText(AnnotatedString(item.key)) }) {
                                            Text("คัดลอก")
                                        }
                                        if (item.status != "REVOKED") {
                                            TextButton(onClick = { onRevokeKey(item.key) }) {
                                                Text("ยกเลิก", color = FixitRose)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            if (!state.isAdminAuthenticated) {
                Button(onClick = { onVerifyPin(pinInput) }) { Text("เข้าสู่ระบบ") }
            } else {
                TextButton(onClick = onDismiss) { Text("ปิด") }
            }
        },
        dismissButton = {
            if (!state.isAdminAuthenticated) {
                TextButton(onClick = onDismiss) { Text("ยกเลิก") }
            }
        }
    )
}
