/* global React */
// ─────────────────────────────────────────────────────────────
// TOMS · AI Chat Box demo — Tickets module
//   · TicketsListScreen   — queue table
//   · TicketDetailScreen  — header + device snapshot + LIVE LOG MONITOR
//     The log monitor streams lines in real time and exposes a one-click
//     "Analyze with AI" button that hands the log context to the Chat
//     Box (demo B) via the event bus.
// ─────────────────────────────────────────────────────────────
const { useState: useStateT, useEffect: useEffectT, useRef: useRefT } = React;
const IcoT = window.Ico;

const TLIST = [
  { id: "T-2026-001", type: "Payment Failure", typeTone: "error", typeIcon: "creditcard",
    title: "EMV kernel timeout — 4 declines in 90 s", deviceSn: "N950-0014-9281",
    sev: "high", sevTone: "warning", status: "New", statusTone: "info", updated: "14:32", live: true },
  { id: "T-2026-002", type: "Network Issue", typeTone: "warning", typeIcon: "link",
    title: "Cellular drops every 20 min during lunch rush", deviceSn: "N750-0099-0040",
    sev: "med", sevTone: "info", status: "Working", statusTone: "info", updated: "11:18" },
  { id: "T-2026-003", type: "Security Alert", typeTone: "error", typeIcon: "shield",
    title: "Root state detected — bootloader unlocked", deviceSn: "N750-0099-0040",
    sev: "critical", sevTone: "danger", status: "Working", statusTone: "warning", updated: "10:14" },
  { id: "T-2026-005", type: "App Crash", typeTone: "warning", typeIcon: "alert",
    title: "POS Pro 4.3.2 crashes on opening tip screen", deviceSn: "N950-0014-3322",
    sev: "high", sevTone: "warning", status: "Replied", statusTone: "info", updated: "May 14" },
];

function TicketsListScreen({ navigate }) {
  const Button = window.Button, Pill = window.Pill, PageHeader = window.PageHeader, Input = window.Input;
  return (
    <div style={{ height: "100%", overflowY: "auto", background: "var(--bg1)" }}>
      <PageHeader title="Tickets"
        subtitle="Customer-reported and auto-generated tickets. Triage, resolve, or escalate to NPT."
        actions={<Button primary icon="plus">New ticket</Button>} />
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px var(--space-6) 10px" }}>
        <Input value="" onChange={() => {}} placeholder="Search ID, title, device SN…"
          prefix={<IcoT name="search" size={13} />} style={{ flex: 1, maxWidth: 360 }} />
        <span style={{ marginLeft: "auto", fontSize: 11.5, color: "var(--fg3)" }}>{TLIST.length} tickets</span>
      </div>
      <div style={{ padding: "4px var(--space-6) var(--space-6)" }}>
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border-2)", borderRadius: "var(--radius-lg)",
          overflow: "hidden", boxShadow: "var(--shadow-1)" }}>
          <div style={{ width: "100%", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 860 }}>
              <thead>
                <tr style={{ background: "var(--bg3)", textAlign: "left" }}>
                  {["ID", "Type", "Title", "Device", "Sev", "Status", "Updated", ""].map((h, i) => (
                    <th key={i} className="overline" style={{ padding: "10px 14px", fontSize: 10.5,
                      borderBottom: "1px solid var(--border-1)", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TLIST.map(t => (
                  <tr key={t.id} onClick={() => navigate("ticket-detail", { ticketId: t.id })}
                    style={{ cursor: "pointer", borderBottom: "1px solid var(--border-1)" }}
                    onMouseEnter={e => e.currentTarget.style.background = "var(--bg-hover)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "12px 14px" }}>
                      <span className="mono" style={{ fontSize: 12.5, fontWeight: 500 }}>{t.id}</span>
                      {t.live && <Pill tone="error" dot size="sm" style={{ marginLeft: 8 }}>LIVE</Pill>}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--fg2)" }}>
                        <IcoT name={t.typeIcon} size={15} style={{ color: `var(--${t.typeTone})` }} />{t.type}
                      </span>
                    </td>
                    <td style={{ padding: "12px 14px", maxWidth: 320 }}>
                      <div className="truncate" style={{ fontSize: 12.5, color: "var(--fg1)", fontWeight: 500 }}>{t.title}</div>
                    </td>
                    <td style={{ padding: "12px 14px" }}><span className="mono" style={{ fontSize: 11.5, color: "var(--fg2)" }}>{t.deviceSn}</span></td>
                    <td style={{ padding: "12px 14px" }}><Pill tone={t.sevTone} dot size="sm">{t.sev}</Pill></td>
                    <td style={{ padding: "12px 14px" }}><Pill tone={t.statusTone} dot size="sm">{t.status}</Pill></td>
                    <td style={{ padding: "12px 14px", fontSize: 11.5, color: "var(--fg2)" }}><span className="mono">{t.updated}</span></td>
                    <td style={{ padding: "12px 14px", textAlign: "right" }}><IcoT name="chevr" size={14} style={{ color: "var(--fg3)" }} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
window.TicketsListScreen = TicketsListScreen;

// ─── Live log monitor ──────────────────────────────────────
function LiveLogMonitor({ analyzedIds }) {
  const Button = window.Button, Pill = window.Pill;
  const [lines, setLines] = useStateT(() => window.seedLogBacklog());
  const [paused, setPaused] = useStateT(false);
  const scrollRef = useRefT(null);
  const pausedRef = useRefT(false);
  pausedRef.current = paused;

  useEffectT(() => {
    const iv = setInterval(() => {
      if (pausedRef.current) return;
      setLines(prev => {
        const next = [...prev, window.makeLogLine()];
        return next.length > 240 ? next.slice(next.length - 240) : next;
      });
    }, 850);
    return () => clearInterval(iv);
  }, []);

  // Auto-scroll to bottom unless paused.
  useEffectT(() => {
    const el = scrollRef.current;
    if (el && !paused) el.scrollTop = el.scrollHeight;
  }, [lines, paused]);

  const errorCount = lines.filter(l => l.level === "error").length;
  const lvlColor = { info: "var(--fg3)", warn: "var(--warning-700, var(--warning))", error: "var(--error-700, var(--error))" };
  const lvlLabel = { info: "INFO", warn: "WARN", error: "ERR " };

  const analyze = () => {
    // Hand the recent anomaly context to the Chat Box.
    const anomalies = lines.filter(l => l.level === "error" || l.level === "warn").slice(-8);
    window.AppBus.emit("chat:analyzeLogs", {
      device: window.DEMO_DEVICE,
      ticket: window.DEMO_TICKET,
      anomalies,
      window: "14:31:30 – 14:32:30",
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", borderRadius: "var(--radius-xl)",
      overflow: "hidden", border: "1px solid var(--border-2)", boxShadow: "var(--shadow-2)" }}>
      {/* Toolbar */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px",
        background: "var(--bg2)", borderBottom: "1px solid var(--border-1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="log-live-dot" style={{ width: 8, height: 8, borderRadius: "50%",
            background: paused ? "var(--fg4)" : "var(--success)" }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--fg1)" }}>Live log monitor</span>
          <span className="mono" style={{ fontSize: 11, color: "var(--fg3)" }}>· {window.DEMO_DEVICE.sn}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
          {errorCount > 0 && <Pill tone="error" dot size="sm">{errorCount} errors</Pill>}
          <Button size="sm" icon={paused ? "play" : "pause"} onClick={() => setPaused(p => !p)}>
            {paused ? "Resume" : "Pause"}
          </Button>
          <button onClick={analyze} title="把当前日志交给 AI 分析"
            style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 30, padding: "0 12px",
              borderRadius: "var(--radius-md)", border: "none", cursor: "pointer",
              background: "var(--accent-vivid)", color: "#fff", fontSize: 12.5, fontWeight: 600,
              boxShadow: "var(--shadow-cta)" }}>
            <IcoT name="sparkle" size={14} stroke={0} style={{ fill: "currentColor" }} />
            Analyze with AI
          </button>
        </div>
      </div>

      {/* Console */}
      <div ref={scrollRef} style={{ height: 320, overflowY: "auto", background: "var(--color-brand-mono-strong, #15151c)",
        padding: "8px 0", fontFamily: "var(--font-mono)", fontSize: 12, lineHeight: 1.7 }}>
        {lines.map(l => {
          const isHit = analyzedIds && analyzedIds.has(l.id);
          return (
            <div key={l.id} style={{
              display: "flex", gap: 12, padding: "1px 14px",
              background: l.level === "error" ? "color-mix(in oklab, var(--error) 22%, transparent)"
                : l.level === "warn" ? "color-mix(in oklab, var(--warning) 14%, transparent)" : "transparent",
              boxShadow: isHit ? "inset 3px 0 0 var(--accent-vivid)" : "none",
            }}>
              <span style={{ color: "oklch(62% 0.02 260)", flexShrink: 0 }}>{l.ts}</span>
              <span style={{ color: l.level === "info" ? "oklch(60% 0.02 260)" : (l.level === "error" ? "oklch(78% 0.16 25)" : "oklch(80% 0.13 75)"),
                flexShrink: 0, fontWeight: 600, width: 34 }}>{lvlLabel[l.level]}</span>
              <span style={{ color: l.level === "info" ? "oklch(82% 0.01 260)" : "oklch(92% 0.02 60)", whiteSpace: "pre-wrap" }}>{l.msg}</span>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 14px", background: "var(--bg2)",
        borderTop: "1px solid var(--border-1)", fontSize: 11, color: "var(--fg3)" }}>
        <IcoT name="info" size={13} />
        实时流(模拟)。点击 <strong style={{ color: "var(--accent-vivid)" }}>Analyze with AI</strong> 把日志交给助手做异常分析。
      </div>
    </div>
  );
}

function TicketDetailScreen({ navigate, analyzedIds }) {
  const Pill = window.Pill, PageHeader = window.PageHeader, Button = window.Button;
  const t = window.DEMO_TICKET, d = window.DEMO_DEVICE;
  const meta = [
    ["Merchant", d.merchant], ["Store", d.store], ["MID", d.mid], ["TID", d.tid],
    ["App version", d.app], ["Android", d.android], ["Network", d.network],
    ["EMV kernel", d.emvKernel + " (latest " + d.latestKernel + ")"],
  ];
  return (
    <div style={{ height: "100%", overflowY: "auto", background: "var(--bg1)" }}>
      <PageHeader title={t.title}
        breadcrumb={<><button onClick={() => navigate("tickets")} style={{ color: "var(--fg3)", cursor: "pointer" }}>Tickets</button><IcoT name="chevr" size={12} /><span className="mono">{t.id}</span></>}
        actions={<>
          <Button icon="refresh">Refresh</Button>
          <Button primary>Assign to me</Button>
        </>} />

      <div style={{ padding: "var(--space-6)", display: "grid", gridTemplateColumns: "minmax(0,1fr) 320px", gap: 18, maxWidth: 1280, margin: "0 auto" }}>
        {/* Main column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <Pill tone="error" dot>Payment Failure</Pill>
            <Pill tone="warning" dot>High</Pill>
            <Pill tone="info" dot>New</Pill>
            <Pill tone="neutral"><span className="mono" style={{ fontSize: 11 }}>{t.deviceSn}</span></Pill>
          </div>
          <window.Card pad={18}>
            <div className="overline" style={{ fontSize: 10.5, marginBottom: 8 }}>Description</div>
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--fg1)", lineHeight: 1.6 }}>{t.description}</p>
          </window.Card>

          {/* The live log monitor — the heart of demo B */}
          <LiveLogMonitor analyzedIds={analyzedIds} />
        </div>

        {/* Side column — device snapshot */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <window.Card pad={18}>
            <div className="overline" style={{ fontSize: 10.5, marginBottom: 12 }}>Device snapshot</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {meta.map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 12 }}>
                  <span style={{ color: "var(--fg3)" }}>{k}</span>
                  <span className="mono" style={{ color: "var(--fg1)", textAlign: "right", maxWidth: 180 }}>{v}</span>
                </div>
              ))}
            </div>
          </window.Card>
          <window.Card pad={18}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <IcoT name="sparkle" size={15} stroke={0} style={{ fill: "var(--accent-vivid)" }} />
              <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--fg1)" }}>AI 助手</span>
            </div>
            <p style={{ margin: "0 0 12px", fontSize: 12, color: "var(--fg2)", lineHeight: 1.55 }}>
              日志监控里检测到异常?把它交给助手,自动定位异常行、给出根因与处置建议。
            </p>
            <Button size="sm" icon="sparkle" style={{ width: "100%" }}
              onClick={() => window.AppBus.emit("chat:analyzeLogs", {
                device: window.DEMO_DEVICE, ticket: window.DEMO_TICKET,
                anomalies: [], window: "14:31:30 – 14:32:30",
              })}>
              Analyze logs with AI
            </Button>
          </window.Card>
        </div>
      </div>
    </div>
  );
}
window.TicketDetailScreen = TicketDetailScreen;
