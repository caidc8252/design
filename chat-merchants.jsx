/* global React */
// ─────────────────────────────────────────────────────────────
// TOMS · AI Chat Box demo — Merchants module
//   · MerchantsListScreen — table of merchants + "New merchant"
//   · NewMerchantScreen   — the form the Chat Box auto-fills (demo A).
//     Field values + the highlighted "active fill" field are owned by
//     the App so the Chat Box can drive them through the event bus.
// ─────────────────────────────────────────────────────────────
const { useState: useStateM } = React;
const IcoM = window.Ico;

function MerchantsListScreen({ navigate }) {
  const merchants = window.MERCHANTS || [];
  const Button = window.Button, Pill = window.Pill, PageHeader = window.PageHeader;
  const totals = {
    merchants: merchants.length,
    stores: merchants.reduce((a, m) => a + (m.stores || 0), 0),
    terminals: merchants.reduce((a, m) => a + (m.terminals || 0), 0),
  };
  return (
    <div style={{ height: "100%", overflowY: "auto", background: "var(--bg1)" }}>
      <PageHeader title="Merchants"
        subtitle="Maintain merchant accounts, their stores, and the terminals attached to each store."
        actions={<Button primary icon="plus" onClick={() => navigate("merchant-new")}>New merchant</Button>} />

      {/* KPI strip */}
      <div style={{ padding: "16px var(--space-6) 8px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
          {[
            { label: "Merchants", value: totals.merchants, sub: "registered" },
            { label: "Stores", value: totals.stores, sub: "across all merchants" },
            { label: "Terminals", value: totals.terminals, sub: "bound to a store" },
            { label: "Disabled", value: 0, sub: "all active" },
          ].map(k => (
            <div key={k.label} style={{ padding: "12px 16px", borderRadius: "var(--radius-lg)",
              background: "var(--bg2)", border: "1px solid var(--border-1)", boxShadow: "var(--shadow-1)" }}>
              <div className="overline" style={{ fontSize: 10.5 }}>{k.label}</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 4 }}>
                <span className="mono num" style={{ fontSize: 24, fontWeight: 500, letterSpacing: "-0.02em" }}>{k.value}</span>
                <span style={{ fontSize: 11, color: "var(--fg3)" }}>{k.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ padding: "12px var(--space-6) var(--space-6)" }}>
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border-2)", borderRadius: "var(--radius-lg)",
          overflow: "hidden", boxShadow: "var(--shadow-1)" }}>
          <div style={{ width: "100%", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 820 }}>
              <thead>
                <tr style={{ background: "var(--bg3)", textAlign: "left" }}>
                  {["Merchant", "Country", "Stores", "Terminals", "Tags", "Status", "Created", ""].map((h, i) => (
                    <th key={i} className="overline" style={{ padding: "10px 14px", fontSize: 10.5,
                      borderBottom: "1px solid var(--border-1)", whiteSpace: "nowrap",
                      textAlign: ["Stores", "Terminals"].includes(h) ? "right" : "left" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {merchants.map(m => (
                  <tr key={m.id} style={{ borderBottom: "1px solid var(--border-1)", cursor: "default" }}
                    onMouseEnter={e => e.currentTarget.style.background = "var(--bg-hover)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "13px 14px" }}>
                      <div style={{ fontWeight: 500, color: "var(--fg1)" }}>{m.name}</div>
                      <div className="mono" style={{ fontSize: 11, color: "var(--fg3)" }}>{m.id}</div>
                    </td>
                    <td style={{ padding: "13px 14px", color: "var(--fg2)" }}>{m.country}</td>
                    <td style={{ padding: "13px 14px", textAlign: "right" }}><span className="mono num">{m.stores}</span></td>
                    <td style={{ padding: "13px 14px", textAlign: "right" }}><span className="mono num">{m.terminals}</span></td>
                    <td style={{ padding: "13px 14px" }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        {(m.tags || []).slice(0, 2).map(t => <Pill key={t} size="sm">{t}</Pill>)}
                        {(m.tags || []).length > 2 && <Pill size="sm" tone="neutral">+{m.tags.length - 2}</Pill>}
                      </div>
                    </td>
                    <td style={{ padding: "13px 14px" }}><Pill tone="success" dot size="sm">Active</Pill></td>
                    <td style={{ padding: "13px 14px", fontSize: 11.5, color: "var(--fg2)" }}><span className="mono">{m.createdAt}</span></td>
                    <td style={{ padding: "13px 14px", textAlign: "right" }}><IcoM name="chevr" size={14} style={{ color: "var(--fg3)" }} /></td>
                  </tr>
                ))}
                {/* Newly-created rows flagged so they pop */}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
window.MerchantsListScreen = MerchantsListScreen;

// ─── New merchant form ─────────────────────────────────────
function NewMerchantScreen({ draft, setField, activeFillField, confirmReady, filling, onCreate, onCancel, navigate }) {
  const Button = window.Button, Field = window.Field, Input = window.Input,
    Select = window.Select, Textarea = window.Textarea, Pill = window.Pill, PageHeader = window.PageHeader;
  const [tagInput, setTagInput] = useStateM("");
  const tags = draft.tags || [];
  const hl = (f) => activeFillField === f;

  const addTag = (t) => {
    const v = (t || "").trim();
    if (!v || tags.includes(v)) return;
    setField("tags", [...tags, v]);
    setTagInput("");
  };
  const canCreate = (draft.name || "").trim().length > 0;

  return (
    <div style={{ height: "100%", overflowY: "auto", background: "var(--bg1)" }}>
      <PageHeader title="New merchant"
        breadcrumb={<><button onClick={() => navigate("merchants")} style={{ color: "var(--fg3)", cursor: "pointer" }}>Merchants</button><IcoM name="chevr" size={12} /><span>New</span></>}
        subtitle="Create a merchant account. A headquarter store is created automatically — you can add more stores afterwards."
        actions={<>
          <Button onClick={onCancel}>Cancel</Button>
          <Button id="merchant-create-btn" primary icon="check" disabled={!canCreate} onClick={onCreate}
            style={confirmReady ? {
              boxShadow: "var(--shadow-cta), 0 0 0 4px color-mix(in oklab, var(--accent-vivid) 30%, transparent)",
              animation: "pulse-ring 1.6s var(--easing-standard) infinite",
            } : undefined}>
            Create merchant
          </Button>
        </>} />

      <div className="page-content--narrow" style={{ padding: "var(--space-6)" }}>
        {/* AI banner when the chat box is driving this form */}
        {(filling || confirmReady) && (
          <div className="a-fade" style={{
            display: "flex", alignItems: "center", gap: 10, marginBottom: 18, padding: "11px 14px",
            borderRadius: "var(--radius-lg)", background: "var(--accent-vivid-soft)",
            border: "1px solid color-mix(in oklab, var(--accent-vivid) 28%, transparent)",
          }}>
            <IcoM name="sparkle" size={17} stroke={0} style={{ fill: "var(--accent-vivid)" }} />
            <span style={{ fontSize: 12.5, color: "var(--accent-vivid)", fontWeight: 500 }}>
              {confirmReady
                ? "AI 已根据对话填好表单 — 请核对各字段,确认无误后点击「Create merchant」。"
                : "AI 正在根据对话内容自动填写表单…"}
            </span>
            {filling && <span className="a-spin" style={{ marginLeft: "auto", width: 13, height: 13, borderRadius: "50%",
              border: "2px solid var(--accent-vivid)", borderTopColor: "transparent" }} />}
          </div>
        )}

        <window.Card pad={24}>
          <div style={{ display: "grid", gap: 18 }}>
            <div className="overline" style={{ fontSize: 10.5 }}>Merchant details</div>

            <Field label="Merchant name" required highlight={hl("name")}>
              <Input value={draft.name || ""} highlight={hl("name")}
                onChange={e => setField("name", e.target.value)} placeholder="e.g. Riverside Coffee Co." />
            </Field>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Field label="Country / Region" highlight={hl("country")}>
                <Select value={draft.country || "Canada"} highlight={hl("country")}
                  onChange={e => setField("country", e.target.value)}>
                  {(window.COUNTRIES || []).map(c => <option key={c} value={c}>{c}</option>)}
                </Select>
              </Field>
              <Field label="Phone" highlight={hl("phone")}>
                <Input value={draft.phone || ""} mono highlight={hl("phone")}
                  onChange={e => setField("phone", e.target.value)} placeholder="+1 514-555-0142" />
              </Field>
            </div>

            <Field label="Address" highlight={hl("address")}>
              <Input value={draft.address || ""} highlight={hl("address")}
                onChange={e => setField("address", e.target.value)} placeholder="Street, city, province, postal code" />
            </Field>

            <Field label="Email" highlight={hl("email")}>
              <Input value={draft.email || ""} mono highlight={hl("email")} type="email"
                onChange={e => setField("email", e.target.value)} placeholder="ops@merchant.com" />
            </Field>

            <Field label="Tags" hint="Press Enter to add. Used for filtering and reporting." highlight={hl("tags")}>
              <div style={{
                display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", minHeight: 38,
                padding: "5px 10px", borderRadius: "var(--radius-md)", background: "var(--bg2)",
                border: "1px solid " + (hl("tags") ? "var(--accent-vivid)" : "var(--border-2)"),
                boxShadow: hl("tags") ? "0 0 0 3px color-mix(in oklab, var(--accent-vivid) 18%, transparent)" : "none",
                transition: "box-shadow var(--duration-fast), border-color var(--duration-fast)",
              }}>
                {tags.map(t => (
                  <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 4, height: 24, padding: "0 6px 0 10px",
                    borderRadius: "var(--radius-full)", background: "var(--bg3)", fontSize: 12, color: "var(--fg1)" }}>
                    {t}
                    <button onClick={() => setField("tags", tags.filter(x => x !== t))} title="Remove"
                      style={{ display: "grid", placeItems: "center", width: 16, height: 16, borderRadius: "50%", color: "var(--fg3)" }}>
                      <IcoM name="x" size={10} />
                    </button>
                  </span>
                ))}
                <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addTag(tagInput); } }}
                  placeholder={tags.length ? "" : "F&B, Multi-location…"}
                  style={{ flex: 1, minWidth: 80, border: 0, outline: 0, background: "transparent", fontSize: 13, color: "var(--fg1)" }} />
              </div>
            </Field>

            <Field label="Notes" highlight={hl("notes")}>
              <Textarea value={draft.notes || ""} rows={3} highlight={hl("notes")}
                onChange={e => setField("notes", e.target.value)} placeholder="Internal notes about this merchant." />
            </Field>
          </div>
        </window.Card>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14, fontSize: 11.5, color: "var(--fg3)" }}>
          <IcoM name="info" size={14} />
          A default <code>MERCHANT</code> contract is attached on creation. The headquarter store inherits this address.
        </div>
      </div>
    </div>
  );
}
window.NewMerchantScreen = NewMerchantScreen;
