package com.fixitshield.mobile

/**
 * Hard-locked V3.3 Customer Protection Engine (ported identically from Fixit Shield Pro desktop):
 * NEVER deletes True, AIS, dtac, 3BB, NT, ANY bank/e-wallet (MyMo, BAAC, TrueMoney, etc.),
 * CCTV apps, Social apps, or apps installed from official Play/OEM/OS stores.
 */
object ProtectionRules {

    private val TELECOM_PREFIXES = listOf(
        "com.truecorp", "com.truedigital", "com.trueid", "com.trueiservice",
        "com.truevisions", "com.trueyou", "com.truepoint", "com.trueonline",
        "com.truemove", "com.truesmart", "com.truewallet", "com.truewifi",
        "com.ais.", "th.co.ais", "com.aiscorp", "com.myais", "com.aisplay",
        "com.aisfiber", "com.aisfibre", "com.aisbusiness", "com.aiscloud",
        "th.co.dtac", "com.dtac", "com.triplebb", "th.co.ntplc", "com.ntplc"
    )

    private val TELECOM_KEYWORDS = listOf(
        "truecorp", "truedigital", "trueid", "trueiservice", "truevisions", "trueyou",
        "truepoint", "trueonline", "truemove", "truewifi", "myais", "aisplay", "aisfiber",
        "aisfibre", "serenade", "dtac", "3bb", "triplebb", "ntplc", "ทรู", "เอไอเอส", "ดีแทค"
    )

    private val BANK_PREFIXES = listOf(
        "com.kasikorn", "com.scb", "ktbcs.netbank", "com.ktb", "com.bbl", "com.bay",
        "com.ttb", "com.gsb", "th.or.baac", "com.baac", "com.ghb", "th.co.truemoney",
        "com.ascendmoney", "com.linecorp.linebk", "com.shopeepay", "com.lhbank",
        "com.kkp", "com.cimb", "com.uob", "com.citibank", "com.tisco", "com.paotang",
        "com.thaid", "com.bangkokbank", "com.krungsri", "com.make"
    )

    private val BANK_KEYWORDS = listOf(
        "kplus", "k plus", "make by kbank", "scbeasy", "scb easy", "krungthai", "paotang",
        "เป๋าตัง", "thaid", "bualuang", "krungsri", "uchoose", "kept", "ttb touch", "mymo",
        "baac", "ธ.ก.ส", "a-mobile", "ออมสิน", "ธอส", "ghb", "truemoney", "true money",
        "shopeepay", "line bk", "wallet", "banking", "mbanking", "netbank", "promptpay"
    )

    private val CCTV_KEYWORDS = listOf(
        "hik-connect", "hikconnect", "hilook", "ezviz", "dmss", "gdmss", "idmss",
        "imou", "tapo", "v380", "yoosee", "icsee", "xmeye", "watashi", "reolink",
        "carecam", "tuya", "smartlife", "cctv", "ipcam", "nvr", "dvr"
    )

    private val SOCIAL_PREFIXES = listOf(
        "com.facebook", "jp.naver.line", "com.linecorp", "com.zhiliaoapp.musically",
        "com.ss.android.ugc.trill", "com.instagram", "com.google.android.youtube",
        "com.whatsapp", "org.telegram", "com.tencent.mm", "com.discord",
        "com.twitter.android", "com.snapchat", "com.viber", "com.zing.zalo",
        "com.lemon.lvoverseas", "com.bytedance"
    )

    private val OFFICIAL_STORES = setOf(
        "com.android.vending",
        "com.sec.android.app.samsungapps",
        "com.xiaomi.mipicks",
        "com.xiaomi.market",
        "com.heytap.market",
        "com.oppo.market",
        "com.coloros.appmarket",
        "com.bbk.appstore",
        "com.vivo.appstore",
        "com.huawei.appmarket",
        "com.hihonor.appmarket",
        "com.transsion.palmstore",
        "com.google.android.feedback",
        "com.amazon.venezia"
    )

    private val POPUP_AD_KEYWORDS = listOf(
        "adware", "popup", "pop-up", "pushad", "fullscreenad", "lockad", "flashclean",
        "superclean", "junkclean", "boostclean", "speedboost", "ramclean", "batterycool",
        "coolermaster", "antivirusclean", "virusclean", "pdfclean", "autoclean", "easypdf",
        "freevpn", "luckycash", "loanfast", "quickloan", "rewardad", "adservice", "adpush",
        "screenlockad", "flashlightpro"
    )

    private val TRUSTED_SYSTEM_LAUNCHERS = setOf(
        "com.sec.android.app.launcher",
        "com.google.android.apps.nexuslauncher",
        "com.android.launcher",
        "com.android.launcher2",
        "com.android.launcher3",
        "com.miui.home",
        "com.mi.android.globallauncher",
        "com.oppo.launcher",
        "com.android.launcher.oppo",
        "com.bbk.launcher2",
        "com.vivo.launcher",
        "com.huawei.android.launcher",
        "com.hihonor.android.launcher",
        "com.transsion.hilauncher",
        "com.transsion.xoslauncher",
        "com.oneplus.launcher",
        "com.asus.launcher",
        "com.motorola.launcher3",
        "com.realme.launcher",
        "com.coloros.launcher"
    )

    private val TELECOM_TOKEN_REGEX = Regex("(^|[._-])(true|ais)([._-]|$)")

    fun getProtectedCategory(pkg: String, label: String = "", installer: String = ""): String? {
        val p = pkg.lowercase().trim()
        val l = label.lowercase().trim()
        val inst = installer.lowercase().trim()

        if (TELECOM_PREFIXES.any { p.startsWith(it) } ||
            TELECOM_KEYWORDS.any { p.contains(it) || l.contains(it) } ||
            TELECOM_TOKEN_REGEX.containsMatchIn(p)
        ) {
            return "TELECOM"
        }

        if (BANK_PREFIXES.any { p.startsWith(it) } ||
            BANK_KEYWORDS.any { p.contains(it) || l.contains(it) }
        ) {
            return "BANK_WALLET"
        }

        if (CCTV_KEYWORDS.any { p.contains(it) || l.contains(it) }) {
            return "CCTV"
        }

        if (SOCIAL_PREFIXES.any { p.startsWith(it) }) {
            return "SOCIAL"
        }

        if (inst.isNotEmpty() && inst != "null" && OFFICIAL_STORES.contains(inst)) {
            return "OFFICIAL_STORE"
        }

        return null
    }

    fun getProtectedLabel(category: String?): String = when (category) {
        "TELECOM" -> "🔒 เครือข่ายมือถือ (True/AIS/dtac/3BB/NT)"
        "BANK_WALLET" -> "🔒 ธนาคาร / การเงิน / TrueMoney"
        "CCTV" -> "🔒 กล้องวงจรปิด (CCTV)"
        "SOCIAL" -> "🔒 โซเชียล / แชท"
        "OFFICIAL_STORE" -> "🔒 แอพจาก Play/OS Store"
        else -> ""
    }

    fun isOfficialStore(installer: String): Boolean {
        val inst = installer.lowercase().trim()
        return inst.isNotEmpty() && inst != "null" && OFFICIAL_STORES.contains(inst)
    }

    fun isPopupAdwareRisk(pkg: String, label: String, hasOverlay: Boolean, installer: String): Boolean {
        if (getProtectedCategory(pkg, label, installer) != null) return false
        val p = pkg.lowercase()
        val l = label.lowercase()
        val matchedKeyword = POPUP_AD_KEYWORDS.any { p.contains(it) || l.contains(it) }
        val isSideloaded = !isOfficialStore(installer)
        return matchedKeyword || (hasOverlay && isSideloaded)
    }

    fun isRogueLauncher(pkg: String, launcherPackages: Set<String>, installer: String): Boolean {
        if (!launcherPackages.contains(pkg)) return false
        if (TRUSTED_SYSTEM_LAUNCHERS.contains(pkg)) return false
        if (getProtectedCategory(pkg, "", installer) != null) return false
        return !isOfficialStore(installer)
    }
}
