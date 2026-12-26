package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.BatteryChargingFull
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.PhoneAndroid
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Smartphone
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.PartEntry
import com.example.ui.MainUiState
import com.example.ui.components.GlassPanel
import com.example.ui.components.StatusPill
import com.example.ui.theme.FixitAmber
import com.example.ui.theme.FixitBlue
import com.example.ui.theme.FixitEmerald
import com.example.ui.theme.FixitSky

private val BRANDS = listOf("ทั้งหมด", "Samsung", "Xiaomi / Redmi", "OPPO / realme", "vivo", "OnePlus")

@Composable
fun PartsCatalogScreen(
    state: MainUiState,
    onAddCustomPart: (String, String, String, String, String, String, String) -> Unit,
    modifier: Modifier = Modifier
) {
    var query by remember { mutableStateOf("") }
    var selectedBrand by remember { mutableStateOf("ทั้งหมด") }
    var showAddDialog by remember { mutableStateOf(false) }

    val filtered = remember(state.partsCatalog, query, selectedBrand) {
        state.partsCatalog.filter { p ->
            val brandOk = selectedBrand == "ทั้งหมด" || p.brand == selectedBrand
            val q = query.trim().lowercase()
            val qOk = q.isBlank() || "${p.brand} ${p.model} ${p.codes} ${p.screen} ${p.batteryCode} ${p.batteryCompat} ${p.note}".lowercase().contains(q)
            brandOk && qOk
        }
    }

    Column(modifier = modifier.fillMaxSize()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                placeholder = { Text("ค้นหารุ่น / รหัสโมเดล / รหัสแบต...") },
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
                    .weight(1f)
                    .testTag("parts_search_input")
            )
            Button(
                onClick = { showAddDialog = true },
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = FixitEmerald),
                modifier = Modifier
                    .height(54.dp)
                    .testTag("add_part_button")
            ) {
                Icon(Icons.Rounded.Add, contentDescription = null)
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedButton(
                onClick = { query = state.deviceModelName.substringAfterLast(" ") },
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.height(48.dp)
            ) {
                Icon(Icons.Rounded.PhoneAndroid, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(4.dp))
                Text("ดึงรุ่นเครื่องนี้")
            }
            BRANDS.forEach { brand ->
                val active = selectedBrand == brand
                Surface(
                    onClick = { selectedBrand = brand },
                    shape = RoundedCornerShape(12.dp),
                    color = if (active) FixitBlue else MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, if (active) FixitBlue else MaterialTheme.colorScheme.outline),
                    modifier = Modifier.height(48.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = brand,
                            style = MaterialTheme.typography.labelLarge,
                            color = if (active) Color.White else MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            if (filtered.isEmpty()) {
                item {
                    GlassPanel {
                        Text("ไม่พบรุ่น \"$query\" ในตารางอะไหล่", style = MaterialTheme.typography.titleSmall)
                        Spacer(Modifier.height(4.dp))
                        Text(
                            "กดปุ่ม + ด้านบนเพื่อบันทึกรุ่นและรหัสแบต/จอของร้านเก็บไว้ในฐานข้อมูลเครื่องถาวร",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            } else {
                items(filtered, key = { it.id }) { part ->
                    PartCompatibilityCard(part)
                }
            }
        }
    }

    if (showAddDialog) {
        AddPartDialog(
            onDismiss = { showAddDialog = false },
            onSave = { brand, model, codes, screen, batCode, batCompat, note ->
                onAddCustomPart(brand, model, codes, screen, batCode, batCompat, note)
                showAddDialog = false
            }
        )
    }
}

@Composable
private fun PartCompatibilityCard(part: PartEntry) {
    GlassPanel(borderColor = if (part.isCustom) FixitEmerald else MaterialTheme.colorScheme.outline) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.Top
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    StatusPill(text = part.brand, accent = FixitSky)
                    if (part.isCustom) StatusPill(text = "ข้อมูลร้าน", accent = FixitEmerald)
                }
                Spacer(Modifier.height(4.dp))
                Text(part.model, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurface)
                Text("รหัสโมเดล: ${part.codes}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            StatusPill(text = part.batteryCode, accent = FixitEmerald)
        }

        Spacer(Modifier.height(8.dp))
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.surfaceVariant, RoundedCornerShape(12.dp))
                .padding(10.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Rounded.Smartphone, contentDescription = null, tint = FixitSky, modifier = Modifier.size(16.dp))
                Text("หน้าจอที่ใช้ร่วมกัน", style = MaterialTheme.typography.labelMedium, color = FixitSky)
            }
            Text(part.screen, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurface)
        }

        Spacer(Modifier.height(6.dp))
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.surfaceVariant, RoundedCornerShape(12.dp))
                .padding(10.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Rounded.BatteryChargingFull, contentDescription = null, tint = FixitEmerald, modifier = Modifier.size(16.dp))
                Text("แบตเตอรี่ & รุ่นร่วม", style = MaterialTheme.typography.labelMedium, color = FixitEmerald)
            }
            Text(part.batteryCompat, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurface)
        }

        if (part.note.isNotBlank()) {
            Spacer(Modifier.height(6.dp))
            Text("หมายเหตุช่าง: ${part.note}", style = MaterialTheme.typography.bodySmall, color = FixitAmber)
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun AddPartDialog(
    onDismiss: () -> Unit,
    onSave: (String, String, String, String, String, String, String) -> Unit
) {
    var brandExpanded by remember { mutableStateOf(false) }
    var brand by remember { mutableStateOf("Samsung") }
    var model by remember { mutableStateOf("") }
    var codes by remember { mutableStateOf("") }
    var screen by remember { mutableStateOf("") }
    var batteryCode by remember { mutableStateOf("") }
    var batteryCompat by remember { mutableStateOf("") }
    var note by remember { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("เพิ่มข้อมูลอะไหล่เทียบของร้าน", fontWeight = FontWeight.Bold) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                ExposedDropdownMenuBox(
                    expanded = brandExpanded,
                    onExpandedChange = { brandExpanded = it }
                ) {
                    OutlinedTextField(
                        value = brand,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("ยี่ห้อ") },
                        trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = brandExpanded) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .menuAnchor()
                    )
                    ExposedDropdownMenu(
                        expanded = brandExpanded,
                        onDismissRequest = { brandExpanded = false }
                    ) {
                        BRANDS.drop(1).forEach { b ->
                            DropdownMenuItem(
                                text = { Text(b) },
                                onClick = {
                                    brand = b
                                    brandExpanded = false
                                }
                            )
                        }
                    }
                }
                OutlinedTextField(value = model, onValueChange = { model = it }, label = { Text("ชื่อรุ่นหลัก") }, singleLine = true)
                OutlinedTextField(value = codes, onValueChange = { codes = it }, label = { Text("รหัสโมเดล เช่น SM-A546") }, singleLine = true)
                OutlinedTextField(value = screen, onValueChange = { screen = it }, label = { Text("หน้าจอที่ใช้ร่วมกันได้") })
                OutlinedTextField(value = batteryCode, onValueChange = { batteryCode = it }, label = { Text("รหัสแบต เช่น BN5R") }, singleLine = true)
                OutlinedTextField(value = batteryCompat, onValueChange = { batteryCompat = it }, label = { Text("รุ่นที่ใช้แบตร่วมกัน") })
                OutlinedTextField(value = note, onValueChange = { note = it }, label = { Text("หมายเหตุช่าง") })
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    if (model.isNotBlank() && codes.isNotBlank() && batteryCode.isNotBlank()) {
                        onSave(brand, model, codes, screen.ifBlank { "-" }, batteryCode, batteryCompat, note)
                    }
                },
                enabled = model.isNotBlank() && codes.isNotBlank() && batteryCode.isNotBlank()
            ) {
                Text("บันทึก")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("ยกเลิก") }
        }
    )
}
