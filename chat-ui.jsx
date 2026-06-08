/* global React */
// ─────────────────────────────────────────────────────────────
// TOMS · AI Chat Box demo — shared UI primitives
// Lifted from the Carbon Customer Portal visual vocabulary:
// Geist + Geist Mono, warm off-white neutrals, midnight-indigo CTA,
// 1.5px stroke icons, bordered cards with a hairline + subtle shadow.
// ─────────────────────────────────────────────────────────────
const { useState: useStateU, useEffect: useEffectU, useRef: useRefU } = React;

// ─── Icon set (24×24, 1.5–1.6px stroke, round, currentColor) ──
const Icon = ({ d, size = 16, stroke = 1.6, fill = "none", style }) => (
  React.createElement("svg", {
    width: size, height: size, viewBox: "0 0 24 24", fill,
    stroke: "currentColor", strokeWidth: stroke,
    strokeLinecap: "round", strokeLinejoin: "round", style,
  }, typeof d === "string" ? React.createElement("path", { d }) : d)
);

const ICONS = {
  home:    <><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/></>,
  store:   <><path d="M3 9l1.5-5h15L21 9"/><path d="M5 9v11h14V9"/><path d="M9 20v-5h6v5"/></>,
  ticket:  <><path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12"/></>,
  device:  <><rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="17.5" r="0.7" fill="currentColor"/></>,
  package: <><path d="M3 8 12 3l9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v10"/></>,
  settings:<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1A2 2 0 1 1 4.3 17l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 7 4.3l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></>,
  search:  <><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></>,
  bell:    <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/></>,
  plus:    <><path d="M12 5v14M5 12h14"/></>,
  check:   <><path d="m4.5 12.5 5 5 10-11"/></>,
  x:       <><path d="M6 6l12 12M18 6 6 18"/></>,
  chevr:   <><path d="m9 6 6 6-6 6"/></>,
  chevl:   <><path d="m15 6-6 6 6 6"/></>,
  chevdown:<><path d="m6 9 6 6 6-6"/></>,
  arrowR:  <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  refresh: <><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 4v4h-4"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 20v-4h4"/></>,
  alert:   <><path d="M12 9v4M12 17h0"/><path d="M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></>,
  info:    <><circle cx="12" cy="12" r="9"/><path d="M12 8h0M11 12h1v5h1"/></>,
  shield:  <><path d="M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6z"/></>,
  pause:   <><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></>,
  play:    <><path d="M7 5v14l12-7z"/></>,
  send:    <><path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/></>,
  sparkle: <><path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/></>,
  creditcard: <><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/></>,
  link:    <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></>,
  clock:   <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  user:    <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
  copy:    <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></>,
  doc:     <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></>,
  panelLeft: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></>,
  pin:     <><path d="M12 21s7-5.7 7-11a7 7 0 0 0-14 0c0 5.3 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></>,
};

const Ico = ({ name, size = 16, stroke = 1.6, style }) =>
  Icon({ d: ICONS[name] || ICONS.info, size, stroke, style });
window.Ico = Ico;

// ─── Button ───────────────────────────────────────────────
function Button({ children, primary, danger, icon, iconRight, size = "md", onClick, disabled, style, title, id }) {
  const [hover, setHover] = useStateU(false);
  const h = size === "sm" ? 30 : size === "lg" ? 44 : 36;
  const px = size === "sm" ? 11 : 14;
  let bg, color, border, boxShadow;
  if (primary) {
    bg = hover ? "var(--accent-hover)" : "var(--accent)";
    color = "var(--accent-on)"; border = "none";
    boxShadow = "var(--shadow-cta)";
  } else if (danger) {
    bg = hover ? "color-mix(in oklab, var(--error) 12%, var(--bg2))" : "var(--bg2)";
    color = "var(--error-700, var(--error))"; border = "1px solid var(--border-2)";
    boxShadow = "var(--shadow-1)";
  } else {
    bg = hover ? "var(--bg-hover)" : "var(--bg2)";
    color = "var(--fg1)"; border = "1px solid var(--border-2)";
    boxShadow = "var(--shadow-1)";
  }
  return (
    <button id={id} title={title} onClick={onClick} disabled={disabled}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7,
        height: h, padding: `0 ${px}px`, borderRadius: "var(--radius-md)",
        fontSize: size === "sm" ? 12.5 : 13.5, fontWeight: 500, fontFamily: "var(--font-sans)",
        whiteSpace: "nowrap", cursor: disabled ? "not-allowed" : "pointer",
        background: bg, color, border, boxShadow,
        opacity: disabled ? 0.5 : 1,
        transition: "background var(--duration-fast) var(--easing-standard)",
        ...style,
      }}>
      {icon && <Ico name={icon} size={size === "sm" ? 14 : 16} stroke={1.7} />}
      {children}
      {iconRight && <Ico name={iconRight} size={size === "sm" ? 14 : 16} stroke={1.7} />}
    </button>
  );
}
window.Button = Button;

// ─── Pill / badge ─────────────────────────────────────────
const PILL_TONES = {
  neutral: { bg: "var(--bg3)", fg: "var(--fg2)", dot: "var(--fg3)" },
  info:    { bg: "var(--info-bg)", fg: "var(--info-700, var(--info))", dot: "var(--info)" },
  success: { bg: "var(--success-bg)", fg: "var(--success-700, var(--success))", dot: "var(--success)" },
  warning: { bg: "var(--warning-bg)", fg: "var(--warning-700, var(--warning))", dot: "var(--warning)" },
  error:   { bg: "var(--error-bg)", fg: "var(--error-700, var(--error))", dot: "var(--error)" },
  danger:  { bg: "var(--error-bg)", fg: "var(--error-700, var(--error))", dot: "var(--error)" },
  accent:  { bg: "var(--accent-soft)", fg: "var(--accent)", dot: "var(--accent)" },
};
function Pill({ children, tone = "neutral", dot, size = "md", style }) {
  const t = PILL_TONES[tone] || PILL_TONES.neutral;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      height: size === "sm" ? 20 : 24, padding: size === "sm" ? "0 8px" : "0 10px",
      borderRadius: "var(--radius-full)", background: t.bg, color: t.fg,
      fontSize: size === "sm" ? 11 : 12, fontWeight: 500, whiteSpace: "nowrap",
      lineHeight: 1, ...style,
    }}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: "50%", background: t.dot, flexShrink: 0 }} />}
      {children}
    </span>
  );
}
window.Pill = Pill;

// ─── Card ─────────────────────────────────────────────────
function Card({ children, style, pad = 20 }) {
  return (
    <div style={{
      background: "var(--bg2)", border: "1px solid var(--border-1)",
      borderRadius: "var(--radius-xl)", padding: pad, boxShadow: "var(--shadow-2)",
      ...style,
    }}>{children}</div>
  );
}
window.Card = Card;

// ─── Field (label + control wrapper) ──────────────────────
function Field({ label, required, hint, children, highlight, style }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, ...style }}>
      {label && (
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 12.5, fontWeight: 500, color: "var(--fg2)", whiteSpace: "nowrap" }}>{label}</span>
          {required && <span style={{ color: "var(--error)", fontSize: 12 }}>*</span>}
          {highlight && (
            <span className="ai-fill-badge" style={{
              display: "inline-flex", alignItems: "center", gap: 3,
              fontSize: 9.5, fontWeight: 600, letterSpacing: "0.04em",
              color: "var(--accent-vivid)", marginLeft: "auto",
            }}>
              <Ico name="sparkle" size={11} stroke={0} style={{ fill: "var(--accent-vivid)" }} />
              AI
            </span>
          )}
        </span>
      )}
      {children}
      {hint && <span style={{ fontSize: 11, color: "var(--fg3)" }}>{hint}</span>}
    </label>
  );
}
window.Field = Field;

// ─── Text input ───────────────────────────────────────────
function Input({ value, onChange, placeholder, prefix, mono, highlight, disabled, type = "text", style, onKeyDown, autoFocus }) {
  const [focus, setFocus] = useStateU(false);
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8, height: 38,
      padding: "0 12px", borderRadius: "var(--radius-md)",
      background: disabled ? "var(--bg3)" : "var(--bg2)",
      border: "1px solid " + (highlight ? "var(--accent-vivid)" : focus ? "var(--color-border-focus)" : "var(--border-2)"),
      boxShadow: highlight ? "0 0 0 3px color-mix(in oklab, var(--accent-vivid) 18%, transparent)"
        : focus ? "var(--shadow-focus)" : "none",
      transition: "box-shadow var(--duration-fast), border-color var(--duration-fast), background var(--duration-normal)",
      ...style,
    }}>
      {prefix && <span style={{ color: "var(--fg3)", display: "inline-flex" }}>{prefix}</span>}
      <input value={value} onChange={onChange} placeholder={placeholder} disabled={disabled}
        type={type} onKeyDown={onKeyDown} autoFocus={autoFocus}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={{
          flex: 1, minWidth: 0, border: 0, outline: 0, background: "transparent",
          fontSize: 13.5, color: "var(--fg1)",
          fontFamily: mono ? "var(--font-mono)" : "var(--font-sans)",
          fontVariantNumeric: mono ? "tabular-nums" : "normal",
        }} />
    </div>
  );
}
window.Input = Input;

// ─── Select ───────────────────────────────────────────────
function Select({ value, onChange, children, highlight, style }) {
  return (
    <div style={{ position: "relative", ...style }}>
      <select value={value} onChange={onChange} style={{
        appearance: "none", width: "100%", height: 38, padding: "0 32px 0 12px",
        borderRadius: "var(--radius-md)", background: "var(--bg2)",
        border: "1px solid " + (highlight ? "var(--accent-vivid)" : "var(--border-2)"),
        boxShadow: highlight ? "0 0 0 3px color-mix(in oklab, var(--accent-vivid) 18%, transparent)" : "none",
        fontSize: 13.5, color: "var(--fg1)", fontFamily: "var(--font-sans)", cursor: "pointer",
        transition: "box-shadow var(--duration-fast), border-color var(--duration-fast)",
      }}>{children}</select>
      <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
        pointerEvents: "none", color: "var(--fg3)", display: "inline-flex" }}>
        <Ico name="chevdown" size={15} />
      </span>
    </div>
  );
}
window.Select = Select;

// ─── Textarea ─────────────────────────────────────────────
function Textarea({ value, onChange, placeholder, rows = 3, highlight, style }) {
  const [focus, setFocus] = useStateU(false);
  return (
    <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
      style={{
        width: "100%", padding: "9px 12px", borderRadius: "var(--radius-md)",
        background: "var(--bg2)", resize: "vertical",
        border: "1px solid " + (highlight ? "var(--accent-vivid)" : focus ? "var(--color-border-focus)" : "var(--border-2)"),
        boxShadow: highlight ? "0 0 0 3px color-mix(in oklab, var(--accent-vivid) 18%, transparent)"
          : focus ? "var(--shadow-focus)" : "none",
        fontSize: 13.5, color: "var(--fg1)", fontFamily: "var(--font-sans)", lineHeight: 1.5,
        transition: "box-shadow var(--duration-fast), border-color var(--duration-fast)",
        ...style,
      }} />
  );
}
window.Textarea = Textarea;

// ─── Page header ──────────────────────────────────────────
function PageHeader({ title, subtitle, actions, breadcrumb }) {
  return (
    <div style={{
      padding: "18px var(--space-6) 16px", borderBottom: "1px solid var(--border-1)",
      background: "var(--bg2)", flexShrink: 0,
    }}>
      {breadcrumb && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8,
          fontSize: 12, color: "var(--fg3)" }}>{breadcrumb}</div>
      )}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 className="h2" style={{ margin: 0, fontSize: 22 }}>{title}</h2>
          {subtitle && <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--fg2)", maxWidth: 720 }}>{subtitle}</p>}
        </div>
        {actions && <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>{actions}</div>}
      </div>
    </div>
  );
}
window.PageHeader = PageHeader;

// ─── Toast ────────────────────────────────────────────────
function Toast({ toast }) {
  if (!toast) return null;
  const tone = PILL_TONES[toast.tone] || PILL_TONES.neutral;
  return (
    <div className="a-fade" style={{
      position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)",
      zIndex: 1080, display: "flex", alignItems: "center", gap: 10,
      padding: "11px 16px", borderRadius: "var(--radius-lg)",
      background: "var(--color-brand-mono-strong, #1a1a22)", color: "#fff",
      boxShadow: "var(--shadow-4)", fontSize: 13, fontWeight: 500,
    }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: tone.dot }} />
      {toast.message}
    </div>
  );
}
window.Toast = Toast;

window.COUNTRIES = ["Canada", "United States", "Mexico", "United Kingdom", "Germany", "France", "Australia", "Japan", "Singapore", "Brazil"];
