package com.fixitshield.mobile

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.CheckBox
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.journeyapps.barcodescanner.ScanContract
import com.journeyapps.barcodescanner.ScanOptions
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : AppCompatActivity() {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private lateinit var adb: AdbClientManager
    private lateinit var discovery: NsdAdbDiscovery
    private lateinit var scanner: RemoteScanner

    private lateinit var tvWifiLanStatus: TextView
    private lateinit var tvConnectionStatus: TextView
    private lateinit var tvSummary: TextView
    private lateinit var panelManualPair: LinearLayout
    private lateinit var etTargetIp: EditText
    private lateinit var etPairPort: EditText
    private lateinit var etPairCode: EditText
    private lateinit var etConnectPort: EditText
    private lateinit var btnDeleteSelected: Button
    private lateinit var rvApps: RecyclerView

    private var currentMode: ViewMode = ViewMode.SUSPECTS
    private var beforeSnapshot: List<ScannedAppItem> = emptyList()
    private var currentApps: List<ScannedAppItem> = emptyList()
    private var adapter = AppListAdapter()

    enum class ViewMode { SUSPECTS, RECENT, REPORT, RESTORE }

    private val qrScanLauncher = registerForActivityResult(ScanContract()) { result ->
        val content = result.contents ?: return@registerForActivityResult
        handleScannedQrCode(content)
    }

    private val cameraPermLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) launchQrCamera()
        else toast("ต้องอนุญาตกล้องเพื่อสแกน QR Code จับคู่มือถือลูกค้า")
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        adb = AdbClientManager.getInstance(this)
        discovery = NsdAdbDiscovery(this)
        scanner = RemoteScanner(this, adb)

        tvWifiLanStatus = findViewById(R.id.tvWifiLanStatus)
        tvConnectionStatus = findViewById(R.id.tvConnectionStatus)
        tvSummary = findViewById(R.id.tvSummary)
        panelManualPair = findViewById(R.id.panelManualPair)
        etTargetIp = findViewById(R.id.etTargetIp)
        etPairPort = findViewById(R.id.etPairPort)
        etPairCode = findViewById(R.id.etPairCode)
        etConnectPort = findViewById(R.id.etConnectPort)
        btnDeleteSelected = findViewById(R.id.btnDeleteSelected)
        rvApps = findViewById(R.id.rvApps)

        rvApps.layoutManager = LinearLayoutManager(this)
        rvApps.adapter = adapter

        refreshWifiStatus()

        findViewById<Button>(R.id.btnScanQrPair).setOnClickListener {
            refreshWifiStatus()
            val wifi = WifiLanHelper.getLocalWifiInfo(this)
            if (!wifi.connected) {
                toast("กรุณาเชื่อมต่อ Wi-Fi วงแลนเดียวกับเครื่องลูกค้าก่อนสแกน QR")
                return@setOnClickListener
            }
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                launchQrCamera()
            } else {
                cameraPermLauncher.launch(Manifest.permission.CAMERA)
            }
        }

        findViewById<Button>(R.id.btnToggleManual).setOnClickListener {
            panelManualPair.visibility = if (panelManualPair.visibility == View.VISIBLE) View.GONE else View.VISIBLE
        }

        findViewById<Button>(R.id.btnManualPairConnect).setOnClickListener {
            val ip = etTargetIp.text.toString().trim()
            val pairPort = etPairPort.text.toString().trim().toIntOrNull()
            val code = etPairCode.text.toString().trim()
            val connPort = etConnectPort.text.toString().trim().toIntOrNull()
            if (ip.isBlank() || pairPort == null || code.length != 6) {
                toast("กรุณากรอก IP, พอร์ตจับคู่ และรหัสจับคู่ 6 หลักให้ครบ")
                return@setOnClickListener
            }
            pairAndConnect(ip, pairPort, code, connPort)
        }

        findViewById<Button>(R.id.btnScanApps).setOnClickListener { runRemoteScan() }
        findViewById<Button>(R.id.btnViewRecent).setOnClickListener { switchMode(ViewMode.RECENT) }
        findViewById<Button>(R.id.btnViewReport).setOnClickListener { switchMode(ViewMode.REPORT) }
        findViewById<Button>(R.id.btnViewRestore).setOnClickListener { switchMode(ViewMode.RESTORE) }
        btnDeleteSelected.setOnClickListener { confirmAndDeleteSelected() }
    }

    private fun refreshWifiStatus() {
        val wifi = WifiLanHelper.getLocalWifiInfo(this)
        tvWifiLanStatus.text = if (wifi.connected) {
            "📶 Wi-Fi วงแลน: ${wifi.networkCidr} (พร้อมจับคู่ไร้สาย)"
        } else {
            "⚠ ${wifi.networkCidr}"
        }
    }

    private fun launchQrCamera() {
        val opts = ScanOptions().apply {
            setDesiredBarcodeFormats(ScanOptions.QR_CODE)
            setPrompt("สแกน QR Code จากเมนู การแก้ไขข้อบกพร่องแบบไร้สาย บนเครื่องลูกค้า")
            setBeepEnabled(true)
            setOrientationLocked(true)
        }
        qrScanLauncher.launch(opts)
    }

    private fun handleScannedQrCode(raw: String) {
        val payload = WifiLanHelper.parseAdbQrCode(raw)
        if (payload == null) {
            tvConnectionStatus.text = "⚠ QR นี้ไม่ใช่รหัส Wireless Debugging ของ Android (WIFI:T:ADB;S:...;P:...;;)"
            return
        }
        tvConnectionStatus.text = "⏳ พบ QR จับคู่ (${payload.serviceName}) กำลังค้นหาเครื่องลูกค้าใน Wi-Fi วงเดียวกัน..."
        scope.launch {
            val localWifi = WifiLanHelper.getLocalWifiInfo(this@MainActivity)
            val pairingEndpoint = withContext(Dispatchers.IO) {
                discovery.discoverService(
                    serviceType = NsdAdbDiscovery.SERVICE_PAIRING,
                    preferredServiceName = payload.serviceName,
                    timeoutMs = 12_000L
                )
            }
            if (pairingEndpoint == null) {
                panelManualPair.visibility = View.VISIBLE
                etPairCode.setText(payload.pairingCode)
                tvConnectionStatus.text = "⚠ ไม่พบบริการ mDNS อัตโนมัติ (เราเตอร์อาจบล็อก multicast) กรุณากรอก IP/พอร์ตจับคู่ด้านบน"
                return@launch
            }
            if (!WifiLanHelper.isSameSubnet(localWifi.ipv4, pairingEndpoint.hostIp, localWifi.prefixLength)) {
                tvConnectionStatus.text = "❌ เครื่องลูกค้า (${pairingEndpoint.hostIp}) ไม่ได้อยู่ Wi-Fi วงแลนเดียวกับเครื่องช่าง (${localWifi.ipv4})"
                return@launch
            }
            pairAndConnect(pairingEndpoint.hostIp, pairingEndpoint.port, payload.pairingCode, null)
        }
    }

    private fun pairAndConnect(hostIp: String, pairingPort: Int, pairingCode: String, manualConnectPort: Int?) {
        tvConnectionStatus.text = "⏳ กำลังจับคู่กับ $hostIp:$pairingPort ..."
        scope.launch {
            val paired = withContext(Dispatchers.IO) {
                try {
                    adb.pairAndVerify(hostIp, pairingPort, pairingCode)
                } catch (_: Exception) {
                    false
                }
            }
            if (!paired) {
                tvConnectionStatus.text = "❌ จับคู่ไม่สำเร็จ กรุณาตรวจสอบรหัส 6 หลัก หรือเปิดหน้าต่าง QR จับคู่ค้างไว้บนเครื่องลูกค้า"
                return@launch
            }
            tvConnectionStatus.text = "✅ จับคู่สำเร็จ! กำลังค้นหาพอร์ตเชื่อมต่อ Wi-Fi Debug ของ $hostIp ..."
            val connectPort = manualConnectPort ?: withContext(Dispatchers.IO) {
                discovery.discoverService(
                    serviceType = NsdAdbDiscovery.SERVICE_CONNECT,
                    preferredHostIp = hostIp,
                    timeoutMs = 10_000L
                )?.port
            }
            if (connectPort == null) {
                panelManualPair.visibility = View.VISIBLE
                etTargetIp.setText(hostIp)
                tvConnectionStatus.text = "✅ จับคู่แล้ว แต่ไม่พบพอร์ตเชื่อมต่ออัตโนมัติ กรุณากรอก 'พอร์ตเชื่อมต่อ' จากหน้าจอเครื่องลูกค้า"
                return@launch
            }
            val connected = withContext(Dispatchers.IO) {
                adb.connectRemote(hostIp, connectPort)
            }
            if (!connected) {
                tvConnectionStatus.text = "❌ เชื่อมต่อ $hostIp:$connectPort ไม่สำเร็จ"
                return@launch
            }
            val info = withContext(Dispatchers.IO) { scanner.fetchDeviceInfo() }
            tvConnectionStatus.text = "🟢 เชื่อมต่อแล้ว: ${info.model} (Android ${info.androidVersion}) • $hostIp:$connectPort"
            runRemoteScan()
        }
    }

    private fun runRemoteScan() {
        tvSummary.text = "⏳ กำลังสแกนแอพลูกค้า โฆษณาเด้ง Launcher ปลอม และเวลาติดตั้งล่าสุด..."
        scope.launch {
            val (list, errMsg) = withContext(Dispatchers.IO) {
                try {
                    scanner.scanAllThirdPartyApps() to null
                } catch (e: Exception) {
                    emptyList<ScannedAppItem>() to (e.message ?: "กรุณาเชื่อมต่อเครื่องลูกค้าผ่าน Wi-Fi Debug ก่อนสแกน")
                }
            }
            if (errMsg != null) {
                toast("กรุณาเชื่อมต่อเครื่องลูกค้าผ่าน Wi-Fi Debug ก่อนสแกน")
                tvSummary.text = "⚠ ยังไม่พร้อมสแกน: $errMsg"
                return@launch
            }
            if (list.isNotEmpty()) {
                if (beforeSnapshot.isEmpty()) beforeSnapshot = list.map { it.copy() }
                currentApps = list
                switchMode(ViewMode.SUSPECTS)
            } else {
                tvSummary.text = "ไม่พบแอพภายนอกเพิ่มเติมบนเครื่องลูกค้า"
            }
        }
    }

    private fun switchMode(mode: ViewMode) {
        currentMode = mode
        val history = scanner.getRemovedHistory()
        when (mode) {
            ViewMode.SUSPECTS -> {
                val filtered = currentApps.sortedByDescending { it.isFlagged }
                val flagged = currentApps.count { it.isFlagged }
                tvSummary.text = "พบทั้งหมด ${currentApps.size} แอพ | น่าสงสัย(ติ๊กล่วงหน้า): $flagged | ล็อกห้ามลบ: ${currentApps.count { it.isProtected }}"
                btnDeleteSelected.visibility = View.VISIBLE
                adapter.submitApps(filtered)
            }
            ViewMode.RECENT -> {
                val sorted = currentApps.sortedByDescending { it.installTs }
                tvSummary.text = "เรียงจากติดตั้งล่าสุดไปเก่าสุด (${sorted.count { it.isRecentlyInstalled }} แอพใน 14 วันล่าสุด)"
                btnDeleteSelected.visibility = View.VISIBLE
                adapter.submitApps(sorted)
            }
            ViewMode.REPORT -> {
                val beforeCnt = if (beforeSnapshot.isNotEmpty()) beforeSnapshot.size else currentApps.size
                val removedCnt = history.size
                val afterCnt = currentApps.size
                tvSummary.text = "รายงาน: ก่อนลบ $beforeCnt • ลบไปแล้ว $removedCnt • คงเหลือ $afterCnt แอพ"
                btnDeleteSelected.visibility = View.GONE
                adapter.submitReport(history, currentApps)
            }
            ViewMode.RESTORE -> {
                tvSummary.text = "กู้คืนข้อมูลแอพลูกค้า 100% — เมื่อกู้คืนสำเร็จจะลบประวัติออกจากเครื่องช่างทันที (${history.size} รายการ)"
                btnDeleteSelected.visibility = View.GONE
                adapter.submitHistory(history) { rec ->
                    confirmRestore(rec)
                }
            }
        }
    }

    private fun confirmAndDeleteSelected() {
        val chosen = currentApps.filter { it.selected && !it.isProtected }
        if (chosen.isEmpty()) {
            toast("ยังไม่ได้เลือกรายการที่ต้องการลบ (แอพ True/AIS/ธนาคาร/CCTV/Social/Store ถูกล็อกห้ามลบ)")
            return
        }
        val msg = buildString {
            append("ยืนยันลบ ${chosen.size} รายการแบบย้อนกลับได้ (เก็บข้อมูลไว้ 100%)?\n\n")
            chosen.take(15).forEach {
                append("• ${it.pkg}\n  ${it.threatReason}\n")
            }
            if (chosen.size > 15) append("...และอีก ${chosen.size - 15} รายการ")
        }
        AlertDialog.Builder(this)
            .setTitle("ตรวจสอบและยืนยันก่อนลบ")
            .setMessage(msg)
            .setNegativeButton("ยกเลิก", null)
            .setPositiveButton("ยืนยันลบรายการที่เลือก") { _, _ ->
                scope.launch {
                    val (removed, skipped) = withContext(Dispatchers.IO) {
                        scanner.removeConfirmedPackages(chosen)
                    }
                    toast("ลบสำเร็จ ${removed.size} รายการ${if (skipped.isNotEmpty()) " • ข้าม ${skipped.size}" else ""}")
                    runRemoteScan()
                }
            }
            .show()
    }

    private fun confirmRestore(record: RemovedAppRecord) {
        AlertDialog.Builder(this)
            .setTitle("กู้คืนแอพลูกค้า 100%")
            .setMessage("ต้องการกู้คืน ${record.pkg} พร้อมข้อมูลทั้งหมดหรือไม่?\nหลังกู้คืนสำเร็จ ระบบจะลบประวัติออกจากเครื่องช่างทันที")
            .setNegativeButton("ยกเลิก", null)
            .setPositiveButton("กู้คืนและลบประวัติ") { _, _ ->
                scope.launch {
                    val ok = withContext(Dispatchers.IO) { scanner.restoreAndPurge(record.pkg) }
                    toast(if (ok) "กู้คืน ${record.pkg} สำเร็จและลบประวัติแล้ว" else "กู้คืนไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อ")
                    if (ok) runRemoteScan() else switchMode(ViewMode.RESTORE)
                }
            }
            .show()
    }

    private fun toast(msg: String) = Toast.makeText(this, msg, Toast.LENGTH_LONG).show()

    override fun onDestroy() {
        super.onDestroy()
        scope.cancel()
    }

    private inner class AppListAdapter : RecyclerView.Adapter<AppListAdapter.VH>() {
        private var mode: ViewMode = ViewMode.SUSPECTS
        private var appItems: List<ScannedAppItem> = emptyList()
        private var historyItems: List<RemovedAppRecord> = emptyList()
        private var onRestoreClick: ((RemovedAppRecord) -> Unit)? = null

        fun submitApps(items: List<ScannedAppItem>) {
            mode = ViewMode.SUSPECTS
            appItems = items
            notifyDataSetChanged()
        }

        fun submitHistory(items: List<RemovedAppRecord>, onRestore: (RemovedAppRecord) -> Unit) {
            mode = ViewMode.RESTORE
            historyItems = items
            onRestoreClick = onRestore
            notifyDataSetChanged()
        }

        fun submitReport(removed: List<RemovedAppRecord>, remaining: List<ScannedAppItem>) {
            mode = ViewMode.REPORT
            historyItems = removed
            appItems = remaining
            notifyDataSetChanged()
        }

        inner class VH(v: View) : RecyclerView.ViewHolder(v) {
            val cb: CheckBox = v.findViewById(R.id.cbSelect)
            val tvPkg: TextView = v.findViewById(R.id.tvPkg)
            val tvReason: TextView = v.findViewById(R.id.tvReason)
            val tvMeta: TextView = v.findViewById(R.id.tvMeta)
            val btnRestore: Button = v.findViewById(R.id.btnRowRestore)
        }

        override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): VH {
            val v = LayoutInflater.from(parent.context).inflate(R.layout.item_app_row, parent, false)
            return VH(v)
        }

        override fun getItemCount(): Int = when (mode) {
            ViewMode.RESTORE -> historyItems.size
            ViewMode.REPORT -> historyItems.size + appItems.size
            else -> appItems.size
        }

        override fun onBindViewHolder(holder: VH, position: Int) {
            if (mode == ViewMode.RESTORE) {
                val rec = historyItems[position]
                holder.cb.visibility = View.GONE
                holder.btnRestore.visibility = View.VISIBLE
                holder.tvPkg.text = rec.pkg
                holder.tvReason.text = rec.reason
                holder.tvMeta.text = "ลบแบบย้อนกลับได้ (${rec.method})"
                holder.btnRestore.setOnClickListener { onRestoreClick?.invoke(rec) }
                return
            }

            if (mode == ViewMode.REPORT) {
                holder.cb.visibility = View.GONE
                if (position < historyItems.size) {
                    val rec = historyItems[position]
                    holder.btnRestore.visibility = View.VISIBLE
                    holder.tvPkg.text = "🗑 ${rec.pkg}"
                    holder.tvReason.text = "ถูกลบแล้ว — ${rec.reason}"
                    holder.tvMeta.text = "กดกู้คืนได้ 100% (ลบประวัติทันทีหลังกู้)"
                    holder.btnRestore.setOnClickListener { confirmRestore(rec) }
                } else {
                    val app = appItems[position - historyItems.size]
                    holder.btnRestore.visibility = View.GONE
                    holder.tvPkg.text = "✅ ${app.pkg}"
                    holder.tvReason.text = "คงเหลือหลังสแกน — ${app.threatReason}"
                    holder.tvMeta.text = "แหล่งติดตั้ง: ${app.installer}"
                }
                return
            }

            val item = appItems[position]
            holder.btnRestore.visibility = View.GONE
            holder.cb.visibility = View.VISIBLE
            holder.cb.setOnCheckedChangeListener(null)
            holder.cb.isChecked = item.selected
            holder.cb.isEnabled = !item.isProtected
            holder.cb.setOnCheckedChangeListener { _, isChecked ->
                if (!item.isProtected) item.selected = isChecked
            }
            holder.tvPkg.text = item.pkg
            holder.tvReason.text = item.threatReason
            val timePart = if (item.installTimeText.isNotBlank()) " • ติดตั้ง: ${item.installTimeText}" else ""
            holder.tvMeta.text = "แหล่งติดตั้ง: ${item.installer}$timePart"
        }
    }
}
