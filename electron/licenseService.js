const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const { app } = require("electron");
let createClient = null;
try {
  createClient = require("@supabase/supabase-js").createClient;
} catch (_) {
  createClient = null;
}

const SUPABASE_URL = process.env.SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "";
const supabase = createClient && SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const TIER_DAYS = { BASIC: 7, SILVER: 30, GOLD: 180, PLATINUM: 360, ROYAL: 1825 };

function getMachineHwid() {
  const raw = `${os.hostname()}|${os.platform()}|${os.arch()}|${(os.cpus()[0] || {}).model || "cpu"}`;
  return "PC-" + crypto.createHash("sha256").update(raw).digest("hex").slice(0, 12).toUpperCase();
}

function getDbFilePath() {
  const dir = app && typeof app.getPath === "function" ? app.getPath("userData") : __dirname;
  return path.join(dir, "fixit_admin_db.json");
}

function defaultDb() {
  const now = Date.now();
  return {
    adminPin: "FIXIT-2026",
    downloadUrl: "https://github.com/fixit-shop/fixit-shieled-pro/releases/latest/download/install.exe",
    users: [
      {
        id: "u_owner",
        name: "FIXIT.SHOP (เจ้าของร้าน)",
        email: "fixit.shop@gmail.com",
        phone: "089-000-0000",
        licenseKey: "FIXIT-ROYAL-2026-OWNER",
        tier: "ROYAL",
        expiresAtTs: now + 1825 * 86400000,
        hwid: getMachineHwid(),
        status: "ACTIVE",
        createdAt: new Date(now).toLocaleDateString("th-TH")
      }
    ],
    keys: [
      { key: "FIXIT-ROYAL-2026-OWNER", tier: "ROYAL", days: 1825, status: "USED", assignedEmail: "fixit.shop@gmail.com", note: "คีย์หลักเจ้าของร้าน", createdAt: new Date(now).toLocaleDateString("th-TH") },
      { key: "FIXIT-BASIC-7D-DEMO1", tier: "BASIC", days: 7, status: "AVAILABLE", assignedEmail: "", note: "คีย์พร้อมใช้งาน 7 วัน", createdAt: new Date(now).toLocaleDateString("th-TH") },
      { key: "FIXIT-GOLD-180D-DEMO2", tier: "GOLD", days: 180, status: "AVAILABLE", assignedEmail: "", note: "คีย์พร้อมใช้งาน 180 วัน", createdAt: new Date(now).toLocaleDateString("th-TH") },
      { key: "FIXIT-ROYAL-5Y-DEMO3", tier: "ROYAL", days: 1825, status: "AVAILABLE", assignedEmail: "", note: "คีย์พร้อมใช้งาน 5 ปี", createdAt: new Date(now).toLocaleDateString("th-TH") }
    ]
  };
}

function readDb() {
  const fp = getDbFilePath();
  try {
    if (fs.existsSync(fp)) {
      return JSON.parse(fs.readFileSync(fp, "utf-8"));
    }
  } catch (_) {}
  const db = defaultDb();
  writeDb(db);
  return db;
}

function writeDb(db) {
  const fp = getDbFilePath();
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, JSON.stringify(db, null, 2), "utf-8");
}

function genKey(tier) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const seg = (n) => Array.from(crypto.randomBytes(n), (b) => chars[b % chars.length]).join("");
  return `FIXIT-${tier}-${seg(4)}-${seg(4)}`;
}

function calcDaysLeft(ts) {
  return Math.max(0, Math.ceil((ts - Date.now()) / 86400000));
}

async function licenseActivate({ name, email, phone, licenseKey }) {
  const cleanKey = (licenseKey || "").trim().toUpperCase();
  const cleanEmail = (email || "").trim().toLowerCase();
  const hwid = getMachineHwid();

  if (supabase) {
    const { data, error } = await supabase.rpc("redeem_license_key", { p_email: cleanEmail, p_key: cleanKey });
    if (error) return { ok: false, error: error.message };
    return { ok: true, user: data };
  }

  const db = readDb();
  const keyObj = db.keys.find((k) => k.key === cleanKey);
  if (!keyObj) return { ok: false, error: "ไม่พบ License Key นี้ในระบบ — กรุณาติดต่อแอดมินเพื่อขอรับคีย์" };
  if (keyObj.status === "REVOKED") return { ok: false, error: "License Key นี้ถูกแอดมินยกเลิกสิทธิ์แล้ว" };

  let user = db.users.find((u) => u.licenseKey === cleanKey);
  if (user) {
    if (user.email.toLowerCase() !== cleanEmail) {
      return { ok: false, error: `คีย์นี้ถูกผูกไว้กับบัญชี ${user.email} แล้ว (1 คีย์ต่อ 1 ผู้ใช้)` };
    }
    if (user.status === "SUSPENDED") {
      return { ok: false, error: "บัญชีผู้ใช้นี้ถูกแอดมินระงับการใช้งานชั่วคราว" };
    }
    if (user.hwid && user.hwid !== "PENDING" && user.hwid !== "RESET-READY" && user.hwid !== hwid) {
      return { ok: false, error: `คีย์นี้ผูกกับเครื่อง ${user.hwid} แล้ว กรุณาแจ้งแอดมินกด 'รีเซ็ตเครื่อง'` };
    }
    const days = calcDaysLeft(user.expiresAtTs);
    if (days <= 0) return { ok: false, error: "License Key นี้หมดอายุแล้ว กรุณาติดต่อแอดมินเพื่อต่อวันใช้งาน" };
    user.hwid = hwid;
    writeDb(db);
    return {
      ok: true,
      user: {
        name: user.name,
        email: user.email,
        tier: user.tier,
        days,
        expiresAt: new Date(user.expiresAtTs).toLocaleDateString("th-TH"),
        licenseKey: user.licenseKey
      }
    };
  }

  if (keyObj.status !== "AVAILABLE") {
    return { ok: false, error: "License Key นี้ไม่สามารถใช้งานได้แล้ว" };
  }
  const days = keyObj.days || TIER_DAYS[keyObj.tier] || 30;
  const expiresAtTs = Date.now() + days * 86400000;
  const newUser = {
    id: "u_" + Date.now(),
    name: name || cleanEmail.split("@")[0].toUpperCase(),
    email: cleanEmail,
    phone: phone || "-",
    licenseKey: cleanKey,
    tier: keyObj.tier,
    expiresAtTs,
    hwid,
    status: "ACTIVE",
    createdAt: new Date().toLocaleDateString("th-TH")
  };
  keyObj.status = "USED";
  keyObj.assignedEmail = cleanEmail;
  db.users.unshift(newUser);
  writeDb(db);

  return {
    ok: true,
    user: {
      name: newUser.name,
      email: newUser.email,
      tier: newUser.tier,
      days,
      expiresAt: new Date(expiresAtTs).toLocaleDateString("th-TH"),
      licenseKey: cleanKey
    }
  };
}

async function bindLicenseKey(payload) {
  const res = await licenseActivate(payload);
  if (!res.ok) throw new Error(res.error);
  return {
    name: res.user.name,
    email: res.user.email,
    plan: res.user.tier,
    daysRemaining: res.user.days,
    expiresAt: res.user.expiresAt,
    licenseKey: res.user.licenseKey
  };
}

function adminLogin({ pin }) {
  const db = readDb();
  if ((pin || "").trim() === (db.adminPin || "FIXIT-2026")) {
    return { ok: true };
  }
  return { ok: false, error: "รหัสผ่านแอดมิน (Admin PIN) ไม่ถูกต้อง" };
}

function adminGetDashboard() {
  const db = readDb();
  return { users: db.users, keys: db.keys, downloadUrl: db.downloadUrl };
}

function adminGenerateKeys({ tier, count, note }) {
  const db = readDb();
  const days = TIER_DAYS[tier] || 180;
  const n = Math.min(20, Math.max(1, Number(count) || 1));
  const created = [];
  for (let i = 0; i < n; i++) {
    const obj = {
      key: genKey(tier),
      tier,
      days,
      status: "AVAILABLE",
      assignedEmail: "",
      note: note || "",
      createdAt: new Date().toLocaleDateString("th-TH")
    };
    db.keys.unshift(obj);
    created.push(obj);
  }
  writeDb(db);
  return { ok: true, created };
}

function adminCreateUser({ name, email, phone, tier }) {
  const db = readDb();
  const cleanEmail = (email || "").trim().toLowerCase();
  const days = TIER_DAYS[tier] || 180;
  const key = genKey(tier);
  const user = {
    id: "u_" + Date.now(),
    name: name || cleanEmail.split("@")[0].toUpperCase(),
    email: cleanEmail,
    phone: phone || "-",
    licenseKey: key,
    tier,
    expiresAtTs: Date.now() + days * 86400000,
    hwid: "PENDING",
    status: "ACTIVE",
    createdAt: new Date().toLocaleDateString("th-TH")
  };
  db.users.unshift(user);
  db.keys.unshift({ key, tier, days, status: "USED", assignedEmail: cleanEmail, note: user.name, createdAt: user.createdAt });
  writeDb(db);
  return { ok: true, user };
}

function adminUpdateUser({ id, action, days }) {
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx < 0) return { ok: false, error: "ไม่พบผู้ใช้งาน" };
  if (action === "extend") {
    const base = Math.max(Date.now(), db.users[idx].expiresAtTs);
    db.users[idx].expiresAtTs = base + (Number(days) || 30) * 86400000;
    if (db.users[idx].status === "EXPIRED") db.users[idx].status = "ACTIVE";
  } else if (action === "suspend") {
    db.users[idx].status = "SUSPENDED";
  } else if (action === "activate") {
    db.users[idx].status = "ACTIVE";
  } else if (action === "unbind") {
    db.users[idx].hwid = "RESET-READY";
  } else if (action === "delete") {
    db.users.splice(idx, 1);
  }
  writeDb(db);
  return { ok: true };
}

function adminRevokeKey({ key }) {
  const db = readDb();
  const k = db.keys.find((x) => x.key === key);
  if (k) k.status = "REVOKED";
  const u = db.users.find((x) => x.licenseKey === key);
  if (u) u.status = "SUSPENDED";
  writeDb(db);
  return { ok: true };
}

function adminSaveSettings({ downloadUrl, newAdminPin }) {
  const db = readDb();
  if (typeof downloadUrl === "string") db.downloadUrl = downloadUrl.trim();
  if (typeof newAdminPin === "string" && newAdminPin.trim().length >= 4) db.adminPin = newAdminPin.trim();
  writeDb(db);
  return { ok: true };
}

module.exports = {
  bindLicenseKey,
  licenseActivate,
  adminLogin,
  adminGetDashboard,
  adminGenerateKeys,
  adminCreateUser,
  adminUpdateUser,
  adminRevokeKey,
  adminSaveSettings
};

