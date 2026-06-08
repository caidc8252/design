/* global React, ReactDOM */
// ─────────────────────────────────────────────────────────────
// TOMS · AI Chat Box demo — App (the orchestration "bottom layer")
//   Owns: routing, the merchant form draft, the chat transcript.
//   The Chat Box drives the menu (navigate) and the work area
//   (form fill, log analysis) entirely through this layer + AppBus.
// ─────────────────────────────────────────────────────────────
const { useState: useStateA, useEffect: useEffectA, useRef: useRefA, useCallback } = React;

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let _mid = 1;
const newId = () => "msg-" + (_mid++);

function App() {
  // ── Routing ──
  const [screen, setScreen] = useStateA("merchants");
  const [params, setParams] = useStateA({});
  const navigate = useCallback((s, p = {}) => { setScreen(s); setParams(p); }, []);

  // ── Merchant form draft (driven by the Chat Box) ──
  const [draft, setDraft] = useStateA({ country: "Canada", tags: [] });
  const [activeFillField, setActiveFillField] = useStateA(null);
  const [confirmReady, setConfirmReady] = useStateA(false);
  const [filling, setFilling] = useStateA(false);
  const setField = useCallback((f, v) => setDraft(d => ({ ...d, [f]: v })), []);
  const resetDraft = () => { setDraft({ country: "Canada", tags: [] }); setConfirmReady(false); setFilling(false); setActiveFillField(null); };

  // ── Chat state ──
  const [chatOpen, setChatOpen] = useStateA(false);
  const [messages, setMessages] = useStateA([{
    id: newId(), role: "assistant",
    text: "你好,我是 TOMS 助手。我能直接操作左侧菜单和工作区 —— 例如帮你**登记新商户**自动填表,或对工单的**实时日志做异常分析**。试试下面的入口 👇",
  }]);
  const [busy, setBusy] = useStateA(false);
  const [toast, setToast] = useStateA(null);
  const [analyzedIds] = useStateA(() => new Set());
  const runningRef = useRefA(false);

  const pushMsg = useCallback((m) => setMessages(prev => [...prev, { id: newId(), ...m }]), []);
  const showToast = (message, tone = "success") => { setToast({ message, tone }); setTimeout(() => setToast(null), 3000); };

  // ── Demo A · register a merchant by chat → auto-fill the form ──
  const runMerchantFlow = useCallback(async (data, userText) => {
    if (runningRef.current) return;
    runningRef.current = true;
    setChatOpen(true);
    if (userText) pushMsg({ role: "user", text: userText });
    setBusy(true);
    await sleep(650);

    pushMsg({ role: "assistant", text: `好的,我来登记商户 **${data.name}**。先确认我从对话里识别到的信息:`, kind: "merchant-card", data });
    await sleep(550);
    setBusy(false);
    pushMsg({ role: "assistant", text: "正在跳转到「New merchant」并自动填写表单…", kind: "status", icon: "arrowR" });

    // Drive the menu + work area
    resetDraft();
    navigate("merchant-new");
    setFilling(true);
    await sleep(500);

    const order = [
      ["name", data.name, "Merchant name"],
      ["country", data.country, "Country / Region"],
      ["address", data.address, "Address"],
      ["phone", data.phone, "Phone"],
      ["email", data.email, "Email"],
      ["tags", data.tags && data.tags.length ? data.tags : null, "Tags"],
      ["notes", data.notes, "Notes"],
    ];
    for (const [field, value, label] of order) {
      if (value == null || value === "") continue;
      setActiveFillField(field);
      setField(field, value);
      pushMsg({ role: "assistant", kind: "status", icon: "check",
        text: `已填写 **${label}**:${Array.isArray(value) ? value.join(" · ") : value}` });
      await sleep(620);
    }
    setActiveFillField(null);
    setFilling(false);
    setConfirmReady(true);
    await sleep(300);
    pushMsg({ role: "assistant",
      text: "表单已填好 ✓ 我已高亮右上角的 **Create merchant** 按钮。请你核对各字段,确认无误后**点击按钮完成登记**(创建动作由人工确认)。" });
    runningRef.current = false;
  }, [navigate, pushMsg, setField]);

  // ── Demo B · analyze the live log stream ──
  const runLogAnalysis = useCallback(async (ctx) => {
    if (runningRef.current) return;
    runningRef.current = true;
    setChatOpen(true);
    const dev = (ctx && ctx.device) || window.DEMO_DEVICE;
    pushMsg({ role: "user", text: `分析这台设备的实时日志异常 — ${dev.sn} · 工单 ${(ctx && ctx.ticket && ctx.ticket.id) || ""}` });
    setBusy(true);
    await sleep(500);
    pushMsg({ role: "assistant", kind: "status", icon: "doc", text: `已拉取 ${dev.sn} 故障窗口 **${(ctx && ctx.window) || "14:31:30 – 14:32:30"}** 的日志…` });
    await sleep(900);
    const a = window.AIEngine.analyzeLogs();
    setBusy(false);
    pushMsg({ role: "assistant", text: a.summary, kind: "analysis", data: a,
      actions: [
        { label: "查看工单", icon: "ticket", onClick: () => navigate("ticket-detail", { ticketId: "T-2026-001" }) },
        { label: "生成处置记录", icon: "check", primary: true, onClick: () => { showToast("已将 AI 分析写入工单处置记录", "success"); pushMsg({ role: "assistant", kind: "status", icon: "check", text: "已把根因与建议写入工单 **T-2026-001** 的处置记录。" }); } },
      ] });
    runningRef.current = false;
  }, [navigate, pushMsg]);

  // ── Free-text intent routing ──
  const handleSend = useCallback((textRaw) => {
    const t = textRaw.toLowerCase();
    const merchantCue = /(商户|商家|登记|注册|新建商户|开户|merchant|register|onboard)/i.test(textRaw);
    const logCue = /(日志|异常|分析|排查|故障|超时|log|analy|error|emv|timeout)/i.test(textRaw);
    const parsed = window.AIEngine.parseMerchant(textRaw);

    if (parsed && (merchantCue || true)) { runMerchantFlow(parsed, textRaw); return; }
    if (merchantCue) {
      pushMsg({ role: "user", text: textRaw });
      setBusy(true);
      setTimeout(() => {
        setBusy(false);
        pushMsg({ role: "assistant",
          text: "好的。请把商户信息发我(名称 / 地址 / 电话 / 邮箱 / 国家),我会自动填表。也可以直接用一份示例数据演示:",
          actions: [{ label: "用示例数据演示", icon: "sparkle", primary: true, onClick: () => startSampleMerchant() }] });
      }, 600);
      return;
    }
    if (logCue) { runLogAnalysis(null); return; }

    // Fallback
    pushMsg({ role: "user", text: textRaw });
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      pushMsg({ role: "assistant",
        text: "我可以帮你做两件事 —— 你想试哪个?",
        actions: [
          { label: "登记新商户(示例)", icon: "store", onClick: () => startSampleMerchant() },
          { label: "分析日志异常", icon: "sparkle", primary: true, onClick: () => runLogAnalysis(null) },
        ] });
    }, 600);
  }, [runMerchantFlow, runLogAnalysis, pushMsg]);

  const startSampleMerchant = useCallback(() => {
    const s = window.AIEngine.SAMPLE_MERCHANT;
    const txt = `帮我登记一个新商户:名称 ${s.name},地址 ${s.address},电话 ${s.phone},邮箱 ${s.email},国家 ${s.country}。`;
    runMerchantFlow(s, txt);
  }, [runMerchantFlow]);

  // ── Form "Create" — the human-confirmed final step (demo A) ──
  const handleCreateMerchant = useCallback(() => {
    const m = {
      id: "m-" + (draft.name || "new").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 18),
      name: draft.name, country: draft.country || "Canada", address: draft.address || "",
      phone: draft.phone || "", email: draft.email || "", tags: draft.tags || [],
      stores: 1, terminals: 0, createdAt: "just now", status: "active", isNew: true,
    };
    window.MERCHANTS = [m, ...(window.MERCHANTS || [])];
    showToast(`商户「${m.name}」已创建`, "success");
    pushMsg({ role: "assistant", kind: "status", icon: "check", text: `商户 **${m.name}** 已创建 ✓ 已自动创建一个总部门店。` });
    resetDraft();
    navigate("merchants");
  }, [draft, navigate, pushMsg]);

  // ── Bus wiring — let the work area reach the Chat Box ──
  useEffectA(() => {
    const off1 = window.AppBus.on("chat:analyzeLogs", (ctx) => runLogAnalysis(ctx));
    const off2 = window.AppBus.on("navigate", ({ screen, params }) => navigate(screen, params));
    const off3 = window.AppBus.on("chat:open", () => setChatOpen(true));
    return () => { off1(); off2(); off3(); };
  }, [runLogAnalysis, navigate]);

  // ── Suggestions shown above the composer ──
  const suggestions = busy ? [] : [
    { label: "登记新商户(示例)", icon: "store", onClick: startSampleMerchant },
    { label: "分析日志异常", icon: "sparkle", onClick: () => runLogAnalysis(null) },
    ...(screen !== "ticket-detail" ? [{ label: "打开实时日志", icon: "ticket", onClick: () => navigate("ticket-detail", { ticketId: "T-2026-001" }) }] : []),
  ];

  // ── Work-area router ──
  let screenEl;
  if (screen === "merchants") screenEl = <window.MerchantsListScreen navigate={navigate} />;
  else if (screen === "merchant-new") screenEl = (
    <window.NewMerchantScreen draft={draft} setField={setField} activeFillField={activeFillField}
      confirmReady={confirmReady} filling={filling} navigate={navigate}
      onCreate={handleCreateMerchant} onCancel={() => { resetDraft(); navigate("merchants"); }} />
  );
  else if (screen === "tickets") screenEl = <window.TicketsListScreen navigate={navigate} />;
  else if (screen === "ticket-detail") screenEl = <window.TicketDetailScreen navigate={navigate} analyzedIds={analyzedIds} />;
  else screenEl = <window.MerchantsListScreen navigate={navigate} />;

  return (
    <div className="carbon-root">
      <window.Sidebar screen={screen} navigate={navigate} />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", height: "100%" }}>
        <window.Topbar screen={screen} onOpenChat={() => setChatOpen(true)} />
        <main style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>{screenEl}</main>
      </div>

      {/* The Chat Box — bottom layer, highest z-index, talks to everything */}
      <window.ChatBox open={chatOpen} setOpen={setChatOpen} messages={messages}
        busy={busy} onSend={handleSend} suggestions={suggestions} />
      <window.Toast toast={toast} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
