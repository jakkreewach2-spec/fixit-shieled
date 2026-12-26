package com.example.ui.screens

import android.content.Intent
import android.provider.Settings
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
import androidx.compose.material.icons.rounded.DeveloperMode
import androidx.compose.material.icons.rounded.LinkOff
import androidx.compose.material.icons.rounded.QrCode2
import androidx.compose.material.icons.rounded.Radar
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Wifi
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.WifiDebugManager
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
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val wifi = state.wifiDebug
    var endpointInput by remember { mutableStateOf("") }
    var codeInput by remember { mutableStateOf("") }
    val qrBitmap = remember(wifi.qrPayload) {
        WifiDebugManager.generateQrBitmap(wifi.qrPayload, 520)
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Live Status Banner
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
                                text = "Wi-Fi Debug (จับคู่ไร้สายด้วย QR)",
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
                            "สแกน QR เพื่อจับคู่ Wireless Debugging",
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
                                    .size(220.dp)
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
                    Text(
                        text = "Payload: ${wifi.qrPayload}",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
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
                        Text("ค้นหาเครื่องอัตโนมัติ (mDNS / NSD)", style = MaterialTheme.typography.titleMedium)
                        Text(
                            "ตรวจจับ _adb-tls-pairing._tcp และ _adb-tls-connect._tcp ใน Wi-Fi เดียวกัน",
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
            GlassPanel(borderColor = FixitEmerald.copy(alpha = 0.55f)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(svc.serviceName, style = MaterialTheme.typography.titleSmall)
                        Text("${svc.host}:${svc.port}", style = MaterialTheme.typography.labelSmall, color = FixitEmerald)
                        Text(svc.serviceType, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    Button(
                        onClick = { onConnectEndpoint("${svc.host}:${svc.port}", codeInput) },
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.height(48.dp)
                    ) {
                        Text("เชื่อมต่อ")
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
                    label = { Text("IP:Port เช่น 192.168.1.42:37895") },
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

        // Step-by-Step Guide
        item {
            GlassPanel(borderColor = FixitAmber.copy(alpha = 0.45f)) {
                Text("ขั้นตอนใช้งานบนเครื่องจริง (Wireless Debugging)", style = MaterialTheme.typography.titleSmall, color = FixitAmber)
                Spacer(Modifier.height(6.dp))
                Text(
                    "1. เชื่อมต่อทั้งสองเครื่อง (หรือเครื่องกับคอม) เข้า Wi-Fi วงเดียวกัน\n" +
                        "2. เปิด การตั้งค่า → สำหรับนักพัฒนา → การแก้ไขข้อบกพร่องแบบไร้สาย\n" +
                        "3. เลือก 'จับคู่อุปกรณ์ด้วยรหัส QR' แล้วสแกนภาพด้านบน\n" +
                        "4. เมื่อค้นพบผ่าน mDNS หรือกรอก IP:Port แล้ว กด 'เชื่อมต่อ Wi-Fi Debugging'\n" +
                        "5. คำสั่งสคริปต์ฝั่งคอม: adb pair <IP>:<PORT> <CODE> และ adb connect <IP>:<PORT>",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
