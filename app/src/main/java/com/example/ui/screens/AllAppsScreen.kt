package com.example.ui.screens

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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Android
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.VisibilityOff
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.ProtectionEngine
import com.example.data.RiskLevel
import com.example.data.ScannedApp
import com.example.ui.MainUiState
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

private enum class AppFilter(val label: String) {
    ALL("ทั้งหมด"),
    THREAT("ไวรัส/เสี่ยง"),
    APK("APK นอกสโตร์"),
    USER("แอพผู้ใช้"),
    SYSTEM("แอพระบบ")
}

@Composable
fun AllAppsScreen(
    state: MainUiState,
    onDeletePackages: (List<String>) -> Unit,
    modifier: Modifier = Modifier
) {
    var query by remember { mutableStateOf("") }
    var filter by remember { mutableStateOf(AppFilter.ALL) }
    var selected by remember { mutableStateOf(setOf<String>()) }
    var detailApp by remember { mutableStateOf<ScannedApp?>(null) }

    val filtered = remember(state.apps, query, filter) {
        state.apps.filter { app ->
            val matchFilter = when (filter) {
                AppFilter.ALL -> true
                AppFilter.THREAT -> (app.risk == RiskLevel.HIGH || app.risk == RiskLevel.MEDIUM) && app.status == "active"
                AppFilter.APK -> app.isSideload && !app.isSystem
                AppFilter.USER -> !app.isSystem
                AppFilter.SYSTEM -> app.isSystem
            }
            val q = query.trim().lowercase()
            val matchQuery = q.isBlank() || app.appName.lowercase().contains(q) || app.packageName.lowercase().contains(q)
            matchFilter && matchQuery
        }
    }

    Box(modifier = modifier.fillMaxSize()) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Search Bar
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                placeholder = { Text("ค้นหาชื่อแอพหรือแพ็กเกจ...") },
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                trailingIcon = {
                    if (query.isNotEmpty()) {
                        IconButton(onClick = { query = "" }) {
                            Icon(Icons.Rounded.Close, contentDescription = stringResource(R.string.cd_search_clear))
                        }
                    }
                },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 10.dp)
                    .testTag("apps_search_input")
            )

            // Filter Pills
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                AppFilter.entries.forEach { f ->
                    val count = when (f) {
                        AppFilter.ALL -> state.apps.size
                        AppFilter.THREAT -> state.activeThreatCount + state.suspiciousCount
                        AppFilter.APK -> state.apkSideloadCount
                        AppFilter.USER -> state.userAppsCount
                        AppFilter.SYSTEM -> state.systemAppsCount
                    }
                    val active = filter == f
                    val accent = when (f) {
                        AppFilter.THREAT -> FixitRose
                        AppFilter.APK -> FixitEmerald
                        AppFilter.SYSTEM -> FixitSky
                        else -> FixitBlue
                    }
                    Surface(
                        onClick = { filter = f },
                        shape = RoundedCornerShape(12.dp),
                        color = if (active) accent else MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, if (active) accent else MaterialTheme.colorScheme.outline),
                        modifier = Modifier.height(48.dp)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                text = "${f.label} ($count)",
                                style = MaterialTheme.typography.labelLarge,
                                color = if (active) Color.White else MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }
                }
            }

            // Color Border Legend
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp)
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                LegendDot("ไวรัส", FixitRose)
                LegendDot("ปกป้อง/APK", FixitEmerald)
                LegendDot("แอพระบบ", FixitSky)
                LegendDot("ซ่อนไอคอน", FixitPurple)
            }

            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(
                    start = 16.dp,
                    end = 16.dp,
                    bottom = if (selected.isNotEmpty()) 96.dp else 16.dp
                ),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(filtered, key = { it.packageName }) { app ->
                    AppInspectorCard(
                        app = app,
                        checked = app.packageName in selected,
                        onToggleSelect = {
                            if (!ProtectionEngine.isStrictlyProtected(app)) {
                                selected = if (app.packageName in selected) selected - app.packageName else selected + app.packageName
                            }
                        },
                        onInspect = { detailApp = app }
                    )
                }
            }
        }

        // Floating Multi-Select Delete Bar
        if (selected.isNotEmpty()) {
            Surface(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(16.dp)
                    .fillMaxWidth(),
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.5.dp, FixitSky),
                shadowElevation = 8.dp
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = "เลือกแล้ว ${selected.size} แอพ",
                        style = MaterialTheme.typography.titleSmall,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        TextButton(onClick = { selected = emptySet() }) {
                            Text("ล้าง")
                        }
                        Button(
                            onClick = {
                                val pkgs = selected.toList()
                                selected = emptySet()
                                onDeletePackages(pkgs)
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = FixitRose),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .height(48.dp)
                                .testTag("delete_selected_apps_button")
                        ) {
                            Icon(Icons.Rounded.Delete, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("ลบที่เลือก")
                        }
                    }
                }
            }
        }
    }

    detailApp?.let { app ->
        AppDetailDialog(
            app = app,
            onDismiss = { detailApp = null },
            onDelete = {
                detailApp = null
                onDeletePackages(listOf(app.packageName))
            }
        )
    }
}

@Composable
private fun LegendDot(label: String, color: Color) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        Box(
            modifier = Modifier
                .size(8.dp)
                .background(color, RoundedCornerShape(99.dp))
        )
        Text(label, style = MaterialTheme.typography.labelMedium, color = color)
    }
}

@Composable
private fun AppInspectorCard(
    app: ScannedApp,
    checked: Boolean,
    onToggleSelect: () -> Unit,
    onInspect: () -> Unit
) {
    val isProtected = ProtectionEngine.isStrictlyProtected(app)
    val borderColor = when {
        app.status == "cleaned" -> FixitEmerald.copy(alpha = 0.5f)
        app.risk == RiskLevel.HIGH -> FixitRose
        app.isHiddenIcon && !isProtected -> FixitPurple
        app.risk == RiskLevel.MEDIUM -> FixitAmber
        app.isSystem -> FixitSky
        else -> FixitEmerald
    }
    val badgeText = when {
        app.status == "cleaned" -> "กักกันแล้ว"
        app.risk == RiskLevel.HIGH -> "ไวรัส ${app.riskPercent}%"
        app.risk == RiskLevel.MEDIUM -> "ต้องสงสัย ${app.riskPercent}%"
        app.isSystem -> "ระบบ"
        else -> "ปกป้อง 100%"
    }
    val icon = when {
        app.risk == RiskLevel.HIGH -> Icons.Rounded.Warning
        app.isHiddenIcon && !isProtected -> Icons.Rounded.VisibilityOff
        app.isSystem -> Icons.Rounded.Android
        else -> Icons.Rounded.Shield
    }

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onInspect() },
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.4.dp, borderColor)
    ) {
        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .background(borderColor.copy(alpha = 0.14f), RoundedCornerShape(10.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(icon, contentDescription = null, tint = borderColor, modifier = Modifier.size(20.dp))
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
                        StatusPill(text = badgeText, accent = borderColor)
                    }
                    Text(
                        text = app.packageName,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                if (!isProtected && app.status == "active") {
                    Checkbox(
                        checked = checked,
                        onCheckedChange = { onToggleSelect() }
                    )
                }
            }

            if (app.riskPercent > 0 && app.status == "active") {
                LinearProgressIndicator(
                    progress = { app.riskPercent / 100f },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(5.dp)
                        .clip(RoundedCornerShape(99.dp)),
                    color = borderColor,
                    trackColor = borderColor.copy(alpha = 0.18f)
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = app.reason,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f)
                )
                Text(
                    text = app.sourceType.labelTh,
                    style = MaterialTheme.typography.labelSmall,
                    color = borderColor
                )
            }
        }
    }
}

@Composable
private fun AppDetailDialog(
    app: ScannedApp,
    onDismiss: () -> Unit,
    onDelete: () -> Unit
) {
    val isProtected = ProtectionEngine.isStrictlyProtected(app)
    val dateFmt = remember { SimpleDateFormat("dd/MM/yyyy HH:mm", Locale.getDefault()) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(app.appName, fontWeight = FontWeight.Bold)
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("แพ็กเกจ: ${app.packageName}", style = MaterialTheme.typography.labelSmall)
                Text("เวอร์ชัน: ${app.versionName}", style = MaterialTheme.typography.bodySmall)
                Text("แหล่งติดตั้ง: ${app.sourceType.labelTh} (${app.installer})", style = MaterialTheme.typography.bodySmall)
                Text("คะแนนความเสี่ยง: ${app.riskPercent}%", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold)
                Text("สิทธิ์สำคัญ: ${app.perms}", style = MaterialTheme.typography.bodySmall)
                Text("ติดตั้งล่าสุด: ${dateFmt.format(Date(app.lastUpdateTimeMs))}", style = MaterialTheme.typography.bodySmall)
                Text("วิเคราะห์: ${app.reason}", style = MaterialTheme.typography.bodyMedium, color = if (isProtected) FixitEmerald else FixitRose)
            }
        },
        confirmButton = {
            if (!isProtected && app.status == "active") {
                Button(
                    onClick = onDelete,
                    colors = ButtonDefaults.buttonColors(containerColor = FixitRose)
                ) {
                    Text("ยืนยันลบ (สำรอง 1 ชม.)")
                }
            } else {
                TextButton(onClick = onDismiss) { Text("ปิด") }
            }
        },
        dismissButton = {
            if (!isProtected && app.status == "active") {
                TextButton(onClick = onDismiss) { Text("ยกเลิก") }
            }
        }
    )
}
