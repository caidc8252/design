/* global React */
// ─────────────────────────────────────────────────────────────
// TOMS · AI Chat Box demo — data, event bus, scripted AI engine
// ─────────────────────────────────────────────────────────────

// ─── Event bus ─────────────────────────────────────────────
// The "bottom layer" that lets the Chat Box talk to the shell (menu),
// the work area (forms / log monitor), and back. Plain pub/sub so any
// surface can subscribe without prop-drilling.
window.AppBus = window.AppBus || (function () {
  const map = {};
  return {
    on(evt, fn) { (map[evt] = map[evt] || new Set()).add(fn); return () => map[evt] && map[evt].delete(fn); },
    emit(evt, payload) { (map[evt] || []).forEach(fn => { try { fn(payload); } catch (e) { console.error(e); } }); },
  };
})();

// ─── Seed merchants (subset of the Carbon portal data) ─────
window.MERCHANTS = window.MERCHANTS || [
  { id: "m-coffee", name: "Riverside Coffee Co.", country: "Canada",
    address: "402 St-Laurent Blvd, Montréal, QC H2W 1S5", phone: "+1 514-555-0142",
    email: "ops@riversidecoffee.ca", tags: ["F&B", "Multi-location", "VIP"],
    stores: 3, terminals: 7, createdAt: "Jan 14, 2024", status: "active" },
  { id: "m-glacier", name: "Glacier Grocers", country: "Canada",
    address: "100 W Pender St, Vancouver, BC V6B 1R8", phone: "+1 604-555-0190",
    email: "it@glaciergrocers.ca", tags: ["Retail", "Enterprise"],
    stores: 21, terminals: 48, createdAt: "Aug 04, 2023", status: "active" },
  { id: "m-pharma", name: "Cedar Park Pharmacy", country: "Canada",
    address: "1284 Whyte Ave NW, Edmonton, AB T6E 1Z2", phone: "+1 780-555-0188",
    email: "manager@cedarparkrx.ca", tags: ["Healthcare"],
    stores: 1, terminals: 2, createdAt: "Mar 02, 2024", status: "active" },
  { id: "m-evergreen", name: "Evergreen Market", country: "United States",
    address: "1500 Pike Pl, Seattle, WA 98101", phone: "+1 206-555-0233",
    email: "ops@evergreenmkt.com", tags: ["Retail", "Multi-location"],
    stores: 2, terminals: 4, createdAt: "Sep 09, 2023", status: "active" },
  { id: "m-redrock", name: "Red Rock Cantina", country: "United States",
    address: "2200 E Camelback Rd, Phoenix, AZ 85016", phone: "+1 602-555-0222",
    email: "gm@redrockcantina.com", tags: ["F&B"],
    stores: 1, terminals: 1, createdAt: "Mar 18, 2024", status: "active" },
];

// ─── The device under investigation (demo B) ──────────────
window.DEMO_DEVICE = {
  sn: "N950-0014-9281", model: "N950", merchant: "Riverside Coffee Co.",
  store: "Riverside Coffee — HQ", tid: "T-NEC400084496-01", mid: "m_8821_riverside",
  app: "POS-Pro 4.3.2", android: "11", network: "LTE · -84 dBm",
  emvKernel: "CB-EMVL2 v2.1.4", latestKernel: "CB-EMVL2 v2.1.6",
};

// ─── The ticket the log monitor is attached to (demo B) ────
window.DEMO_TICKET = {
  id: "T-2026-001", type: "Payment Failure", severity: "high", status: "new",
  title: "EMV kernel timeout — 4 declines in 90 s",
  deviceSn: "N950-0014-9281", createdAt: "May 15, 2026 14:32:08",
  description: "Register 2 attempted four consecutive contactless reads on the same Mastercard credit card and got 'EMV kernel timeout' each time. Swapping to a different card completed normally on the first try.",
};

// ─── Live log stream generator (demo B) ────────────────────
// Produces a realistic, mostly-healthy POS terminal log with a cluster
// of EMV-kernel-timeout anomalies seeded near the fault window so the AI
// has something to find.
const LOG_TEMPLATES = {
  info: [
    "tx.engine    transaction approved · Visa contactless · $%AMT%",
    "tx.engine    transaction approved · Interac · $%AMT%",
    "net.lte      signal -%DBM% dBm · band B66 · attached",
    "sync.cloud   telemetry batch flushed · %N% events",
    "pos.ui       cart cleared · register 2",
    "auth.host    host response 00 (approved) · %MS% ms",
    "battery      level %BAT%% · charging",
    "heartbeat    OK · uptime %UP%h · rssi -%DBM%",
    "emv.kernel   contactless read OK · AID A0000000041010 · %MS% ms",
  ],
  warn: [
    "net.lte      signal degraded -%DBM% dBm · retrying attach",
    "auth.host    slow host response · %MS% ms (> 2500 ms threshold)",
    "emv.kernel   clock skew detected · SE drift +%MS% ms",
  ],
  error: [
    "emv.kernel   EMV kernel timeout · Mastercard contactless · code 0x6F00",
    "tx.engine    transaction declined · kernel did not respond · ref TX-%REF%",
  ],
};
function rnd(a, b) { return Math.floor(a + Math.random() * (b - a)); }
function fillTpl(t) {
  return t
    .replace("%AMT%", (rnd(420, 8800) / 100).toFixed(2))
    .replace("%DBM%", rnd(58, 96))
    .replace("%N%", rnd(3, 48))
    .replace("%MS%", rnd(120, 980))
    .replace("%BAT%", rnd(62, 98))
    .replace("%UP%", rnd(12, 320))
    .replace("%REF%", String(rnd(100000, 999999)));
}
let _logSeq = 1;
window.makeLogLine = function (force) {
  // force: "error" | "warn" | null. Otherwise weighted: mostly info.
  let level = force;
  if (!level) {
    const r = Math.random();
    level = r < 0.08 ? "warn" : r < 0.1 ? "error" : "info";
  }
  const pool = LOG_TEMPLATES[level];
  const now = new Date(Date.now());
  const ts = now.toTimeString().slice(0, 8) + "." + String(now.getMilliseconds()).padStart(3, "0");
  return {
    id: _logSeq++,
    ts,
    level,
    msg: fillTpl(pool[rnd(0, pool.length)]),
  };
};
// A short pre-seeded backlog so the panel isn't empty on first paint, with
// the EMV anomaly cluster baked in near the end.
window.seedLogBacklog = function () {
  const lines = [];
  for (let i = 0; i < 14; i++) lines.push(window.makeLogLine("info"));
  lines.push(window.makeLogLine("warn"));   // SE clock skew
  for (let i = 0; i < 3; i++) lines.push(window.makeLogLine("info"));
  // The cluster the ticket is about:
  lines.push({ id: _logSeq++, ts: "14:31:44.118", level: "error", msg: "emv.kernel   EMV kernel timeout · Mastercard contactless · code 0x6F00" });
  lines.push({ id: _logSeq++, ts: "14:31:48.402", level: "error", msg: "emv.kernel   EMV kernel timeout · Mastercard contactless · code 0x6F00" });
  lines.push({ id: _logSeq++, ts: "14:31:52.771", level: "error", msg: "emv.kernel   EMV kernel timeout · Mastercard contactless · code 0x6F00" });
  lines.push({ id: _logSeq++, ts: "14:31:57.043", level: "error", msg: "tx.engine    transaction declined · kernel did not respond · ref TX-887122" });
  lines.push({ id: _logSeq++, ts: "14:32:03.900", level: "info", msg: "tx.engine    transaction approved · Visa contactless · $14.20 (different card)" });
  return lines;
};

// ─── Scripted AI engine ────────────────────────────────────
// Deterministic, demo-stable responses. No live model call — every reply
// is authored so the demo always lands the same way.
window.AIEngine = (function () {
  // Sample merchant used by the "fill from a sample" chip.
  const SAMPLE_MERCHANT = {
    name: "Maple Leaf Bakery",
    country: "Canada",
    address: "88 Queen St W, Toronto, ON M5H 2N2",
    phone: "+1 416-555-0177",
    email: "hello@mapleleafbakery.ca",
    tags: ["F&B", "Single-location"],
    notes: "新签约的连锁烘焙商户,先开通基础合约,门店稍后补充。",
  };

  // Light natural-language extraction for free-typed merchant info.
  // Recognises both 中文 and English field cues. Falls back to the sample.
  function parseMerchant(text) {
    if (!text) return null;
    const t = text.replace(/\s+/g, " ").trim();
    const grab = (patterns) => {
      for (const p of patterns) {
        const m = t.match(p);
        if (m && m[1]) return m[1].trim().replace(/[,，。;；]$/, "");
      }
      return null;
    };
    const out = {};
    out.name = grab([/(?:名称|名字|商户名|商家|name)\s*[:：是为]?\s*([^,，。;；\n]+?)(?=[,，。;；\n]|地址|电话|邮箱|国家|$)/i]);
    out.address = grab([/(?:地址|位于|address|addr)\s*[:：是为]?\s*([^,，。;；\n]+?)(?=[,，。;；\n]|电话|邮箱|国家|$)/i]);
    out.phone = grab([/(?:电话|手机|联系|phone|tel)\s*[:：是为]?\s*([+\d][\d\s\-()]{5,})/i]);
    out.email = grab([/([A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})/]);
    const country = grab([/(?:国家|地区|country)\s*[:：是为]?\s*([^,，。;；\n]+?)(?=[,，。;；\n]|$)/i]);
    if (country) {
      const hit = (window.COUNTRIES || []).find(c => country.toLowerCase().includes(c.toLowerCase()) || c.toLowerCase().includes(country.toLowerCase()));
      out.country = hit || country;
    }
    // Heuristic: if address mentions a US state code, default US.
    if (!out.country && out.address && /\b(WA|AZ|CA|NY|TX|WA|OR)\b/.test(out.address)) out.country = "United States";
    if (!out.country) out.country = "Canada";
    // If we got essentially nothing, treat as "use a sample".
    const filled = ["name", "address", "phone", "email"].filter(k => out[k]).length;
    if (filled === 0) return null;
    if (!out.name) out.name = "未命名商户";
    return out;
  }

  // Demo B — structured anomaly analysis of the EMV log cluster.
  function analyzeLogs() {
    return {
      summary: "在 14:31:44–14:31:57 的窗口内检测到 3 次连续 EMV kernel timeout(0x6F00)+ 1 次交易拒绝,全部命中同一张 Mastercard 非接卡;切换卡后立即成功。",
      anomalies: [
        { ts: "14:31:44.118", text: "emv.kernel · EMV kernel timeout · code 0x6F00" },
        { ts: "14:31:48.402", text: "emv.kernel · EMV kernel timeout · code 0x6F00" },
        { ts: "14:31:52.771", text: "emv.kernel · EMV kernel timeout · code 0x6F00" },
        { ts: "14:31:57.043", text: "tx.engine · transaction declined · kernel did not respond" },
      ],
      rootCause: "故障前 1 条 warn 显示安全单元(SE)出现时钟漂移(SE drift),与已知 KB-0091「安全元件时钟漂移」吻合。EMV 内核版本 v2.1.4 落后于 v2.1.6,该问题在新内核已修复。判断为 SE 时钟偏移导致内核握手超时,而非卡片或网络问题。",
      steps: [
        "设备监控 → System → 确认「自动校时(NTP)」已开启;若关闭则从系统托盘强制重新同步。",
        "在 Apps 标签重启 POS-Pro 进程,刷新 EMV 内核握手状态后重试交易。",
        "将该商户的 EMV 内核升级到 CB-EMVL2 v2.1.6(当前 v2.1.4)。",
        "若仍复现,升级到 NPT 进行安全单元固件检查。",
      ],
      confidence: 0.86,
      docs: ["KB-1428 · EMV kernel timeout patterns", "KB-0091 · 安全元件时钟漂移"],
    };
  }

  return { SAMPLE_MERCHANT, parseMerchant, analyzeLogs };
})();
