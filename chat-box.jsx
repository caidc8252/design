/* global React */
// ─────────────────────────────────────────────────────────────
// TOMS · AI Chat Box demo — the Chat Box panel + floating trigger
// Presentational. All orchestration (parsing, form-fill, log analysis)
// lives in the App and is passed down — the panel just renders messages
// and forwards user input.
// ─────────────────────────────────────────────────────────────
const { useState: useStateC, useEffect: useEffectC, useRef: useRefC } = React;
const IcoC = window.Ico;

// Render a message body with **bold** and line breaks.
function RichText({ text }) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return (
    <span>
      {parts.map((p, i) => p.startsWith("**") && p.endsWith("**")
        ? <strong key={i} style={{ fontWeight: 600 }}>{p.slice(2, -2)}</strong>
        : p.split("\n").map((line, j, arr) => <React.Fragment key={i + "-" + j}>{line}{j < arr.length - 1 && <br />}</React.Fragment>))}
    </span>
  );
}

function MerchantCard({ data }) {
  const rows = [
    ["名称", data.name], ["国家", data.country], ["地址", data.address],
    ["电话", data.phone], ["邮箱", data.email],
    ["标签", (data.tags || []).join(" · ")],
  ].filter(r => r[1]);
  return (
    <div style={{ marginTop: 8, border: "1px solid var(--border-1)", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
      {rows.map(([k, v], i) => (
        <div key={k} style={{ display: "flex", gap: 10, padding: "6px 10px", fontSize: 12,
          borderTop: i ? "1px solid var(--border-1)" : "none", background: "var(--bg2)" }}>
          <span style={{ color: "var(--fg3)", width: 38, flexShrink: 0 }}>{k}</span>
          <span style={{ color: "var(--fg1)" }}>{v}</span>
        </div>
      ))}
    </div>
  );
}

function AnalysisCard({ data }) {
  return (
    <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 10 }}>
      <div>
        <div className="overline" style={{ fontSize: 9.5, color: "var(--accent-vivid)", marginBottom: 4 }}>异常定位</div>
        <div style={{ border: "1px solid color-mix(in oklab, var(--error) 30%, transparent)", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
          {data.anomalies.map((a, i) => (
            <div key={i} style={{ display: "flex", gap: 8, padding: "5px 9px", fontSize: 11,
              fontFamily: "var(--font-mono)", background: "color-mix(in oklab, var(--error) 8%, var(--bg2))",
              borderTop: i ? "1px solid color-mix(in oklab, var(--error) 18%, transparent)" : "none" }}>
              <span style={{ color: "var(--fg3)" }}>{a.ts}</span>
              <span style={{ color: "var(--error-700, var(--error))" }}>{a.text}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="overline" style={{ fontSize: 9.5, color: "var(--accent-vivid)", marginBottom: 4 }}>根因分析</div>
        <p style={{ margin: 0, fontSize: 12.5, color: "var(--fg1)", lineHeight: 1.6 }}>{data.rootCause}</p>
      </div>
      <div>
        <div className="overline" style={{ fontSize: 9.5, color: "var(--accent-vivid)", marginBottom: 4 }}>处置建议</div>
        <ol style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--fg1)", lineHeight: 1.6, display: "flex", flexDirection: "column", gap: 4 }}>
          {data.steps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", paddingTop: 2 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--fg3)" }}>
          置信度
          <span style={{ width: 64, height: 6, borderRadius: 99, background: "var(--bg3)", overflow: "hidden", display: "inline-block" }}>
            <span style={{ display: "block", height: "100%", width: (data.confidence * 100) + "%", background: "var(--accent-vivid)" }} />
          </span>
          <span className="mono" style={{ color: "var(--fg1)", fontWeight: 600 }}>{Math.round(data.confidence * 100)}%</span>
        </span>
        {data.docs.map(doc => (
          <span key={doc} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10.5, color: "var(--fg2)",
            padding: "2px 7px", borderRadius: 99, background: "var(--bg3)", border: "1px solid var(--border-1)" }}>
            <IcoC name="doc" size={11} />{doc}
          </span>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({ m }) {
  const isUser = m.role === "user";
  if (m.kind === "status") {
    return (
      <div className="a-fade" style={{ display: "flex", alignItems: "center", gap: 7, padding: "2px 4px", color: "var(--fg3)", fontSize: 11.5 }}>
        <IcoC name={m.icon || "check"} size={13} style={{ color: "var(--accent-vivid)" }} />
        <RichText text={m.text} />
      </div>
    );
  }
  return (
    <div className="a-fade" style={{ display: "flex", gap: 9, flexDirection: isUser ? "row-reverse" : "row" }}>
      {!isUser && (
        <div style={{ width: 26, height: 26, flexShrink: 0, borderRadius: 8, background: "var(--accent-vivid-soft)",
          color: "var(--accent-vivid)", display: "grid", placeItems: "center" }}>
          <IcoC name="sparkle" size={15} stroke={0} style={{ fill: "currentColor" }} />
        </div>
      )}
      <div style={{ maxWidth: "84%" }}>
        <div style={{
          padding: "9px 12px", borderRadius: 12,
          borderTopRightRadius: isUser ? 3 : 12, borderTopLeftRadius: isUser ? 12 : 3,
          background: isUser ? "var(--accent)" : "var(--bg2)",
          color: isUser ? "var(--accent-on)" : "var(--fg1)",
          border: isUser ? "none" : "1px solid var(--border-1)",
          boxShadow: isUser ? "var(--shadow-1)" : "var(--shadow-1)",
          fontSize: 13, lineHeight: 1.55,
        }}>
          {m.text && <RichText text={m.text} />}
          {m.kind === "merchant-card" && <MerchantCard data={m.data} />}
          {m.kind === "analysis" && <AnalysisCard data={m.data} />}
        </div>
        {m.actions && m.actions.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 7 }}>
            {m.actions.map((a, i) => (
              <button key={i} onClick={a.onClick} style={{
                display: "inline-flex", alignItems: "center", gap: 5, height: 28, padding: "0 11px",
                borderRadius: "var(--radius-full)", cursor: "pointer", fontSize: 12, fontWeight: 500,
                background: a.primary ? "var(--accent-vivid)" : "var(--bg2)",
                color: a.primary ? "#fff" : "var(--accent-vivid)",
                border: a.primary ? "none" : "1px solid color-mix(in oklab, var(--accent-vivid) 35%, var(--border-2))",
              }}>
                {a.icon && <IcoC name={a.icon} size={13} stroke={a.primary ? 0 : 1.7} style={a.icon === "sparkle" ? { fill: "currentColor" } : undefined} />}
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="a-fade" style={{ display: "flex", gap: 9 }}>
      <div style={{ width: 26, height: 26, flexShrink: 0, borderRadius: 8, background: "var(--accent-vivid-soft)",
        color: "var(--accent-vivid)", display: "grid", placeItems: "center" }}>
        <IcoC name="sparkle" size={15} stroke={0} style={{ fill: "currentColor" }} />
      </div>
      <div style={{ padding: "11px 14px", borderRadius: 12, borderTopLeftRadius: 3, background: "var(--bg2)", border: "1px solid var(--border-1)", display: "flex", gap: 4 }}>
        {[0, 1, 2].map(i => <span key={i} className="typing-dot" style={{ animationDelay: i * 0.16 + "s" }} />)}
      </div>
    </div>
  );
}

function ChatBox({ open, setOpen, messages, busy, onSend, suggestions }) {
  const [text, setText] = useStateC("");
  const scrollRef = useRefC(null);

  useEffectC(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy, open]);

  const submit = () => {
    const v = text.trim();
    if (!v || busy) return;
    setText("");
    onSend(v);
  };

  // Floating trigger (FAB) when closed
  if (!open) {
    return (
      <button onClick={() => setOpen(true)} title="AI 助手" aria-label="打开 AI 助手"
        style={{
          position: "fixed", right: 24, bottom: 24, zIndex: 1090,
          width: 56, height: 56, borderRadius: "50%", border: "none", cursor: "pointer",
          background: "var(--accent-vivid)", color: "#fff",
          boxShadow: "0 8px 24px color-mix(in oklab, var(--accent-vivid) 45%, transparent), var(--shadow-cta)",
          display: "grid", placeItems: "center",
        }}
        onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
        onMouseLeave={e => e.currentTarget.style.transform = "none"}>
        <span className="fab-pulse" />
        <IcoC name="sparkle" size={26} stroke={0} style={{ fill: "currentColor", position: "relative" }} />
      </button>
    );
  }

  return (
    <div className="chat-dock-in" style={{
      width: 400, flexShrink: 0, height: "100%",
      display: "flex", flexDirection: "column",
      background: "var(--bg1)", borderLeft: "1px solid var(--border-2)",
      boxShadow: "-10px 0 28px oklch(0% 0 0 / 0.05)", overflow: "hidden",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px",
        background: "var(--bg2)", borderBottom: "1px solid var(--border-1)" }}>
        <div style={{ width: 30, height: 30, borderRadius: 9, background: "var(--accent-vivid-soft)",
          color: "var(--accent-vivid)", display: "grid", placeItems: "center" }}>
          <IcoC name="sparkle" size={17} stroke={0} style={{ fill: "currentColor" }} />
        </div>
        <div style={{ flex: 1, lineHeight: 1.2 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--fg1)" }}>TOMS Assistant</div>
          <div style={{ fontSize: 10.5, color: "var(--fg3)", display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)" }} />
            连接到控制台 · 可操作菜单与工作区
          </div>
        </div>
        <button onClick={() => setOpen(false)} title="收起面板" style={{ color: "var(--fg3)", padding: 5, display: "inline-flex", cursor: "pointer" }}>
          <IcoC name="x" size={17} />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: "14px", display: "flex", flexDirection: "column", gap: 12 }}>
        {messages.map((m, i) => <MessageBubble key={m.id || i} m={m} />)}
        {busy && <TypingDots />}
      </div>

      {/* Suggestions */}
      {suggestions && suggestions.length > 0 && !busy && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "0 14px 8px" }}>
          {suggestions.map((s, i) => (
            <button key={i} onClick={s.onClick} style={{
              display: "inline-flex", alignItems: "center", gap: 5, height: 28, padding: "0 11px",
              borderRadius: "var(--radius-full)", cursor: "pointer", fontSize: 11.5, fontWeight: 500,
              background: "var(--bg2)", color: "var(--fg2)", border: "1px solid var(--border-2)",
            }}
              onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-hover)"; e.currentTarget.style.color = "var(--fg1)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "var(--bg2)"; e.currentTarget.style.color = "var(--fg2)"; }}>
              {s.icon && <IcoC name={s.icon} size={12} stroke={s.icon === "sparkle" ? 0 : 1.7} style={s.icon === "sparkle" ? { fill: "var(--accent-vivid)" } : undefined} />}
              {s.label}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <div style={{ padding: "10px 12px 12px", borderTop: "1px solid var(--border-1)", background: "var(--bg2)" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
          <textarea value={text} onChange={e => setText(e.target.value)} rows={1}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
            placeholder="描述商户信息,或问我日志异常…"
            style={{ flex: 1, resize: "none", maxHeight: 96, padding: "9px 11px", borderRadius: "var(--radius-md)",
              border: "1px solid var(--border-2)", background: "var(--bg1)", fontSize: 13, color: "var(--fg1)",
              fontFamily: "var(--font-sans)", lineHeight: 1.4, outline: "none" }} />
          <button onClick={submit} disabled={!text.trim() || busy} title="发送"
            style={{ width: 38, height: 38, flexShrink: 0, borderRadius: "var(--radius-md)", cursor: text.trim() && !busy ? "pointer" : "not-allowed",
              background: text.trim() && !busy ? "var(--accent)" : "var(--bg3)",
              color: text.trim() && !busy ? "var(--accent-on)" : "var(--fg3)",
              display: "grid", placeItems: "center", border: "none", boxShadow: text.trim() && !busy ? "var(--shadow-cta)" : "none" }}>
            <IcoC name="send" size={16} stroke={1.8} />
          </button>
        </div>
        <div style={{ fontSize: 10, color: "var(--fg4)", marginTop: 6, textAlign: "center" }}>
          演示用 · AI 回复为脚本模拟
        </div>
      </div>
    </div>
  );
}
window.ChatBox = ChatBox;
