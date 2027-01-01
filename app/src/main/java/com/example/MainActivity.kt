package com.example

import android.Manifest
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Apps
import androidx.compose.material.icons.rounded.Build
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.Handyman
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.QrCode2
import androidx.compose.material.icons.rounded.Restore
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.data.NotificationHelper
import com.example.ui.MainViewModel
import com.example.ui.components.FixitShieldLogo
import com.example.ui.components.StatusPill
import com.example.ui.screens.AdminDialog
import com.example.ui.screens.AllAppsScreen
import com.example.ui.screens.BeforeAfterReportDialog
import com.example.ui.screens.ConfirmDeleteDialog
import com.example.ui.screens.LicenseDialog
import com.example.ui.screens.PartsCatalogScreen
import com.example.ui.screens.RecentAppsDialog
import com.example.ui.screens.RollbackDialog
import com.example.ui.screens.ScannerDashboardScreen
import com.example.ui.screens.ToolsAndSettingsScreen
import com.example.ui.screens.WifiDebugScreen
import com.example.ui.theme.FixitEmerald
import com.example.ui.theme.FixitRose
import com.example.ui.theme.FixitShieldTheme
import com.example.ui.theme.FixitSky

private enum class AppTab(val label: String, val icon: ImageVector) {
    SCAN("สแกน", Icons.Rounded.Shield),
    APPS("แอพ", Icons.Rounded.Apps),
    WIFI("Wi-Fi QR", Icons.Rounded.QrCode2),
    PARTS("อะไหล่", Icons.Rounded.Build),
    TOOLS("เครื่องมือ", Icons.Rounded.Handyman)
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            FixitShieldApp()
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FixitShieldApp(vm: MainViewModel = viewModel()) {
    val state by vm.uiState.collectAsStateWithLifecycle()
    val context = LocalContext.current
    val snackbarHostState = remember { SnackbarHostState() }

    var currentTab by remember { mutableStateOf(AppTab.SCAN) }
    var showRollback by remember { mutableStateOf(false) }
    var showRecent by remember { mutableStateOf(false) }
    var showReport by remember { mutableStateOf(false) }
    var showLicense by remember { mutableStateOf(false) }
    var showAdmin by remember { mutableStateOf(false) }

    val notifPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) vm.showToast("เปิดสิทธิ์แจ้งเตือนแล้ว") else vm.showToast("ไม่ได้รับสิทธิ์แจ้งเตือน (เปิดได้ภายหลังในการตั้งค่า)")
    }

    LaunchedEffect(Unit) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && !NotificationHelper.hasPermission(context)) {
            notifPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }

    LaunchedEffect(state.toastMessage) {
        state.toastMessage?.let { msg ->
            snackbarHostState.showSnackbar(msg)
            vm.consumeToast()
        }
    }

    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_START -> vm.purgeExpiredRollbacksNow()
                Lifecycle.Event.ON_STOP -> vm.onAppBackgrounded()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    FixitShieldTheme(darkTheme = state.settings.isDarkMode) {
        BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
            val isWide = maxWidth >= 600.dp

            Scaffold(
                snackbarHost = { SnackbarHost(snackbarHostState) },
                topBar = {
                    TopAppBar(
                        colors = TopAppBarDefaults.topAppBarColors(
                            containerColor = MaterialTheme.colorScheme.surface
                        ),
                        title = {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                FixitShieldLogo(size = 30.dp)
                                Spacer(Modifier.width(8.dp))
                                Text(
                                    text = "Fixit Shield Pro",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                                Spacer(Modifier.width(6.dp))
                                StatusPill(
                                    text = "V.1.0.2",
                                    accent = if (state.activeThreatCount > 0) FixitRose else FixitEmerald
                                )
                            }
                        },
                        actions = {
                            IconButton(
                                onClick = { showRollback = true },
                                modifier = Modifier.testTag("topbar_rollback_button")
                            ) {
                                BadgedBox(
                                    badge = {
                                        if (state.rollbackHistory.isNotEmpty()) {
                                            Badge { Text("${state.rollbackHistory.size}") }
                                        }
                                    }
                                ) {
                                    Icon(
                                        Icons.Rounded.Restore,
                                        contentDescription = stringResource(R.string.cd_open_rollback),
                                        tint = FixitSky,
                                        modifier = Modifier.size(22.dp)
                                    )
                                }
                            }
                            IconButton(
                                onClick = { vm.toggleDarkMode() },
                                modifier = Modifier.testTag("topbar_theme_toggle")
                            ) {
                                Icon(
                                    if (state.settings.isDarkMode) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
                                    contentDescription = stringResource(R.string.cd_toggle_theme),
                                    modifier = Modifier.size(22.dp)
                                )
                            }
                        }
                    )
                },
                bottomBar = {
                    if (!isWide) {
                        NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                            AppTab.entries.forEach { tab ->
                                val selected = currentTab == tab
                                NavigationBarItem(
                                    selected = selected,
                                    onClick = { currentTab = tab },
                                    icon = {
                                        BadgedBox(
                                            badge = {
                                                if (tab == AppTab.SCAN && state.activeThreatCount > 0) {
                                                    Badge(containerColor = FixitRose) {
                                                        Text("${state.activeThreatCount}")
                                                    }
                                                }
                                            }
                                        ) {
                                            Icon(tab.icon, contentDescription = tab.label)
                                        }
                                    },
                                    label = { Text(tab.label, maxLines = 1) },
                                    modifier = Modifier.testTag("nav_${tab.name.lowercase()}")
                                )
                            }
                        }
                    }
                }
            ) { innerPadding ->
                Row(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(innerPadding)
                ) {
                    if (isWide) {
                        NavigationRail(containerColor = MaterialTheme.colorScheme.surface) {
                            AppTab.entries.forEach { tab ->
                                NavigationRailItem(
                                    selected = currentTab == tab,
                                    onClick = { currentTab = tab },
                                    icon = { Icon(tab.icon, contentDescription = tab.label) },
                                    label = { Text(tab.label, maxLines = 1) }
                                )
                            }
                        }
                    }

                    when (currentTab) {
                        AppTab.SCAN -> ScannerDashboardScreen(
                            state = state,
                            onRescanReal = { vm.runAutoScanPipeline(useSandboxDemo = false) },
                            onRunSandboxScan = { vm.runAutoScanPipeline(useSandboxDemo = true) },
                            onToggleAutoScan = { vm.toggleAutoScan() },
                            onDeleteApp = { vm.requestDeleteWithConfirmation(listOf(it.packageName)) },
                            onCleanAllThreats = { pkgs -> vm.confirmRemovePackages(pkgs) },
                            onOptimizeBattery = { vm.optimizeBatteryStopBackgroundApps() },
                            onOpenWifiQr = { currentTab = AppTab.WIFI },
                            onOpenRollback = { showRollback = true },
                            onOpenRecent = { showRecent = true },
                            onOpenReport = { showReport = true },
                            onOpenAllApps = { currentTab = AppTab.APPS },
                            onOpenSandboxTests = { currentTab = AppTab.TOOLS }
                        )
                        AppTab.APPS -> AllAppsScreen(
                            state = state,
                            onDeletePackages = { vm.requestDeleteWithConfirmation(it) }
                        )
                        AppTab.WIFI -> WifiDebugScreen(
                            state = state,
                            onRegenerateQr = { vm.regenerateWifiQr() },
                            onToggleDiscovery = { vm.toggleWifiDiscovery() },
                            onConnectEndpoint = { ep, code -> vm.connectWifiEndpoint(ep, code) },
                            onDisconnect = { vm.disconnectWifiDebug() },
                            onStartHotspot = { vm.startWifiHotspot() },
                            onStopHotspot = { vm.stopWifiHotspot() },
                            onNotify = { vm.showToast(it) }
                        )
                        AppTab.PARTS -> PartsCatalogScreen(
                            state = state,
                            onAddCustomPart = { brand, model, codes, screen, batCode, batCompat, note ->
                                vm.addCustomPart(brand, model, codes, screen, batCode, batCompat, note)
                            }
                        )
                        AppTab.TOOLS -> ToolsAndSettingsScreen(
                            state = state,
                            onToggleDarkMode = { vm.toggleDarkMode() },
                            onToggleAutoBackup = { vm.toggleAutoBackup() },
                            onToggleNotifications = { vm.toggleNotifications() },
                            onCreateBackup = { vm.createManualBackup() },
                            onDeleteBackup = { vm.deleteBackup(it) },
                            onOptimizeBattery = { vm.optimizeBatteryStopBackgroundApps() },
                            onOpenRollback = { showRollback = true },
                            onOpenLicense = { showLicense = true },
                            onOpenAdmin = { showAdmin = true },
                            onRunSandboxTest = { vm.runSandboxTest(it) },
                            onRunAllSandbox = { vm.runAllSandboxTests() },
                            onResetSandbox = { vm.resetSandboxTests() },
                            onClearLogs = { vm.clearLogs() },
                            onRequestNotificationPermission = {
                                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                                    notifPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                                }
                            }
                        )
                    }
                }
            }

            state.pendingConfirmApps?.let { list ->
                ConfirmDeleteDialog(
                    candidates = list,
                    onDismiss = { vm.dismissDeleteConfirmation() },
                    onConfirm = { vm.confirmRemovePackages(it) }
                )
            }
            if (showRollback) {
                RollbackDialog(
                    entries = state.rollbackHistory,
                    onDismiss = { showRollback = false },
                    onRestoreOne = { vm.restoreSingleRollback(it) },
                    onRestoreAll = { vm.restoreAllRollbacks() },
                    onClearAll = { vm.clearRollbackHistory() }
                )
            }
            if (showRecent) {
                RecentAppsDialog(
                    apps = state.apps,
                    onDismiss = { showRecent = false },
                    onDeleteApp = {
                        showRecent = false
                        vm.requestDeleteWithConfirmation(listOf(it.packageName))
                    }
                )
            }
            if (showReport) {
                BeforeAfterReportDialog(
                    state = state,
                    onDismiss = { showReport = false },
                    onOpenRollback = { showRollback = true }
                )
            }
            if (showLicense) {
                LicenseDialog(
                    state = state,
                    onDismiss = { showLicense = false },
                    onActivate = { k, e -> vm.activateLicense(k, e) }
                )
            }
            if (showAdmin) {
                AdminDialog(
                    state = state,
                    onDismiss = { showAdmin = false },
                    onVerifyPin = { vm.verifyAdminPin(it) },
                    onGenerateKey = { t, n -> vm.generateLicenseKey(t, n) },
                    onRevokeKey = { vm.revokeLicenseKey(it) }
                )
            }
        }
    }
}
