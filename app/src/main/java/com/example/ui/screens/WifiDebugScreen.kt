package com.example.ui.screens

import android.content.Intent
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.DeveloperMode
import androidx.compose.material.icons.rounded.LinkOff
import androidx.compose.material.icons.rounded.PortableWifiOff
import androidx.compose.material.icons.rounded.QrCode2
import androidx.compose.material.icons.rounded.Radar
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Wifi
import androidx.compose.material.icons.rounded.WifiTethering
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.WifiDebugManager
import com.example.data.WifiHotspotManager
import com.example.ui.MainUiState
import com.example.ui.components.GlassPanel
import com.example.ui.components.StatusPill
import com.example.ui.theme.FixitAmber
import com.example.ui.theme.FixitBlue
import com.example.ui.theme.FixitEmerald
import com.example.ui.theme.FixitRose
import com.example.ui.theme.FixitSky

@Composable
fun WifiDebugScreen(
    state: MainUiState,
    onRegenerateQr: () -> Unit,
    onToggleDiscovery: () -> Unit,
    onConnectEndpoint: (String, String) -> Unit,
    onDisconnect: () -> Unit,
    onStartHotspot: () -> Unit,
    onStopHotspot: () -> Unit,
    onNotify: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val wifi = state.wifiDebug
    var endpointInput by remember { mutableStateOf("") }
    var codeInput by remember { mutableStateOf("") }

    val qrBitmap = remember(wifi.qrPayload) {
        WifiDebugManager.generateQrBitmap(wifi.qrPayload, 440)
    }
    val hotspotQrBitmap = remember(wifi.hotspotQrPayload) {
        if (wifi.hotspotQrPayload.isNotBlank()) WifiDebugManager.generateQrBitmap(wifi.hotspotQrPayload, 400) else null
    }

    val hotspotPermLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions()
    ) { results ->
        val granted = results.values.all { it }
        if (granted) {
            onStartHotspot()
        } else {
            onNotify("ต้องอนุญาตสิทธิ์อุปกรณ์ใกล้เคียง/ตำแหน่งเพื่อเปิด Hotspot")
        }
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // STEP 1: Broadcast Wi-Fi Hotspot "Fixit-Shield-Pro"
        item {
            val accent = if (wifi.hotspotActive) FixitEmerald else FixitAmber
            GlassPanel(borderColor = accent.copy(alpha = 0.7f)) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(44.dp)
                                    .background(accent.copy(alpha = 0.16f), RoundedCornerShape(12.dp)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    if (wifi.hotspotActive) Icons.Rounded.WifiTethering else Icons.Rounded.PortableWifiOff,
                                    contentDescription = null,
                                    tint = accent
                                )
                            }
                            Column {
                                Text(
                                    text = "1. ปล่อยสัญญาณ Wi-Fi Hotspot",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = "ชื่อเครือข่ายเป้าหมาย: ${wifi.hotspotDesiredSsid}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = accent
                                )
                            }
                        }
                        StatusPill(
                            text = if (wifi.hotspotActive) "กำลังปล่อย" else "ปิดอยู่",
                            accent = accent
                        )
                    }

                    Text(
                        text = wifi.hotspotStatusMessage,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    if (wifi.hotspotActive) {
                        Surface(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(14.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            border = BorderStroke(1.dp, FixitEmerald.copy(alpha = 0.5f))
                        ) {
                            Column(
                                modifier = Modifier.padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text("ชื่อ Wi-Fi (SSID): ${wifi.hotspotActiveSsid}", style = MaterialTheme.typography.titleSmall, color = FixitEmerald)
                                        Text(
                                            "รหัสผ่าน: ${wifi.hotspotPassword.ifBlank { "(ไม่มีรหัสผ่าน)" }}",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurface
                                        )
                                    }
                                    IconButton(
                                        onClick = {
                                            clipboard.setText(AnnotatedString(wifi.hotspotPassword))
                                            onNotify("คัดลอกรหัสผ่าน Wi-Fi แล้ว")
                                        }
                                    ) {
                                        Icon(Icons.Rounded.ContentCopy, contentDescription = "คัดลอกรหัสผ่าน Wi-Fi", tint = FixitSky)
                                    }
                                }
                                if (hotspotQrBitmap != null) {
                                    Spacer(Modifier.height(4.dp))
                                    Surface(
                                        shape = RoundedCornerShape(14.dp),
                                        color = Color.White,
                                        border = BorderStroke(1.5.dp, FixitEmerald)
                                    ) {
                                        Image(
                                            bitmap = hotspotQrBitmap.asImageBitmap(),
                                            contentDescription = "QR Code สำหรับเชื่อมต่อ Wi-Fi ${wifi.hotspotActiveSsid}",
                                            modifier = Modifier
                                                .size(180.dp)
                                                .padding(8.dp)
                                                .clip(RoundedCornerShape(10.dp))
                                        )
                                    }
                                    Text(
                                        "ให้อีกเครื่องเปิดกล้องสแกน QR นี้เพื่อต่อเข้า Wi-Fi ทันที",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = FixitEmerald
                                    )
                                }
                            }
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Button(
                            onClick = {
                                if (wifi.hotspotActive) {
                                    onStopHotspot()
                                } else if (WifiHotspotManager.hasPermissions(context)) {
                                    onStartHotspot()
                                } else {
                                    hotspotPermLauncher.launch(WifiHotspotManager.requiredPermissions())
                                }
                            },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (wifi.hotspotActive) FixitRose else FixitEmerald
                            ),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .weight(1f)
                                .height(48.dp)
                                .testTag("toggle_hotspot_button")
                        ) {
                            Icon(
                                if (wifi.hotspotActive) Icons.Rounded.PortableWifiOff else Icons.Rounded.WifiTethering,
                                contentDescription = null,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(Modifier.width(6.dp))
                            Text(if (wifi.hotspotActive) "หยุดปล่อย Wi-Fi" else "เริ่มปล่อย Wi-Fi")
                        }
                        OutlinedButton(
                            onClick = {
                                clipboard.setText(AnnotatedString(WifiHotspotManager.TARGET_SSID))
                                onNotify("คัดลอกชื่อ '${WifiHotspotManager.TARGET_SSID}' แล้ว — ตั้งในหน้าฮอตสปอตระบบได้เลย")
                                WifiHotspotManager.openSystemHotspotSettings(context)
                            },
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .weight(1f)
                                .height(48.dp)
                                .testTag("open_hotspot_settings_button")
                        ) {
                            Icon(Icons.Rounded.Settings, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("ตั้งชื่อคงที่", maxLines = 1)
                        }
                    }

                    Text(
                        "หมายเหตุ Android: หากเปิดจากแอปโดยตรง ระบบอาจสุ่มชื่อ Local Hotspot ชั่วคราว — หากต้องการใช้ชื่อ 'Fixit-Shield-Pro' แบบถาวร ให้กดปุ่ม 'ตั้งชื่อคงที่' (คัดลอกชื่อให้แล้ว) แล้วเปิด Hotspot ในตั้งค่าระบบ",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        // Live Wi-Fi Debug Status Banner
        item {
            GlassPanel(
                borderColor = if (wifi.isConnected) FixitEmerald else FixitSky
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(42.dp)
                                .background(
                                    (if (wifi.isConnected) FixitEmerald else FixitSky).copy(alpha = 0.16f),
                                    RoundedCornerShape(12.dp)
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Rounded.Wifi, contentDescription = null, tint = if (wifi.isConnected) FixitEmerald else FixitSky)
                        }
                        Column {
                            Text(
                                text = "2. จับคู่ Wi-Fi Debug (ADB Wireless)",
                                style = MaterialTheme.typography.titleMedium,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = wifi.statusMessage,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                    StatusPill(
                        text = if (wifi.isConnected) "CONNECTED" else "IP ${wifi.localIp}",
                        accent = if (wifi.isConnected) FixitEmerald else FixitSky
                    )
                }

                if (wifi.isConnected) {
                    Spacer(Modifier.height(10.dp))
                    OutlinedButton(
                        onClick = onDisconnect,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp),
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, FixitRose)
                    ) {
                        Icon(Icons.Rounded.LinkOff, contentDescription = null, tint = FixitRose, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("ตัดการเชื่อมต่อ ${wifi.connectedEndpoint}", color = FixitRose)
                    }
                }
            }
        }

        // Real ADB Wi-Fi QR Code Card
        item {
            GlassPanel {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            "QR Code จับคู่ Wireless Debugging",
                            style = MaterialTheme.typography.titleSmall,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        StatusPill(text = "Android 11+", accent = FixitEmerald)
                    }

                    if (qrBitmap != null) {
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = Color.White,
                            border = BorderStroke(2.dp, FixitSky.copy(alpha = 0.6f))
                        ) {
                            Image(
                                bitmap = qrBitmap.asImageBitmap(),
                                contentDescription = "QR Code สำหรับจับคู่ Wi-Fi Debugging",
                                modifier = Modifier
                                    .size(210.dp)
                                    .padding(10.dp)
                                    .clip(RoundedCornerShape(12.dp))
                            )
                        }
                    }

                    Text(
                        text = "Service: ${wifi.serviceName}",
                        style = MaterialTheme.typography.labelSmall,
                        color = FixitSky
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Button(
                            onClick = onRegenerateQr,
                            modifier = Modifier
                                .weight(1f)
                                .height(48.dp)
                                .testTag("regenerate_qr_button"),
                            colors = ButtonDefaults.buttonColors(containerColor = FixitBlue),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(Icons.Rounded.Refresh, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("สร้าง QR ใหม่")
                        }
                        OutlinedButton(
                            onClick = {
                                val intent = Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS).apply {
                                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                }
                                runCatching { context.startActivity(intent) }
                            },
                            modifier = Modifier
                                .weight(1f)
                                .height(48.dp)
                                .testTag("open_dev_options_button"),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(Icons.Rounded.DeveloperMode, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("เปิดตั้งค่า Debug")
                        }
                    }
                }
            }
        }

        // mDNS Network Discovery Card
        item {
            GlassPanel {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("3. ค้นหาเครื่องที่ต่อเข้ามา (mDNS)", style = MaterialTheme.typography.titleMedium)
                        Text(
                            "ตรวจจับ _adb-tls-pairing._tcp และ _adb-tls-connect._tcp บน Wi-Fi นี้",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Button(
                        onClick = onToggleDiscovery,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (wifi.isDiscovering) FixitRose else FixitEmerald
                        ),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .height(48.dp)
                            .testTag("toggle_mdns_button")
                    ) {
                        Icon(Icons.Rounded.Radar, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(if (wifi.isDiscovering) "หยุด" else "ค้นหา")
                    }
                }
            }
        }

        items(wifi.discoveredServices, key = { "${it.serviceName}_${it.port}" }) { svc ->
            val isPairingSvc = svc.serviceType.contains("pairing", ignoreCase = true)
            val svcAccent = if (isPairingSvc) FixitAmber else FixitEmerald
            GlassPanel(borderColor = svcAccent.copy(alpha = 0.6f)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        StatusPill(
                            text = if (isPairingSvc) "พอร์ตจับคู่ (Pairing)" else "พอร์ตเชื่อมต่อ (Connect)",
                            accent = svcAccent
                        )
                        Text(svc.serviceName, style = MaterialTheme.typography.titleSmall)
                        Text("${svc.host}:${svc.port}", style = MaterialTheme.typography.labelSmall, color = svcAccent)
                    }
                    Button(
                        onClick = {
                            endpointInput = "${svc.host}:${svc.port}"
                            onConnectEndpoint("${svc.host}:${svc.port}", codeInput)
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = svcAccent),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.height(48.dp)
                    ) {
                        Text(if (isPairingSvc) "จับคู่" else "เชื่อมต่อ")
                    }
                }
            }
        }

        // Manual IP:Port & Pairing Code Fallback
        item {
            GlassPanel {
                Text("เชื่อมต่อด้วย IP:Port และรหัสจับคู่ (6 หลัก)", style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(8.dp))
                OutlinedTextField(
                    value = endpointInput,
                    onValueChange = { endpointInput = it },
                    label = { Text("IP:Port เช่น 192.168.43.10:37895") },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("wifi_endpoint_input")
                )
                Spacer(Modifier.height(8.dp))
                OutlinedTextField(
                    value = codeInput,
                    onValueChange = { codeInput = it },
                    label = { Text("รหัสจับคู่ 6 หลัก (ถ้ามี)") },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("wifi_pairing_code_input")
                )
                Spacer(Modifier.height(10.dp))
                Button(
                    onClick = { onConnectEndpoint(endpointInput, codeInput) },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp)
                        .testTag("wifi_connect_button"),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = FixitBlue)
                ) {
                    Icon(Icons.Rounded.QrCode2, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("เชื่อมต่อ Wi-Fi Debugging")
                }
            }
        }
    }
}
