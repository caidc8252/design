/* global React */
// ─────────────────────────────────────────────────────────────
// TOMS · AI Chat Box demo — Shell (sidebar menu + top status bar)
// ─────────────────────────────────────────────────────────────
const { useState: useStateS } = React;
const IcoS = window.Ico;

// ─── Sidebar ───────────────────────────────────────────────
const NAV_SECTIONS = [
  {
    title: null,
    items: [{ id: "overview", label: "Overview", icon: "home", disabled: true }],
  },
  {
    title: "Manage",
    items: [
      { id: "merchants", label: "Merchants", icon: "store" },
      { id: "tickets", label: "Tickets", icon: "ticket", badge: 4 },
      { id: "devices", label: "Devices", icon: "device", disabled: true },
      { id: "firmware", label: "Firmware", icon: "package", disabled: true },
    ],
  },
  {
    title: "System",
    items: [{ id: "settings", label: "Settings", icon: "settings", disabled: true }],
  },
];

function Sidebar({ screen, navigate }) {
  const activeTop = screen === "merchant-new" ? "merchants"
    : screen === "ticket-detail" ? "tickets" : screen;
  return (
    <aside style={{
      width: 220, flexShrink: 0, height: "100%", display: "flex", flexDirection: "column",
      background: "var(--bg3)", borderRight: "1px solid var(--border-1)",
    }}>
      {/* Logo lockup */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 18px 14px" }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8, flexShrink: 0,
          background: "var(--color-brand-mono-strong, #16161e)",
          display: "grid", placeItems: "center",
        }}>
          <span style={{ color: "#fff", fontWeight: 700, fontSize: 15, fontFamily: "var(--font-mono)", letterSpacing: "-0.04em" }}>T</span>
        </div>
        <div style={{ lineHeight: 1.1 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--fg1)", letterSpacing: "-0.01em" }}>TOMS</div>
          <div style={{ fontSize: 10.5, color: "var(--fg3)" }}>Terminal Ops</div>
        </div>
      </div>

      <nav style={{ flex: 1, overflowY: "auto", padding: "6px 10px 14px" }}>
        {NAV_SECTIONS.map((sec, si) => (
          <div key={si} style={{ marginTop: si === 0 ? 0 : 14 }}>
            {sec.title && (
              <div className="overline" style={{ fontSize: 10, padding: "0 8px 6px", color: "var(--fg3)" }}>{sec.title}</div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {sec.items.map(it => {
                const on = activeTop === it.id;
                return (
                  <button key={it.id} disabled={it.disabled}
                    onClick={() => !it.disabled && navigate(it.id)}
                    title={it.disabled ? "演示中未启用" : it.label}
                    style={{
                      display: "flex", alignItems: "center", gap: 10, width: "100%",
                      padding: "7px 8px", borderRadius: "var(--radius-md)", textAlign: "left",
                      fontSize: 13, fontWeight: on ? 600 : 450,
                      color: it.disabled ? "var(--color-text-disabled)" : on ? "var(--fg1)" : "var(--fg2)",
                      background: on ? "var(--bg2)" : "transparent",
                      border: on ? "1px solid var(--border-1)" : "1px solid transparent",
                      boxShadow: on ? "var(--shadow-1)" : "none",
                      cursor: it.disabled ? "not-allowed" : "pointer",
                      transition: "background var(--duration-fast)",
                    }}
                    onMouseEnter={e => { if (!it.disabled && !on) e.currentTarget.style.background = "var(--bg-hover)"; }}
                    onMouseLeave={e => { if (!on) e.currentTarget.style.background = "transparent"; }}>
                    <span style={{ display: "inline-flex", color: on ? "var(--accent)" : "currentColor" }}>
                      <IcoS name={it.icon} size={17} stroke={1.7} />
                    </span>
                    <span style={{ flex: 1 }}>{it.label}</span>
                    {it.badge != null && (
                      <span className="mono num" style={{
                        fontSize: 10.5, fontWeight: 600, padding: "1px 6px", borderRadius: 999,
                        background: on ? "var(--accent-soft)" : "var(--bg2)",
                        color: on ? "var(--accent)" : "var(--fg3)",
                        border: "1px solid var(--border-1)",
                      }}>{it.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Tenant footer */}
      <div style={{ padding: "10px 12px", borderTop: "1px solid var(--border-1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "6px 6px", borderRadius: "var(--radius-md)" }}>
          <div style={{ width: 26, height: 26, borderRadius: "50%", flexShrink: 0,
            background: "var(--accent-soft)", color: "var(--accent)",
            display: "grid", placeItems: "center", fontSize: 11, fontWeight: 600 }}>NB</div>
          <div style={{ flex: 1, minWidth: 0, lineHeight: 1.2 }}>
            <div className="truncate" style={{ fontSize: 12.5, fontWeight: 500, color: "var(--fg1)" }}>Northbay Devices</div>
            <div style={{ fontSize: 10.5, color: "var(--fg3)" }}>ISO · Maya Hassan</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
window.Sidebar = Sidebar;

// ─── Top status bar ────────────────────────────────────────
function Topbar({ screen, onOpenChat }) {
  const titleMap = {
    merchants: "Merchants", "merchant-new": "Merchants / New",
    tickets: "Tickets", "ticket-detail": "Tickets / T-2026-001",
  };
  return (
    <header style={{
      height: 56, flexShrink: 0, display: "flex", alignItems: "center", gap: 14,
      padding: "0 var(--space-6)", background: "var(--bg2)",
      borderBottom: "1px solid var(--border-1)", overflow: "hidden",
    }}>
      {/* Context label */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        <span style={{ color: "var(--fg3)", display: "inline-flex" }}><IcoS name="panelLeft" size={17} /></span>
        <span style={{ fontSize: 13.5, fontWeight: 500, color: "var(--fg1)", whiteSpace: "nowrap" }}>{titleMap[screen] || "Console"}</span>
      </div>

      {/* Fleet status group — collapses gracefully when the chat dock is open */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginLeft: 6,
        flexShrink: 1, minWidth: 0, overflow: "hidden" }}>
        <StatusStat dot="var(--success)" label="Production" value="48,210 online" />
        <StatusStat dot="var(--warning)" label="Pending sync" value="36" />
        <StatusStat dot="var(--info)" label="Open tickets" value="4" />
      </div>

      <div style={{ flex: "1 0 12px", minWidth: 8 }} />

      {/* Global search */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8, flex: "0 1 240px", minWidth: 130, height: 34,
        padding: "0 11px", borderRadius: "var(--radius-md)",
        background: "var(--bg1)", border: "1px solid var(--border-2)", color: "var(--fg3)",
      }}>
        <IcoS name="search" size={14} />
        <span style={{ fontSize: 12.5, flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Search terminals, MID, SN…</span>
        <kbd style={{ fontSize: 10, flexShrink: 0 }}>⌘K</kbd>
      </div>

      {/* AI trigger in the status bar */}
      <button onClick={onOpenChat} title="打开 AI 助手"
        style={{
          display: "inline-flex", alignItems: "center", gap: 6, height: 34, padding: "0 12px",
          borderRadius: "var(--radius-md)", border: "1px solid color-mix(in oklab, var(--accent-vivid) 35%, var(--border-2))",
          background: "var(--accent-vivid-soft)", color: "var(--accent-vivid)",
          fontSize: 12.5, fontWeight: 600, cursor: "pointer",
          whiteSpace: "nowrap", flexShrink: 0,
        }}>
        <IcoS name="sparkle" size={15} stroke={0} style={{ fill: "currentColor" }} />
        Ask AI
      </button>

      <button title="Notifications" style={{ color: "var(--fg2)", display: "inline-flex", padding: 4, flexShrink: 0 }}>
        <IcoS name="bell" size={18} />
      </button>
      <div style={{ width: 30, height: 30, borderRadius: "50%", background: "var(--accent-soft)", flexShrink: 0,
        color: "var(--accent)", display: "grid", placeItems: "center", fontSize: 11.5, fontWeight: 600 }}>MH</div>
    </header>
  );
}
function StatusStat({ dot, label, value }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7, flexShrink: 0, whiteSpace: "nowrap" }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: dot, flexShrink: 0 }} />
      <span style={{ fontSize: 11.5, color: "var(--fg3)" }}>{label}</span>
      <span className="mono num" style={{ fontSize: 12, fontWeight: 600, color: "var(--fg1)" }}>{value}</span>
    </div>
  );
}
window.Topbar = Topbar;
