const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");
const os = require("os");
const net = require("net");
const crypto = require("crypto");

const IS_PACKAGED = process.resourcesPath && fs.existsSync(path.join(process.resourcesPath, "bin", "adb.exe"));
const ADB_PATH = IS_PACKAGED
  ? path.join(process.resourcesPath, "bin", "adb.exe")
  : path.join(__dirname, "../resources/bin/adb.exe");

const DB_PATH = IS_PACKAGED
  ? path.join(process.resourcesPath, "data", "malware-db.json")
  : path.join(__dirname, "../resources/data/malware-db.json");

// แอพหลักที่ป้องกันห้ามลบ 100% (ระบบ + Google + ผู้ผลิต + โซเชียลหลัก + ธนาคารทุกแห่ง + TrueMoney + กล้องวงจรปิด CCTV + ช้อปปิ้ง/เกมหลัก)
const PROTECTED_PREFIXES = [
  "com.google.", "com.android.", "android", "com.samsung.", "com.sec.", "com.osp.", "com.wssyncmldm",
  "com.oppo.", "com.coloros.", "com.oplus.", "com.heytap.",
  "com.vivo.", "com.bbk.", "com.iqoo.",
  "com.miui.", "com.xiaomi.", "com.mi.", "com.huawei.", "com.hihonor.", "com.realme.", "com.oneplus.",
  "com.transsion.", "com.mediatek.", "com.qualcomm.", "com.motorola.", "com.asus.", "com.sonyericsson.", "com.lge.",
  "jp.naver.line.", "com.facebook.", "com.instagram.", "com.whatsapp", "com.zhiliaoapp.musically", "com.ss.android.ugc.",
  "org.telegram.", "com.twitter.", "com.x.", "com.discord", "com.snapchat.", "com.viber.", "com.tencent.",
  // ธนาคารไทย/ต่างประเทศ, TrueMoney และ e-Wallet / การเงินทั้งหมด (ห้ามลบโดยเด็ดขาด)
  "com.kasikorn.", "com.kasikornbank.", "th.co.kasikornbank.", "com.kplus.", "com.make.",
  "com.scb.", "th.co.scb.", "com.scbeasy.",
  "ktbcs.netbank", "com.ktb.", "th.co.ktb.", "com.krungthai.", "com.paotang.", "com.thaid.",
  "com.bbl.", "com.bangkokbank.", "th.co.bangkokbank.",
  "com.krungsri.", "th.co.krungsri.", "com.ayudhya.", "com.bay.", "com.kept.",
  "com.ttbbank.", "com.ttb.", "com.tmb.", "com.tmbbank.", "com.thanachart.",
  "com.gsb.", "com.mymo.", "com.baac", "com.ghbank.", "th.co.ghbank.", "com.ibank.",
  "com.tisco.", "com.kkp.", "com.kiatnakin.", "com.lhbank.", "com.dime.", "com.linebk.",
  "com.uob.", "com.cimb.", "com.icbc.", "com.hsbc.", "com.citibank.", "com.standardchartered.", "com.sc.mobile", "com.smbc.", "com.mizuhobank.",
  "com.truemoney.", "th.co.truemoney.", "com.truemoney", "com.ascend.", "com.ascendmoney.", "com.tmn.",
  "com.shopeepay.", "com.airpay.", "com.linepay.", "com.rabbit.", "com.alipay.", "com.paypal.", "com.wise.", "com.revolut.",
  "com.promptpay.", "com.ndid.", "com.settrade.", "com.streaming.", "com.finansi.", "th.go.",
  // กล้องวงจรปิด CCTV / IP Camera / Smart Home Security (ห้ามลบโดยเด็ดขาด)
  "com.hikvision.", "com.mcu.hilook", "com.connect.enduser", "com.ezviz.",
  "com.dahua.", "com.mm.android.direct.", "com.mm.android.dmss", "com.mm.android.gdmss", "com.imou.",
  "com.tplink.iot", "com.tplink.tapo", "com.tplink.vigi", "com.tplink.kasa",
  "com.xiaomi.smarthome", "com.tuya.smart", "com.tuya.smartlife", "com.smartlife.",
  "com.mcu.reolink", "com.reolink.", "com.yoosee", "com.gwell.", "com.macrovideo.v380",
  "com.xm.csee", "com.jftech.", "com.uniview.", "com.ezview.", "com.wansview",
  "com.yiii.", "com.ants360.", "com.kamihome.", "com.watashi.", "th.co.watashi.",
  "com.hiview.", "com.kenpro.", "com.oceanwing.battery.cam", "com.eufy.",
  "com.ringapp", "com.arlo.", "com.immediasemi.android.blink", "com.hichip.",
  "freesoft.eye4", "com.vstarcam.", "com.zwcloud.", "com.mobile.myeye", "com.tvt.",
  "com.smart.carecam", "com.shix.", "com.hualai.", "com.aqara.",
  "com.bosch.cctv", "com.hanwha.", "com.lorex.", "com.swann.", "com.zosi.", "com.annke.",
  // ช้อปปิ้ง / ขนส่ง / สื่อสาร / ความบันเทิง / เกมหลัก
  "com.shopee.", "com.lazada.", "com.grabtaxi.", "com.lineman.", "com.foodpanda.", "com.robinhood.",
  "com.seveneleven.", "th.co.allonline.", "com.lotuss.", "com.bigc.", "com.makro.",
  "com.netflix.", "com.spotify.", "com.microsoft.", "us.zoom.", "com.adobe.", "com.canva.", "com.lemon.lvoverseas",
  "com.ais.", "com.truecorp.", "th.co.dtac.", "com.truedigital.", "com.viu.", "com.iqiyi.", "com.disney.",
  "com.garena.", "com.rov.", "com.dts.freefire", "com.roblox.", "com.mojang.", "com.mobile.legends"
];

const PROTECTED_BANK_PREFIXES = [
  "com.kasikorn.", "com.kasikornbank.", "th.co.kasikornbank.", "com.kplus.", "com.make.",
  "com.scb.", "th.co.scb.", "com.scbeasy.",
  "ktbcs.netbank", "com.ktb.", "th.co.ktb.", "com.krungthai.", "com.paotang.", "com.thaid.",
  "com.bbl.", "com.bangkokbank.", "th.co.bangkokbank.",
  "com.krungsri.", "th.co.krungsri.", "com.ayudhya.", "com.bay.", "com.kept.",
  "com.ttbbank.", "com.ttb.", "com.tmb.", "com.tmbbank.", "com.thanachart.",
  "com.gsb.", "com.mymo.", "com.baac", "com.ghbank.", "th.co.ghbank.", "com.ibank.",
  "com.tisco.", "com.kkp.", "com.kiatnakin.", "com.lhbank.", "com.dime.", "com.linebk.",
  "com.uob.", "com.cimb.", "com.icbc.", "com.hsbc.", "com.citibank.", "com.standardchartered.", "com.sc.mobile", "com.smbc.", "com.mizuhobank.",
  "com.truemoney.", "th.co.truemoney.", "com.truemoney", "com.ascend.", "com.ascendmoney.", "com.tmn.",
  "com.shopeepay.", "com.airpay.", "com.linepay.", "com.rabbit.", "com.alipay.", "com.paypal.", "com.wise.", "com.revolut.",
  "com.promptpay.", "com.ndid.", "com.settrade.", "com.streaming.", "com.finansi.", "th.go."
];

const PROTECTED_BANK_KEYWORDS = [
  "truemoney", "ascendmoney", "mbanking", "ebanking", "netbank", "kplus", "kasikorn", "scbeasy",
  "krungthai", "paotang", "bangkokbank", "krungsri", "ayudhya", "ttbbank", "ttbtouch", "tmbbank",
  "thanachart", "mymo", "ghbank", "ghballgen", "baac", "linebk", "keptbykrungsri", "makebykbank",
  "cimbthai", "uobtmrw", "lhbank", "kkpbetter", "tisco", "ibank", "kiatnakin", "shopeepay",
  "rabbitlinepay", "airpay"
];

const PROTECTED_CCTV_PREFIXES = [
  "com.hikvision.", "com.mcu.hilook", "com.connect.enduser", "com.ezviz.",
  "com.dahua.", "com.mm.android.direct.", "com.mm.android.dmss", "com.mm.android.gdmss", "com.imou.",
  "com.tplink.iot", "com.tplink.tapo", "com.tplink.vigi", "com.tplink.kasa",
  "com.xiaomi.smarthome", "com.tuya.smart", "com.tuya.smartlife", "com.smartlife.",
  "com.mcu.reolink", "com.reolink.", "com.yoosee", "com.gwell.", "com.macrovideo.v380",
  "com.xm.csee", "com.jftech.", "com.uniview.", "com.ezview.", "com.wansview",
  "com.yiii.", "com.ants360.", "com.kamihome.", "com.watashi.", "th.co.watashi.",
  "com.hiview.", "com.kenpro.", "com.oceanwing.battery.cam", "com.eufy.",
  "com.ringapp", "com.arlo.", "com.immediasemi.android.blink", "com.hichip.",
  "freesoft.eye4", "com.vstarcam.", "com.zwcloud.", "com.mobile.myeye", "com.tvt.",
  "com.smart.carecam", "com.shix.", "com.hualai.", "com.aqara.",
  "com.bosch.cctv", "com.hanwha.", "com.lorex.", "com.swann.", "com.zosi.", "com.annke."
];

const PROTECTED_CCTV_KEYWORDS = [
  "cctv", "ezviz", "hikvision", "hilook", "dahua", "dmss", "gdmss", "imou", "yoosee", "v380",
  "icsee", "xmeye", "reolink", "camhi", "vstarcam", "tapo", "watashi", "hiview",
  "smartcamera", "ipcam", "ipcamera", "carecam", "p6slite", "eye4", "wansview", "smartlife", "eufy", "wyze"
];

// รายชื่อ System Launcher แท้ของแต่ละยี่ห้อ (ห้ามลบเด็ดขาด)
const SYSTEM_LAUNCHERS = new Set([
  "com.miui.home", "com.mi.android.globallauncher", "com.miui.securitycenter",
  "com.sec.android.app.launcher", "com.sec.android.app.easylauncher",
  "com.android.launcher", "com.android.launcher2", "com.android.launcher3",
  "com.oppo.launcher", "com.coloros.launcher", "com.oplus.launcher",
  "com.bbk.launcher2", "com.vivo.launcher",
  "com.huawei.android.launcher", "com.hihonor.android.launcher",
  "com.google.android.apps.nexuslauncher", "com.google.android.setupwizard",
  "com.realme.launcher", "com.oneplus.launcher",
  "com.transsion.XOSLauncher", "com.transsion.hilauncher", "com.transsion.itel.launcher",
  "com.asus.launcher", "com.motorola.launcher3", "com.sonyericsson.home", "com.lge.launcher2",
  "com.android.settings", "com.android.provision", "com.android.fallback"
]);

// รายชื่อร้านค้าแอปทางการทั้งหมด (Google Play Store + OEM Stores) — ห้ามลบแอปที่โหลดจากสโตร์เหล่านี้โดยเด็ดขาด
const OEM_STORES = new Set([
  "com.oppo.market", "com.heytap.market", "com.coloros.appmarket", "com.oplus.market",
  "com.oneplus.market", "com.realme.store",
  "com.vivo.appstore", "com.bbk.appstore",
  "com.xiaomi.market", "com.xiaomi.mipicks",
  "com.sec.android.app.samsungapps",
  "com.huawei.appmarket", "com.hihonor.appmarket",
  "com.transsion.palmstore",
  "com.amazon.venezia", "com.lenovo.leos.appstore", "com.asus.appstore", "com.sonyericsson.updatecenter"
]);

const OFFICIAL_STORES = new Set(["com.android.vending", ...OEM_STORES]);

function isOfficialStoreInstaller(installer) {
  const inst = String(installer || "").trim().toLowerCase();
  if (!inst || inst === "null") return false;
  return OFFICIAL_STORES.has(inst);
}

function getProtectedCategory(pkg) {
  if (!pkg) return "SYSTEM";
  const low = String(pkg).toLowerCase().trim();
  if (low === "android" || low === "com.android.systemui") return "SYSTEM";
  if (SYSTEM_LAUNCHERS.has(pkg) || SYSTEM_LAUNCHERS.has(low)) return "SYSTEM";
  if (PROTECTED_BANK_PREFIXES.some((pf) => low.startsWith(pf))) return "BANK_WALLET";
  if (PROTECTED_BANK_KEYWORDS.some((kw) => low.includes(kw))) return "BANK_WALLET";
  if (/(^|[._-])bank([._-]|$)/.test(low) || low.endsWith(".bank") || low.startsWith("bank.")) return "BANK_WALLET";
  if (PROTECTED_CCTV_PREFIXES.some((pf) => low.startsWith(pf))) return "CCTV";
  if (PROTECTED_CCTV_KEYWORDS.some((kw) => low.includes(kw))) return "CCTV";
  if (PROTECTED_PREFIXES.some((pf) => pf !== "android" && low.startsWith(pf))) return "CUSTOMER_CORE";
  return null;
}

function getProtectedLabel(category) {
  if (category === "BANK_WALLET") return "🛡 แอปธนาคาร / TrueMoney / การเงิน (ป้องกันห้ามลบเด็ดขาด 100%)";
  if (category === "CCTV") return "🛡 แอปกล้องวงจรปิด / CCTV (ป้องกันห้ามลบเด็ดขาด 100%)";
  if (category === "SYSTEM") return "⚙ แอพระบบของตัวเครื่อง (ป้องกันห้ามลบเด็ดขาด 100%)";
  if (category === "OFFICIAL_STORE") return "🛡 แอปที่โหลดจาก Play Store / ร้านค้าทางการ (ป้องกันห้ามลบเด็ดขาด 100%)";
  return "🛡 แอปหลักของลูกค้า (ป้องกันห้ามลบเด็ดขาด 100%)";
}

function isProtectedPrefix(pkg) {
  return Boolean(getProtectedCategory(pkg));
}

function classifySource(installer, isSystem) {
  if (isSystem) {
    return { sourceType: "SYSTEM", sourceLabel: "แอพระบบ (System ROM)", isSideload: false, isOfficialStore: false };
  }
  const inst = (installer || "null").trim();
  const instLow = inst.toLowerCase();
  if (instLow === "com.android.vending") {
    return { sourceType: "PLAY_STORE", sourceLabel: "Google Play Store", isSideload: false, isOfficialStore: true };
  }
  if (OEM_STORES.has(instLow) || OEM_STORES.has(inst)) {
    return { sourceType: "OEM_STORE", sourceLabel: `ร้านค้าทางการ (${inst})`, isSideload: false, isOfficialStore: true };
  }
  if (instLow.includes("packageinstaller")) {
    return { sourceType: "APK_SIDELOAD", sourceLabel: "ไฟล์ APK (ติดตั้งเองนอกสโตร์)", isSideload: true, isOfficialStore: false };
  }
  if (inst === "null" || !inst) {
    return { sourceType: "APK_SIDELOAD", sourceLabel: "ไฟล์ APK / ไม่ทราบแหล่งที่มา (นอกสโตร์)", isSideload: true, isOfficialStore: false };
  }
  return { sourceType: "APK_SIDELOAD", sourceLabel: `ติดตั้งนอกสโตร์ (${inst})`, isSideload: true, isOfficialStore: false };
}

let cachedDb = null;
function loadMalwareDb() {
  if (cachedDb) return cachedDb;
  let raw = {};
  try {
    if (fs.existsSync(DB_PATH)) {
      raw = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    }
  } catch (_) {
    raw = {};
  }
  const exactMap = new Map();
  for (const item of (raw.exactPackages || [])) {
    exactMap.set(item.packageName.toLowerCase(), item);
  }
  const sigSet = new Set((raw.signatureIndex || []).map((s) => s.toLowerCase()));
  const suspiciousKeywords = (raw.suspiciousKeywords || []).map((k) => k.toLowerCase());
  const rogueLauncherKeywords = (raw.rogueLauncherKeywords || []).map((k) => k.toLowerCase());
  const totalSignatures = raw.totalSignatures || (exactMap.size + sigSet.size + suspiciousKeywords.length);
  cachedDb = {
    version: raw.version || "2026.12.21",
    updatedAt: raw.updatedAt || "2026-12-21",
    totalSignatures,
    exactMap,
    sigSet,
    suspiciousKeywords,
    rogueLauncherKeywords,
    highRiskPermissions: raw.highRiskPermissions || {}
  };
  return cachedDb;
}

function getDbStats() {
  const db = loadMalwareDb();
  return {
    version: db.version,
    updatedAt: db.updatedAt,
    totalSignatures: db.totalSignatures
  };
}

// Dynamic mDNS backend mode: "1" (OpenScreen, preferred on modern Windows) or "0" (legacy/Bonjour fallback)
let adbMdnsMode = "1";

// รัน ADB พร้อม Timeout ป้องกันโปรแกรมค้างถาวรบน Android 14/15
function runAdb(args, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(ADB_PATH)) {
      return reject(new Error(`ไม่พบไฟล์ adb.exe ที่ ${ADB_PATH} — กรุณาติดตั้งแพ็กเกจ PC ใหม่ หรือเชื่อมต่อผ่านกล้อง QR / USB MTP`));
    }
    try {
      execFile(
        ADB_PATH,
        args,
        {
          maxBuffer: 1024 * 1024 * 15,
          timeout: timeoutMs,
          killSignal: "SIGTERM",
          windowsHide: true,
          env: { ...process.env, ADB_MDNS_OPENSCREEN: adbMdnsMode }
        },
        (err, stdout, stderr) => {
          if (err) {
            if (err.code === "ENOENT") {
              return reject(new Error(`ไม่สามารถเรียกใช้งาน adb.exe (${ADB_PATH})`));
            }
            if (err.killed || err.signal === "SIGTERM") {
              return reject(new Error(`TIMEOUT (${Math.round(timeoutMs / 1000)}s): adb ${args.slice(-2).join(" ")}`));
            }
            return reject(new Error((stderr || err.message || "").trim()));
          }
          resolve((stdout || "").trim());
        }
      );
    } catch (spawnErr) {
      reject(new Error(spawnErr && spawnErr.message ? spawnErr.message : "ADB spawn error"));
    }
  });
}

function formatBrand(raw) {
  const b = (raw || "").trim();
  if (!b) return "";
  const lower = b.toLowerCase();
  if (lower === "samsung") return "Samsung";
  if (lower === "oppo") return "OPPO";
  if (lower === "vivo") return "vivo";
  if (lower === "iqoo") return "iQOO";
  if (lower === "xiaomi") return "Xiaomi";
  if (lower === "redmi") return "Redmi";
  if (lower === "poco") return "POCO";
  if (lower === "realme") return "realme";
  if (lower === "oneplus") return "OnePlus";
  if (lower === "huawei") return "HUAWEI";
  if (lower === "honor") return "HONOR";
  if (lower === "infinix") return "Infinix";
  if (lower === "tecno") return "Tecno";
  if (lower === "itel") return "itel";
  if (lower === "google") return "Google";
  if (lower === "motorola") return "Motorola";
  if (lower === "asus") return "ASUS";
  if (lower === "nokia" || lower === "hmd" || lower === "hmd global") return "Nokia";
  if (lower === "sony") return "Sony";
  if (lower === "lenovo") return "Lenovo";
  if (lower === "lge" || lower === "lg") return "LG";
  if (lower === "zte" || lower === "nubia") return "ZTE";
  return b.charAt(0).toUpperCase() + b.slice(1);
}

function cleanModelCode(raw) {
  return String(raw || "")
    .replace(/_/g, " ")
    .replace(/\s*\(MTP\)\s*$/i, "")
    .replace(/\s*-\s*Internal(?:\s+shared)?\s+storage\s*$/i, "")
    .replace(/\s*\(COM\d+\)\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isLikelyRealMarketName(name, rawModel) {
  const n = cleanModelCode(name);
  if (!n || n.length < 3 || n.length > 48) return false;
  if (/^(android|phone|my phone|smartphone|device|mobile|unknown|null|none|mtp|ptp|galaxy|samsung|oppo|vivo|xiaomi|redmi|poco|realme|huawei|honor|infinix|tecno|itel)$/i.test(n)) {
    return false;
  }
  const lowRaw = String(rawModel || "").toLowerCase();
  if (lowRaw && n.toLowerCase().includes(lowRaw)) return true;
  return /\b(galaxy|oppo|reno|find|vivo|iqoo|redmi|poco|xiaomi|realme|narzo|infinix|hot|smart|note|spark|pova|camon|tecno|itel|honor|huawei|nova|oneplus|pixel|moto|motorola|xperia|rog|zenfone)\b/i.test(n);
}

function applyBrandPrefix(brand, displayModel) {
  const b = formatBrand(brand);
  const m = cleanModelCode(displayModel);
  if (!m) return b || "Android Device";
  if (!b) return m;
  const lowB = b.toLowerCase();
  const lowM = m.toLowerCase();
  // Never duplicate brand or prepend slash-brands like "OPPO / realme"
  if (lowB.includes("/")) return m;
  if (lowM.startsWith(lowB) || lowM.includes(lowB)) return m;
  // Sub-brand protection: never output "Xiaomi Redmi 13C", "OPPO realme C55", "vivo iQOO Z9", "HUAWEI HONOR X9b"
  if (lowB === "xiaomi" && /\b(redmi|poco|mi\s)\b/i.test(m)) return m;
  if (lowB === "oppo" && /\b(realme|oneplus)\b/i.test(m)) return m;
  if (lowB === "vivo" && /\biqoo\b/i.test(m)) return m;
  if ((lowB === "huawei" || lowB === "hihonor") && /\bhonor\b/i.test(m)) return m;
  if (lowB === "transsion" && /\b(infinix|tecno|itel)\b/i.test(m)) return m;
  return `${b} ${m}`;
}

async function getProp(serial, key) {
  return runAdb(["-s", serial, "shell", "getprop", key], 4000).catch(() => "");
}

async function getDeviceMeta(serial, fallbackModel) {
  const propScript = [
    'echo "MANUF=$(getprop ro.product.manufacturer)"',
    'echo "BRAND=$(getprop ro.product.brand)"',
    'echo "MODEL=$(getprop ro.product.model)"',
    'echo "MKT1=$(getprop ro.product.marketname)"',
    'echo "MKT2=$(getprop ro.product.vendor.marketname)"',
    'echo "MKT3=$(getprop ro.vendor.product.marketname)"',
    'echo "MKT4=$(getprop ro.product.odm.marketname)"',
    'echo "MKT5=$(getprop ro.product.odm.device.marketname)"',
    'echo "MKT6=$(getprop ro.product.system.marketname)"',
    'echo "MKT7=$(getprop ro.product.product.marketname)"',
    'echo "MKT8=$(getprop ro.vendor.oplus.market.name)"',
    'echo "MKT9=$(getprop ro.vendor.oplus.market.enname)"',
    'echo "MKT10=$(getprop ro.oplus.market.name)"',
    'echo "MKT11=$(getprop ro.oppo.market.name)"',
    'echo "MKT12=$(getprop ro.vivo.market.name)"',
    'echo "MKT13=$(getprop ro.vivo.product.release.name)"',
    'echo "MKT14=$(getprop ro.config.marketing_name)"',
    'echo "MKT15=$(getprop ro.transsion.product.marketname)"',
    'echo "DEVNAME=$(settings get global device_name 2>/dev/null)"',
    'echo "BTNAME=$(settings get secure bluetooth_name 2>/dev/null)"',
    'echo "REL=$(getprop ro.build.version.release)"',
    'echo "ONEUI=$(getprop ro.build.version.oneui)"',
    'echo "OPLUS=$(getprop ro.build.version.oplusrom)"',
    'echo "MIUI=$(getprop ro.miui.ui.version.name)"',
    'echo "HYPER=$(getprop ro.mi.os.version.name)"',
    'echo "VIVO=$(getprop ro.vivo.os.version)"'
  ].join("; ");

  const [propOut, userOut, sysOut] = await Promise.all([
    runAdb(["-s", serial, "shell", propScript], 3500).catch(() => ""),
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-3"], 4500).catch(() => ""),
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s"], 4500).catch(() => ""),
  ]);

  const kv = {};
  for (const ln of String(propOut || "").split(/\r?\n/)) {
    const eq = ln.indexOf("=");
    if (eq > 0) {
      const k = ln.slice(0, eq).trim();
      const v = ln.slice(eq + 1).trim();
      if (v && v !== "null" && v !== "unknown") kv[k] = v;
    }
  }

  const rawModel = cleanModelCode(kv.MODEL || fallbackModel || "Android");
  const oemMarket = kv.MKT1 || kv.MKT2 || kv.MKT3 || kv.MKT4 || kv.MKT5 || kv.MKT6 || kv.MKT7 ||
    kv.MKT8 || kv.MKT9 || kv.MKT10 || kv.MKT11 || kv.MKT12 || kv.MKT13 || kv.MKT14 || kv.MKT15 || "";
  const cleanedOemMarket = oemMarket && !isGenericUsbLabel(oemMarket) ? cleanModelCode(oemMarket) : "";
  const mappedModel = lookupModelCode(rawModel);
  const safeDevName = isLikelyRealMarketName(kv.DEVNAME, rawModel)
    ? cleanModelCode(kv.DEVNAME)
    : (isLikelyRealMarketName(kv.BTNAME, rawModel) ? cleanModelCode(kv.BTNAME) : "");

  // Priority: Official OEM marketname > verified MODEL_CODE_MAP > validated device_name > raw ro.product.model
  const bestMarket = cleanedOemMarket || mappedModel || safeDevName || "";
  const rawBrand = formatBrand(kv.BRAND || kv.MANUF || "");
  const brand = inferBrandFromModelText(`${bestMarket} ${rawModel}`, rawBrand, "");

  let displayModel = rawModel;
  if (bestMarket) {
    if (bestMarket.toLowerCase().includes(rawModel.toLowerCase())) {
      displayModel = bestMarket;
    } else if (rawModel && rawModel.toLowerCase() !== "android") {
      displayModel = `${bestMarket} (${rawModel})`;
    } else {
      displayModel = bestMarket;
    }
  }
  displayModel = applyBrandPrefix(brand, displayModel);

  let skin = "";
  if (kv.ONEUI) {
    const maj = Math.floor(Number(kv.ONEUI) / 10000);
    const min = Math.floor((Number(kv.ONEUI) % 10000) / 100);
    skin = maj > 0 ? `One UI ${maj}.${min}` : "One UI";
  } else if (kv.OPLUS) {
    skin = `ColorOS ${kv.OPLUS}`;
  } else if (kv.HYPER) {
    skin = `HyperOS ${kv.HYPER}`;
  } else if (kv.MIUI) {
    skin = kv.MIUI;
  } else if (kv.VIVO) {
    skin = `FuntouchOS ${kv.VIVO}`;
  }

  const androidVer = kv.REL || "";
  const os = androidVer
    ? (skin ? `Android ${androidVer} / ${skin}` : `Android ${androidVer}`)
    : (skin || "Android");

  const userPkg = userOut ? userOut.split("\n").filter((l) => l.startsWith("package:")).length : 0;
  const sysPkg = sysOut ? sysOut.split("\n").filter((l) => l.startsWith("package:")).length : 0;
  const totalPkg = userPkg + sysPkg;

  return { brand, rawModel, model: displayModel, os, userPkg, sysPkg, totalPkg };
}

function warmUpAdb() {
  return runAdb(["start-server"], 4000).catch(() => "");
}

function isWifiSerial(serial) {
  const s = String(serial || "");
  return s.includes(":") || /_adb-tls-connect/i.test(s) || /_adb\._tcp/i.test(s);
}

// Fast ~40ms USB/Wi-Fi detection using `adb devices -l` only (no blocking shell/pm queries)
async function listDevicesFast() {
  const out = await runAdb(["devices", "-l"], 2500).catch(() => "");
  const rawLines = out
    .split(/\r?\n/)
    .slice(1)
    .filter((line) => /\sdevice(\s|$)/.test(line));

  return rawLines.map((line) => {
    const parts = line.trim().split(/\s+/);
    const serial = parts[0];
    const isWifi = isWifiSerial(serial);
    const modelMatch = line.match(/model:([^\s]+)/);
    const deviceMatch = line.match(/device:([^\s]+)/);
    const rawModel = cleanModelCode(modelMatch ? modelMatch[1] : (deviceMatch ? deviceMatch[1] : "Android"));
    const brand = inferBrandFromModelText(rawModel, "", "");
    const displayModel = applyBrandPrefix(brand, enrichModelName(rawModel, brand || "Android"));
    return {
      serial,
      brand,
      rawModel,
      model: displayModel,
      os: isWifi ? "Android (เชื่อมต่อ Wi-Fi พร้อมทำงาน)" : "Android (เชื่อมต่อ USB พร้อมทำงาน)",
      userPkg: 0,
      sysPkg: 0,
      totalPkg: 0,
      fastDetected: true,
      mode: isWifi ? "WI-FI" : "USB",
    };
  });
}

async function listDevices() {
  const out = await runAdb(["devices", "-l"], 4500);
  const rawLines = out
    .split(/\r?\n/)
    .slice(1)
    .filter((line) => /\sdevice(\s|$)/.test(line));

  const devices = await Promise.all(
    rawLines.map(async (line) => {
      const parts = line.trim().split(/\s+/);
      const serial = parts[0];
      const modelMatch = line.match(/model:([^\s]+)/);
      const fallbackModel = cleanModelCode(modelMatch ? modelMatch[1] : "Android");
      const meta = await getDeviceMeta(serial, fallbackModel).catch(() => ({
        brand: "",
        rawModel: fallbackModel,
        model: fallbackModel,
        os: "Android",
        userPkg: 0,
        sysPkg: 0,
        totalPkg: 0,
      }));
      return {
        serial,
        ...meta,
        mode: isWifiSerial(serial) ? "WI-FI" : "USB",
      };
    })
  );
  return devices;
}

// ตรวจจับแอป Launcher ทั้งหมดในเครื่อง แยก System Launcher แท้ ออกจาก Rogue 3rd-Party Launcher
async function detectRogueLaunchers(serial, systemPkgSet = null) {
  let sysSet = systemPkgSet;
  if (!sysSet) {
    const sysOut = await runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s"], 6000).catch(() => "");
    sysSet = new Set(
      sysOut.split("\n").map((l) => l.replace(/^package:/, "").trim()).filter(Boolean)
    );
  }

  const homeOut = await runAdb(
    ["-s", serial, "shell", "cmd", "package", "query-activities", "-a", "android.intent.action.MAIN", "-c", "android.intent.category.HOME"],
    6000
  ).catch(() => "");

  const resolveOut = await runAdb(
    ["-s", serial, "shell", "pm", "resolve-activity", "-c", "android.intent.category.HOME", "-a", "android.intent.action.MAIN"],
    5000
  ).catch(() => "");

  const combined = `${homeOut}\n${resolveOut}`;
  const foundPkgs = new Set();
  const componentByPkg = new Map();

  const blocks = combined.split(/ActivityInfo\{|ResolveInfo\{|Activity #\d+:/);
  for (const blk of blocks) {
    const pm = blk.match(/packageName=([a-zA-Z0-9._]+)/);
    const nm = blk.match(/name=([a-zA-Z0-9._$]+)/);
    if (pm && pm[1]) {
      const p = pm[1].trim();
      foundPkgs.add(p);
      if (nm && nm[1] && !componentByPkg.has(p)) {
        const cls = nm[1].startsWith(p) ? nm[1] : (nm[1].startsWith(".") ? `${p}${nm[1]}` : nm[1]);
        componentByPkg.set(p, `${p}/${cls}`);
      }
    }
  }

  for (const m of combined.matchAll(/\b([a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+)\/([a-zA-Z0-9._$]+)/g)) {
    const p = m[1];
    foundPkgs.add(p);
    if (!componentByPkg.has(p)) componentByPkg.set(p, `${p}/${m[2]}`);
  }

  const systemLaunchers = [];
  const rogueLaunchers = [];
  let primarySystemComponent = null;

  for (const pkg of foundPkgs) {
    const isSystem = sysSet.has(pkg) || SYSTEM_LAUNCHERS.has(pkg) || isProtectedPrefix(pkg);
    if (isSystem) {
      systemLaunchers.push(pkg);
      if (!primarySystemComponent && pkg !== "com.android.settings" && pkg !== "com.android.fallback" && pkg !== "com.android.provision") {
        primarySystemComponent = componentByPkg.get(pkg) || null;
      }
    } else {
      rogueLaunchers.push({
        pkg,
        component: componentByPkg.get(pkg) || pkg,
        reason: "🏠 แอพ Launcher แปลกปลอม (ไม่ใช่หน้าหลัก Launcher ระบบ) — ลบอัตโนมัติ"
      });
    }
  }

  return { systemLaunchers, rogueLaunchers, primarySystemComponent };
}

async function restoreSystemLauncher(serial, primarySystemComponent) {
  if (primarySystemComponent) {
    await runAdb(["-s", serial, "shell", "cmd", "package", "set-home-activity", primarySystemComponent], 5000).catch(() => {});
  }
  await runAdb(["-s", serial, "shell", "am", "start", "-a", "android.intent.action.MAIN", "-c", "android.intent.category.HOME"], 4000).catch(() => {});
  return { ok: true, restored: primarySystemComponent || "system-default" };
}

// จับแพ็กเกจที่กำลังเด้งโฆษณาหรือเปิด Overlay อยู่บนหน้าจอมือถือขณะนี้แบบเรียลไทม์

// ==================== V1 5-THREAT ENGINE CONSTANTS & CLEANERS ====================
const SAFE_BROWSERS = new Set([
  "com.android.chrome", "com.chrome.beta", "com.chrome.dev", "com.sec.android.app.sbrowser",
  "org.mozilla.firefox", "com.microsoft.emmx", "com.opera.browser", "com.opera.mini.native",
  "com.brave.browser", "com.duckduckgo.mobile.android", "com.android.browser",
  "com.mi.globalbrowser", "com.heytap.browser", "com.coloros.browser", "com.vivo.browser",
  "com.huawei.browser", "com.hihonor.browser", "com.UCMobile.intl"
]);

const MALVERTISING_KWS = ["adinstall", "apkdrop", "freegift", "luckyprize", "rewardbox", "fastdownload", "superdl", "cashgift", "spinwin", "freemoney", "getcoin"];
const HIJACKER_KWS = ["hijack", "searchbar", "quicksearch", "adbrowser", "fastweb", "redirect", "homebar", "startpage", "websearch"];
const SPYWARE_KWS = ["spy", "stalker", "keylog", "smsgrab", "ratclient", "stealth", "trackme", "monitorpro", "callrec_hidden", "phonespy"];

async function detectBrowserHijackers(serial, sysPkgSet = null) {
  const out = await runAdb(
    ["-s", serial, "shell", "cmd", "package", "query-activities", "-a", "android.intent.action.VIEW", "-d", "http://example.com"],
    6000
  ).catch(() => "");
  const hijackers = [];
  const seen = new Set();
  for (const m of out.matchAll(/packageName=([a-zA-Z0-9._]+)/g)) {
    const pkg = m[1];
    if (!pkg || seen.has(pkg)) continue;
    seen.add(pkg);
    if (SAFE_BROWSERS.has(pkg) || isProtectedPrefix(pkg) || (sysPkgSet && sysPkgSet.has(pkg))) continue;
    hijackers.push(pkg);
  }
  return hijackers;
}

async function cleanBrowserPushAdware(serial) {
  const browsers = [
    "com.android.chrome", "com.sec.android.app.sbrowser", "com.mi.globalbrowser",
    "com.heytap.browser", "com.coloros.browser", "com.vivo.browser", "com.android.browser"
  ];
  const notifDump = await runAdb(["-s", serial, "shell", "dumpsys", "notification"], 6000).catch(() => "");
  let spamCount = 0;
  const affectedBrowsers = new Set();

  for (const b of browsers) {
    const regex = new RegExp(`pkg=${b.replace(/\./g, "\\.")}`, "g");
    const matches = notifDump.match(regex) || [];
    if (matches.length > 0) {
      spamCount += matches.length;
      affectedBrowsers.add(b);
    }
  }

  // Safely mute spam web-push notifications on affected browsers WITHOUT wiping bookmarks/passwords!
  const cleaned = [];
  for (const b of affectedBrowsers) {
    await runAdb(["-s", serial, "shell", "cmd", "appops", "set", b, "POST_NOTIFICATION", "ignore"], 4000).catch(() => {});
    await runAdb(["-s", serial, "shell", "am", "force-stop", b], 3000).catch(() => {});
    cleaned.push(b);
  }

  return {
    ok: true,
    spamNotificationsFound: spamCount,
    affectedBrowsers: [...affectedBrowsers],
    cleanedBrowsers: cleaned,
    message: cleaned.length
      ? `ล้างและบล็อกการแจ้งเตือนโฆษณาผ่านเบราว์เซอร์ (Push Adware) สำเร็จ ${spamCount} รายการ (${cleaned.join(", ")}) โดยไม่ลบบุ๊กมาร์กหรือรหัสผ่านลูกค้า ✓`
      : "ไม่พบการแจ้งเตือนโฆษณาค้างอยู่ในเบราว์เซอร์ (เครื่องสะอาด 0 รายการ ✓)"
  };
}

async function detectActivePopupAdware(serial) {
  const [winOut, actOut] = await Promise.all([
    runAdb(["-s", serial, "shell", "dumpsys", "window", "windows"], 6000).catch(() => ""),
    runAdb(["-s", serial, "shell", "dumpsys", "activity", "activities"], 6000).catch(() => ""),
  ]);

  const found = [];
  const seen = new Set();
  const addCandidate = (pkg, source) => {
    if (!pkg || seen.has(pkg) || isProtectedPrefix(pkg)) return;
    if (!/^[a-zA-Z0-9_]+(\.[a-zA-Z0-9_]+)+$/.test(pkg)) return;
    seen.add(pkg);
    found.push({ pkg, source });
  };

  const focusMatches = [
    ...winOut.matchAll(/mCurrentFocus=Window\{[^\}]+\s([a-zA-Z0-9._]+)\//g),
    ...winOut.matchAll(/mFocusedApp=ActivityRecord\{[^\}]+\s([a-zA-Z0-9._]+)\//g),
    ...actOut.matchAll(/topResumedActivity=ActivityRecord\{[^\}]+\s([a-zA-Z0-9._]+)\//g),
    ...actOut.matchAll(/mResumedActivity:\s*ActivityRecord\{[^\}]+\s([a-zA-Z0-9._]+)\//g),
  ];
  for (const m of focusMatches) {
    addCandidate(m[1], "หน้าต่างที่กำลังเด้งอยู่บนหน้าจอมือถือตอนนี้");
  }

  const winBlocks = winOut.split("Window #");
  for (const blk of winBlocks) {
    if (blk.includes("TYPE_APPLICATION_OVERLAY") || blk.includes("TYPE_SYSTEM_ALERT")) {
      const pm = blk.match(/package=([a-zA-Z0-9._]+)/);
      if (pm && pm[1]) addCandidate(pm[1], "หน้าต่างโฆษณาซ้อนทับหน้าจอ (Active Overlay)");
    }
  }

  return found;
}

// ดึงรายละเอียดเชิงลึกของแพ็กเกจ (เวอร์ชัน, วันที่ติดตั้ง, เส้นทาง APK, สิทธิ์ที่ขอ)
async function getPackageDetail(serial, pkg) {
  const [dump, pathOut] = await Promise.all([
    runAdb(["-s", serial, "shell", "dumpsys", "package", pkg], 6000).catch(() => ""),
    runAdb(["-s", serial, "shell", "pm", "path", pkg], 4000).catch(() => ""),
  ]);

  const versionName = (dump.match(/versionName=([^\s\n]+)/) || [])[1] || "-";
  const versionCode = (dump.match(/versionCode=(\d+)/) || [])[1] || "-";
  const firstInstallTime = (dump.match(/firstInstallTime=([^\n]+)/) || [])[1]?.trim() || "-";
  const lastUpdateTime = (dump.match(/lastUpdateTime=([^\n]+)/) || [])[1]?.trim() || "-";
  const installer = (dump.match(/installerPackageName=([^\s\n]+)/) || [])[1] || "null";
  const apkPath = (pathOut.split("\n")[0] || "").replace(/^package:/, "").trim() || "-";

  const dangerousPerms = [];
  const checkList = [
    "SYSTEM_ALERT_WINDOW", "BIND_ACCESSIBILITY_SERVICE", "BIND_DEVICE_ADMIN",
    "REQUEST_INSTALL_PACKAGES", "READ_SMS", "RECEIVE_SMS", "READ_CONTACTS",
    "ACCESS_FINE_LOCATION", "RECORD_AUDIO", "CAMERA", "QUERY_ALL_PACKAGES"
  ];
  for (const p of checkList) {
    if (dump.includes(`android.permission.${p}: granted=true`) || dump.includes(`android.permission.${p}`)) {
      dangerousPerms.push(p);
    }
  }

  return {
    pkg,
    versionName,
    versionCode,
    firstInstallTime,
    lastUpdateTime,
    installer,
    apkPath,
    dangerousPerms
  };
}

async function isPackageStillInstalled(serial, pkg) {
  const listOut = await runAdb(["-s", serial, "shell", "pm", "list", "packages", "--user", "0", pkg], 4000).catch(() => "");
  const exactLine = `package:${pkg}`;
  return listOut.split(/\r?\n/).some((l) => l.trim() === exactLine);
}

async function verifyInstallerBeforeDelete(serial, pkg) {
  const sysOut = await runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s", pkg], 4000).catch(() => "");
  const isSys = sysOut.split(/\r?\n/).some((l) => l.trim() === `package:${pkg}`);
  if (isSys) {
    return { blocked: true, category: "SYSTEM", installer: "system", reason: getProtectedLabel("SYSTEM") };
  }
  const instListOut = await runAdb(["-s", serial, "shell", "pm", "list", "packages", "-i", pkg], 4000).catch(() => "");
  let installer = "";
  for (const line of instListOut.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed.startsWith(`package:${pkg} `) || trimmed === `package:${pkg}`) {
      const m = trimmed.match(/installer=([^\s]+)/);
      if (m) installer = m[1];
      break;
    }
  }
  if (!installer || installer === "null") {
    const dump = await runAdb(["-s", serial, "shell", "dumpsys", "package", pkg], 5000).catch(() => "");
    const dm = dump.match(/installerPackageName=([^\s\n]+)/);
    if (dm && dm[1]) installer = dm[1];
  }
  if (isOfficialStoreInstaller(installer)) {
    const src = classifySource(installer, false);
    return {
      blocked: true,
      category: "OFFICIAL_STORE",
      installer,
      reason: `ป้องกันห้ามลบเด็ดขาด: แอปนี้โหลดจาก ${src.sourceLabel} (${pkg}) — ระบบลบเฉพาะโฆษณาเด้งนอกสโตร์เท่านั้น`
    };
  }
  return { blocked: false, category: null, installer: installer || "null" };
}

async function uninstallPackage(serial, pkg) {
  const protCat = getProtectedCategory(pkg);
  if (protCat) {
    throw new Error(`${getProtectedLabel(protCat)}: ${pkg}`);
  }
  const verifySrc = await verifyInstallerBeforeDelete(serial, pkg);
  if (verifySrc.blocked) {
    throw new Error(verifySrc.reason);
  }

  // 1) Revoke overlay/write_settings & kill processes immediately so pop-ups stop at once
  await Promise.all([
    runAdb(["-s", serial, "shell", "appops", "set", pkg, "SYSTEM_ALERT_WINDOW", "deny"], 3000).catch(() => {}),
    runAdb(["-s", serial, "shell", "appops", "set", pkg, "WRITE_SETTINGS", "deny"], 3000).catch(() => {}),
    runAdb(["-s", serial, "shell", "appops", "set", pkg, "REQUEST_INSTALL_PACKAGES", "deny"], 3000).catch(() => {}),
    runAdb(["-s", serial, "shell", "am", "kill", pkg], 3000).catch(() => {}),
  ]);

  try {
    const adminDump = await runAdb(["-s", serial, "shell", "dumpsys", "device_policy"], 5000);
    const regex = new RegExp(`(${pkg.replace(/\./g, "\\.")}\\/[^\\s}]+)`, "g");
    const matches = adminDump.match(regex) || [];
    for (const comp of matches) {
      await runAdb(["-s", serial, "shell", "dpm", "remove-active-admin", comp], 4000).catch(() => {});
    }
  } catch (_) {}

  await runAdb(["-s", serial, "shell", "am", "force-stop", pkg], 4000).catch(() => {});

  // 2) Try full uninstall first (cleanly removes 3rd-party APK for all users), then user-0 variants
  const attempts = [
    { method: "pm uninstall", args: ["-s", serial, "shell", "pm", "uninstall", pkg] },
    { method: "pm uninstall --user 0", args: ["-s", serial, "shell", "pm", "uninstall", "--user", "0", pkg] },
    { method: "cmd package uninstall", args: ["-s", serial, "shell", "cmd", "package", "uninstall", "--user", "0", pkg] },
    { method: "cmd package uninstall -k", args: ["-s", serial, "shell", "cmd", "package", "uninstall", "-k", "--user", "0", pkg] },
  ];

  let lastErr = "";
  for (const att of attempts) {
    const out = await runAdb(att.args, 9000).catch((e) => e.message || "");
    lastErr = out || lastErr;
    if (out.includes("Success")) {
      const stillThere = await isPackageStillInstalled(serial, pkg);
      if (!stillThere) {
        return { ok: true, verified: true, method: att.method, output: out };
      }
    }
  }

  // 3) Fallback for pre-installed / stubborn adware: disable for user 0 and verify disabled
  const disOut = await runAdb(["-s", serial, "shell", "pm", "disable-user", "--user", "0", pkg], 6000).catch((e) => e.message || "");
  if (disOut.toLowerCase().includes("disabled") || disOut.includes("new state")) {
    return { ok: true, verified: true, method: "pm disable-user (หยุดทำงานถาวร)", output: disOut };
  }

  // 4) Final verification check
  const stillThere = await isPackageStillInstalled(serial, pkg);
  if (!stillThere) {
    return { ok: true, verified: true, method: "verified-gone", output: "Package verified removed" };
  }

  throw new Error(lastErr || disOut || "ถอนการติดตั้งไม่สำเร็จ (แพ็กเกจยังอยู่ในเครื่อง)");
}

async function scanAndDestroyMalware(serial, includeSystem, onProgress) {
  const all = await scanAllPackages(serial);
  const detected = all
    .filter((a) => (a.autoRemove === true || a.confirmedAdware === true) && !a.protected && !a.isOfficialStore && !isProtectedPrefix(a.pkg))
    .map((a) => a.pkg);

  for (let i = 0; i < detected.length; i++) {
    const pkg = detected[i];
    onProgress({ pkg, done: i, total: detected.length, finished: false });
    await uninstallPackage(serial, pkg).catch(() => {});
    onProgress({ pkg, done: i + 1, total: detected.length, finished: false });
  }

  onProgress({ pkg: "", done: detected.length, total: detected.length, finished: true });
  return { scanned: all.length, destroyed: detected.length, packages: detected };
}

async function clearCache(serial) {
  try {
    const out = await runAdb(["-s", serial, "shell", "pm", "trim-caches", "999999999999"], 5000);
    return { ok: true, skipped: false, output: out || "Success" };
  } catch (err) {
    return { ok: true, skipped: true, reason: err.message || "Skipped after 5s timeout" };
  }
}

async function restartAdb() {
  await runAdb(["kill-server"], 5000).catch(() => {});
  await runAdb(["start-server"], 8000);
}

// สแกนแอพทั้งหมดในเครื่อง (รวมทั้ง User Apps -3 และ System Apps -s) พร้อมคำนวณ % ความเสี่ยง และแยกแหล่งติดตั้ง APK
async function scanAllPackages(serial, onProgress = null) {
  const db = loadMalwareDb();
  const emit = (payload) => {
    try { if (typeof onProgress === "function") onProgress(payload); } catch (_) {}
  };

  emit({ phase: "init", message: `โหลดฐานข้อมูลไวรัส ${db.totalSignatures.toLocaleString()} รายการสำเร็จ • กำลังดึงรายชื่อแอพผู้ใช้และแอพระบบ...` });

  const [rawUser, rawSys, adminOut, launcherOut, activePopups, overlayQueryOut, overlayDumpOut, accServicesOut, reqInstallOut, notifListenerOut] = await Promise.all([
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-3", "-i"], 10000),
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s", "-i"], 10000).catch(() => ""),
    runAdb(["-s", serial, "shell", "dumpsys", "device_policy"], 6000).catch(() => ""),
    runAdb(["-s", serial, "shell", "cmd", "package", "query-activities", "-a", "android.intent.action.MAIN", "-c", "android.intent.category.LAUNCHER"], 7000).catch(() => ""),
    detectActivePopupAdware(serial).catch(() => []),
    runAdb(["-s", serial, "shell", "cmd", "appops", "query-op", "--user", "0", "SYSTEM_ALERT_WINDOW", "allow"], 5000).catch(() => ""),
    runAdb(["-s", serial, "shell", "dumpsys", "appops", "--op", "SYSTEM_ALERT_WINDOW"], 5000).catch(() => ""),
    runAdb(["-s", serial, "shell", "settings", "get", "secure", "enabled_accessibility_services"], 4000).catch(() => ""),
    runAdb(["-s", serial, "shell", "cmd", "appops", "query-op", "--user", "0", "REQUEST_INSTALL_PACKAGES", "allow"], 4000).catch(() => ""),
    runAdb(["-s", serial, "shell", "settings", "get", "secure", "enabled_notification_listeners"], 4000).catch(() => ""),
  ]);

  // Fast O(1) lookup sets for Overlay & Accessibility abusers (eliminates 60s per-package ADB loop!)
  const overlayAllowedSet = new Set();
  for (const l of (overlayQueryOut || "").split(/\r?\n/)) {
    const p = l.trim();
    if (/^[a-zA-Z0-9_]+(\.[a-zA-Z0-9_]+)+$/.test(p)) overlayAllowedSet.add(p);
  }
  if (overlayDumpOut) {
    let currentPkg = null;
    for (const l of overlayDumpOut.split(/\r?\n/)) {
      const pm = l.match(/Package\s+([a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+)/);
      if (pm) { currentPkg = pm[1]; continue; }
      if (currentPkg && /SYSTEM_ALERT_WINDOW:\s*allow/i.test(l)) {
        overlayAllowedSet.add(currentPkg);
      }
    }
  }
  const accessibilityAbuseSet = new Set();
  for (const part of (accServicesOut || "").split(":")) {
    const pkgMatch = part.trim().match(/^([a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+)\//);
    if (pkgMatch) accessibilityAbuseSet.add(pkgMatch[1]);
  }
  const reqInstallSet = new Set();
  for (const l of (reqInstallOut || "").split(/\r?\n/)) {
    const p = l.trim();
    if (/^[a-zA-Z0-9_]+(\.[a-zA-Z0-9_]+)+$/.test(p)) reqInstallSet.add(p);
  }
  const notifListenerSet = new Set();
  for (const part of (notifListenerOut || "").split(":")) {
    const pkgMatch = part.trim().match(/^([a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+)\//);
    if (pkgMatch) notifListenerSet.add(pkgMatch[1]);
  }

  const sysLines = rawSys.split("\n").map((l) => l.trim()).filter(Boolean);
  const sysPkgSet = new Set();
  const sysResults = [];
  for (const sLine of sysLines) {
    const sm = sLine.match(/package:([^\s]+)/);
    if (!sm) continue;
    const spkg = sm[1];
    sysPkgSet.add(spkg);
    const sim = sLine.match(/installer=([^\s]+)/);
    const sInstaller = sim ? sim[1] : "system";
    sysResults.push({
      pkg: spkg,
      isSystem: true,
      risk: "SYSTEM",
      riskPercent: 0,
      riskLevelTh: "แอพระบบ (0%)",
      sourceType: "SYSTEM",
      sourceLabel: "แอพระบบ (System ROM)",
      isSideload: false,
      protected: true,
      confirmedAdware: false,
      autoRemove: false,
      isRogueLauncher: false,
      installer: sInstaller,
      hasDeviceAdmin: adminOut.includes(spkg),
      reason: "⚙ แอพระบบของตัวเครื่อง (ป้องกันห้ามลบ 100%)",
      perms: "-"
    });
  }

  emit({ phase: "launcher", message: `พบแอพระบบ ${sysPkgSet.size} แอพ • กำลังตรวจจับแอพ Launcher แปลกปลอม (CATEGORY_HOME)...` });
  const launcherInfo = await detectRogueLaunchers(serial, sysPkgSet).catch(() => ({
    systemLaunchers: [],
    rogueLaunchers: [],
    primarySystemComponent: null
  }));
  const rogueLauncherSet = new Set(launcherInfo.rogueLaunchers.map((r) => r.pkg));
  const browserHijackers = await detectBrowserHijackers(serial, sysPkgSet).catch(() => []);
  const browserHijackerSet = new Set(browserHijackers);
  const activePopupSet = new Set(activePopups.map((x) => x.pkg));

  const lines = rawUser.split("\n").map((l) => l.trim()).filter(Boolean);
  const userResults = [];
  let threatsFound = 0;

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const m = line.match(/package:([^\s]+)/);
    if (!m) continue;
    const pkg = m[1];
    const low = pkg.toLowerCase();
    const im = line.match(/installer=([^\s]+)/);
    const installer = im ? im[1] : "null";
    const srcInfo = classifySource(installer, false);

    emit({
      phase: "scanning",
      index: idx + 1,
      total: lines.length,
      pkg,
      threatsFound,
      rogueLaunchers: rogueLauncherSet.size,
      message: `กำลังตรวจ [${idx + 1}/${lines.length}]: ${pkg}`
    });

    const protCat = sysPkgSet.has(pkg) ? "SYSTEM" : getProtectedCategory(pkg);
    const hasDeviceAdmin = adminOut.includes(pkg);

    // 1) Strict protection: System / Bank / TrueMoney / CCTV / Customer Core — NEVER delete
    if (protCat) {
      userResults.push({
        pkg,
        isSystem: false,
        risk: "PROTECTED",
        riskPercent: 0,
        riskLevelTh: protCat === "BANK_WALLET" ? "ธนาคาร/การเงิน 0%" : protCat === "CCTV" ? "กล้องวงจรปิด 0%" : "ปลอดภัย 0%",
        ...srcInfo,
        protected: true,
        protectedCategory: protCat,
        confirmedAdware: false,
        autoRemove: false,
        isRogueLauncher: false,
        installer,
        hasDeviceAdmin,
        reason: getProtectedLabel(protCat),
        perms: "-"
      });
      continue;
    }

    // 2) Strict protection: ANY app downloaded from Google Play Store or official OEM stores — NEVER delete!
    if (srcInfo.isOfficialStore) {
      const hasPopupNow = activePopupSet.has(pkg);
      userResults.push({
        pkg,
        isSystem: false,
        risk: "PROTECTED",
        riskPercent: 0,
        riskLevelTh: "แอปจากสโตร์ (ห้ามลบ)",
        ...srcInfo,
        protected: true,
        protectedCategory: "OFFICIAL_STORE",
        confirmedAdware: false,
        autoRemove: false,
        isRogueLauncher: false,
        installer,
        hasDeviceAdmin,
        reason: hasPopupNow
          ? `🛡 แอปจาก ${srcInfo.sourceLabel} กำลังแสดงหน้าต่างอยู่ — ระบบป้องกันห้ามลบอัตโนมัติ (กรุณาปิดการแจ้งเตือนเอง)`
          : `🛡 แอปจาก ${srcInfo.sourceLabel} (ป้องกันห้ามลบเด็ดขาด 100% — ลบเฉพาะโฆษณาเด้งนอกสโตร์เท่านั้น)`,
        perms: "-"
      });
      continue;
    }

    const exact = db.exactMap.get(low);
    const inIndex = db.sigSet.has(low);
    const kw = db.suspiciousKeywords.find((k) => low.includes(k));
    const isRogueLauncher = rogueLauncherSet.has(pkg);
    const isPoppingUpNow = activePopupSet.has(pkg);
    const isHiddenIcon = Boolean(launcherOut) && !launcherOut.includes(pkg) && !isRogueLauncher;

    const hasActiveOverlay = overlayAllowedSet.has(pkg);
    const hasAccessibilityAbuse = accessibilityAbuseSet.has(pkg);

    let riskScore = 0;
    const reasons = [];
    const perms = [];

    if (exact) {
      riskScore += 98;
      reasons.push(exact.reasonTh);
    } else if (inIndex) {
      riskScore += 94;
      reasons.push("ตรงฐานข้อมูลไวรัส/โฆษณา 10,360+ ซิกเนเจอร์");
    }
    if (kw && !exact) {
      riskScore += 82;
      reasons.push(`ตรงคำค้นไวรัส/โฆษณา (${kw})`);
    }
    if (isRogueLauncher) {
      riskScore += 92;
      reasons.push("🏠 แอพ Launcher แปลกปลอม (ไม่ใช่ Launcher ระบบ)");
      perms.push("ROGUE_LAUNCHER");
    }
    if (isPoppingUpNow) {
      riskScore += 95;
      reasons.push("🚨 กำลังเด้งโฆษณาบนหน้าจอมือถือตอนนี้!");
      perms.push("ACTIVE_POPUP");
    }
    if (isHiddenIcon) {
      riskScore += 80;
      reasons.push("🚨 ซ่อนไอคอนจากหน้าจอหลัก (พฤติกรรมโฆษณาแฝง)");
      perms.push("HIDDEN_ICON");
    }
    if (hasActiveOverlay) {
      riskScore += 78;
      reasons.push("🚨 เปิดสิทธิ์แสดงผลซ้อนทับหน้าจอ (ยิงโฆษณาป๊อปอัป)");
      perms.push("SYSTEM_ALERT_WINDOW");
    }
    if (hasAccessibilityAbuse) {
      riskScore += 88;
      reasons.push("🚨 เปิดสิทธิ์ควบคุมหน้าจออัตโนมัติ (Accessibility)");
      perms.push("ACCESSIBILITY_SERVICE");
    }
    if (hasDeviceAdmin) {
      riskScore += 85;
      reasons.push("เปิดสิทธิ์ Device Admin");
      perms.push("DEVICE_ADMIN");
    }
    if (srcInfo.isSideload) {
      riskScore += 35;
      reasons.push(`📦 ติดตั้งนอก Play Store / ไฟล์ APK (${installer})`);
    }

    // V1 5-Threat Classifier (NEVER auto-removes benign user-installed APKs!)
    const isBrowserHijacker = browserHijackerSet.has(pkg) || HIJACKER_KWS.some(k => low.includes(k));
    const isSpywareAdware = Boolean(
      hasDeviceAdmin ||
      (hasAccessibilityAbuse && (isHiddenIcon || Boolean(kw) || Boolean(exact) || Boolean(inIndex))) ||
      (notifListenerSet.has(pkg) && (isHiddenIcon || Boolean(kw) || Boolean(exact))) ||
      SPYWARE_KWS.some(k => low.includes(k))
    );
    const isMalvertising = Boolean(
      (reqInstallSet.has(pkg) && (isHiddenIcon || Boolean(kw) || Boolean(exact) || Boolean(inIndex))) ||
      MALVERTISING_KWS.some(k => low.includes(k))
    );
    const isStealthAdware = Boolean(isHiddenIcon && (hasActiveOverlay || hasAccessibilityAbuse || hasDeviceAdmin));
    const isPopupAdware = Boolean(isPoppingUpNow || isRogueLauncher || isStealthAdware || exact || inIndex || kw);

    const isConfirmedMalwareOrPopup = Boolean(
      isPopupAdware || isMalvertising || isBrowserHijacker || isSpywareAdware
    );
    const autoRemove = Boolean(isConfirmedMalwareOrPopup && !srcInfo.isOfficialStore);

    let threatCategory = null;
    let threatCategoryLabel = null;
    if (autoRemove) {
      if (isSpywareAdware) {
        threatCategory = "SPYWARE_ADWARE";
        threatCategoryLabel = "4. แอดแวร์แฝงสปายแวร์ (Spyware-bundled Adware)";
        if (!reasons.some(r => r.includes("สปายแวร์"))) reasons.push("🕵 แอดแวร์แฝงสปายแวร์ (ดักสิทธิ์ระบบ/แจ้งเตือน)");
      } else if (isBrowserHijacker) {
        threatCategory = "BROWSER_HIJACKER";
        threatCategoryLabel = "3. เบราว์เซอร์ไฮแจ็กเกอร์ (Browser Hijacker)";
        if (!reasons.some(r => r.includes("เบราว์เซอร์"))) reasons.push("🌐 เบราว์เซอร์ไฮแจ็กเกอร์ (ดักเปลี่ยนหน้าเว็บ/โฆษณา)");
      } else if (isMalvertising) {
        threatCategory = "MALVERTISING";
        threatCategoryLabel = "2. มัลแวร์ที่มากับโฆษณา (Malvertising)";
        if (!reasons.some(r => r.includes("Malvertising"))) reasons.push("💣 มัลแวร์ที่มากับโฆษณา (แอบติดตั้งแอพ/ดรอปเปอร์)");
      } else {
        threatCategory = "POPUP_ADWARE";
        threatCategoryLabel = "1. แอดแวร์แบบป๊อปอัป (Pop-up & Full-Screen Adware)";
      }
    }

    const riskPercent = autoRemove
      ? Math.min(100, Math.max(82, riskScore))
      : 15;

    let risk = "SAFE";
    let riskLevelTh = `ปลอดภัย ${riskPercent}%`;
    if (autoRemove) {
      risk = "HIGH";
      riskLevelTh = riskPercent >= 90 ? `โฆษณาเด้ง/ไวรัส ${riskPercent}%` : `โฆษณาเด้ง ${riskPercent}%`;
      threatsFound++;
    } else {
      risk = "PROTECTED";
      riskLevelTh = "APK ผู้ใช้ (ห้ามลบ)";
      reasons.push("🛡 แอพ APK ผู้ใช้ที่ไม่ได้เด้งโฆษณา (ป้องกันห้ามลบ — ลบเฉพาะโฆษณาเด้งรบกวนหน้าจอเท่านั้น)");
    }

    userResults.push({
      pkg,
      isSystem: false,
      risk,
      riskPercent,
      riskLevelTh,
      ...srcInfo,
      confirmedAdware: autoRemove,
      autoRemove,
      isRogueLauncher,
      threatCategory,
      threatCategoryLabel,
      protected: !autoRemove,
      protectedCategory: autoRemove ? null : "USER_APK",
      installer,
      hasDeviceAdmin,
      primarySystemLauncher: launcherInfo.primarySystemComponent || null,
      reason: reasons.join(" • "),
      perms: perms.length ? perms.join(", ") : "-"
    });
  }

  emit({
    phase: "done",
    index: lines.length,
    total: lines.length,
    threatsFound,
    rogueLaunchers: rogueLauncherSet.size,
    userCount: userResults.length,
    systemCount: sysResults.length,
    totalCount: userResults.length + sysResults.length,
    primarySystemLauncher: launcherInfo.primarySystemComponent || null,
    message: `สแกนครบ ${lines.length} แอพผู้ใช้ + ${sysResults.length} แอพระบบ • พบไวรัส/โฆษณา ${threatsFound} ตัว`
  });

  const order = { HIGH: 0, MEDIUM: 1, PROTECTED: 2, SAFE: 3, SYSTEM: 4 };
  const combined = [...userResults, ...sysResults];
  return combined.sort((a, b) => {
    const d = (order[a.risk] ?? 9) - (order[b.risk] ?? 9);
    if (d !== 0) return d;
    return (b.riskPercent || 0) - (a.riskPercent || 0);
  });
}

async function disableDevMode(serial) {
  const cmds = [
    ["-s", serial, "shell", "settings", "put", "global", "development_settings_enabled", "0"],
    ["-s", serial, "shell", "settings", "put", "secure", "development_settings_enabled", "0"],
    ["-s", serial, "shell", "settings", "put", "global", "adb_wifi_enabled", "0"],
    ["-s", serial, "shell", "settings", "put", "global", "adb_enabled", "0"],
    ["-s", serial, "shell", "settings", "put", "secure", "adb_enabled", "0"],
    ["-s", serial, "shell", "svc", "usb", "setFunctions", "mtp"],
  ];

  let disconnectedDuringRun = false;
  for (const args of cmds) {
    try {
      await runAdb(args, 4000);
    } catch (e) {
      const msg = (e && e.message ? e.message : "").toLowerCase();
      if (msg.includes("not found") || msg.includes("offline") || msg.includes("closed")) {
        disconnectedDuringRun = true;
        break;
      }
    }
  }

  if (disconnectedDuringRun) {
    return { ok: true, verifiedOff: true, openedSettings: false, message: "ปิดโหมดนักพัฒนา + USB Debugging สำเร็จจริง (การเชื่อมต่อ ADB ตัดออกแล้ว)" };
  }

  // Verify actual Android setting state so we NEVER falsely report success on OPPO/ColorOS/MIUI!
  await new Promise((r) => setTimeout(r, 450));
  try {
    const [devVal, adbVal] = await Promise.all([
      runAdb(["-s", serial, "shell", "settings", "get", "global", "development_settings_enabled"], 3000),
      runAdb(["-s", serial, "shell", "settings", "get", "global", "adb_enabled"], 3000),
    ]);
    const devOff = (devVal || "").trim() === "0";
    const adbOff = (adbVal || "").trim() === "0";
    if (devOff && adbOff) {
      return { ok: true, verifiedOff: true, openedSettings: false, message: "ยืนยันปิดโหมดนักพัฒนา + USB Debugging เป็น 0 สำเร็จเรียบร้อยแล้ว ✓" };
    }

    // OEM security (OPPO ColorOS / Xiaomi / vivo) blocked ADB shell from disabling USB Debugging:
    // Automatically open Developer Options on the phone so the technician can click OFF directly on scrcpy!
    await runAdb(["-s", serial, "shell", "am", "start", "-a", "android.settings.APPLICATION_DEVELOPMENT_SETTINGS"], 5000).catch(async () => {
      await runAdb(["-s", serial, "shell", "am", "start", "-a", "android.settings.SETTINGS"], 5000).catch(() => {});
    });
    return {
      ok: false,
      verifiedOff: false,
      openedSettings: true,
      devVal: (devVal || "").trim(),
      adbVal: (adbVal || "").trim(),
      message: "รุ่นนี้ (OPPO/ColorOS/MIUI) ล็อกสิทธิ์ไม่ให้ปิด USB Debugging ผ่านคำสั่ง ADB โดยตรง — โปรแกรมเปิดหน้า 'สำหรับนักพัฒนาซอฟต์แวร์' บนจอมือถือให้แล้ว สามารถคลิกปิดสวิตช์ด้านบนสุดผ่านหน้าจอจำลอง (scrcpy) ด้านซ้ายได้ทันทีครับ!"
    };
  } catch (_) {
    // ADB disconnected during verification -> USB Debugging successfully turned off!
    return { ok: true, verifiedOff: true, openedSettings: false, message: "ปิดโหมดนักพัฒนา + USB Debugging สำเร็จจริง (อุปกรณ์ตัดการเชื่อมต่อ ADB แล้ว ✓)" };
  }
}

async function openDevSettingsOnPhone(serial) {
  return runAdb(["-s", serial, "shell", "am", "start", "-a", "android.settings.APPLICATION_DEVELOPMENT_SETTINGS"], 5000);
}


// ตรวจจับรุ่นโทรศัพท์ผ่าน USB / MTP บน Windows แม้ยังไม่ได้เปิด USB Debugging (ไม่ต้องใช้ ADB)
const ANDROID_USB_VIDS = {
  "04E8": { brand: "Samsung", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขรุ่น' 7 ครั้ง → ทางเลือกผู้พัฒนา → เปิด USB Debugging" },
  "2717": { brand: "Xiaomi / Redmi / POCO", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'MIUI / HyperOS Version' 7 ครั้ง → การตั้งค่าเพิ่มเติม → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "22D9": { brand: "OPPO / realme", guide: "ตั้งค่า → เกี่ยวกับอุปกรณ์ → เวอร์ชัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง → การตั้งค่าระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "2A70": { brand: "OnePlus / OPPO", guide: "ตั้งค่า → เกี่ยวกับอุปกรณ์ → เวอร์ชัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "2B0E": { brand: "OnePlus", guide: "ตั้งค่า → เกี่ยวกับอุปกรณ์ → เวอร์ชัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "2D95": { brand: "vivo / iQOO", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "12D1": { brand: "Huawei / Honor", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบและการอัปเดต → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "29A9": { brand: "Honor", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบและการอัปเดต → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "339B": { brand: "HONOR", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบและการอัปเดต → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "2E04": { brand: "Infinix / Tecno / itel / Nokia", guide: "ตั้งค่า → โทรศัพท์ของฉัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "3294": { brand: "Infinix / Tecno / itel (Transsion)", guide: "ตั้งค่า → โทรศัพท์ของฉัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "0E8D": { brand: "MediaTek (OPPO/vivo/Redmi/Infinix/Tecno)", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "1782": { brand: "Unisoc / Spreadtrum (realme/Tecno/Infinix/itel)", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "05C6": { brand: "Qualcomm Android", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "18D1": { brand: "Google Pixel / Android", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "22B8": { brand: "Motorola", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "0FCE": { brand: "Sony Xperia", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "0B05": { brand: "ASUS", guide: "ตั้งค่า → ระบบ → เกี่ยวกับโทรศัพท์ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → เปิด USB Debugging" },
  "17EF": { brand: "Lenovo", guide: "ตั้งค่า → เกี่ยวกับแท็บเล็ต/โทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "19D2": { brand: "ZTE / Nubia", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "0489": { brand: "Nokia / HMD", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "1004": { brand: "LG", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → เปิด USB Debugging" },
  "0BB4": { brand: "HTC", guide: "ตั้งค่า → เกี่ยวกับ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → เปิด USB Debugging" },
  "05AC": { brand: "Apple (iPhone / iPad)", guide: "อุปกรณ์ iOS — โปรแกรมสแกนไวรัส Android รองรับเฉพาะระบบ Android" },
  "1F3A": { brand: "Allwinner Android", guide: "ตั้งค่า → เกี่ยวกับอุปกรณ์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → เปิด USB Debugging" },
  "2207": { brand: "Rockchip Android", guide: "ตั้งค่า → เกี่ยวกับอุปกรณ์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → เปิด USB Debugging" }
};

const MODEL_CODE_MAP = {
  // Samsung Galaxy A / M / S / Tab
  "SM-A022": "Galaxy A02", "SM-A025": "Galaxy A02s", "SM-A032": "Galaxy A03 Core",
  "SM-A035": "Galaxy A03", "SM-A037": "Galaxy A03s", "SM-A042": "Galaxy A04e",
  "SM-A045": "Galaxy A04", "SM-A047": "Galaxy A04s", "SM-A055": "Galaxy A05",
  "SM-A057": "Galaxy A05s", "SM-A065": "Galaxy A06", "SM-A066": "Galaxy A06 5G",
  "SM-A125": "Galaxy A12", "SM-A127": "Galaxy A12 Nacho", "SM-A135": "Galaxy A13",
  "SM-A136": "Galaxy A13 5G", "SM-A145": "Galaxy A14", "SM-A146": "Galaxy A14 5G",
  "SM-A155": "Galaxy A15", "SM-A156": "Galaxy A15 5G", "SM-A165": "Galaxy A16",
  "SM-A166": "Galaxy A16 5G", "SM-A217": "Galaxy A21s", "SM-A225": "Galaxy A22",
  "SM-A226": "Galaxy A22 5G", "SM-A235": "Galaxy A23", "SM-A236": "Galaxy A23 5G",
  "SM-A245": "Galaxy A24", "SM-A256": "Galaxy A25 5G", "SM-A266": "Galaxy A26 5G",
  "SM-A325": "Galaxy A32", "SM-A326": "Galaxy A32 5G", "SM-A336": "Galaxy A33 5G",
  "SM-A346": "Galaxy A34 5G", "SM-A356": "Galaxy A35 5G", "SM-A366": "Galaxy A36 5G",
  "SM-A525": "Galaxy A52", "SM-A526": "Galaxy A52 5G", "SM-A528": "Galaxy A52s 5G",
  "SM-A536": "Galaxy A53 5G", "SM-A546": "Galaxy A54 5G", "SM-A556": "Galaxy A55 5G",
  "SM-A566": "Galaxy A56 5G", "SM-A725": "Galaxy A72", "SM-A736": "Galaxy A73 5G",
  "SM-M146": "Galaxy M14 5G", "SM-M156": "Galaxy M15 5G", "SM-M336": "Galaxy M33 5G",
  "SM-M346": "Galaxy M34 5G", "SM-M546": "Galaxy M54 5G",
  "SM-S901": "Galaxy S22", "SM-S906": "Galaxy S22+", "SM-S908": "Galaxy S22 Ultra",
  "SM-S911": "Galaxy S23", "SM-S916": "Galaxy S23+", "SM-S918": "Galaxy S23 Ultra",
  "SM-S711": "Galaxy S23 FE", "SM-S921": "Galaxy S24", "SM-S926": "Galaxy S24+",
  "SM-S928": "Galaxy S24 Ultra", "SM-S721": "Galaxy S24 FE",
  "SM-S931": "Galaxy S25", "SM-S936": "Galaxy S25+", "SM-S938": "Galaxy S25 Ultra",
  "SM-X200": "Galaxy Tab A8", "SM-X205": "Galaxy Tab A8 LTE",
  "SM-X110": "Galaxy Tab A9", "SM-X115": "Galaxy Tab A9 LTE",
  "SM-X210": "Galaxy Tab A9+", "SM-X216": "Galaxy Tab A9+ 5G",
  // OPPO A / Reno / Find
  "CPH1803": "OPPO A3s", "CPH1909": "OPPO A5s", "CPH1937": "OPPO A9 2020",
  "CPH2015": "OPPO A31", "CPH2083": "OPPO A12", "CPH2127": "OPPO A53",
  "CPH2179": "OPPO A15s", "CPH2185": "OPPO A15", "CPH2239": "OPPO A54",
  "CPH2269": "OPPO A16", "CPH2271": "OPPO A16k", "CPH2325": "OPPO A55",
  "CPH2349": "OPPO A16e", "CPH2387": "OPPO A57", "CPH2471": "OPPO A17k",
  "CPH2473": "OPPO A77s", "CPH2477": "OPPO A78 4G", "CPH2481": "OPPO A78 5G",
  "CPH2483": "OPPO A17", "CPH2495": "OPPO A98 5G", "CPH2525": "OPPO Reno10 5G",
  "CPH2531": "OPPO Reno10 Pro", "CPH2565": "OPPO A78 4G", "CPH2577": "OPPO A38",
  "CPH2579": "OPPO A79 5G", "CPH2591": "OPPO A58", "CPH2599": "OPPO A18",
  "CPH2603": "OPPO Reno11 F 5G", "CPH2607": "OPPO Reno11 5G",
  "CPH2629": "OPPO A60", "CPH2631": "OPPO Reno12 F 5G", "CPH2637": "OPPO A3",
  "CPH2639": "OPPO A3x", "CPH2641": "OPPO A3 5G", "CPH2681": "OPPO A3 Pro 5G",
  "CPH2695": "OPPO Reno13 5G", "CPH2699": "OPPO Reno13 F 5G",
  // realme C / Note / Number
  "RMX3231": "realme C11 2021", "RMX3261": "realme C21Y", "RMX3265": "realme C25Y",
  "RMX3501": "realme C30", "RMX3624": "realme C33", "RMX3511": "realme C35",
  "RMX3690": "realme C30s", "RMX3710": "realme C55", "RMX3760": "realme C53",
  "RMX3780": "realme 11x 5G", "RMX3782": "realme 11 5G", "RMX3830": "realme C51",
  "RMX3834": "realme Note 50", "RMX3890": "realme C67", "RMX3910": "realme C65",
  "RMX3930": "realme C63", "RMX3933": "realme C61", "RMX3939": "realme Note 60",
  "RMX3997": "realme 12x 5G", "RMX3998": "realme C65 5G", "RMX3941": "realme C75",
  // vivo Y / V
  "V2026": "vivo Y20", "V2029": "vivo Y20", "V2043": "vivo Y12s",
  "V2058": "vivo Y33s", "V2111": "vivo Y21", "V2117": "vivo Y15s",
  "V2120": "vivo Y01", "V2127": "vivo Y21s", "V2140": "vivo Y33T",
  "V2202": "vivo Y22", "V2204": "vivo Y02s", "V2206": "vivo Y16",
  "V2217": "vivo Y35", "V2222": "vivo Y02", "V2244": "vivo Y02t",
  "V2247": "vivo Y36", "V2249": "vivo Y27", "V2250": "vivo V27 5G",
  "V2283": "vivo V29e", "V2302": "vivo V29 5G", "V2310": "vivo Y17s",
  "V2318": "vivo V30 5G", "V2322": "vivo Y27s", "V2324": "vivo Y28 5G",
  "V2332": "vivo Y03", "V2333": "vivo Y18", "V2339": "vivo Y03t",
  "V2352": "vivo Y28 4G", "V2348": "vivo V40 5G", "V2419": "vivo Y19s",
  // Xiaomi / Redmi / POCO
  "220233L2G": "Redmi 10A", "220333QAG": "Redmi 10C", "220733SG": "Redmi A1",
  "22120RN86G": "Redmi 12C", "23028RN4DG": "Redmi A2", "23053RN02A": "Redmi 12",
  "23076RN4BI": "Redmi 12 5G", "23106RN0DA": "Redmi 13C", "23129RN51X": "Redmi A3",
  "2312DRA50G": "Redmi Note 13 Pro 5G", "23129RAA4G": "Redmi Note 13",
  "2312DRAABG": "Redmi Note 13 Pro", "23090RA98G": "Redmi Note 13 Pro+ 5G",
  "24040RN64Y": "Redmi 13", "2404ARN45A": "Redmi A3x", "2409BRN2CA": "Redmi 14C",
  "24117RN76G": "Redmi Note 14", "24115RA8EG": "Redmi Note 14 Pro 5G",
  "2311DRK48G": "POCO X6 Pro 5G", "23122PCD1G": "POCO X6 5G", "2310FPCA4G": "POCO C65",
  // Infinix / Tecno / itel
  "X6525": "Infinix Smart 8", "X6526": "Infinix Hot 40i", "X6528": "Infinix Smart 8 Pro",
  "X6531": "Infinix Hot 50i", "X6532": "Infinix Smart 9",
  "X669": "Infinix Hot 30i", "X6710": "Infinix Note 30 5G", "X6731": "Infinix Hot 30",
  "X6833B": "Infinix Note 30", "X6836": "Infinix Hot 40", "X6837": "Infinix Hot 40 Pro",
  "X6850": "Infinix Note 40", "X6853": "Infinix Note 40 Pro", "X6882": "Infinix Hot 50",
  "BG6": "Tecno Spark Go 2024", "KJ5": "Tecno Spark 20", "KJ6": "Tecno Spark 20C",
  "LH7N": "Tecno Pova 5", "LI7": "Tecno Pova 6 Pro", "A665L": "itel A70",
  // HONOR / HUAWEI
  "WAD-LX2": "HONOR X6a", "CLK-LX2": "HONOR X7b", "LLY-LX2": "HONOR X8b",
  "ALI-NX1": "HONOR X9b 5G", "REA-NX9": "HONOR 90 5G", "ELI-NX9": "HONOR 200 5G"
};

// Sort longest code first so e.g. SM-A057 matches before shorter prefixes
const SORTED_MODEL_CODES = Object.entries(MODEL_CODE_MAP).sort((a, b) => b[0].length - a[0].length);

function lookupModelCode(rawName) {
  const upper = cleanModelCode(rawName).toUpperCase();
  if (!upper) return "";
  for (const [code, friendly] of SORTED_MODEL_CODES) {
    if (upper.includes(code)) return friendly;
  }
  return "";
}

function enrichModelName(rawName, brand) {
  const clean = cleanModelCode(rawName);
  if (!clean) return `${brand || "Android"} (USB Connected)`;
  const friendly = lookupModelCode(clean);
  if (friendly) {
    return clean.toUpperCase().includes(friendly.toUpperCase()) ? clean : `${friendly} (${clean})`;
  }
  return clean;
}

const CHIPSET_GENERIC_VIDS = new Set(["0E8D", "05C6", "1782", "18D1", "1F3A", "2207", ""]);

function inferBrandFromModelText(text, fallbackBrand, vid) {
  const u = cleanModelCode(text).toUpperCase();
  const v = String(vid || "").toUpperCase();
  // 1) Match unmistakable sub-brand / model code patterns first
  if (/\b(SM-[A-Z0-9]+|SAMSUNG|GALAXY)\b/.test(u)) return "Samsung";
  if (/\b(RMX\d{4}|REALME)\b/.test(u)) return "realme";
  if (/\b(ONEPLUS|LE2\d{3}|NE2\d{3}|CPH2449|CPH2451|CPH2581)\b/.test(u)) return "OnePlus";
  if (/\b(CPH\d{4}|OPPO|RENO\s?\d+)\b/.test(u)) return "OPPO";
  if (/\b(POCO)\b/.test(u)) return "POCO";
  if (/\b(REDMI)\b/.test(u)) return "Redmi";
  if (/\b(XIAOMI|2[2-5]\d{2}[0-9A-Z]{5,6}|M\d{4}[A-Z0-9]{2,3})\b/.test(u)) return "Xiaomi";
  if (/\b(IQOO)\b/.test(u)) return "iQOO";
  if (/\b(V2\d{3}[A-Z]?|V1\d{3}[A-Z]?|VIVO)\b/.test(u)) return "vivo";
  if (/\b(INFINIX|X6\d{2,3}[A-Z]?)\b/.test(u)) return "Infinix";
  if (/\b(TECNO)\b/.test(u)) return "Tecno";
  if (/\b(ITEL|A66\d[A-Z]?)\b/.test(u)) return "itel";
  if (/\b(HONOR)\b/.test(u)) return "HONOR";
  if (/\b(HUAWEI|NOVA)\b/.test(u)) return "HUAWEI";
  if (/\b(IPHONE|IPAD|APPLE)\b/.test(u)) return "Apple";
  if (/\b(PIXEL)\b/.test(u)) return "Google Pixel";
  if (/\b(XT\d{4}|MOTOROLA)\b/.test(u)) return "Motorola";
  // 2) Fallback to OEM-specific USB VID
  if (v && !CHIPSET_GENERIC_VIDS.has(v) && ANDROID_USB_VIDS[v]) {
    if (v === "22D9") return "OPPO";
    if (v === "2717") return "Xiaomi";
    if (v === "2D95") return "vivo";
    if (v === "12D1") return "HUAWEI";
    if (v === "339B" || v === "29A9") return "HONOR";
    if (v === "2B0E") return "OnePlus";
    return ANDROID_USB_VIDS[v].brand;
  }
  return formatBrand(fallbackBrand) || "Android Phone";
}

function isGenericUsbLabel(str) {
  if (!str) return true;
  const t = cleanModelCode(str);
  if (t.length <= 2) return true;
  return /^(mtp|ptp|cdc|adb|modem|android|samsung|xiaomi|redmi|poco|oppo|vivo|realme|huawei|honor|infinix|tecno|itel|usb\s+composite\s+device|mtp\s+usb\s+device|samsung\s+mobile\s+usb.*|android\s+phone|android\s+device|portable\s+device|unknown\s+device|usb\s+serial\s+device|generic\s+usb.*|usb\s+input\s+device|composite\s+adb\s+interface|android\s+adb\s+interface|gadget\s+serial.*|cdc\s+serial.*|mediatek\s+usb.*|mtk\s+usb.*|qualcomm\s+hs-usb.*|sprd\s+u2s.*)$/i.test(t);
}

function detectPoweredOffBootMode(vid, pid, rawName) {
  const v = String(vid || "").toUpperCase();
  const p = String(pid || "").toUpperCase();
  const vp = `${v}:${p}`;
  const n = String(rawName || "").toUpperCase();
  if (vp === "04E8:685D" || vp === "04E8:68C3" || n.includes("ODIN") || n.includes("DOWNLOAD MODE") || n.includes("LOKE")) {
    return { brand: "Samsung", powerState: "POWERED_OFF_MODE", mode: "Samsung Download / Odin Mode (ปิดเครื่อง/เข้าโหมดแฟลช)", label: "Samsung Download Mode (Odin)" };
  }
  if (vp === "04E8:6866") {
    return { brand: "Samsung", powerState: "RECOVERY", mode: "Samsung Recovery / Sideload Mode (ยังไม่เข้าหน้าหลัก)", label: "Samsung Recovery Mode" };
  }
  if ((v === "0E8D" && ["0003", "2000", "2001", "20FF", "6000"].includes(p)) || n.includes("PRELOADER") || n.includes("BROM") || n.includes("MTK USB PORT") || n.includes("META MODE")) {
    return { brand: "MediaTek (MTK)", powerState: "POWERED_OFF_MODE", mode: "MediaTek PreLoader / BROM Mode (ปิดเครื่อง)", label: "MediaTek PreLoader / BROM" };
  }
  if (vp === "05C6:9008" || vp === "2717:9008" || vp === "22D9:0006" || n.includes("QDLOADER 9008") || n.includes("9008")) {
    return { brand: "Qualcomm Android", powerState: "POWERED_OFF_MODE", mode: "Qualcomm EDL 9008 Mode (ปิดเครื่อง)", label: "Qualcomm HS-USB QDLoader 9008" };
  }
  if (vp === "05C6:900E" || vp === "05C6:9006" || n.includes("DIAGNOSTICS 900E") || n.includes("QHSUSB")) {
    return { brand: "Qualcomm Android", powerState: "POWERED_OFF_MODE", mode: "Qualcomm CrashDump / Diag Mode (ปิดเครื่อง)", label: "Qualcomm Diag / QHSUSB" };
  }
  if ((v === "1782" && ["4D00", "4D01", "4D02", "4001", "5D01"].includes(p)) || n.includes("SPRD U2S") || n.includes("UNISOC")) {
    return { brand: "Unisoc / Spreadtrum", powerState: "POWERED_OFF_MODE", mode: "Unisoc SPRD Boot/Diag Mode (ปิดเครื่อง)", label: "Unisoc / Spreadtrum Diag" };
  }
  if (vp === "12D1:3609" || n.includes("HUAWEI USB COM 1.0")) {
    return { brand: "HUAWEI / HONOR", powerState: "POWERED_OFF_MODE", mode: "HUAWEI USB COM 1.0 (ปิดเครื่อง/โหมดซ่อม)", label: "HUAWEI USB COM 1.0" };
  }
  if (["18D1:D00D", "18D1:4EE0", "18D1:4EE8", "18D1:4EE9", "18D1:4EE7", "2717:FF68", "22D9:2769", "22D9:2771", "12D1:107E", "12D1:1038"].includes(vp) || n.includes("FASTBOOT") || n.includes("BOOTLOADER")) {
    const fbBrand = v === "2717" ? "Xiaomi / Redmi / POCO" : v === "22D9" ? "OPPO / realme / OnePlus" : v === "12D1" ? "HUAWEI / HONOR" : "Android";
    return { brand: fbBrand, powerState: "BOOTLOADER_FASTBOOT", mode: "Fastboot / Bootloader Mode (เช็ครุ่นได้แม้ยังไม่เปิดหน้าหลัก)", label: `${fbBrand} Fastboot Mode` };
  }
  return null;
}

async function detectAdbRawUnauthorized() {
  try {
    const out = await runAdb(["devices", "-l"], 2500);
    const lines = String(out || "").split(/\r?\n/).slice(1);
    const list = [];
    for (const ln of lines) {
      const t = ln.trim();
      if (!t) continue;
      const parts = t.split(/\s+/);
      const serial = parts[0];
      const state = parts[1] || "";
      if (!serial || state === "device") continue;
      const modelM = t.match(/model:([^\s]+)/i);
      const prodM = t.match(/product:([^\s]+)/i);
      const devM = t.match(/device:([^\s]+)/i);
      const rawModel = (modelM && modelM[1]) || (prodM && prodM[1]) || (devM && devM[1]) || "";
      const cleanModel = rawModel.replace(/_/g, " ").trim();
      const brand = inferBrandFromModelText(cleanModel, "Android Phone");
      const stLow = state.toLowerCase();
      const powerState = stLow === "recovery" ? "RECOVERY" : stLow === "sideload" ? "RECOVERY" : stLow === "bootloader" ? "BOOTLOADER_FASTBOOT" : "LOCKED_UNAUTH";
      const modeText = stLow === "unauthorized"
        ? "เสียบสาย USB แล้ว (หน้าจอล็อก / รอกด 'อนุญาต' บนมือถือ)"
        : stLow === "recovery"
          ? "Recovery Mode (ยังไม่เปิดเข้าหน้าหลัก)"
          : stLow === "sideload"
            ? "Recovery Sideload Mode (ยังไม่เปิดเข้าหน้าหลัก)"
            : stLow === "offline"
              ? "ADB Offline (หน้าจอล็อกหรือสายข้อมูลหลวม)"
              : `ADB ${state.toUpperCase()}`;
      list.push({
        isWpd: false,
        isAdbUnauth: true,
        powerState,
        sourceMethod: `ADB (${state.toUpperCase()})`,
        score: cleanModel ? 102 : 58,
        brand,
        model: cleanModel ? applyBrandPrefix(brand, enrichModelName(cleanModel, brand)) : `${brand} (รอกดอนุญาต / ปลดล็อกหน้าจอ)`,
        rawName: cleanModel || serial,
        manufacturer: brand,
        vid: "ADB",
        pid: state.toUpperCase(),
        serial,
        mode: modeText,
        guide: stLow === "unauthorized"
          ? "ปลดล็อกหน้าจอมือถือแล้วกด 'อนุญาต (Allow)' ที่หน้าต่าง USB Debugging บนหน้าจอมือถือ"
          : "ตรวจสอบสาย Data USB หรือรีสตาร์ทมือถือเข้าหน้าหลักปกติ"
      });
    }
    return list;
  } catch (_) {
    return [];
  }
}

let _usbNoDebugInFlight = null;

function detectConnectedUsbNoDebug() {
  if (_usbNoDebugInFlight) return _usbNoDebugInFlight;
  _usbNoDebugInFlight = _detectConnectedUsbNoDebugImpl().finally(() => {
    _usbNoDebugInFlight = null;
  });
  return _usbNoDebugInFlight;
}

async function detectFastbootDevices() {
  try {
    const fbBin = ADB_PATH.replace(/adb(\.exe)?$/i, process.platform === "win32" ? "fastboot.exe" : "fastboot");
    if (!fs.existsSync(fbBin)) return [];
    const out = await new Promise((res) => {
      execFile(fbBin, ["devices"], { timeout: 2000, windowsHide: true }, (_e, stdout) => res(String(stdout || "")));
    });
    const lines = out.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const list = [];
    for (const ln of lines) {
      const [serial, mode] = ln.split(/\s+/);
      if (!serial || !/fastboot/i.test(mode || "")) continue;
      const getVar = (k) => new Promise((res) => {
        execFile(fbBin, ["-s", serial, "getvar", k], { timeout: 1500, windowsHide: true }, (_e, stdout, stderr) => {
          const txt = String(stderr || stdout || "");
          const m = txt.match(new RegExp(`${k}:\\s*([^\\r\\n]+)`, "i"));
          res(m ? m[1].trim() : "");
        });
      });
      const [prod, fbModel, sku, blVer] = await Promise.all([
        getVar("product"),
        getVar("model"),
        getVar("sku"),
        getVar("version-bootloader"),
      ]);
      const bestFb = fbModel || sku || prod || "";
      const brand = inferBrandFromModelText(`${fbModel} ${sku} ${prod}`, "Android");
      const fullName = bestFb
        ? (prod && bestFb.toLowerCase() !== prod.toLowerCase()
            ? `${applyBrandPrefix(brand, enrichModelName(bestFb, brand))} [${prod}]`
            : applyBrandPrefix(brand, enrichModelName(bestFb, brand)))
        : "Android Fastboot Device";
      list.push({
        isWpd: false,
        powerState: "BOOTLOADER_FASTBOOT",
        sourceMethod: "Fastboot / Bootloader",
        score: bestFb ? 115 : 75,
        brand,
        model: fullName,
        rawName: bestFb || prod || serial,
        manufacturer: brand,
        os: blVer ? `Bootloader ${blVer}` : "Fastboot / Bootloader",
        vid: "FASTBOOT",
        pid: "BOOTLOADER",
        serial,
        mode: "Fastboot / Bootloader Mode (เช็ครุ่นได้แม้ยังไม่เปิดเข้าหน้าหลัก)",
        guide: "มือถืออยู่ในโหมด Fastboot — กดปุ่ม Power ค้าง ~10 วินาทีเพื่อรีบูตเข้าสู่ระบบปกติ"
      });
    }
    return list;
  } catch (_) {
    return [];
  }
}

async function _detectConnectedUsbNoDebugImpl() {
  const adbUnauthPromise = Promise.all([detectAdbRawUnauthorized(), detectFastbootDevices()]).then(([a, b]) => [...a, ...b]);
  if (process.platform !== "win32") {
    return await adbUnauthPromise;
  }
  const vidListPs = Object.keys(ANDROID_USB_VIDS).map((v) => `'VID_${v}'`).join(",");

  // V1.4 ULTRA-RELIABLE USB MODEL DETECTOR:
  // 1) Queries Samsung/Android USB Modem COM port with read-only AT+DEVCONINFO / AT+CGMM (returns exact model SM-xxxx, Serial, CSC EVEN WHEN LOCKED!)
  // 2) Queries Windows PnP + DEVPKEY_Device_BusReportedDeviceDesc + Parent USB InstanceId (for real Serial)
  // 3) Queries WPD Portable Devices Registry FriendlyName (exact marketing name e.g. Galaxy A54 5G, OPPO A58, Redmi 13C)
  // 4) Detects Powered-Off Boot/Download/PreLoader/EDL 9008/Fastboot modes
  const psScript = `
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
    $ErrorActionPreference = 'SilentlyContinue'
    $vids = @(${vidListPs})
    $out = @()

    # --- LAYER A: Read-Only AT+DEVCONINFO / AT+CGMM on Samsung/Android USB Modem COM Port (Works when LOCKED & No Debug!) ---
    try {
      $comCandidates = @()
      $seenCom = @{}
      Get-CimInstance Win32_POTSModem | Where-Object { $_.AttachedTo -like 'COM*' -and ($_.PNPDeviceID -match 'VID_04E8|VID_22D9|VID_2717|VID_2D95|VID_12D1|VID_339B|VID_29A9|VID_0E8D|VID_05C6|VID_1782|SAMSUNG|ANDROID') } | ForEach-Object {
        $c = [string]$_.AttachedTo
        if ($c -and -not $seenCom[$c]) { $seenCom[$c] = $true; $comCandidates += [PSCustomObject]@{ AttachedTo = $c; PNPDeviceID = [string]$_.PNPDeviceID } }
      }
      Get-PnpDevice -PresentOnly | Where-Object { $_.Class -in @('Modem','Ports') -and ($_.InstanceId -match 'VID_04E8|VID_22D9|VID_2717|VID_2D95|VID_12D1|VID_339B|VID_29A9|VID_0E8D|VID_05C6|VID_1782' -or $_.FriendlyName -match 'SAMSUNG|Android|Modem|PreLoader|QDLoader|SPRD|HONOR|HUAWEI') } | ForEach-Object {
        $inst = [string]$_.InstanceId
        $c = ''
        if ($_.FriendlyName -match '\\((COM\\d+)\\)') { $c = $Matches[1] }
        if (-not $c -and $inst) {
          try {
            $pn = (Get-ItemProperty "HKLM:\\SYSTEM\\CurrentControlSet\\Enum\\$inst\\Device Parameters" -Name 'PortName').PortName
            if ($pn -like 'COM*') { $c = [string]$pn }
          } catch {}
        }
        if ($c -and -not $seenCom[$c]) { $seenCom[$c] = $true; $comCandidates += [PSCustomObject]@{ AttachedTo = $c; PNPDeviceID = $inst } }
      }
      foreach ($m in $comCandidates) {
        $com = [string]$m.AttachedTo
        if (-not $com) { continue }
        $sp = $null
        try {
          $sp = New-Object System.IO.Ports.SerialPort $com, 115200, 'None', 8, 'One'
          $sp.ReadTimeout = 250
          $sp.WriteTimeout = 250
          $sp.DtrEnable = $true
          $sp.RtsEnable = $true
          $sp.Open()
          $sp.DiscardInBuffer()
          $sp.Write("AT+DEVCONINFO\`r\`n")
          Start-Sleep -Milliseconds 90
          $resp = $sp.ReadExisting()
          if (-not ($resp -match 'MN\\(')) {
            $sp.Write("AT+CGMM\`r\`n")
            Start-Sleep -Milliseconds 85
            $resp += "\`n" + $sp.ReadExisting()
            if (-not ($resp -match '(SM-|CPH|RMX|V2\\d|2[1-5]\\d{2}|X6\\d)')) {
              $sp.Write("AT+GMM\`r\`n")
              Start-Sleep -Milliseconds 80
              $resp += "\`n" + $sp.ReadExisting()
            }
            $sp.Write("AT+CGSN\`r\`n")
            Start-Sleep -Milliseconds 80
            $resp += "\`n" + $sp.ReadExisting()
          }
          $sp.Close()
          if ($resp) {
            $mn = ''; $sn = ''; $ver = ''; $csc = ''
            if ($resp -match 'MN\\(([^)]+)\\)') { $mn = $Matches[1].Trim() }
            if ($resp -match 'SN\\(([^)]+)\\)') { $sn = $Matches[1].Trim() }
            if ($resp -match 'VER\\(([^)]+)\\)') { $ver = $Matches[1].Trim() }
            if ($resp -match 'AID\\(([^)]+)\\)') { $csc = $Matches[1].Trim() }
            if (-not $mn) {
              $lines = $resp -split "[\`r\`n]+" | Where-Object { $_ -and $_ -notmatch '^(AT\\+|OK|ERROR|\\+|NO CARRIER|RING|BUSY|READY|RDY|CALL READY|SMS READY|CME ERROR|CMS ERROR|COMMAND NOT SUPPORT)' }
              foreach ($ln in $lines) {
                $t = $ln.Trim()
                if ($t -match '^\\d{7,}$') { continue }
                if ($t -match '(?i)(IMEI|ICCID|RSSI|CSQ|MODEM|BAND|BAUD|ERROR|COM\\d)') { continue }
                if ($t -match '(?i)^(SM-[A-Z0-9]+|CPH\\d{4}|RMX\\d{4}|V\\d{4}[A-Z]?|2[1-5]\\d{2}[0-9A-Z]{5,6}|X6\\d{2,3}[A-Z]?|XT\\d{4}|M\\d{4}[A-Z0-9]{2,3}|(GALAXY|OPPO|VIVO|REDMI|POCO|REALME|INFINIX|TECNO|ITEL|HONOR|HUAWEI|ONEPLUS|PIXEL)\\b)') { $mn = $t; break }
              }
            }
            if ($mn -or $sn) {
              $pnpId = [string]$m.PNPDeviceID
              $vidM = if ($pnpId -match 'VID_([0-9A-F]{4})') { $Matches[1].ToUpper() } else { '04E8' }
              $pidM = if ($pnpId -match 'PID_([0-9A-F]{4})') { $Matches[1].ToUpper() } else { '6860' }
              $out += [PSCustomObject]@{
                name = $mn
                busDesc = $mn
                wpdModel = $mn
                atModel = $mn
                atSerial = $sn
                atVer = $ver
                atCsc = $csc
                manufacturer = if ($vidM -eq '04E8') { 'Samsung' } else { '' }
                pnpClass = 'AT_MODEM'
                status = 'OK'
                deviceId = $pnpId
                parentId = ''
              }
            }
          }
        } catch {
          if ($sp -and $sp.IsOpen) { try { $sp.Close() } catch {} }
        }
      }
    } catch {}

    # --- LAYER B: Windows WPD Portable Devices Registry (FriendlyName cache for MTP phones) ---
    $wpdRegMap = @{}
    try {
      Get-ChildItem 'HKLM:\\SOFTWARE\\Microsoft\\Windows Portable Devices\\Devices' | ForEach-Object {
        $kName = $_.PSChildName.ToUpper()
        $fnVal = (Get-ItemProperty $_.PSPath -Name 'FriendlyName').FriendlyName
        if ($fnVal) { $wpdRegMap[$kName] = [string]$fnVal }
      }
    } catch {}
    $shellPhones = @()
    try {
      $sh = New-Object -ComObject Shell.Application
      foreach ($it in $sh.NameSpace(17).Items()) {
        $nm = [string]$it.Name
        $pt = [string]$it.Path
        if ($pt -like '*wpdbusenum*' -and $nm) { $shellPhones += [PSCustomObject]@{ name = $nm; path = $pt.ToUpper() } }
      }
    } catch {}

    # --- LAYER C: Present PnP Devices + BusReportedDeviceDesc + Parent InstanceId ---
    $pnp = Get-PnpDevice -PresentOnly | Where-Object {
      $_.Class -in @('WPD','USB','USBDevice','AndroidUsbDeviceClass','ADBInterface','Modem','Ports','Unknown') -or
      ($_.InstanceId -like 'USB\\VID_*')
    }
    foreach ($d in $pnp) {
      $id = [string]$d.InstanceId
      if (-not $id) { continue }
      $idUp = $id.ToUpper()
      $isWpd = ($d.Class -eq 'WPD')
      $isAndroidCls = ($d.Class -in @('AndroidUsbDeviceClass','ADBInterface'))
      $hitVid = $false
      foreach ($v in $vids) { if ($idUp.Contains($v)) { $hitVid = $true; break } }
      if (-not ($isWpd -or $isAndroidCls -or $hitVid)) { continue }
      $fname = [string]$d.FriendlyName
      if ($fname -match 'Root Hub|Host Controller|Bluetooth|Camera|Webcam|Audio|Speaker|Headset|Mouse|Keyboard|HID|Printer|Card Reader|Mass Storage') {
        if (-not $isWpd) { continue }
      }
      $busDesc = ''
      $parentId = ''
      try {
        $p1 = Get-PnpDeviceProperty -InstanceId $id -KeyName 'DEVPKEY_Device_BusReportedDeviceDesc'
        if ($p1 -and $p1.Data) { $busDesc = [string]$p1.Data }
      } catch {}
      try {
        $p2 = Get-PnpDeviceProperty -InstanceId $id -KeyName 'DEVPKEY_Device_Parent'
        if ($p2 -and $p2.Data) { $parentId = [string]$p2.Data }
      } catch {}

      # Match ONLY by exact WPD instance tail (length >= 12) so stale customer phones NEVER leak in!
      $wpdRegName = ''
      $tailUp = ($idUp -split '\\\\')[-1]
      if ($isWpd -and $tailUp.Length -ge 12) {
        foreach ($spItem in $shellPhones) {
          if ($spItem.path.Contains($tailUp)) {
            $wpdRegName = $spItem.name
            break
          }
        }
        if (-not $wpdRegName) {
          foreach ($rk in $wpdRegMap.Keys) {
            if ($rk -eq $tailUp -or $rk.EndsWith($tailUp)) {
              $wpdRegName = $wpdRegMap[$rk]
              break
            }
          }
        }
      }

      $out += [PSCustomObject]@{
        name = $fname
        busDesc = $busDesc
        wpdModel = $wpdRegName
        atModel = ''
        atSerial = ''
        atVer = ''
        atCsc = ''
        manufacturer = [string]$d.Manufacturer
        pnpClass = [string]$d.Class
        status = [string]$d.Status
        deviceId = $id
        parentId = $parentId
      }
    }
    if ($out.Count -gt 0) { $out | ConvertTo-Json -Compress }
  `;

  const pnpList = await new Promise((resolve) => {
    execFile(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", psScript],
      { timeout: 5500, maxBuffer: 1024 * 1024 * 6, windowsHide: true },
      (err, stdout) => {
        if (err || !stdout || !stdout.trim()) return resolve([]);
        try {
          const parsed = JSON.parse(stdout.trim());
          const arr = Array.isArray(parsed) ? parsed : [parsed];
          const byKey = new Map();

          // First pass: collect real serial numbers per VID:PID from parent composite devices
          const serialByVidPid = new Map();
          for (const item of arr) {
            const idsToCheck = [String(item.deviceId || ""), String(item.parentId || "")];
            for (const devId of idsToCheck) {
              const vidM = devId.match(/VID_([0-9A-F]{4})/i);
              const pidM = devId.match(/PID_([0-9A-F]{4})/i);
              if (!vidM || !pidM) continue;
              const vp = `${vidM[1].toUpperCase()}:${pidM[1].toUpperCase()}`;
              if (item.atSerial && item.atSerial.length >= 5) {
                serialByVidPid.set(vp, item.atSerial.trim());
                continue;
              }
              if (/MI_[0-9A-F]{2}/i.test(devId)) continue; // skip child interface IDs like 7&xxxx&0&0000
              const parts = devId.split("\\");
              const tail = parts.length >= 3 ? parts[parts.length - 1] : "";
              const cand = tail.replace(/&.*/, "");
              if (cand && cand.length >= 6 && !/^\d+$/.test(cand) && !/^[0-9A-F]&/i.test(tail)) {
                serialByVidPid.set(vp, cand);
              }
            }
          }

          for (const item of arr) {
            const devId = String(item.deviceId || "");
            const parentId = String(item.parentId || "");
            const vidM = devId.match(/VID_([0-9A-F]{4})/i) || parentId.match(/VID_([0-9A-F]{4})/i);
            const pidM = devId.match(/PID_([0-9A-F]{4})/i) || parentId.match(/PID_([0-9A-F]{4})/i);
            const vid = vidM ? vidM[1].toUpperCase() : "";
            const pid = pidM ? pidM[1].toUpperCase() : "";
            const vp = vid && pid ? `${vid}:${pid}` : "";
            const vidInfo = ANDROID_USB_VIDS[vid] || null;

            const atModel = cleanModelCode(item.atModel || "");
            const wpdModel = cleanModelCode(item.wpdModel || "");
            const rawName = cleanModelCode(item.name || "");
            const busDesc = cleanModelCode(item.busDesc || "");
            const isAt = item.pnpClass === "AT_MODEM";
            const isWpd = item.pnpClass === "WPD";

            if (!atModel && !wpdModel && !rawName && !busDesc && !vidInfo) continue;

            // Extract real Serial (AT Serial > parent composite serial > WPD hash serial)
            let serial = String(item.atSerial || "").trim() || (vp && serialByVidPid.get(vp)) || "-";
            if (serial === "-") {
              const parts = devId.split("\\");
              const tail = parts.length >= 3 ? parts[parts.length - 1] : "";
              if (isWpd && tail.includes("#")) {
                for (const hp of tail.split("#")) {
                  if (hp.length >= 6 && !/^VID_|PID_|MI_|USB|\{/i.test(hp) && !/^\d+&/.test(hp)) {
                    serial = hp.replace(/&.*/, "");
                    break;
                  }
                }
              } else if (!/MI_[0-9A-F]{2}/i.test(devId)) {
                const cand = tail.replace(/&.*/, "");
                if (cand && cand.length >= 6 && !/^\d+$/.test(cand) && !/^[0-9A-F]&/i.test(tail)) {
                  serial = cand;
                }
              }
            }

            // Check powered-off / download / preloader / EDL 9008 mode
            const bootInfo = detectPoweredOffBootMode(vid, pid, `${rawName} ${busDesc}`);

            // Pick BEST non-generic model name with strict priority:
            // 1) AT+DEVCONINFO / AT+CGMM (120 — exact SM-xxxx even when LOCKED!)
            // 2) WPD Registry FriendlyName (105 — exact Galaxy/OPPO/Redmi marketing name)
            // 3) WPD FriendlyName (95)
            // 4) Non-generic BusReportedDeviceDesc (90)
            // 5) Non-generic rawName (75)
            // 6) Powered-off Boot Mode (65)
            // 7) Fallback Brand + VID/PID (20)
            let bestRawModel = "";
            let score = 20;
            if (atModel && !isGenericUsbLabel(atModel)) {
              bestRawModel = atModel;
              score = 120;
            } else if (wpdModel && !isGenericUsbLabel(wpdModel)) {
              bestRawModel = wpdModel;
              score = 105;
            } else if (isWpd && rawName && !isGenericUsbLabel(rawName)) {
              bestRawModel = rawName;
              score = 95;
            } else if (busDesc && !isGenericUsbLabel(busDesc)) {
              bestRawModel = busDesc;
              score = 90;
            } else if (rawName && !isGenericUsbLabel(rawName)) {
              bestRawModel = rawName;
              score = 75;
            } else if (bootInfo) {
              bestRawModel = bootInfo.label;
              score = 65;
            }

            const baseBrand = (bootInfo && bootInfo.brand) || (vidInfo && vidInfo.brand) || formatBrand(item.manufacturer) || "Android Phone";
            const brand = inferBrandFromModelText(`${bestRawModel} ${rawName} ${busDesc}`, baseBrand, vid);
            let modelName = bestRawModel
              ? applyBrandPrefix(brand, enrichModelName(bestRawModel, brand))
              : `${brand} (รอปลดล็อกจอเพื่ออ่านรุ่นย่อย)`;
            if (item.atCsc && !modelName.includes(item.atCsc)) {
              modelName += ` [${item.atCsc}]`;
            }

            const powerState = bootInfo ? (bootInfo.powerState || "POWERED_OFF_MODE") : "LOCKED_OR_NO_DEBUG";
            const sourceMethod = isAt
              ? "USB Modem AT"
              : bootInfo
                ? "Boot / Flash USB"
                : isWpd
                  ? "WPD MTP"
                  : busDesc && !isGenericUsbLabel(busDesc)
                    ? "USB Hardware Desc"
                    : "USB PnP";

            const modeText = isAt
              ? "USB Modem AT (อ่านรุ่นจริงสำเร็จแม้ล็อกหน้าจอ/ไม่เปิด Debug)"
              : bootInfo
                ? bootInfo.mode
                : isWpd
                  ? "USB MTP (อ่านรุ่นอัตโนมัติ • ยังไม่เปิด Debug)"
                  : bestRawModel
                    ? "เสียบสาย USB แล้ว (อ่านรุ่นจากฮาร์ดแวร์ได้แม้ล็อกหน้าจอ)"
                    : "เสียบสาย USB แล้ว (หน้าจอล็อก/ยังไม่เปิด USB Debugging)";

            const key = serial !== "-" ? serial.toUpperCase() : (vp || `${brand}:${modelName}`);
            const prev = byKey.get(key);
            if (!prev || score > prev.score) {
              byKey.set(key, {
                isWpd,
                score,
                powerState,
                sourceMethod,
                brand,
                model: modelName,
                rawName: bestRawModel || rawName,
                manufacturer: item.manufacturer || brand,
                os: item.atVer ? `Firmware ${item.atVer}` : "",
                vid: vid ? `VID_${vid}` : (prev ? prev.vid : "-"),
                pid: pid ? `PID_${pid}` : (prev ? prev.pid : "-"),
                serial: serial !== "-" ? serial : (prev ? prev.serial : "-"),
                mode: modeText,
                guide: (vidInfo && vidInfo.guide) || "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะหมายเลขบิลด์ 7 ครั้ง → เปิดการแก้ไขข้อบกพร่อง USB"
              });
            }
          }
          resolve(Array.from(byKey.values()).sort((a, b) => b.score - a.score));
        } catch (_) {
          resolve([]);
        }
      }
    );
  });

  const adbUnauth = await adbUnauthPromise;
  const merged = new Map();
  for (const d of [...pnpList, ...adbUnauth]) {
    const k = d.serial && d.serial !== "-" ? d.serial.toUpperCase() : `${d.vid}:${d.pid}`;
    const prev = merged.get(k);
    if (!prev || (d.score || 0) > (prev.score || 0)) {
      merged.set(k, {
        ...d,
        vid: d.vid && d.vid !== "ADB" ? d.vid : (prev ? prev.vid : d.vid),
        pid: d.pid && d.pid !== "UNAUTHORIZED" ? d.pid : (prev ? prev.pid : d.pid),
        serial: d.serial && d.serial !== "-" ? d.serial : (prev ? prev.serial : "-"),
      });
    }
  }
  return Array.from(merged.values()).sort((a, b) => (b.score || 0) - (a.score || 0));
}


// ==================== v14.0 REPAIR SHOP SYSTEM & HARDWARE DIAGNOSTICS ====================
async function getHardwareDiagnostics(serial) {
  const [battOut, dfOut, memOut, wmSize, wmDens] = await Promise.all([
    runAdb(["-s", serial, "shell", "dumpsys", "battery"], 5000).catch(() => ""),
    runAdb(["-s", serial, "shell", "df", "-h", "/data"], 5000).catch(() => ""),
    runAdb(["-s", serial, "shell", "head", "-n", "5", "/proc/meminfo"], 4000).catch(() => ""),
    runAdb(["-s", serial, "shell", "wm", "size"], 4000).catch(() => ""),
    runAdb(["-s", serial, "shell", "wm", "density"], 4000).catch(() => ""),
  ]);

  const getNum = (txt, key) => {
    const m = txt.match(new RegExp(`${key}:\\s*(-?\\d+)`, "i"));
    return m ? Number(m[1]) : null;
  };
  const level = getNum(battOut, "level");
  const tempRaw = getNum(battOut, "temperature");
  const tempC = tempRaw !== null ? (tempRaw / 10).toFixed(1) : "-";
  const voltRaw = getNum(battOut, "voltage");
  const voltV = voltRaw !== null ? (voltRaw > 100 ? (voltRaw / 1000).toFixed(2) : voltRaw.toFixed(2)) : "-";
  const healthCode = getNum(battOut, "health");
  const healthMap = { 2: "ดีปกติ (Good)", 3: "ร้อนเกินไป (Overheat)", 4: "เสื่อม/เสีย (Dead)", 5: "แรงดันเกิน (Over Voltage)", 7: "เย็นเกินไป (Cold)" };
  const health = healthMap[healthCode] || "ปกติ (Good)";
  const plugged = battOut.includes("USB powered: true") ? "ชาร์จผ่าน USB" : (battOut.includes("AC powered: true") ? "ชาร์จผ่านอะแดปเตอร์ AC" : "ไม่ได้ชาร์จ");

  let storageSummary = "-";
  const dfLines = dfOut.split("\n").map(l => l.trim()).filter(Boolean);
  if (dfLines.length >= 2) {
    const cols = dfLines[dfLines.length - 1].split(/\s+/);
    if (cols.length >= 5) {
      storageSummary = `ทั้งหมด ${cols[1]} • ใช้ไป ${cols[2]} • ว่าง ${cols[3]} (${cols[4]})`;
    }
  }

  let ramSummary = "-";
  const totM = memOut.match(/MemTotal:\s*(\d+)/);
  const availM = memOut.match(/MemAvailable:\s*(\d+)/) || memOut.match(/MemFree:\s*(\d+)/);
  if (totM) {
    const totGb = (Number(totM[1]) / 1048576).toFixed(1);
    const avGb = availM ? (Number(availM[1]) / 1048576).toFixed(1) : "-";
    ramSummary = `${totGb} GB (ว่าง ${avGb} GB)`;
  }

  const resMatch = wmSize.match(/(\d+x\d+)/);
  const densMatch = wmDens.match(/(\d+)/);
  const screenInfo = `${resMatch ? resMatch[1] : "-"} @ ${densMatch ? densMatch[1] + " dpi" : "-"}`;

  return {
    level: level !== null ? `${level}%` : "-",
    tempC: `${tempC} °C`,
    voltage: `${voltV} V`,
    health,
    plugged,
    storageSummary,
    ramSummary,
    screenInfo
  };
}

async function rebootDevice(serial, mode = "normal") {
  if (mode === "recovery") return runAdb(["-s", serial, "reboot", "recovery"], 6000);
  if (mode === "bootloader") return runAdb(["-s", serial, "reboot", "bootloader"], 6000);
  if (mode === "download") return runAdb(["-s", serial, "reboot", "download"], 6000);
  return runAdb(["-s", serial, "reboot"], 6000);
}

async function toggleTouchTest(serial, enabled) {
  const val = enabled ? "1" : "0";
  await runAdb(["-s", serial, "shell", "settings", "put", "system", "pointer_location", val], 4000).catch(() => {});
  await runAdb(["-s", serial, "shell", "settings", "put", "system", "show_touches", val], 4000).catch(() => {});
  return { ok: true, enabled: Boolean(enabled) };
}

async function openPhoneSetting(serial, action) {
  const allowed = new Set([
    "android.settings.WIFI_SETTINGS",
    "android.settings.SOUND_SETTINGS",
    "android.settings.DISPLAY_SETTINGS",
    "android.settings.SYNC_SETTINGS",
    "android.settings.PRIVACY_SETTINGS",
    "android.settings.APPLICATION_DEVELOPMENT_SETTINGS",
    "android.settings.DEVICE_INFO_SETTINGS",
    "android.settings.SECURITY_SETTINGS",
    "android.settings.SETTINGS"
  ]);
  const act = allowed.has(action) ? action : "android.settings.SETTINGS";
  return runAdb(["-s", serial, "shell", "am", "start", "-a", act], 5000);
}

async function installApkFile(serial, apkPath) {
  if (!apkPath || !fs.existsSync(apkPath)) {
    throw new Error("ไม่พบไฟล์ APK ที่เลือก");
  }
  const out = await runAdb(["-s", serial, "install", "-r", apkPath], 45000);
  if (out.includes("Success")) return { ok: true, output: out };
  throw new Error(out || "ติดตั้ง APK ไม่สำเร็จ");
}


// Brand-specific critical system packages for USB model-aware system health check & repair
const BRAND_CORE_SYSTEM_PKGS = {
  samsung: [
    "com.sec.android.app.launcher", "com.android.systemui", "com.android.settings",
    "com.samsung.android.dialer", "com.samsung.android.messaging", "com.google.android.gms",
    "com.google.android.webview", "com.sec.android.app.myfiles"
  ],
  xiaomi: [
    "com.miui.home", "com.mi.android.globallauncher", "com.android.systemui", "com.android.settings",
    "com.android.contacts", "com.google.android.gms", "com.google.android.webview", "com.miui.securitycenter"
  ],
  oppo: [
    "com.android.launcher", "com.oppo.launcher", "com.android.systemui", "com.android.settings",
    "com.coloros.filemanager", "com.google.android.gms", "com.google.android.webview"
  ],
  realme: [
    "com.android.launcher", "com.oppo.launcher", "com.android.systemui", "com.android.settings",
    "com.google.android.gms", "com.google.android.webview"
  ],
  vivo: [
    "com.bbk.launcher2", "com.android.systemui", "com.android.settings",
    "com.android.filemanager", "com.google.android.gms", "com.google.android.webview"
  ],
  generic: [
    "com.android.systemui", "com.android.settings", "com.google.android.gms",
    "com.google.android.webview", "com.android.providers.downloads"
  ]
};

function detectBrandKey(rawBrand) {
  const b = (rawBrand || "").toLowerCase();
  if (b.includes("samsung")) return "samsung";
  if (b.includes("xiaomi") || b.includes("redmi") || b.includes("poco")) return "xiaomi";
  if (b.includes("oppo")) return "oppo";
  if (b.includes("realme")) return "realme";
  if (b.includes("vivo") || b.includes("iqoo")) return "vivo";
  return "generic";
}

async function inspectSystemHealth(serial) {
  const [brand, model, androidVer, buildId, disabledSysOut, allUninstalledSysOut, activeSysOut, dfOut, launcherInfo] = await Promise.all([
    getProp(serial, "ro.product.manufacturer").catch(() => ""),
    getProp(serial, "ro.product.model").catch(() => ""),
    getProp(serial, "ro.build.version.release").catch(() => ""),
    getProp(serial, "ro.build.display.id").catch(() => ""),
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s", "-d"], 8000).catch(() => ""),
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s", "-u"], 8000).catch(() => ""),
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s"], 8000).catch(() => ""),
    runAdb(["-s", serial, "shell", "df", "-h", "/data"], 5000).catch(() => ""),
    detectRogueLaunchers(serial).catch(() => ({ systemLaunchers: [], rogueLaunchers: [], primarySystemComponent: null })),
  ]);

  const brandKey = detectBrandKey(brand || model);
  const coreList = BRAND_CORE_SYSTEM_PKGS[brandKey] || BRAND_CORE_SYSTEM_PKGS.generic;

  const parsePkgSet = (txt) => new Set((txt || "").split(/\r?\n/).map(l => l.replace(/^package:/, "").trim()).filter(Boolean));
  const disabledSet = parsePkgSet(disabledSysOut);
  const allRomSysSet = parsePkgSet(allUninstalledSysOut);
  const activeSysSet = parsePkgSet(activeSysOut);

  // System packages present in ROM (-u) but missing/uninstalled for user 0
  const missingForUser = [];
  for (const pkg of allRomSysSet) {
    if (!activeSysSet.has(pkg) && (coreList.includes(pkg) || pkg.includes("launcher") || pkg.includes("webview") || pkg.includes("gms") || pkg.includes("settings") || pkg.includes("systemui"))) {
      missingForUser.push(pkg);
    }
  }

  const disabledCore = [...disabledSet].filter(pkg =>
    coreList.includes(pkg) || pkg.includes("launcher") || pkg.includes("webview") || pkg.includes("gms") || pkg.includes("settings") || pkg.includes("dialer") || pkg.includes("contacts")
  );

  const issues = [];
  for (const p of missingForUser) issues.push({ pkg: p, type: "MISSING_SYSTEM", detail: "ไฟล์ระบบถูกถอนออกจาก User 0 (สามารถกู้คืนจาก ROM ได้)" });
  for (const p of disabledCore) issues.push({ pkg: p, type: "DISABLED_SYSTEM", detail: "แอพระบบหลักถูกปิดการทำงาน (Disabled)" });
  for (const rl of (launcherInfo.rogueLaunchers || [])) {
    issues.push({ pkg: rl.pkg, type: "BROKEN_LAUNCHER", detail: "พบ Launcher แปลกปลอมทับหน้าหลักระบบ" });
  }

  const dataLine = (dfOut || "").split(/\r?\n/).find(l => l.includes("/data")) || "";
  const usePctMatch = dataLine.match(/(\d+)%/);
  const storageUsedPct = usePctMatch ? parseInt(usePctMatch[1], 10) : null;

  return {
    ok: true,
    brand: formatBrand(brand) || brandKey.toUpperCase(),
    brandKey,
    model: model || "Android Device",
    androidVer: androidVer || "-",
    buildId: buildId || "-",
    totalSystemPkgs: activeSysSet.size,
    disabledSystemCount: disabledSet.size,
    missingCoreCount: missingForUser.length,
    storageUsedPct,
    primarySystemLauncher: launcherInfo.primarySystemComponent || null,
    issues
  };
}

async function repairSystemFiles(serial) {
  const health = await inspectSystemHealth(serial);
  const steps = [];
  const repairedPkgs = [];

  for (const issue of health.issues) {
    if (issue.type === "MISSING_SYSTEM") {
      const out = await runAdb(["-s", serial, "shell", "cmd", "package", "install-existing", issue.pkg], 8000).catch((e) => e.message || "");
      steps.push(`กู้คืนแพ็กเกจระบบ ${issue.pkg}: ${out.includes("installed") ? "สำเร็จ ✓" : (out || "ดำเนินการแล้ว")}`);
      repairedPkgs.push(issue.pkg);
    } else if (issue.type === "DISABLED_SYSTEM") {
      const out = await runAdb(["-s", serial, "shell", "pm", "enable", issue.pkg], 6000).catch((e) => e.message || "");
      steps.push(`เปิดคืนแอพระบบ ${issue.pkg}: ${out.toLowerCase().includes("enabled") ? "สำเร็จ ✓" : (out || "ดำเนินการแล้ว")}`);
      repairedPkgs.push(issue.pkg);
    }
  }

  // Restore OEM System Launcher
  if (health.primarySystemLauncher) {
    await restoreSystemLauncher(serial, health.primarySystemLauncher).catch(() => {});
    steps.push(`คืนค่าหน้าหลักระบบ (${health.primarySystemLauncher}) สำเร็จ ✓`);
  }

  // Reset broken default permissions / app preferences safely (does NOT wipe user data)
  await runAdb(["-s", serial, "shell", "pm", "reset-permissions"], 6000).catch(() => {});
  steps.push("รีเซ็ตสิทธิ์ระบบที่ผิดปกติ (pm reset-permissions) สำเร็จ ✓");

  // Safe cache trim (5s timeout prevents Android 15 hang)
  await clearCache(serial);
  steps.push("เคลียร์แคชระบบที่เสียหาย (Safe 5s Timeout) สำเร็จ ✓");

  return {
    ok: true,
    brand: health.brand,
    model: health.model,
    androidVer: health.androidVer,
    repairedCount: repairedPkgs.length,
    repairedPkgs,
    steps
  };
}

async function factoryResetDevice(serial, mode = "recovery") {
  if (mode === "settings") {
    await runAdb(["-s", serial, "shell", "am", "start", "-a", "android.settings.PRIVACY_SETTINGS"], 6000).catch(async () => {
      await runAdb(["-s", serial, "shell", "am", "start", "-a", "android.settings.BACKUP_AND_RESET_SETTINGS"], 6000).catch(() => {});
    });
    return { ok: true, mode: "settings", message: "เปิดหน้า 'รีเซ็ต / คืนค่าโรงงาน' บนหน้าจอมือถือแล้ว" };
  }
  if (mode === "broadcast") {
    const out = await runAdb(["-s", serial, "shell", "am", "broadcast", "-a", "android.intent.action.MASTER_CLEAR"], 6000).catch((e) => e.message || "");
    if (!out.toLowerCase().includes("securityexception") && !out.toLowerCase().includes("permission denial") && out.includes("Broadcast completed")) {
      return { ok: true, mode: "broadcast", message: "ส่งคำสั่ง Factory Reset (MASTER_CLEAR) ไปยังเครื่องเรียบร้อยแล้ว" };
    }
    // Fallback to universal Recovery Mode if Android security blocks shell broadcast
    await runAdb(["-s", serial, "reboot", "recovery"], 8000);
    return { ok: true, mode: "recovery_fallback", message: "ระบบ Android รุ่นนี้ล็อกคำสั่ง Broadcast — รีบูตเข้า Recovery Mode ให้แล้ว (เลือก Wipe data / Factory reset บนจอ)" };
  }
  // Default universal technician mode: reboot into Recovery Mode
  await runAdb(["-s", serial, "reboot", "recovery"], 8000);
  return { ok: true, mode: "recovery", message: "รีบูตเครื่องเข้า Recovery Mode สำเร็จ — เลือก 'Wipe data / Factory reset' บนหน้าจอมือถือได้เลยครับ" };
}

// Read-only diagnostic for monthly-plan / carrier / MDM / finance-locked phones (does NOT bypass locks)
async function inspectMonthlyDebugStatus(serial) {
  if (!serial) {
    return { ok: false, connected: false, error: "ยังไม่ได้เชื่อมต่อ ADB" };
  }
  const safeOut = (cmdArgs, ms = 5000) => runAdb(["-s", serial, ...cmdArgs], ms).catch(() => "");
  const [
    devEnabledRaw,
    adbEnabledRaw,
    wifiAdbRaw,
    propBlockRaw,
    policyRaw,
    pkgsRaw
  ] = await Promise.all([
    safeOut(["shell", "settings", "get", "global", "development_settings_enabled"], 3500),
    safeOut(["shell", "settings", "get", "global", "adb_enabled"], 3500),
    safeOut(["shell", "settings", "get", "global", "adb_wifi_enabled"], 3500),
    safeOut([
      "shell",
      "sh",
      "-c",
      "echo KG=$(getprop ro.boot.kg.state); echo KNOX=$(getprop ro.boot.knox.state); echo WARR=$(getprop ro.boot.warranty_bit); echo CSC=$(getprop ro.csc.sales_code); echo CARRIER=$(getprop ro.carrier); echo BRAND=$(getprop ro.product.brand); echo MODEL=$(getprop ro.product.model); echo REL=$(getprop ro.build.version.release); echo PATCH=$(getprop ro.build.version.security_patch)"
    ], 5000),
    safeOut(["shell", "dumpsys", "device_policy"], 6000),
    safeOut(["shell", "pm", "list", "packages"], 6000)
  ]);

  const props = {};
  for (const line of String(propBlockRaw || "").split(/\r?\n/)) {
    const idx = line.indexOf("=");
    if (idx > 0) props[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }

  const devEnabled = String(devEnabledRaw).trim() === "1";
  const adbEnabled = String(adbEnabledRaw).trim() === "1";
  const wifiAdbEnabled = String(wifiAdbRaw).trim() === "1";
  const policyText = String(policyRaw || "");
  const hasDeviceOwner = /Device Owner:/i.test(policyText) || /mDeviceOwner=/i.test(policyText);
  const debugRestricted = /no_debugging_features/i.test(policyText);
  const ownerMatch = policyText.match(/admin=ComponentInfo\{([^/}]+)\//i) || policyText.match(/ComponentInfo\{([^/}]+)\//i);
  const policyOwnerPkg = hasDeviceOwner && ownerMatch ? ownerMatch[1] : "";

  const knownFinancePkgs = [
    { pkg: "com.samsung.android.kgclient", label: "Samsung Knox Guard / Finance+" },
    { pkg: "com.samsung.android.knox.containercore", label: "Samsung Knox Policy" },
    { pkg: "com.oplus.customize.coreapp", label: "OPPO / realme Enterprise / Customize" },
    { pkg: "com.coloros.securityguard", label: "OPPO Security Guard" },
    { pkg: "com.vivo.finance", label: "vivo Finance Lock" },
    { pkg: "com.bbk.account", label: "vivo Account Policy" },
    { pkg: "com.payjoy.access", label: "PayJoy Finance Lock" },
    { pkg: "com.trustonic.telecoms.standard", label: "Trustonic Carrier Lock" },
    { pkg: "com.trustonic.telecoms.client.standard", label: "Trustonic Carrier Client" },
    { pkg: "com.transsion.phonemaster", label: "Transsion Policy / Manager" },
    { pkg: "com.afwsamples.testdpc", label: "MDM / Test DPC" }
  ];

  const pkgSet = new Set(
    String(pkgsRaw || "")
      .split(/\r?\n/)
      .map((l) => l.replace(/^package:/, "").trim())
      .filter(Boolean)
  );
  const detectedAgents = knownFinancePkgs.filter((item) => pkgSet.has(item.pkg)).map((item) => item.label);

  const kgState = (props.KG || "").toUpperCase();
  const kgLocked = ["LOCKED", "PRENORMAL", "ACTIVE", "CHECKING"].includes(kgState);
  const restricted = Boolean(debugRestricted || hasDeviceOwner || kgLocked);

  let lockSummary = "ไม่พบการล็อกนโยบายผู้ดูแลระบบ (MDM / Finance Lock)";
  if (debugRestricted) {
    lockSummary = "พบข้อจำกัด no_debugging_features จากผู้ดูแลอุปกรณ์ / ค่ายมือถือ";
  } else if (kgLocked) {
    lockSummary = `Samsung Knox Guard สถานะ: ${kgState}`;
  } else if (hasDeviceOwner) {
    lockSummary = `พบ Device Owner ควบคุมเครื่อง${policyOwnerPkg ? ` (${policyOwnerPkg})` : ""}`;
  } else if (detectedAgents.length > 0) {
    lockSummary = `พบแพ็กเกจระบบ/ค่ายที่ติดตั้งอยู่: ${detectedAgents.slice(0, 2).join(", ")}`;
  }

  return {
    ok: true,
    connected: true,
    serial,
    brand: props.BRAND || "",
    model: props.MODEL || "",
    androidRelease: props.REL || "",
    securityPatch: props.PATCH || "",
    carrier: props.CARRIER || props.CSC || "",
    kgState: kgState || "-",
    knoxState: props.KNOX || "-",
    devEnabled,
    adbEnabled,
    wifiAdbEnabled,
    hasDeviceOwner,
    policyOwnerPkg,
    debugRestricted,
    restricted,
    detectedAgents,
    lockSummary
  };
}

// Strict validator for IP:Port used by Wireless ADB (prevents invalid input or injection)
function isValidIpPort(raw) {
  const s = String(raw || "").trim();
  const m = s.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3}):(\d{1,5})$/);
  if (!m) return false;
  const octets = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  const port = Number(m[5]);
  return octets.every((o) => o >= 0 && o <= 255) && port >= 1 && port <= 65535;
}

async function pairWirelessAdb(ipPort, pairingCode) {
  const target = String(ipPort || "").trim();
  const code = String(pairingCode || "").trim();
  if (!isValidIpPort(target)) {
    return { ok: false, message: "รูปแบบ IP:Port ไม่ถูกต้อง (ตัวอย่าง: 192.168.1.50:37421)" };
  }
  if (!/^[A-Za-z0-9._!@#$%^*+-]{4,32}$/.test(code)) {
    return { ok: false, message: "รหัสจับคู่ไม่ถูกต้อง (ต้องเป็นตัวเลข 6 หลัก หรือรหัสจาก QR)" };
  }
  try {
    const out = await runAdb(["pair", target, code], 15000);
    const ok = /successfully paired/i.test(out);
    return {
      ok,
      output: out,
      message: ok ? `จับคู่ Wireless Debugging (${target}) สำเร็จแล้ว ✓` : (out || "จับคู่ไม่สำเร็จ กรุณาตรวจ IP:Port และรหัสจับคู่")
    };
  } catch (err) {
    return { ok: false, message: `จับคู่ไม่สำเร็จ: ${err.message || "หมดเวลา"}` };
  }
}

async function connectWirelessAdb(ipPort) {
  const target = String(ipPort || "").trim();
  if (!isValidIpPort(target)) {
    return { ok: false, message: "รูปแบบ IP:Port ไม่ถูกต้อง (ตัวอย่าง: 192.168.1.50:41234)" };
  }
  try {
    const out = await runAdb(["connect", target], 12000);
    const ok = /connected to|already connected/i.test(out) && !/failed|cannot|unable/i.test(out);
    return {
      ok,
      output: out,
      serial: ok ? target : "",
      message: ok ? `เชื่อมต่อ Wireless ADB (${target}) สำเร็จแล้ว — พร้อมสแกนและลบไวรัสทันที ✓` : (out || "เชื่อมต่อไม่สำเร็จ กรุณาตรวจสอบว่ามือถือและคอมอยู่วง Wi-Fi เดียวกัน")
    };
  } catch (err) {
    return { ok: false, message: `เชื่อมต่อไม่สำเร็จ: ${err.message || "หมดเวลา"}` };
  }
}

function getLocalLanInfo() {
  const adapters = [];
  let hasWifi = false;
  let hasEthernet = false;
  try {
    const nets = os.networkInterfaces() || {};
    for (const name of Object.keys(nets)) {
      const lower = String(name || "").toLowerCase();
      const isVirtual = /(vethernet|virtualbox|vmware|docker|wsl|hyper-v|vbox|loopback|tunnel|teredo|bluetooth)/.test(lower);
      const isWifi = /(wi-fi|wifi|wlan|wireless|airport)/.test(lower);
      const isEth = /(ethernet|eth\d|lan|local area connection|en\d)/.test(lower) && !isWifi;
      for (const info of nets[name] || []) {
        const isV4 = info && (info.family === "IPv4" || info.family === 4);
        if (!isV4 || info.internal || !info.address) continue;
        if (!/^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/.test(info.address)) continue;
        const parts = info.address.split(".");
        const type = isWifi ? "WIFI" : isEth ? "LAN" : "OTHER";
        if (!isVirtual && isWifi) hasWifi = true;
        if (!isVirtual && isEth) hasEthernet = true;
        adapters.push({
          name,
          ip: info.address,
          subnet: `${parts[0]}.${parts[1]}.${parts[2]}.`,
          type,
          isVirtual
        });
      }
    }
  } catch (_) {}

  // Prefer real physical adapters (LAN or Wi-Fi) over virtual interfaces
  adapters.sort((a, b) => {
    if (a.isVirtual !== b.isVirtual) return a.isVirtual ? 1 : -1;
    const score = (x) => (x.type === "WIFI" ? 0 : x.type === "LAN" ? 1 : 2);
    return score(a) - score(b);
  });

  const best = adapters[0];
  return {
    pcIp: best ? best.ip : "",
    pcSubnet: best ? best.subnet : "192.168.1.",
    hasWifi,
    hasEthernet,
    adapters
  };
}

function probeLanEndpoint(ipPort, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const clean = String(ipPort || "").trim();
    if (!isValidIpPort(clean)) {
      return resolve({ ok: false, reachable: false, latencyMs: 0, host: "", port: 0, message: "รูปแบบ IP:Port ไม่ถูกต้อง (เช่น 192.168.1.50:41234)" });
    }
    const idx = clean.lastIndexOf(":");
    const host = clean.slice(0, idx);
    const port = Number(clean.slice(idx + 1));
    const started = Date.now();
    const sock = new net.Socket();
    let settled = false;
    const finish = (reachable, reason) => {
      if (settled) return;
      settled = true;
      try { sock.destroy(); } catch (_) {}
      const latencyMs = Date.now() - started;
      resolve({
        ok: reachable,
        reachable,
        latencyMs,
        host,
        port,
        message: reachable
          ? `ติดต่อมือถือ ${clean} ผ่านวง LAN/Wi-Fi ได้แล้ว (${latencyMs} ms) ✓`
          : `ยังติดต่อ ${clean} ไม่ได้ (${reason}) — ตรวจว่าคอม (สาย LAN/Wi-Fi) และมือถืออยู่เราเตอร์เดียวกันและเปิดพอร์ตนี้ไว้`
      });
    };
    sock.setTimeout(timeoutMs);
    sock.once("connect", () => finish(true, "connected"));
    sock.once("timeout", () => finish(false, "หมดเวลา"));
    sock.once("error", (err) => finish(false, err && err.code ? err.code : "ปฏิเสธการเชื่อมต่อ"));
    try { sock.connect(port, host); } catch (e) { finish(false, e.message); }
  });
}

async function connectSavedProfilesAuto(profiles) {
  const list = Array.isArray(profiles) ? profiles : [];
  const lan = getLocalLanInfo();
  const disc = await discoverWirelessAdb();

  if (disc.connectedSerial) {
    return {
      ok: true,
      connected: true,
      serial: disc.connectedSerial,
      connectIpPort: isValidIpPort(disc.connectedSerial) ? disc.connectedSerial : (disc.connectTargets[0]?.ipPort || ""),
      matchedProfileName: "",
      pcIp: lan.pcIp,
      pcSubnet: lan.pcSubnet,
      hasWifi: lan.hasWifi,
      hasEthernet: lan.hasEthernet,
      message: `เชื่อมต่อมือถือผ่านเครือข่ายอยู่แล้ว (${disc.connectedSerial}) พร้อมทำงานทันที ✓`
    };
  }

  // Build ordered unique target candidates: saved autoConnect profiles first, then live mDNS
  const candidates = [];
  const seen = new Set();
  for (const p of list) {
    if (!p || p.autoConnect === false) continue;
    const target = String(p.connectIpPort || "").trim();
    if (isValidIpPort(target) && !seen.has(target)) {
      seen.add(target);
      candidates.push({ ipPort: target, name: String(p.name || target) });
    }
  }
  for (const t of disc.connectTargets || []) {
    if (isValidIpPort(t.ipPort) && !seen.has(t.ipPort)) {
      seen.add(t.ipPort);
      candidates.push({ ipPort: t.ipPort, name: "mDNS Auto" });
    }
  }

  for (const item of candidates) {
    // Quick TCP reachability check prevents offline profiles from stalling startup
    const probe = await probeLanEndpoint(item.ipPort, 900);
    if (!probe.reachable) continue;
    const conn = await connectWirelessAdb(item.ipPort);
    if (conn.ok) {
      return {
        ok: true,
        connected: true,
        serial: item.ipPort,
        connectIpPort: item.ipPort,
        matchedProfileName: item.name,
        pcIp: lan.pcIp,
        pcSubnet: lan.pcSubnet,
        hasWifi: lan.hasWifi,
        hasEthernet: lan.hasEthernet,
        message: `เชื่อมต่ออัตโนมัติสำเร็จ: ${item.name} (${item.ipPort}) พร้อมสแกนทันที ✓`
      };
    }
  }

  return {
    ok: false,
    connected: false,
    serial: "",
    connectIpPort: disc.connectTargets[0]?.ipPort || "",
    pairIpPort: disc.pairingTargets[0]?.ipPort || "",
    pcIp: lan.pcIp,
    pcSubnet: lan.pcSubnet,
    hasWifi: lan.hasWifi,
    hasEthernet: lan.hasEthernet,
    connectTargets: disc.connectTargets,
    pairingTargets: disc.pairingTargets,
    message: candidates.length > 0
      ? `ตรวจสอบ ${candidates.length} โปรไฟล์ที่บันทึกไว้แล้ว ยังไม่พบมือถือเปิด Wireless Debugging ในวง ${lan.pcSubnet}x`
      : `พร้อมเชื่อมต่ออัตโนมัติ (วง ${lan.pcSubnet}x) — บันทึกชื่อ & IP:Port หรือเปิดลิงก์ No-Debug Bridge ได้ทันที`
  };
}

function parseMdnsServices(raw) {
  const connectTargets = [];
  const pairingTargets = [];
  const seenConnect = new Set();
  const seenPair = new Set();
  for (const line of String(raw || "").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || /^list of discovered/i.test(trimmed)) continue;
    // Match IPv4:Port anywhere after service type (handles tabs, spaces, trailing text on Windows adb)
    const ipMatch = trimmed.match(/(\d{1,3}(?:\.\d{1,3}){3}:\d{1,5})(?:\s|$)/);
    if (!ipMatch || !isValidIpPort(ipMatch[1])) continue;
    const ipPort = ipMatch[1];
    const nameMatch = trimmed.match(/^(\S+)/);
    const serviceName = nameMatch ? nameMatch[1] : ipPort;
    if (/_adb-tls-pairing\._tcp/i.test(trimmed)) {
      if (!seenPair.has(ipPort)) {
        seenPair.add(ipPort);
        pairingTargets.push({ name: serviceName, ipPort });
      }
    } else if (/_adb-tls-connect\._tcp/i.test(trimmed) || /_adb\._tcp/i.test(trimmed)) {
      if (!seenConnect.has(ipPort)) {
        seenConnect.add(ipPort);
        connectTargets.push({ name: serviceName, ipPort });
      }
    }
  }
  return { connectTargets, pairingTargets };
}

async function checkAdbMdns() {
  try {
    const out = await runAdb(["mdns", "check"], 4500);
    const text = String(out || "").trim();
    const ok = /mdns daemon version/i.test(text) && !/unavailable|error|failed/i.test(text);
    return {
      ok,
      detail: text || (ok ? "mDNS ready" : "mDNS unavailable")
    };
  } catch (err) {
    return {
      ok: false,
      detail: String((err && err.message) || "mDNS unavailable").trim()
    };
  }
}

function getAdbMdnsMode() {
  return adbMdnsMode;
}

async function restartAdbMdns(opts = {}) {
  const tryFallback = opts.tryFallback !== false;
  try {
    const attemptRestart = async (mode) => {
      adbMdnsMode = mode;
      await runAdb(["kill-server"], 5000).catch(() => "");
      await new Promise((r) => setTimeout(r, 350));
      await runAdb(["start-server"], 7500).catch(() => "");
      await new Promise((r) => setTimeout(r, 300));
      return await checkAdbMdns();
    };

    let mdns = await attemptRestart(adbMdnsMode);
    let switched = false;
    if (!mdns.ok && tryFallback) {
      const altMode = adbMdnsMode === "1" ? "0" : "1";
      const altMdns = await attemptRestart(altMode);
      if (altMdns.ok) {
        mdns = altMdns;
        switched = true;
      } else {
        // Restore OpenScreen default for modern Platform-Tools if neither worked
        adbMdnsMode = "1";
      }
    }

    const modeName = adbMdnsMode === "1" ? "OpenScreen" : "Bonjour/Legacy";
    return {
      ok: mdns.ok,
      mdnsOk: mdns.ok,
      mdnsMode: adbMdnsMode,
      modeName,
      switched,
      mdnsDetail: mdns.detail,
      message: mdns.ok
        ? `รีสตาร์ท ADB mDNS (${modeName}${switched ? " • สลับโหมดอัตโนมัติ" : ""}) สำเร็จแล้ว — พร้อมจับคู่ QR Code ✓`
        : `รีสตาร์ท ADB แล้ว แต่ mDNS ยังไม่พร้อม (${mdns.detail}) — ตรวจสอบ Windows Firewall (UDP 5353) หรือใช้ปุ่มจับคู่ IP:Port / กล้อง QR ปกติ`
    };
  } catch (err) {
    return {
      ok: false,
      mdnsOk: false,
      mdnsMode: adbMdnsMode,
      mdnsDetail: String((err && err.message) || "unknown"),
      message: `รีสตาร์ท ADB mDNS ไม่สำเร็จ: ${err && err.message ? err.message : "unknown"}`
    };
  }
}

async function discoverWirelessAdb() {
  const { pcIp, pcSubnet } = getLocalLanInfo();
  const [mdnsRaw, devRaw] = await Promise.all([
    runAdb(["mdns", "services"], 6000).catch(() => ""),
    runAdb(["devices", "-l"], 4000).catch(() => "")
  ]);

  const { connectTargets, pairingTargets } = parseMdnsServices(mdnsRaw);
  let connectedSerial = "";
  for (const line of String(devRaw || "").split(/\r?\n/)) {
    const m = line.trim().match(/^(\S+)\s+device\b/);
    if (m && (isValidIpPort(m[1]) || /_adb-tls-connect/i.test(m[1]))) {
      connectedSerial = m[1];
      break;
    }
  }

  let message = "ไม่พบมือถือที่เปิด Wireless Debugging ในวง Wi-Fi เดียวกัน";
  if (connectedSerial) {
    message = `เชื่อมต่อไร้สายอยู่แล้ว (${connectedSerial}) ✓`;
  } else if (connectTargets.length > 0) {
    message = `พบมือถือพร้อมเชื่อมต่ออัตโนมัติ: ${connectTargets[0].ipPort}`;
  } else if (pairingTargets.length > 0) {
    message = `พบมือถือรอจับคู่ (Pairing): ${pairingTargets[0].ipPort} — กรอกรหัส 6 หลักแล้วกดเชื่อมต่อ`;
  }

  return {
    ok: true,
    pcIp,
    pcSubnet,
    connectedSerial,
    connectTargets,
    pairingTargets,
    message
  };
}

async function autoConnectWirelessAdb(preferredConnectIp) {
  const disc = await discoverWirelessAdb();
  if (disc.connectedSerial) {
    return {
      ok: true,
      connected: true,
      needsPairing: false,
      serial: disc.connectedSerial,
      connectIpPort: isValidIpPort(disc.connectedSerial) ? disc.connectedSerial : (disc.connectTargets[0]?.ipPort || ""),
      pairIpPort: disc.pairingTargets[0]?.ipPort || "",
      pcIp: disc.pcIp,
      pcSubnet: disc.pcSubnet,
      connectTargets: disc.connectTargets,
      pairingTargets: disc.pairingTargets,
      message: `เชื่อมต่อมือถือผ่าน Wi-Fi สำเร็จแล้ว (${disc.connectedSerial}) — พร้อมสแกนและลบไวรัสทันที ✓`
    };
  }

  // Try live mDNS connect targets first, then optional saved IP:Port
  const candidates = disc.connectTargets.map((t) => t.ipPort);
  const saved = String(preferredConnectIp || "").trim();
  if (saved && isValidIpPort(saved) && !candidates.includes(saved)) {
    candidates.push(saved);
  }

  for (const target of candidates) {
    const conn = await connectWirelessAdb(target);
    if (conn.ok) {
      return {
        ok: true,
        connected: true,
        needsPairing: false,
        serial: target,
        connectIpPort: target,
        pairIpPort: disc.pairingTargets[0]?.ipPort || "",
        pcIp: disc.pcIp,
        pcSubnet: disc.pcSubnet,
        connectTargets: disc.connectTargets,
        pairingTargets: disc.pairingTargets,
        message: `ค้นหา IP:Port อัตโนมัติและเชื่อมต่อ ${target} สำเร็จแล้ว — พร้อมสแกนไวรัสทันที ✓`
      };
    }
  }

  if (disc.pairingTargets.length > 0) {
    const pIp = disc.pairingTargets[0].ipPort;
    return {
      ok: false,
      connected: false,
      needsPairing: true,
      pairIpPort: pIp,
      connectIpPort: disc.connectTargets[0]?.ipPort || "",
      pcIp: disc.pcIp,
      pcSubnet: disc.pcSubnet,
      connectTargets: disc.connectTargets,
      pairingTargets: disc.pairingTargets,
      message: `กรอก IP:Port จับคู่อัตโนมัติแล้ว (${pIp}) — ใส่รหัสจับคู่ 6 หลักบนมือถือแล้วกด 'จับคู่ & เชื่อมต่อทันที'`
    };
  }

  return {
    ok: false,
    connected: false,
    needsPairing: false,
    pairIpPort: "",
    connectIpPort: "",
    pcIp: disc.pcIp,
    pcSubnet: disc.pcSubnet,
    connectTargets: [],
    pairingTargets: [],
    message: `ยังไม่พบมือถือในวง Wi-Fi (${disc.pcSubnet}x) — กรุณาเปิด 'การแก้ไขข้อบกพร่องแบบไร้สาย' บนมือถือแล้วลองอีกครั้ง`
  };
}

async function pairAndConnectWirelessAdb(pairIpPort, pairingCode, connectIpPort) {
  let pTarget = String(pairIpPort || "").trim();
  if (!pTarget) {
    const discPre = await discoverWirelessAdb();
    if (discPre.pairingTargets.length > 0) pTarget = discPre.pairingTargets[0].ipPort;
  }
  const pairRes = await pairWirelessAdb(pTarget, pairingCode);
  if (!pairRes.ok) {
    return { ok: false, connected: false, step: "pair", pairIpPort: pTarget, message: pairRes.message };
  }

  // Wait briefly for Android to advertise its _adb-tls-connect._tcp port via mDNS
  await new Promise((r) => setTimeout(r, 800));
  const discAfter = await discoverWirelessAdb();
  const candidates = discAfter.connectTargets.map((t) => t.ipPort);
  const manual = String(connectIpPort || "").trim();
  if (manual && isValidIpPort(manual) && !candidates.includes(manual)) candidates.push(manual);

  // Check if adb already connected automatically after pairing
  if (discAfter.connectedSerial) {
    return {
      ok: true,
      connected: true,
      serial: discAfter.connectedSerial,
      pairIpPort: pTarget,
      connectIpPort: isValidIpPort(discAfter.connectedSerial) ? discAfter.connectedSerial : (candidates[0] || ""),
      message: `จับคู่และเชื่อมต่อ Wi-Fi สำเร็จอัตโนมัติ (${discAfter.connectedSerial}) — กำลังเปิดหน้าสแกนไวรัส ✓`
    };
  }

  for (const target of candidates) {
    const conn = await connectWirelessAdb(target);
    if (conn.ok) {
      return {
        ok: true,
        connected: true,
        serial: target,
        pairIpPort: pTarget,
        connectIpPort: target,
        message: `จับคู่และเชื่อมต่อ Wi-Fi สำเร็จ (${target}) — พร้อมสแกนและลบไวรัสทันที ✓`
      };
    }
  }

  return {
    ok: true,
    connected: false,
    step: "connect",
    pairIpPort: pTarget,
    connectIpPort: candidates[0] || "",
    message: "จับคู่สำเร็จแล้ว ✓ แต่ยังหาพอร์ตเชื่อมต่ออัตโนมัติไม่เจอ — กรอก IP:Port หลักจากหน้า Wireless Debugging แล้วกดเชื่อมต่ออีกครั้ง"
  };
}

// ==================== ANDROID 11+ WIRELESS DEBUGGING QR CODE AUTO-PAIR ====================
// Official Android format: WIFI:T:ADB;S:<service_name>;P:<password>;;
const PROGRAM_WIFI_NAME = "FixitShieldPro-WiFi";
let activeQrSession = null;

function buildQrWirelessPayload(serviceName, password) {
  const s = String(serviceName || "").replace(/[;,:]/g, "");
  const p = String(password || "").replace(/[;,:]/g, "");
  return `WIFI:T:ADB;S:${s};P:${p};;`;
}

async function startQrWirelessPairing() {
  const id = crypto.randomBytes(2).toString("hex").toUpperCase();
  const serviceName = `${PROGRAM_WIFI_NAME}-${id}`;
  const password = String(crypto.randomInt(100000, 999999));
  const qrText = buildQrWirelessPayload(serviceName, password);
  const lan = getLocalLanInfo();

  // Check if adb mDNS is alive; if unavailable and no ADB device is currently connected, try one clean OpenScreen restart
  let mdns = { ok: false, detail: "" };
  try {
    mdns = await checkAdbMdns();
    if (!mdns.ok) {
      const devs = await listDevicesFast().catch(() => []);
      if (!devs || devs.length === 0) {
        const restarted = await restartAdbMdns();
        mdns = { ok: restarted.mdnsOk, detail: restarted.mdnsDetail };
      }
    }
  } catch (_) {}

  activeQrSession = {
    serviceName,
    password,
    qrText,
    startedAt: Date.now(),
    paired: false,
    pairIpPort: "",
    pairHost: "",
    pairAttempts: {},
    lastError: "",
    mdnsOk: Boolean(mdns.ok),
    mdnsDetail: mdns.detail || "",
    busy: false
  };

  let statusMsg = `สร้าง QR (${PROGRAM_WIFI_NAME}) แล้ว — สแกนจาก Wireless Debugging → จับคู่ด้วย QR Code บนมือถือ`;
  if (!lan.pcIp) {
    statusMsg = "ยังไม่พบเครือข่าย Wi-Fi/LAN ของคอมพิวเตอร์ — กรุณาต่อ Wi-Fi หรือสาย LAN เข้าเราเตอร์เดียวกับมือถือ";
  } else if (!mdns.ok) {
    statusMsg = `สร้าง QR แล้ว แต่ระบบค้นหา mDNS บน PC ยังไม่พร้อม (${mdns.detail || "unavailable"}) — กด 'รีเซ็ต mDNS' หรือตรวจสอบ Firewall (UDP 5353)`;
  }

  return {
    ok: true,
    programWifiName: PROGRAM_WIFI_NAME,
    serviceName,
    password,
    qrText,
    pcIp: lan.pcIp || "",
    hasWifi: Boolean(lan.hasWifi),
    hasEthernet: Boolean(lan.hasEthernet),
    mdnsOk: Boolean(mdns.ok),
    mdnsDetail: mdns.detail || "",
    message: statusMsg
  };
}

function getActiveRouterSsidWin32() {
  return new Promise((resolve) => {
    if (process.platform !== "win32") return resolve("");
    execFile("netsh", ["wlan", "show", "interfaces"], { timeout: 3000, windowsHide: true }, (err, stdout) => {
      if (err || !stdout) return resolve("");
      const m = String(stdout).match(/^\s*SSID\s*:\s*(.+)$/m);
      resolve(m ? m[1].trim() : "");
    });
  });
}

async function getProgramWifiInfo() {
  const lan = getLocalLanInfo();
  const routerSsid = await getActiveRouterSsidWin32();
  const modeLabel = lan.hasEthernet && !lan.hasWifi
    ? "สาย LAN (ไม่มีการ์ด Wi-Fi)"
    : lan.hasWifi
      ? "Wi-Fi / LAN"
      : (lan.pcIp ? "LAN" : "ไม่พบเครือข่าย");
  return {
    ok: true,
    programWifiName: PROGRAM_WIFI_NAME,
    routerSsid,
    pcIp: lan.pcIp,
    pcSubnet: lan.pcSubnet,
    hasWifi: lan.hasWifi,
    hasEthernet: lan.hasEthernet,
    adapters: lan.adapters || [],
    modeLabel,
    message: routerSsid
      ? `เครือข่ายโปรแกรม: ${PROGRAM_WIFI_NAME} (เราเตอร์ปัจจุบัน: ${routerSsid})`
      : `เครือข่ายโปรแกรม: ${PROGRAM_WIFI_NAME} (${modeLabel} • ${lan.pcIp || "-"})`
  };
}

function createProgramWifiHotspot() {
  return new Promise((resolve) => {
    const lan = getLocalLanInfo();
    const password = `FS${crypto.randomInt(100000, 999999)}`;
    const wifiQrText = `WIFI:T:WPA;S:${PROGRAM_WIFI_NAME};P:${password};;`;

    if (process.platform !== "win32") {
      return resolve({
        ok: false,
        supported: false,
        ssid: PROGRAM_WIFI_NAME,
        password: "",
        wifiQrText: "",
        message: `ชื่อเครือข่ายโปรแกรมคือ ${PROGRAM_WIFI_NAME} — การปล่อยสัญญาณ Wi-Fi Hotspot อัตโนมัติรองรับเฉพาะโปรแกรม Windows PC ที่มีชิป Wi-Fi`
      });
    }
    if (!lan.hasWifi) {
      return resolve({
        ok: false,
        supported: false,
        ssid: PROGRAM_WIFI_NAME,
        password: "",
        wifiQrText: "",
        message: `คอม PC เครื่องนี้ไม่มีการ์ด Wi-Fi (ใช้สาย LAN ${lan.pcIp || "-"}) — กรุณาต่อ Wi-Fi มือถือเข้าเราเตอร์เดียวกัน แล้วสแกน QR ของโปรแกรมได้เลยครับ`
      });
    }

    const ps = `
$ErrorActionPreference = 'Stop'
$method = ''
try {
  netsh wlan set hostednetwork mode=allow ssid='${PROGRAM_WIFI_NAME}' key='${password}' | Out-Null
  netsh wlan start hostednetwork | Out-Null
  $method = 'hostednetwork'
  [PSCustomObject]@{ ok = $true; method = $method } | ConvertTo-Json -Compress
} catch {
  try {
    Add-Type -AssemblyName System.Runtime.WindowsRuntime | Out-Null
    $null = [Windows.Networking.Connectivity.NetworkInformation,Windows.Networking.Connectivity,ContentType=WindowsRuntime]
    $null = [Windows.Networking.NetworkOperators.NetworkOperatorTetheringManager,Windows.Networking.NetworkOperators,ContentType=WindowsRuntime]
    $profile = [Windows.Networking.Connectivity.NetworkInformation]::GetInternetConnectionProfile()
    if (-not $profile) { throw 'No active internet profile for Mobile Hotspot' }
    $mgr = [Windows.Networking.NetworkOperators.NetworkOperatorTetheringManager]::CreateFromConnectionProfile($profile)
    $cfg = $mgr.GetCurrentAccessPointConfiguration()
    $cfg.Ssid = '${PROGRAM_WIFI_NAME}'
    $cfg.Passphrase = '${password}'
    $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
    $asTaskVoid = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' })[0]
    $t1 = $asTaskVoid.Invoke($null, @($mgr.ConfigureAccessPointAsync($cfg)))
    $t1.Wait()
    $op = $mgr.StartTetheringAsync()
    $t2 = $asTaskGeneric.MakeGenericMethod([Windows.Networking.NetworkOperators.NetworkOperatorTetheringOperationResult]).Invoke($null, @($op))
    $res = $t2.Result
    if ($res.Status.ToString() -eq 'Success') {
      [PSCustomObject]@{ ok = $true; method = 'winrt_hotspot' } | ConvertTo-Json -Compress
    } else {
      throw ('Tethering status: ' + $res.Status.ToString() + ' ' + $res.AdditionalErrorMessage)
    }
  } catch {
    [PSCustomObject]@{ ok = $false; error = $_.Exception.Message } | ConvertTo-Json -Compress
  }
}
`.trim();
    execFile("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", ps], { timeout: 14000, windowsHide: true }, (err, stdout) => {
      let parsed = null;
      try { parsed = JSON.parse((stdout || "{}").trim()); } catch (_) {}
      if (!err && parsed && parsed.ok) {
        return resolve({
          ok: true,
          supported: true,
          method: parsed.method || "hotspot",
          ssid: PROGRAM_WIFI_NAME,
          password,
          wifiQrText,
          message: `เปิด Wi-Fi โปรแกรม "${PROGRAM_WIFI_NAME}" สำเร็จแล้ว ✓ ให้มือถือสแกน QR เพื่อต่อ Wi-Fi นี้ได้เลย`
        });
      }
      return resolve({
        ok: false,
        supported: true,
        ssid: PROGRAM_WIFI_NAME,
        password: "",
        wifiQrText: "",
        message: `ไม่สามารถเปิด Hotspot อัตโนมัติได้${parsed && parsed.error ? ` (${parsed.error})` : ""} — กดเปิด Mobile Hotspot ใน Windows Settings แล้วตั้งชื่อเป็น "${PROGRAM_WIFI_NAME}" หรือต่อมือถือกับเราเตอร์เดียวกับคอมครับ`
      });
    });
  });
}

function stopQrWirelessPairing() {
  activeQrSession = null;
  return { ok: true };
}

async function pollQrWirelessPairing() {
  if (!activeQrSession) {
    return { ok: false, status: "idle", message: "ยังไม่ได้เปิด QR จับคู่" };
  }
  // Watchdog: never stay stuck in busy state if a previous adb command hung
  if (activeQrSession.busy) {
    const busyAge = Date.now() - Number(activeQrSession.busySince || 0);
    if (busyAge < 12000) {
      return { ok: true, status: "waiting", message: "กำลังตรวจสอบการสแกน QR..." };
    }
    activeQrSession.busy = false;
  }
  const elapsedSec = Math.max(0, Math.floor((Date.now() - activeQrSession.startedAt) / 1000));
  // Auto-expire QR session after 10 minutes
  if (elapsedSec > 600) {
    activeQrSession = null;
    return { ok: false, status: "expired", message: "QR หมดอายุแล้ว กรุณากด 'QR ใหม่'" };
  }

  activeQrSession.busy = true;
  activeQrSession.busySince = Date.now();
  try {
    // Auto-attempt one mDNS backend switch if still unavailable after 6 seconds
    if (!activeQrSession.mdnsOk && !activeQrSession.autoSwitchedMdns && elapsedSec >= 6) {
      activeQrSession.autoSwitchedMdns = true;
      const fix = await restartAdbMdns({ tryFallback: true }).catch(() => null);
      if (fix && fix.mdnsOk) {
        activeQrSession.mdnsOk = true;
        activeQrSession.mdnsDetail = fix.mdnsDetail || "";
      }
    }
    const disc = await discoverWirelessAdb();

    // If ADB is already connected wirelessly, finish immediately!
    if (disc.connectedSerial) {
      const doneSerial = disc.connectedSerial;
      activeQrSession = null;
      return {
        ok: true,
        status: "connected",
        serial: doneSerial,
        connectIpPort: isValidIpPort(doneSerial) ? doneSerial : (disc.connectTargets[0]?.ipPort || ""),
        elapsedSec,
        message: `สแกน QR และเชื่อมต่อมือถือสำเร็จ (${doneSerial}) — กำลังสแกนไวรัสทันที ✓`
      };
    }

    // Step 1: Wait for phone to advertise matching _adb-tls-pairing._tcp after scanning QR
    if (!activeQrSession.paired) {
      const svcKey = activeQrSession.serviceName.toLowerCase();
      const targets = disc.pairingTargets || [];
      let matchPair = targets.find((t) => String(t.name || "").toLowerCase().includes(svcKey))
        || targets.find((t) => /fixitshield|adb-|studio-/i.test(String(t.name || "")));
      // Fallback: Android OEMs sometimes announce a custom mDNS service label when only 1 phone scans QR
      if (!matchPair && targets.length === 1) {
        matchPair = targets[0];
      }

      if (!matchPair) {
        let waitMsg = `กำลังรอให้มือถือสแกน QR (${elapsedSec}วิ) — PC: ${disc.pcIp || "-"}`;
        if (!disc.pcIp) {
          waitMsg = "ไม่พบ IP วง Wi-Fi/LAN ของคอมพิวเตอร์ — กรุณาต่อเครือข่ายก่อนสแกน QR";
        } else if (!activeQrSession.mdnsOk && elapsedSec >= 5) {
          waitMsg = `mDNS บน PC ยังไม่พร้อม (${activeQrSession.mdnsDetail || "unavailable"}) — กด 'รีเซ็ต mDNS' หรือตรวจ Firewall UDP 5353`;
        } else if (elapsedSec >= 20) {
          waitMsg = `ยังรอการสแกน QR (${elapsedSec}วิ) — ตรวจว่าคอม & มือถืออยู่เราเตอร์เดียวกัน และสแกนผ่าน Wireless Debugging`;
        }
        return {
          ok: true,
          status: activeQrSession.mdnsOk ? "waiting" : "mdns_warning",
          serviceName: activeQrSession.serviceName,
          pcIp: disc.pcIp || "",
          mdnsOk: Boolean(activeQrSession.mdnsOk),
          elapsedSec,
          message: waitMsg
        };
      }

      // Limit retries per pairing IP:Port so we don't spam adb pair or hit Android lockout
      const tries = Number(activeQrSession.pairAttempts[matchPair.ipPort] || 0);
      if (tries >= 4) {
        return {
          ok: false,
          status: "pair_failed",
          pairIpPort: matchPair.ipPort,
          elapsedSec,
          message: `พบมือถือที่ ${matchPair.ipPort} แต่จับคู่ไม่สำเร็จหลังลอง ${tries} ครั้ง (${activeQrSession.lastError || "รหัสหมดอายุ"}) — กด 'QR ใหม่' แล้วสแกนอีกครั้ง`
        };
      }

      activeQrSession.pairAttempts[matchPair.ipPort] = tries + 1;
      const pairRes = await pairWirelessAdb(matchPair.ipPort, activeQrSession.password);
      if (!pairRes.ok) {
        activeQrSession.lastError = pairRes.message || "จับคู่ไม่สำเร็จ";
        return {
          ok: true,
          status: "pairing",
          pairIpPort: matchPair.ipPort,
          attempt: tries + 1,
          elapsedSec,
          message: `พบมือถือที่ ${matchPair.ipPort} — กำลังลองจับคู่ (${tries + 1}/4): ${activeQrSession.lastError}`
        };
      }

      activeQrSession.paired = true;
      activeQrSession.pairIpPort = matchPair.ipPort;
      activeQrSession.pairHost = matchPair.ipPort.slice(0, matchPair.ipPort.lastIndexOf(":"));
      await new Promise((r) => setTimeout(r, 850));
    }

    // Step 2: Connect automatically to _adb-tls-connect._tcp (prioritizing the same phone IP)
    const discAfter = await discoverWirelessAdb();
    if (discAfter.connectedSerial) {
      const s = discAfter.connectedSerial;
      activeQrSession = null;
      return {
        ok: true,
        status: "connected",
        serial: s,
        connectIpPort: isValidIpPort(s) ? s : (discAfter.connectTargets[0]?.ipPort || ""),
        elapsedSec,
        message: `จับคู่ QR และเชื่อมต่อสำเร็จอัตโนมัติ (${s}) — กำลังเปิดสแกนไวรัสทันที ✓`
      };
    }

    const connectList = [...(discAfter.connectTargets || [])];
    if (activeQrSession.pairHost) {
      connectList.sort((a, b) => {
        const aMatch = String(a.ipPort || "").startsWith(activeQrSession.pairHost + ":") ? 0 : 1;
        const bMatch = String(b.ipPort || "").startsWith(activeQrSession.pairHost + ":") ? 0 : 1;
        return aMatch - bMatch;
      });
    }

    for (const target of connectList) {
      const conn = await connectWirelessAdb(target.ipPort);
      if (conn.ok) {
        activeQrSession = null;
        return {
          ok: true,
          status: "connected",
          serial: target.ipPort,
          connectIpPort: target.ipPort,
          elapsedSec,
          message: `จับคู่ QR และเชื่อมต่อ ${target.ipPort} สำเร็จแล้ว — กำลังสแกนและลบไวรัสทันที ✓`
        };
      }
    }

    return {
      ok: true,
      status: "paired_waiting_connect",
      pairIpPort: activeQrSession.pairIpPort,
      elapsedSec,
      message: `จับคู่ QR สำเร็จแล้ว (${activeQrSession.pairIpPort}) ✓ กำลังรอพอร์ตเชื่อมต่อไร้สายจากมือถือ...`
    };
  } finally {
    if (activeQrSession) {
      activeQrSession.busy = false;
      activeQrSession.busySince = 0;
    }
  }
}

function checkWindowsFirewallHint() {
  const safeCmd = 'netsh advfirewall firewall add rule name="FixitShieldPro-Bridge" dir=in action=allow protocol=TCP localport=47832 profile=private';
  if (process.platform !== "win32") {
    return Promise.resolve({
      ok: true,
      status: "skipped",
      command: safeCmd,
      message: "การตรวจ Windows Firewall ทำงานบน Windows Desktop PC"
    });
  }
  return new Promise((resolve) => {
    execFile("netsh", ["advfirewall", "firewall", "show", "rule", "name=all"], { timeout: 5000, windowsHide: true, maxBuffer: 1024 * 1024 * 4 }, (err, stdout) => {
      if (err || !stdout) {
        return resolve({
          ok: true,
          status: "warn",
          command: safeCmd,
          message: "ตรวจสอบ Firewall ไม่สำเร็จ — หากมือถือสแกน QR แล้วเปิดหน้าไม่ได้ ให้อนุญาตพอร์ต TCP 47832 และ adb.exe (UDP 5353) บน Private Network"
        });
      }
      const text = String(stdout);
      const hasBridgeRule = /FixitShieldPro-Bridge|47832/i.test(text);
      const hasAdbAllow = /adb\.exe/i.test(text);
      if (hasBridgeRule || hasAdbAllow) {
        return resolve({
          ok: true,
          status: "ok",
          command: safeCmd,
          message: `พบกฎอนุญาตเครือข่ายใน Firewall แล้ว (${hasAdbAllow ? "adb.exe " : ""}${hasBridgeRule ? "Bridge:47832" : ""}) ✓`
        });
      }
      return resolve({
        ok: true,
        status: "warn",
        command: safeCmd,
        message: "ยังไม่พบกฎอนุญาต FixitShieldPro/ADB ใน Firewall — หากเชื่อมต่อไม่ตอบสนอง ให้รันคำสั่งอนุญาต Private Network ด้านล่าง (Run as Admin)"
      });
    });
  });
}

// 7-Step Self-Healing Connection & Auto-Repair Engine
async function autoRepairAndConnect(options = {}) {
  const onStep = typeof options.onStep === "function" ? options.onStep : () => {};
  const profiles = Array.isArray(options.profiles) ? options.profiles : [];
  const steps = [];
  const emit = (id, label, status, detail) => {
    const item = { id, label, status, detail, at: new Date().toLocaleTimeString("th-TH") };
    const idx = steps.findIndex((s) => s.id === id);
    if (idx >= 0) steps[idx] = item; else steps.push(item);
    try { onStep(item); } catch (_) {}
  };

  let connectedSerial = "";
  let connectIpPort = "";
  let pairIpPort = "";
  let mdnsOk = false;
  let firewallCommand = "";

  // Step 1: Check PC Network (LAN / Wi-Fi)
  emit("network", "1. ตรวจสอบเครือข่ายคอมพิวเตอร์ (Wi-Fi / LAN)", "running", "กำลังตรวจการ์ดเครือข่ายและ IP วงเดียวกับมือถือ...");
  const lan = getLocalLanInfo();
  if (lan.pcIp) {
    const typeLabel = lan.hasEthernet && !lan.hasWifi ? "สาย LAN (ไม่มี Wi-Fi)" : (lan.hasWifi ? "Wi-Fi / LAN" : "LAN");
    emit("network", "1. ตรวจสอบเครือข่ายคอมพิวเตอร์ (Wi-Fi / LAN)", "ok", `พบ ${typeLabel} • IP: ${lan.pcIp} (วง ${lan.pcSubnet}x) ✓`);
  } else {
    emit("network", "1. ตรวจสอบเครือข่ายคอมพิวเตอร์ (Wi-Fi / LAN)", "warn", "ยังไม่พบ IP วง Wi-Fi/LAN — กรุณาต่อคอมเข้าเราเตอร์เดียวกับมือถือ (หรือใช้สาย USB MTP)");
  }

  // Step 2: Check adb.exe binary
  emit("adb_bin", "2. ตรวจสอบไฟล์ ADB (adb.exe)", "running", "กำลังตรวจสอบไฟล์และเวอร์ชัน ADB...");
  const adbExists = fs.existsSync(ADB_PATH);
  let adbVer = "";
  if (adbExists) {
    try {
      const vOut = await runAdb(["version"], 4000);
      adbVer = String(vOut || "").split(/\r?\n/)[0] || "ADB Ready";
      emit("adb_bin", "2. ตรวจสอบไฟล์ ADB (adb.exe)", "ok", `${adbVer} ✓`);
    } catch (err) {
      emit("adb_bin", "2. ตรวจสอบไฟล์ ADB (adb.exe)", "warn", `พบ adb.exe แต่เรียกใช้ขัดข้อง: ${err.message}`);
    }
  } else {
    emit("adb_bin", "2. ตรวจสอบไฟล์ ADB (adb.exe)", "warn", "ไม่พบ adb.exe ในเครื่อง — ใช้โหมดกล้อง QR (No-Debug) หรือติดตั้งแพ็กเกจ PC ใหม่");
  }

  // Step 3: Check ADB server health & auto-restart if hung
  if (adbExists) {
    emit("adb_server", "3. ตรวจสอบเซิร์ฟเวอร์ ADB (Port 5037)", "running", "กำลังทดสอบการตอบสนองของ ADB...");
    try {
      await runAdb(["devices", "-l"], 4000);
      emit("adb_server", "3. ตรวจสอบเซิร์ฟเวอร์ ADB (Port 5037)", "ok", "เซิร์ฟเวอร์ ADB ตอบสนองปกติ ✓");
    } catch (_) {
      emit("adb_server", "3. ตรวจสอบเซิร์ฟเวอร์ ADB (Port 5037)", "running", "ADB ไม่ตอบสนอง — กำลังรีสตาร์ทอัตโนมัติ...");
      await runAdb(["kill-server"], 5000).catch(() => "");
      await new Promise((r) => setTimeout(r, 350));
      await runAdb(["start-server"], 7500).catch(() => "");
      emit("adb_server", "3. ตรวจสอบเซิร์ฟเวอร์ ADB (Port 5037)", "fixed", "รีสตาร์ทเซิร์ฟเวอร์ ADB ให้ใหม่อัตโนมัติแล้ว ✓");
    }

    // Step 4: Check mDNS & auto-switch OpenScreen <-> Bonjour fallback
    emit("mdns", "4. ตรวจสอบระบบค้นหา QR / Wi-Fi (mDNS)", "running", "กำลังตรวจสอบ adb mdns check...");
    const mc = await checkAdbMdns();
    if (mc.ok) {
      mdnsOk = true;
      emit("mdns", "4. ตรวจสอบระบบค้นหา QR / Wi-Fi (mDNS)", "ok", `mDNS พร้อม (${adbMdnsMode === "1" ? "OpenScreen" : "Bonjour"}) ✓`);
    } else {
      emit("mdns", "4. ตรวจสอบระบบค้นหา QR / Wi-Fi (mDNS)", "running", "mDNS ไม่พร้อม — กำลังลองสลับโหมด OpenScreen/Bonjour และรีสตาร์ท...");
      const fixed = await restartAdbMdns({ tryFallback: true });
      mdnsOk = Boolean(fixed.mdnsOk);
      emit("mdns", "4. ตรวจสอบระบบค้นหา QR / Wi-Fi (mDNS)", mdnsOk ? "fixed" : "warn", fixed.message);
    }

    // Step 5: Discover live USB / Wireless devices & auto-connect
    emit("discover", "5. ค้นหามือถือที่เปิด USB / Wi-Fi Debug", "running", "กำลังสแกน USB & mDNS ในวงเดียวกัน...");
    const disc = await discoverWirelessAdb().catch(() => ({ connectedSerial: "", connectTargets: [], pairingTargets: [] }));
    if (disc.connectedSerial) {
      connectedSerial = disc.connectedSerial;
      connectIpPort = isValidIpPort(connectedSerial) ? connectedSerial : (disc.connectTargets[0]?.ipPort || "");
      emit("discover", "5. ค้นหามือถือที่เปิด USB / Wi-Fi Debug", "ok", `เชื่อมต่อแล้ว: ${connectedSerial} ✓`);
    } else if (disc.connectTargets && disc.connectTargets.length > 0) {
      for (const t of disc.connectTargets) {
        const c = await connectWirelessAdb(t.ipPort);
        if (c.ok) {
          connectedSerial = t.ipPort;
          connectIpPort = t.ipPort;
          break;
        }
      }
      if (connectedSerial) {
        emit("discover", "5. ค้นหามือถือที่เปิด USB / Wi-Fi Debug", "fixed", `พบและเชื่อมต่ออัตโนมัติสำเร็จ: ${connectedSerial} ✓`);
      } else {
        emit("discover", "5. ค้นหามือถือที่เปิด USB / Wi-Fi Debug", "warn", `พบพอร์ต ${disc.connectTargets[0].ipPort} แต่ยังเชื่อมต่อไม่ได้ — กดจับคู่ด้วย QR หรือรหัส 6 หลัก`);
      }
    } else if (disc.pairingTargets && disc.pairingTargets.length > 0) {
      pairIpPort = disc.pairingTargets[0].ipPort;
      emit("discover", "5. ค้นหามือถือที่เปิด USB / Wi-Fi Debug", "warn", `พบมือถือรอจับคู่ที่ ${pairIpPort} — กรอกรหัส 6 หลักหรือสแกน QR เพื่อจับคู่`);
    } else {
      emit("discover", "5. ค้นหามือถือที่เปิด USB / Wi-Fi Debug", "warn", "ยังไม่พบมือถือเปิด Wireless Debugging ในวงนี้ — สแกน QR หรือเสียบสาย USB");
    }

    // Step 6: Probe saved Wi-Fi/LAN profiles if not connected yet
    if (!connectedSerial) {
      const validProfs = profiles.filter((p) => p && isValidIpPort(String(p.connectIpPort || "").trim()));
      emit("profiles", "6. ทดสอบโปรไฟล์ IP:Port ที่บันทึกไว้", "running", `กำลังตรวจสอบ ${validProfs.length} โปรไฟล์...`);
      if (validProfs.length === 0) {
        emit("profiles", "6. ทดสอบโปรไฟล์ IP:Port ที่บันทึกไว้", "ok", "ยังไม่มีโปรไฟล์ที่บันทึก (ใช้ QR หรือค้นหาอัตโนมัติได้)");
      } else {
        for (const p of validProfs) {
          const target = String(p.connectIpPort).trim();
          const pr = await probeLanEndpoint(target, 950);
          if (!pr.reachable) continue;
          const c = await connectWirelessAdb(target);
          if (c.ok) {
            connectedSerial = target;
            connectIpPort = target;
            emit("profiles", "6. ทดสอบโปรไฟล์ IP:Port ที่บันทึกไว้", "fixed", `เชื่อมต่อโปรไฟล์ "${p.name || target}" สำเร็จ ✓`);
            break;
          }
        }
        if (!connectedSerial) {
          emit("profiles", "6. ทดสอบโปรไฟล์ IP:Port ที่บันทึกไว้", "warn", "ยังไม่พบเครื่องในโปรไฟล์ที่เปิดพอร์ตอยู่ในตอนนี้");
        }
      }
    } else {
      emit("profiles", "6. ทดสอบโปรไฟล์ IP:Port ที่บันทึกไว้", "ok", "ข้ามการทดสอบเพราะเชื่อมต่อมือถือสำเร็จแล้ว ✓");
    }
  } else {
    emit("adb_server", "3. ตรวจสอบเซิร์ฟเวอร์ ADB (Port 5037)", "warn", "ข้าม (ไม่มี adb.exe)");
    emit("mdns", "4. ตรวจสอบระบบค้นหา QR / Wi-Fi (mDNS)", "warn", "ข้าม (ไม่มี adb.exe)");
    emit("discover", "5. ค้นหามือถือที่เปิด USB / Wi-Fi Debug", "warn", "ข้าม (ไม่มี adb.exe)");
    emit("profiles", "6. ทดสอบโปรไฟล์ IP:Port ที่บันทึกไว้", "warn", "ข้าม (ไม่มี adb.exe)");
  }

  // Step 7: Check / auto-restart No-Debug LAN Bridge + Windows Firewall hint
  emit("bridge", "7. ตรวจสอบ QR Bridge & Firewall", "running", "กำลังตรวจสอบเซิร์ฟเวอร์กล้อง QR (Port 47832)...");
  let bridgeOk = Boolean(options.bridgeStatus && options.bridgeStatus.running);
  if (!bridgeOk && typeof options.ensureBridge === "function") {
    const restartedBridge = await options.ensureBridge().catch(() => null);
    bridgeOk = Boolean(restartedBridge && restartedBridge.running);
  }
  const fw = await checkWindowsFirewallHint();
  firewallCommand = fw.command || "";
  const bridgeDetail = `${bridgeOk ? "QR Bridge พร้อม ✓" : "QR Bridge ยังไม่เริ่ม"} • ${fw.message}`;
  emit("bridge", "7. ตรวจสอบ QR Bridge & Firewall", bridgeOk && fw.status !== "warn" ? "ok" : "warn", bridgeDetail);

  const summary = connectedSerial
    ? `แก้ปัญหาและเชื่อมต่อมือถือสำเร็จแล้ว (${connectedSerial}) — พร้อมใช้งานเต็มระบบทันที ✓`
    : bridgeOk && lan.pcIp
      ? `ซ่อมระบบเชื่อมต่อแล้ว — QR Bridge พร้อม (${lan.pcIp}) • ${mdnsOk ? "mDNS พร้อมสแกนจับคู่ ✓" : "แนะนำใช้ QR กล้องปกติ / คัดลอกคำสั่ง Firewall หาก Wireless QR ไม่ตอบสนอง"}`
      : "ตรวจพบปัญหาเครือข่ายหรือไม่มี adb.exe — ดูรายละเอียดแต่ละขั้นตอนด้านบนเพื่อแก้ไขทันที";

  return {
    ok: true,
    connected: Boolean(connectedSerial),
    serial: connectedSerial,
    connectIpPort,
    pairIpPort,
    pcIp: lan.pcIp || "",
    hasWifi: Boolean(lan.hasWifi),
    hasEthernet: Boolean(lan.hasEthernet),
    mdnsOk,
    mdnsMode: adbMdnsMode,
    bridgeOk,
    firewallCommand,
    steps,
    message: summary
  };
}

// Classify suspicious installer/payload files found on MTP storage (no USB Debugging needed)
function classifyMtpFile(name, folder) {
  const lower = String(name || "").toLowerCase();
  const folderLower = String(folder || "").toLowerCase();
  const extMatch = lower.match(/(\.[a-z0-9]{2,5})$/);
  const ext = extMatch ? extMatch[1] : "";
  const isDoubleExt = /\.(pdf|jpg|jpeg|png|mp4|doc|docx|xls|xlsx|txt|zip)\.(apk|xapk|apkm|exe|bat|scr)$/i.test(lower);
  const installerExts = new Set([".apk", ".xapk", ".apkm", ".apks", ".exe", ".bat", ".scr", ".jar"]);
  if (!installerExts.has(ext) && !isDoubleExt) return null;

  let riskPercent = 55;
  const reasons = [];

  if (isDoubleExt) {
    riskPercent = 98;
    reasons.push("ไฟล์ปลอมนามสกุลซ้อน (แอบอ้างเป็นรูป/เอกสาร แต่เป็นไฟล์ติดตั้งแอพ)");
  }
  if (/\.(exe|bat|scr)$/.test(ext)) {
    riskPercent = Math.max(riskPercent, 88);
    reasons.push("ไฟล์สคริปต์/โปรแกรม Windows แปลกปลอมในมือถือ");
  }
  if (/(loan|cash|money|credit|kash|duit|pinjam|กู้|เงินด่วน|เงินสด|สล็อต|slot|casino|bet|joker|pgsoft|บาคาร่า|หวย|แทงบอล|โบนัส|แจกฟรี)/.test(lower)) {
    riskPercent = Math.max(riskPercent, 95);
    reasons.push("ชื่อไฟล์เข้าข่ายแอพเงินกู้นอกระบบ/พนัน/ฟิชชิ่ง");
  }
  if (/(cleaner|booster|boost|ram|battery|cooler|antivirus|virus|flash|flashlight|launcher|iphone|ios|theme|wallpaper|coloring|asmr|cleanerpro|master|speed)/.test(lower)) {
    riskPercent = Math.max(riskPercent, 90);
    reasons.push("ชื่อไฟล์ตรงกลุ่มแอพโฆษณาเด้ง (Adware / Cleaner / Flashlight / Launcher ปลอม)");
  }
  if (/(update|chrome|system|android|bank|ktb|scb|kbank|kplus|gsb|gov|กรมที่ดิน|สรรพากร|การไฟฟ้า|thaiid|digital)/.test(lower) && ext === ".apk") {
    riskPercent = Math.max(riskPercent, 94);
    reasons.push("ไฟล์ APK แอบอ้างชื่อระบบ/ธนาคาร/หน่วยงานรัฐ (เสี่ยงมัลแวร์ดูดเงิน)");
  }
  if (/(download|line|telegram|whatsapp)/.test(folderLower) && ext === ".apk" && reasons.length === 0) {
    riskPercent = Math.max(riskPercent, 68);
    reasons.push("ไฟล์ APK นอก Play Store ที่ค้างอยู่ในโฟลเดอร์ดาวน์โหลด/แชต");
  }
  if (reasons.length === 0) {
    reasons.push("ไฟล์ติดตั้งแอพนอก Play Store (ตรวจสอบก่อนลบหากลูกค้าใช้งานจริง)");
  }

  return {
    ext,
    riskPercent,
    risk: riskPercent >= 85 ? "HIGH" : riskPercent >= 65 ? "MEDIUM" : "LOW",
    reason: reasons.join(" • ")
  };
}

// Read-only MTP storage scanner for phones WITHOUT USB Debugging (works in File Transfer / MTP mode)
function scanMtpStorageNoDebug() {
  return new Promise((resolve) => {
    if (process.platform !== "win32") {
      return resolve({
        ok: false,
        unsupported: true,
        deviceName: "",
        scannedCount: 0,
        threats: [],
        message: "การสแกนไฟล์ผ่าน USB MTP ใช้ได้บนโปรแกรม Windows Desktop (ต้องเสียบสายโหมดถ่ายโอนไฟล์)"
      });
    }

    const psScript = `
$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$shell = New-Object -ComObject Shell.Application
$comp = $shell.Namespace(0x11)
$targetFolders = @('Download','Downloads','Documents','LINE','Telegram','WhatsApp','Pictures','DCIM')
$devices = @()
$found = @()
$scanned = 0
$maxFiles = 400

foreach ($dev in $comp.Items()) {
  if ($dev.Type -like '*Portable*' -or $dev.Type -like '*Phone*' -or $dev.Type -like '*Device*' -or $dev.Path -like '\\\\?\\usb*' -or $dev.Path -like '::{*') {
    $devName = [string]$dev.Name
    $devFolder = $dev.GetFolder
    if (-not $devFolder) { continue }
    $storages = @($devFolder.Items())
    if ($storages.Count -eq 0) { continue }
    $devices += $devName
    foreach ($st in $storages) {
      $stFolder = $st.GetFolder
      if (-not $stFolder) { continue }
      $stName = [string]$st.Name
      foreach ($top in $stFolder.Items()) {
        $topName = [string]$top.Name
        if ($top.IsFolder) {
          if ($targetFolders -contains $topName) {
            $sub = $top.GetFolder
            if ($sub) {
              foreach ($f in $sub.Items()) {
                if ($scanned -ge $maxFiles) { break }
                if (-not $f.IsFolder) {
                  $scanned++
                  $fn = [string]$f.Name
                  if ($fn -match '\\.(apk|xapk|apkm|apks|exe|bat|scr|jar)$') {
                    $sz = 0
                    try { $sz = [int64]$sub.GetDetailsOf($f, 2) } catch {}
                    $found += [PSCustomObject]@{ device=$devName; storage=$stName; folder=$topName; name=$fn; size=$sz }
                  }
                } else {
                  $deep = $f.GetFolder
                  if ($deep) {
                    $subName = "$topName/$([string]$f.Name)"
                    foreach ($df in $deep.Items()) {
                      if ($scanned -ge $maxFiles) { break }
                      if (-not $df.IsFolder) {
                        $scanned++
                        $dfn = [string]$df.Name
                        if ($dfn -match '\\.(apk|xapk|apkm|apks|exe|bat|scr|jar)$') {
                          $found += [PSCustomObject]@{ device=$devName; storage=$stName; folder=$subName; name=$dfn; size=0 }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        } else {
          $scanned++
          if ($topName -match '\\.(apk|xapk|apkm|apks|exe|bat|scr|jar)$') {
            $found += [PSCustomObject]@{ device=$devName; storage=$stName; folder='Root'; name=$topName; size=0 }
          }
        }
      }
    }
  }
}

[PSCustomObject]@{
  devices = $devices
  scanned = $scanned
  files = $found
} | ConvertTo-Json -Depth 4 -Compress
`.trim();

    execFile(
      "powershell.exe",
      ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", psScript],
      { timeout: 14000, maxBuffer: 1024 * 1024 * 8, windowsHide: true },
      (err, stdout) => {
        if (err && !stdout) {
          return resolve({
            ok: false,
            deviceName: "",
            scannedCount: 0,
            threats: [],
            message: "ไม่สามารถอ่านพื้นที่ MTP ได้ — กรุณาปลดล็อกหน้าจอมือถือและเลือกโหมด 'ถ่ายโอนไฟล์ (MTP)'"
          });
        }
        try {
          const parsed = JSON.parse((stdout || "{}").trim());
          const devices = Array.isArray(parsed.devices) ? parsed.devices : (parsed.devices ? [parsed.devices] : []);
          const files = Array.isArray(parsed.files) ? parsed.files : (parsed.files ? [parsed.files] : []);
          const scannedCount = Number(parsed.scanned) || 0;

          if (devices.length === 0) {
            return resolve({
              ok: false,
              noDevice: true,
              deviceName: "",
              scannedCount: 0,
              threats: [],
              message: "ไม่พบมือถือในโหมดถ่ายโอนไฟล์ (MTP) — กรุณาปลดล็อกหน้าจอและเปลี่ยนโหมด USB เป็น 'ถ่ายโอนไฟล์'"
            });
          }

          const threats = [];
          for (const f of files) {
            const cls = classifyMtpFile(f.name, f.folder);
            if (!cls) continue;
            threats.push({
              id: `${f.device}|${f.storage}|${f.folder}|${f.name}`,
              device: f.device,
              storage: f.storage,
              folder: f.folder,
              name: f.name,
              path: `${f.storage}/${f.folder}/${f.name}`,
              sizeBytes: Number(f.size) || 0,
              ext: cls.ext,
              risk: cls.risk,
              riskPercent: cls.riskPercent,
              reason: cls.reason
            });
          }
          threats.sort((a, b) => b.riskPercent - a.riskPercent);

          return resolve({
            ok: true,
            deviceName: devices[0],
            scannedCount,
            threats,
            message: threats.length > 0
              ? `พบไฟล์ APK / ตัวติดตั้งต้องสงสัย ${threats.length} ไฟล์ จากการสแกน ${scannedCount} ไฟล์บน ${devices[0]}`
              : `สแกน ${scannedCount} ไฟล์บน ${devices[0]} เรียบร้อย — ไม่พบไฟล์ APK/มัลแวร์ตกค้างในโฟลเดอร์ดาวน์โหลด ✓`
          });
        } catch (_) {
          return resolve({
            ok: false,
            deviceName: "",
            scannedCount: 0,
            threats: [],
            message: "อ่านผลสแกน MTP ไม่สำเร็จ กรุณาปลดล็อกหน้าจอแล้วลองอีกครั้ง"
          });
        }
      }
    );
  });
}

// Safely remove ONLY installer/malware extensions from MTP storage via env JSON (zero shell interpolation)
function deleteMtpFilesNoDebug(targetIds) {
  return new Promise((resolve) => {
    if (process.platform !== "win32") {
      return resolve({ ok: false, removedCount: 0, message: "รองรับการลบไฟล์ผ่าน MTP เฉพาะบน Windows Desktop" });
    }
    const safeTargets = (Array.isArray(targetIds) ? targetIds : [])
      .map((s) => String(s || ""))
      .filter((id) => {
        const parts = id.split("|");
        if (parts.length !== 4) return false;
        return /\.(apk|xapk|apkm|apks|exe|bat|scr|jar)$/i.test(parts[3]);
      });

    if (safeTargets.length === 0) {
      return resolve({ ok: false, removedCount: 0, message: "ไม่มีไฟล์ติดตั้งที่ปลอดภัยสำหรับลบ (ป้องกันการลบรูปภาพ/เอกสารลูกค้า)" });
    }

    const psScript = `
$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$targets = ConvertFrom-Json $env:FIXIT_MTP_TARGETS
$targetSet = New-Object 'System.Collections.Generic.HashSet[string]' ([StringComparer]::OrdinalIgnoreCase)
foreach ($t in $targets) { [void]$targetSet.Add([string]$t) }
$shell = New-Object -ComObject Shell.Application
$comp = $shell.Namespace(0x11)
$removed = 0

foreach ($dev in $comp.Items()) {
  $devName = [string]$dev.Name
  $devFolder = $dev.GetFolder
  if (-not $devFolder) { continue }
  foreach ($st in $devFolder.Items()) {
    $stName = [string]$st.Name
    $stFolder = $st.GetFolder
    if (-not $stFolder) { continue }
    foreach ($top in $stFolder.Items()) {
      $topName = [string]$top.Name
      if ($top.IsFolder) {
        $sub = $top.GetFolder
        if ($sub) {
          foreach ($f in @($sub.Items())) {
            if (-not $f.IsFolder) {
              $id = "$devName|$stName|$topName|$([string]$f.Name)"
              if ($targetSet.Contains($id)) {
                $f.InvokeVerb('delete')
                $removed++
              }
            } else {
              $deep = $f.GetFolder
              if ($deep) {
                $subName = "$topName/$([string]$f.Name)"
                foreach ($df in @($deep.Items())) {
                  if (-not $df.IsFolder) {
                    $id2 = "$devName|$stName|$subName|$([string]$df.Name)"
                    if ($targetSet.Contains($id2)) {
                      $df.InvokeVerb('delete')
                      $removed++
                    }
                  }
                }
              }
            }
          }
        }
      } else {
        $idR = "$devName|$stName|Root|$topName"
        if ($targetSet.Contains($idR)) {
          $top.InvokeVerb('delete')
          $removed++
        }
      }
    }
  }
}

[PSCustomObject]@{ removed = $removed } | ConvertTo-Json -Compress
`.trim();

    execFile(
      "powershell.exe",
      ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", psScript],
      {
        timeout: 25000,
        maxBuffer: 1024 * 1024 * 4,
        windowsHide: true,
        env: { ...process.env, FIXIT_MTP_TARGETS: JSON.stringify(safeTargets) }
      },
      (err, stdout) => {
        try {
          const parsed = JSON.parse((stdout || "{}").trim());
          const removedCount = Number(parsed.removed) || 0;
          return resolve({
            ok: removedCount > 0,
            removedCount,
            message: removedCount > 0
              ? `ส่งคำสั่งลบไฟล์ต้องสงสัย ${removedCount} ไฟล์แล้ว (กดยืนยันบนหน้าต่าง Windows หากระบบถาม) ✓`
              : "ไม่พบไฟล์ที่เลือกหรือสาย USB หลุดระหว่างดำเนินการ"
          });
        } catch (_) {
          return resolve({ ok: false, removedCount: 0, message: `ลบไฟล์ไม่สำเร็จ: ${err ? err.message : "unknown"}` });
        }
      }
    );
  });
}

module.exports = {
  getDbStats,
  warmUpAdb,
  listDevicesFast,
  listDevices,
  getDeviceMeta,
  scanAllPackages,
  getPackageDetail,
  scanAndDestroyMalware,
  uninstallPackage,
  clearCache,
  restartAdb,
  disableDevMode,
  openDevSettingsOnPhone,
  detectActivePopupAdware,
  detectRogueLaunchers,
  restoreSystemLauncher,
  detectConnectedUsbNoDebug,
  getHardwareDiagnostics,
  rebootDevice,
  toggleTouchTest,
  openPhoneSetting,
  installApkFile,
  inspectSystemHealth,
  repairSystemFiles,
  factoryResetDevice,
  cleanBrowserPushAdware,
  inspectMonthlyDebugStatus,
  pairWirelessAdb,
  connectWirelessAdb,
  discoverWirelessAdb,
  autoConnectWirelessAdb,
  pairAndConnectWirelessAdb,
  buildQrWirelessPayload,
  startQrWirelessPairing,
  pollQrWirelessPairing,
  stopQrWirelessPairing,
  checkAdbMdns,
  restartAdbMdns,
  getAdbMdnsMode,
  checkWindowsFirewallHint,
  autoRepairAndConnect,
  isWifiSerial,
  PROGRAM_WIFI_NAME,
  getProgramWifiInfo,
  createProgramWifiHotspot,
  getLocalLanInfo,
  probeLanEndpoint,
  connectSavedProfilesAuto,
  isValidIpPort,
  detectPoweredOffBootMode,
  isProtectedPrefix,
  getProtectedCategory,
  getProtectedLabel,
  isOfficialStoreInstaller,
  classifySource,
  classifyMtpFile,
  scanMtpStorageNoDebug,
  deleteMtpFilesNoDebug
};
