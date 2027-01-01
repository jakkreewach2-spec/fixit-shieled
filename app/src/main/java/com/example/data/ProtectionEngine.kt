package com.example.data

import android.content.Context
import org.json.JSONObject

data class MalwareDb(
    val version: String,
    val updatedAt: String,
    val totalSignatures: Int,
    val exactPackages: Map<String, String>,
    val signatureIndex: Set<String>,
    val suspiciousKeywords: List<String>,
    val rogueLauncherKeywords: List<String>,
    val highRiskPermissions: Map<String, Int>
)

object ProtectionEngine {

    val OFFICIAL_STORES = setOf(
        "com.android.vending", "com.oppo.market", "com.heytap.market", "com.coloros.appmarket",
        "com.oplus.market", "com.oneplus.market", "com.realme.store", "com.vivo.appstore",
        "com.bbk.appstore", "com.xiaomi.market", "com.xiaomi.mipicks", "com.sec.android.app.samsungapps",
        "com.huawei.appmarket", "com.hihonor.appmarket", "com.transsion.palmstore", "com.amazon.venezia",
        "com.lenovo.leos.appstore", "com.asus.appstore", "com.sonyericsson.updatecenter",
        "com.nokia.store", "com.meizu.mstore", "com.google.android.feedback", "com.motorola.ccc.ota"
    )

    private val BANK_PREFIXES = listOf(
        "com.kasikorn.", "com.kasikornbank.", "th.co.kasikornbank.", "com.kplus.", "com.make.", "com.kbtg.",
        "com.scb.", "th.co.scb.", "com.scbeasy.", "com.scbx.", "com.robinhood.", "com.cardx.",
        "ktbcs.netbank", "com.ktb.", "th.co.ktb.", "com.krungthai.", "com.paotang.", "com.thaid.", "com.dungtung.",
        "com.bbl.", "com.bangkokbank.", "th.co.bangkokbank.", "com.bualuang.",
        "com.krungsri.", "th.co.krungsri.", "com.ayudhya.", "com.bay.", "com.kept.", "com.uchoose.",
        "com.ttbbank.", "com.ttb.", "com.tmb.", "com.tmbbank.", "com.thanachart.",
        "com.gsb.", "th.or.gsb.", "com.mymo.", "gsb.mymo",
        "com.baac", "th.or.baac", "com.baac.", "org.baac.", "com.amobile.",
        "com.ghbank.", "th.co.ghbank.", "com.ghb.", "com.ibank.",
        "com.tisco.", "com.kkp.", "com.kiatnakin.", "com.lhbank.", "com.lh.", "com.dime.", "com.linebk.",
        "com.tcrbank.", "com.thaicredit.", "com.uob.", "com.cimb.", "com.icbc.", "com.hsbc.",
        "com.citibank.", "com.standardchartered.", "com.sc.mobile", "com.smbc.", "com.mizuhobank.",
        "com.truemoney.", "th.co.truemoney.", "com.truemoney", "com.ascend.", "com.ascendmoney.", "com.tmn.",
        "com.wewallet.", "com.shopeepay.", "com.airpay.", "com.linepay.", "com.rabbit.", "com.alipay.",
        "com.paypal.", "com.wise.", "com.revolut.", "com.dolfin.", "com.promptpay.", "com.ndid.",
        "com.bitkub.", "com.satang.", "com.innovestx.", "com.sso.", "th.go."
    )

    private val BANK_KEYWORDS = listOf(
        "truemoney", "ascendmoney", "mbanking", "ebanking", "netbank", "kplus", "kasikorn", "scbeasy",
        "krungthai", "paotang", "bangkokbank", "bualuang", "krungsri", "ayudhya", "ttbbank", "ttbtouch",
        "tmbbank", "thanachart", "mymo", "gsb", "ghbank", "baac", "amobile", "a-mobile", "linebk",
        "keptbykrungsri", "makebykbank", "cimbthai", "uobtmrw", "lhbank", "kkpbetter", "tisco", "ibank",
        "kiatnakin", "thaicredit", "shopeepay", "rabbitlinepay", "airpay", "promptpay", "ewallet",
        "bitkub", "innovestx", "dime", "kbank", "uchoose", "ธนาคาร", "ออมสิน", "ธกส", "ธ.ก.ส"
    )

    private val TELECOM_PREFIXES = listOf(
        "com.truecorp.", "com.truedigital.", "th.co.true.", "th.co.truemove.", "com.trueid.",
        "com.truevisions.", "com.trueyou.", "com.trueonline.", "com.trueiservice.", "com.truepoint.",
        "com.ais.", "th.co.ais.", "com.myais.", "com.aisplay.", "com.aisfibre.", "com.aisfiber.",
        "th.co.dtac.", "com.dtac.", "com.tripleb.", "com.ttt.bb.", "th.co.ntplc.", "com.tot.", "com.cattelecom."
    )

    private val TELECOM_KEYWORDS = listOf(
        "truecorp", "truedigital", "trueid", "trueiservice", "truevisions", "trueyou", "truepoint",
        "trueonline", "truemove", "truesmart", "truewallet", "truewifi",
        "myais", "aisplay", "aisfiber", "aisfibre", "aisbusiness", "serenade",
        "dtac", "3bb", "triplebb", "ntplc", "ทรู", "เอไอเอส", "ดีแทค"
    )

    private val CCTV_PREFIXES = listOf(
        "com.hikvision.", "com.mcu.hilook", "com.connect.enduser", "com.ezviz", "com.ezviz.",
        "com.dahua.", "com.mm.android.direct.", "com.mm.android.dmss", "com.mm.android.gdmss", "com.mm.android.lc", "com.imou.",
        "com.tplink.iot", "com.tplink.tapo", "com.tplink.vigi", "com.tplink.kasa",
        "com.xiaomi.smarthome", "com.tuya.smart", "com.tuya.smartlife", "com.smartlife.",
        "com.mcu.reolink", "com.reolink.", "com.yoosee", "com.gwell.", "com.macrovideo.v380",
        "com.xm.csee", "com.jftech.", "com.uniview.", "com.ezview.", "com.wansview",
        "com.yiii.", "com.ants360.", "com.kamihome.", "com.watashi.", "th.co.watashi.",
        "com.hiview.", "com.kenpro.", "com.eufy.", "com.ringapp", "com.arlo.", "com.hichip.",
        "freesoft.eye4", "com.vstarcam.", "com.zwcloud.", "com.mobile.myeye", "com.tvt.",
        "com.smart.carecam", "com.aqara.", "com.wyze.", "com.p6slite.", "com.nvsee.", "com.v720."
    )

    // V1.9 / V3.8 5-Threat Classifier keyword sets (matching PC engine adbEngine.js)
    val MALVERTISING_KWS = listOf(
        "adinstall", "apkdrop", "freegift", "luckyprize", "rewardbox",
        "fastdownload", "superdl", "cashgift", "spinwin", "freemoney", "getcoin"
    )
    val HIJACKER_KWS = listOf(
        "hijack", "searchbar", "quicksearch", "adbrowser", "fastweb",
        "redirect", "homebar", "startpage", "websearch"
    )
    val SPYWARE_KWS = listOf(
        "spy", "stalker", "keylog", "smsgrab", "ratclient",
        "stealth", "trackme", "monitorpro", "callrec_hidden", "phonespy"
    )

    private val CCTV_KEYWORDS = listOf(
        "cctv", "ezviz", "hikvision", "hikconnect", "hilook", "dahua", "dmss", "gdmss", "imou", "yoosee",
        "v380", "icsee", "xmeye", "reolink", "camhi", "vstarcam", "tapo", "watashi", "hiview", "vigi",
        "smartcamera", "ipcam", "ipcamera", "carecam", "p6slite", "eye4", "wansview", "smartlife",
        "eufy", "wyze", "uniview", "nvsee", "v720", "tuyasmart", "กล้องวงจรปิด"
    )

    private val SOCIAL_PREFIXES = listOf(
        "jp.naver.line.", "com.linecorp.", "com.facebook.", "com.instagram.", "com.whatsapp",
        "com.zhiliaoapp.musically", "com.ss.android.ugc.", "com.tiktok.", "com.bytedance.",
        "org.telegram.", "com.twitter.", "com.x.", "com.discord", "com.snapchat.", "com.viber.",
        "com.tencent.mm", "com.tencent.mobileqq", "com.tencent.wework", "com.pinterest", "com.reddit.",
        "com.linkedin.", "com.tumblr", "tv.twitch.", "com.lemon.lvoverseas", "com.bd.nproject",
        "sg.bigo.", "com.bigo.", "com.skype.", "us.zoom.", "com.kakao.talk", "com.zing.zalo",
        "org.thoughtcrime.securesms", "com.google.android.youtube", "com.google.android.apps.youtube",
        "com.pantip.", "com.blockdit.", "com.slack.", "com.weibo.", "com.xiaohongshu", "com.threads."
    )

    private val SOCIAL_KEYWORDS = listOf(
        "facebook", "messenger", "instagram", "threads", "tiktok", "musically", "whatsapp",
        "telegram", "wechat", "discord", "snapchat", "twitter", "linkedin", "pinterest",
        "reddit", "capcut", "lemon8", "bigolive", "kakaotalk", "youtube", "zalo", "pantip", "blockdit"
    )

    private val CORE_PREFIXES = listOf(
        "com.google.", "com.android.", "com.samsung.", "com.sec.", "com.osp.", "com.wssyncmldm",
        "com.oppo.", "com.coloros.", "com.oplus.", "com.heytap.", "com.vivo.", "com.bbk.", "com.iqoo.",
        "com.miui.", "com.xiaomi.", "com.mi.", "com.huawei.", "com.hihonor.", "com.realme.", "com.oneplus.",
        "com.transsion.", "com.mediatek.", "com.qualcomm.", "com.motorola.", "com.asus.", "com.sonyericsson.",
        "com.lge.", "com.nokia.", "com.meizu.", "com.lenovo.", "com.shopee.", "com.lazada.", "com.grabtaxi.",
        "com.lineman.", "com.foodpanda.", "com.seveneleven.", "th.co.allonline.", "com.lotuss.", "com.bigc.",
        "com.makro.", "com.netflix.", "com.spotify.", "com.microsoft.", "com.adobe.", "com.canva.",
        "com.viu.", "com.iqiyi.", "com.disney.", "com.grab.", "com.bolt.", "com.waze", "com.wetv.",
        "com.morprom", "com.agoda.", "com.booking.", "com.traveloka.", "com.airbnb.", "com.trip.",
        "com.airasia.", "com.thaipost.", "com.kerry.", "com.jtexpress.", "com.flash.", "com.dropbox.",
        "com.apple.", "com.sfcinema.", "com.majorcineplex.", "com.garena.", "com.rov.", "com.dts.freefire",
        "com.roblox.", "com.mojang.", "com.mobile.legends"
    )

    fun loadMalwareDb(context: Context): MalwareDb {
        return try {
            val raw = context.assets.open("malware-db.json").bufferedReader().use { it.readText() }
            val json = JSONObject(raw)
            val exactMap = mutableMapOf<String, String>()
            val exactArr = json.optJSONArray("exactPackages")
            if (exactArr != null) {
                for (i in 0 until exactArr.length()) {
                    val obj = exactArr.optJSONObject(i) ?: continue
                    val pkg = obj.optString("packageName")
                    val reason = obj.optString("reasonTh")
                    if (pkg.isNotBlank()) exactMap[pkg.lowercase()] = reason
                }
            }
            val sigSet = mutableSetOf<String>()
            val sigArr = json.optJSONArray("signatureIndex")
            if (sigArr != null) {
                for (i in 0 until sigArr.length()) {
                    sigArr.optString(i).takeIf { it.isNotBlank() }?.let { sigSet.add(it.lowercase()) }
                }
            }
            val keywords = mutableListOf<String>()
            val kwArr = json.optJSONArray("suspiciousKeywords")
            if (kwArr != null) {
                for (i in 0 until kwArr.length()) {
                    kwArr.optString(i).takeIf { it.isNotBlank() }?.let { keywords.add(it.lowercase()) }
                }
            }
            val rogue = mutableListOf<String>()
            val rogueArr = json.optJSONArray("rogueLauncherKeywords")
            if (rogueArr != null) {
                for (i in 0 until rogueArr.length()) {
                    rogueArr.optString(i).takeIf { it.isNotBlank() }?.let { rogue.add(it.lowercase()) }
                }
            }
            val permWeights = mutableMapOf<String, Int>()
            val permObj = json.optJSONObject("highRiskPermissions")
            if (permObj != null) {
                val keys = permObj.keys()
                while (keys.hasNext()) {
                    val k = keys.next()
                    permWeights[k] = permObj.optInt(k, 25)
                }
            }
            MalwareDb(
                version = json.optString("version", "2026.12.21"),
                updatedAt = json.optString("updatedAt", "2026-12-21"),
                totalSignatures = json.optInt("totalSignatures", 10360),
                exactPackages = exactMap,
                signatureIndex = sigSet,
                suspiciousKeywords = keywords,
                rogueLauncherKeywords = rogue,
                highRiskPermissions = permWeights
            )
        } catch (_: Exception) {
            MalwareDb(
                version = "2026.12.21",
                updatedAt = "2026-12-21",
                totalSignatures = 10360,
                exactPackages = emptyMap(),
                signatureIndex = emptySet(),
                suspiciousKeywords = listOf("adpopup", "popup.adware", "ram.booster", "super.cleaner", "fake.antivirus"),
                rogueLauncherKeywords = listOf("ios.launcher", "iphone.launcher", "theme.launcher.ads"),
                highRiskPermissions = mapOf("SYSTEM_ALERT_WINDOW" to 35, "BIND_ACCESSIBILITY_SERVICE" to 50)
            )
        }
    }

    fun isOfficialStore(installer: String?): Boolean {
        val clean = installer?.trim()?.lowercase().orEmpty()
        return clean.isNotEmpty() && clean != "null" && clean in OFFICIAL_STORES
    }

    fun getProtectedCategory(packageName: String, appName: String = ""): ProtectedCategory? {
        val low = packageName.lowercase().trim()
        val hay = "$low ${appName.lowercase().trim()}"
        if (low == "android" || low == "com.android.systemui" || low == "com.android.settings") {
            return ProtectedCategory.SYSTEM
        }
        if (BANK_PREFIXES.any { low.startsWith(it) } || BANK_KEYWORDS.any { hay.contains(it) }) {
            return ProtectedCategory.BANK_WALLET
        }
        if (Regex("(^|[._-])bank([._-]|$)").containsMatchIn(low) || low.endsWith(".bank") || low.startsWith("bank.")) {
            return ProtectedCategory.BANK_WALLET
        }
        if (TELECOM_PREFIXES.any { low.startsWith(it) } || TELECOM_KEYWORDS.any { hay.contains(it) }) {
            return ProtectedCategory.TELECOM
        }
        if (CCTV_PREFIXES.any { low.startsWith(it) } || CCTV_KEYWORDS.any { hay.contains(it) }) {
            return ProtectedCategory.CCTV
        }
        if (SOCIAL_PREFIXES.any { low.startsWith(it) } || SOCIAL_KEYWORDS.any { hay.contains(it) }) {
            return ProtectedCategory.SOCIAL
        }
        if (CORE_PREFIXES.any { low.startsWith(it) }) {
            return ProtectedCategory.CUSTOMER_CORE
        }
        return null
    }

    fun isStrictlyProtected(app: ScannedApp): Boolean {
        if (app.isSystem || app.risk == RiskLevel.SYSTEM) return true
        if (app.isProtected || app.risk == RiskLevel.PROTECTED) return true
        if (app.isOfficialStore || app.sourceType == AppSourceType.PLAY_STORE || app.sourceType == AppSourceType.OEM_STORE) return true
        if (isOfficialStore(app.installer)) return true
        return getProtectedCategory(app.packageName, app.appName) != null
    }

    fun getDefaultPartsCatalog(): List<PartEntry> = listOf(
        PartEntry(
            id = "sam-a54",
            brand = "Samsung",
            model = "Samsung Galaxy A54 5G",
            codes = "SM-A546E, SM-A546B, SM-A546U",
            screen = "Super AMOLED 6.4\" (GH82-31231A) — จอเฉพาะรุ่น A54 5G (แท้ศูนย์/OLED/Incell)",
            batteryCode = "EB-BA546ABY (5000mAh)",
            batteryCompat = "ใช้แบตร่วม: A25 5G (SM-A256), A34 5G (SM-A346), A35 5G (SM-A356), A54 5G, A55 5G",
            note = "แบต EB-BA546ABY ใช้ข้ามรุ่นตระกูล A25/A34/A35/A54/A55 ได้ตรงขั้ว"
        ),
        PartEntry(
            id = "sam-a04-a14",
            brand = "Samsung",
            model = "Samsung Galaxy A04 / A04e / A14 5G",
            codes = "SM-A045F, SM-A042F, SM-A146P, SM-A226B",
            screen = "IPS LCD 6.5\" — ใช้จอร่วม: Galaxy A04 (A045F) / Galaxy A04e (A042F)",
            batteryCode = "WT-S-W1 (5000mAh)",
            batteryCompat = "ใช้แบตร่วม: Galaxy A04, A04e, A14 5G (A146P), A22 5G",
            note = "เช็ครหัสแบตที่ตัวเครื่องก่อนวาง (บางล็อต A04e / A14 4G ใช้ HQ-50S)"
        ),
        PartEntry(
            id = "sam-a04s-a12",
            brand = "Samsung",
            model = "Samsung Galaxy A04s / A12 / A13 4G / A21s",
            codes = "SM-A047F, SM-A125F, SM-A127F, SM-A135F, SM-A217F",
            screen = "IPS LCD 6.5\" — A04s แยกกับ A04/A04e • A12 / A02 / M02 ใช้กลุ่มเดียวกัน",
            batteryCode = "EB-BA217ABY (5000mAh)",
            batteryCompat = "ใช้แบตร่วม: A02, A04s, A12, A13 4G, A21s, M02, M12 (7 รุ่น)",
            note = "แบตยอดนิยมประจำร้าน ใช้ร่วมกันได้ถึง 7 รุ่น"
        ),
        PartEntry(
            id = "sam-hq50s",
            brand = "Samsung",
            model = "Samsung Galaxy A02s / A03 / A03s / A14 4G",
            codes = "SM-A025F, SM-A035F, SM-A037F, SM-A145F",
            screen = "IPS LCD 6.5\" — ใช้จอร่วม: Galaxy A02s / A03 / A03s",
            batteryCode = "HQ-50S (5000mAh)",
            batteryCompat = "ใช้แบตร่วม: Galaxy A02s, A03, A03s, M02s, A04e (บางล็อต), A14 4G",
            note = "ตรวจสอบขั้วแบต HQ-50S เทียบของเดิมทุกครั้ง"
        ),
        PartEntry(
            id = "xia-redmi-a3",
            brand = "Xiaomi / Redmi",
            model = "Xiaomi Redmi A3 / A3x / POCO C61",
            codes = "23129RN51X, 23129RN51H, 2312BPC51H",
            screen = "IPS LCD 6.71\" 90Hz — ใช้จอร่วม: Redmi A3 / A3x / POCO C61",
            batteryCode = "BN5R (5000mAh)",
            batteryCompat = "ใช้แบตร่วม: Xiaomi Redmi A3, Redmi A3x, POCO C61",
            note = "จอและแบต BN5R ใช้ข้ามระหว่าง Redmi A3 กับ POCO C61 ได้ตรงกัน"
        ),
        PartEntry(
            id = "xia-redmi-13c",
            brand = "Xiaomi / Redmi",
            model = "Xiaomi Redmi 13C / POCO C65",
            codes = "23100RN82L, 2310FPCA4G",
            screen = "IPS LCD 6.74\" 90Hz — ใช้จอร่วม: Redmi 13C (4G/5G) / POCO C65",
            batteryCode = "BN5Q (5000mAh)",
            batteryCompat = "ใช้แบตร่วม: Redmi 13C, POCO C65, POCO M6 5G",
            note = "โครงสร้างบอดี้และจอ Redmi 13C กับ POCO C65 เหมือนกัน 100%"
        ),
        PartEntry(
            id = "xia-redmi-12",
            brand = "Xiaomi / Redmi",
            model = "Xiaomi Redmi 12 4G / Note 12",
            codes = "23053RN02A, 23021RAAEG",
            screen = "Redmi 12 4G (IPS 6.79\") ร่วมกับ POCO M6 Pro 5G • Note 12 (AMOLED 6.67\")",
            batteryCode = "BM5R / BN5M",
            batteryCompat = "BM5R: Redmi 12 4G, POCO M6 5G • BN5M: Redmi Note 12 4G/5G",
            note = "อย่าสลับรุ่น Redmi 12 ธรรมดากับ Note 12"
        ),
        PartEntry(
            id = "xia-redmi-9t",
            brand = "Xiaomi / Redmi",
            model = "Xiaomi Redmi 9T / Note 9 4G / POCO M3",
            codes = "M2010J19SG, M2010J19CG",
            screen = "IPS LCD 6.53\" — ใช้จอร่วม: Redmi 9T / Note 9 4G / POCO M3",
            batteryCode = "BN62 (6000mAh)",
            batteryCompat = "ใช้แบตร่วม: Redmi 9, Redmi 9T, Note 9 4G, POCO M3",
            note = "ระวังอาการประจำรุ่น Redmi 9T / POCO M3 เปิดไม่ติด (IC ชาร์จ)"
        ),
        PartEntry(
            id = "oppo-a18-a38",
            brand = "OPPO / realme",
            model = "OPPO A18 / OPPO A38",
            codes = "CPH2591, CPH2579",
            screen = "IPS LCD 6.56\" 90Hz — ใช้จอร่วม: OPPO A18 / OPPO A38",
            batteryCode = "BLPA21 (5000mAh)",
            batteryCompat = "ใช้แบตร่วม: OPPO A18 (4G), OPPO A38",
            note = "หน้าจอ 6.56\" ใส่แทนกันได้โดยตรง (เทสทัชก่อนลงกาว)"
        ),
        PartEntry(
            id = "oppo-a16-a54",
            brand = "OPPO / realme",
            model = "OPPO A16 / A53 (2020) / A54 / A74 5G",
            codes = "CPH2269, CPH2127, CPH2239, CPH2197",
            screen = "IPS LCD 6.52\" — A16/A16s/A54s กลุ่มเดียวกัน • A53/A32/A33 กลุ่มเดียวกัน",
            batteryCode = "BLP805 (5000mAh)",
            batteryCompat = "ใช้แบตร่วม: A16, A32, A53 (2020), A54 (4G/5G), A73, A74 5G",
            note = "แบตมาตรฐานที่ช่างร้านซ่อมต้องมีติดสต็อก"
        ),
        PartEntry(
            id = "oppo-a15",
            brand = "OPPO / realme",
            model = "OPPO A15 / A15s / A16e / A16k",
            codes = "CPH2185, CPH2179, CPH2421, CPH2349",
            screen = "IPS LCD 6.52\" — ใช้จอร่วม: OPPO A15 / A15s",
            batteryCode = "BLP817 (4230mAh)",
            batteryCompat = "ใช้แบตร่วม: OPPO A15, A15s, A16e, A16k",
            note = "รหัสแบต BLP817 ความจุ 4230mAh"
        ),
        PartEntry(
            id = "realme-c11-c21",
            brand = "OPPO / realme",
            model = "realme 5 / 5i / C3 / C11 / C20 / C21 / C21Y",
            codes = "RMX1911, RMX2030, RMX2185, RMX3201, RMX3261",
            screen = "IPS LCD 6.5\" — C11 (2020)/C12/C15/C20/C21 ร่วมกัน (ระวัง C11 2021)",
            batteryCode = "BLP729 (5000mAh)",
            batteryCompat = "ใช้แบตร่วม: realme 5, 5i, 5s, C3, C11, C20, C21, C21Y",
            note = "เช็ครหัส C11 ปี 2020 (RMX2185) กับ 2021 (RMX3231) ก่อนสั่งจอ"
        ),
        PartEntry(
            id = "vivo-y17s",
            brand = "vivo",
            model = "vivo Y17s (V2310)",
            codes = "V2310",
            screen = "IPS LCD 6.56\" — vivo Y17s (V2310) (เทียบแพรกับ Y03/Y18 บางล็อต)",
            batteryCode = "BA01 / BA10 (5000mAh)",
            batteryCompat = "ใช้แบตร่วม: vivo Y17s (V2310)",
            note = "รหัสแบตมาตรฐาน BA01 / BA10 ความจุ 5000mAh"
        ),
        PartEntry(
            id = "oneplus-ce2lite",
            brand = "OnePlus",
            model = "OnePlus Nord CE 2 Lite 5G",
            codes = "CPH2381, CPH2409",
            screen = "IPS LCD 6.59\" 120Hz — กลุ่ม realme 9 Pro / OPPO K10 5G",
            batteryCode = "BLP927 (5000mAh)",
            batteryCompat = "ใช้แบตร่วม: OnePlus Nord CE 2 Lite 5G",
            note = "รองรับชาร์จไว SUPERVOOC 33W"
        )
    )

    fun buildSandboxApps(): List<ScannedApp> {
        val now = System.currentTimeMillis()
        val day = 86_400_000L
        return listOf(
            ScannedApp("com.truecorp.iservice", "True iService", false, RiskLevel.PROTECTED, 0, AppSourceType.PLAY_STORE, "com.android.vending", isProtected = true, protectedCategory = ProtectedCategory.TELECOM, reason = "แอพค่ายมือถือ True ของลูกค้า", installTimeMs = now - 40 * day, lastUpdateTimeMs = now - 40 * day),
            ScannedApp("com.truedigital.trueid", "TrueID", false, RiskLevel.PROTECTED, 0, AppSourceType.PLAY_STORE, "com.android.vending", isProtected = true, protectedCategory = ProtectedCategory.TELECOM, reason = "แอพ TrueID ของลูกค้า", installTimeMs = now - 35 * day, lastUpdateTimeMs = now - 35 * day),
            ScannedApp("com.ais.mimo.eservice", "myAIS", false, RiskLevel.PROTECTED, 0, AppSourceType.PLAY_STORE, "com.android.vending", isProtected = true, protectedCategory = ProtectedCategory.TELECOM, reason = "แอพ myAIS ของลูกค้า", installTimeMs = now - 30 * day, lastUpdateTimeMs = now - 30 * day),
            ScannedApp("com.gsb.mymo", "MyMo by GSB", false, RiskLevel.PROTECTED, 0, AppSourceType.PLAY_STORE, "com.android.vending", isProtected = true, protectedCategory = ProtectedCategory.BANK_WALLET, reason = "ธนาคารออมสิน MyMo", installTimeMs = now - 60 * day, lastUpdateTimeMs = now - 60 * day),
            ScannedApp("com.baac.amobile", "BAAC A-Mobile", false, RiskLevel.PROTECTED, 0, AppSourceType.PLAY_STORE, "com.android.vending", isProtected = true, protectedCategory = ProtectedCategory.BANK_WALLET, reason = "ธ.ก.ส. A-Mobile", installTimeMs = now - 55 * day, lastUpdateTimeMs = now - 55 * day),
            ScannedApp("th.co.truemoney.wallet", "TrueMoney", false, RiskLevel.PROTECTED, 0, AppSourceType.PLAY_STORE, "com.android.vending", isProtected = true, protectedCategory = ProtectedCategory.BANK_WALLET, reason = "TrueMoney Wallet", installTimeMs = now - 50 * day, lastUpdateTimeMs = now - 50 * day),
            ScannedApp("com.hikvision.hikconnect", "Hik-Connect", false, RiskLevel.PROTECTED, 0, AppSourceType.PLAY_STORE, "com.android.vending", isProtected = true, protectedCategory = ProtectedCategory.CCTV, reason = "กล้องวงจรปิด CCTV", installTimeMs = now - 70 * day, lastUpdateTimeMs = now - 70 * day),
            ScannedApp("jp.naver.line.android", "LINE", false, RiskLevel.PROTECTED, 0, AppSourceType.PLAY_STORE, "com.android.vending", isProtected = true, protectedCategory = ProtectedCategory.SOCIAL, reason = "โซเชียล LINE", installTimeMs = now - 90 * day, lastUpdateTimeMs = now - 90 * day),
            ScannedApp("com.sh.coloring.page.asmr.drawing", "Coloring ASMR", false, RiskLevel.HIGH, 98, AppSourceType.APK_SIDELOAD, "com.android.packageinstaller", isSideload = true, isOfficialStore = false, confirmedAdware = true, isPopupRisk = true, isHiddenIcon = true, isProtected = false, reason = "ตรงฐานข้อมูล 10,360+: แอพเด้งโฆษณาแฝง (Hidden Adware) ซ่อนไอคอน", perms = "SYSTEM_ALERT_WINDOW, HIDDEN_ICON", installTimeMs = now - 3_600_000L, lastUpdateTimeMs = now - 3_600_000L, isRecentlyInstalled = true),
            ScannedApp("com.ios.launcher.iphone.theme.pro", "iOS Theme Launcher", false, RiskLevel.HIGH, 95, AppSourceType.APK_SIDELOAD, "null", isSideload = true, isOfficialStore = false, confirmedAdware = true, isRogueLauncher = true, isProtected = false, reason = "Launcher แปลกปลอม (ไม่ใช่ Launcher ระบบ)", perms = "ROGUE_LAUNCHER", installTimeMs = now - 7_200_000L, lastUpdateTimeMs = now - 7_200_000L, isRecentlyInstalled = true),
            ScannedApp("com.clean.boost.ram.master.free", "RAM Booster Master", false, RiskLevel.HIGH, 92, AppSourceType.APK_SIDELOAD, "com.android.packageinstaller", isSideload = true, isOfficialStore = false, confirmedAdware = true, isPopupRisk = true, hasDeviceAdmin = true, isProtected = false, reason = "แอพเร่งความเร็วปลอม ติดสิทธิ์ Device Admin ป้องกันการลบ", perms = "BIND_DEVICE_ADMIN", installTimeMs = now - 14_400_000L, lastUpdateTimeMs = now - 14_400_000L, isRecentlyInstalled = true),
            ScannedApp("com.customer.unknown.apk", "Movie HD Player", false, RiskLevel.MEDIUM, 35, AppSourceType.APK_SIDELOAD, "com.google.android.packageinstaller", isSideload = true, isOfficialStore = false, isProtected = false, reason = "แอพ APK ต้องสงสัย — ไม่ติ๊กเลือกอัตโนมัติ ให้ช่างตัดสินใจเอง", perms = "REQUEST_INSTALL_PACKAGES", installTimeMs = now - 15 * day, lastUpdateTimeMs = now - 15 * day),
            ScannedApp("com.android.settings", "Settings", true, RiskLevel.SYSTEM, 0, AppSourceType.SYSTEM, "system", isSideload = false, isOfficialStore = false, isProtected = true, protectedCategory = ProtectedCategory.SYSTEM, reason = "แอพตั้งค่าระบบ Android (ห้ามลบ 100%)", installTimeMs = now - 365 * day, lastUpdateTimeMs = now - 365 * day)
        )
    }

    fun formatModelName(brandRaw: String, modelRaw: String): String {
        val brand = brandRaw.replaceFirstChar { it.uppercase() }.trim()
        val model = modelRaw.trim()
        return if (model.startsWith(brand, ignoreCase = true)) model else "$brand $model"
    }
}
