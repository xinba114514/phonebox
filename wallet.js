/* 空盒子 · 零花钱系统（独立模块） */
(() => {
  "use strict";

  const KEY = "box_wallet_v1";
  const START = 100;
  const JOB_COOLDOWN = 10 * 60 * 1000;
  const SUPPORT_MIN = 1.5 * 3600 * 1000;
  const SUPPORT_MAX = 4 * 3600 * 1000;
  const NEXT_SUPPORT_MIN = 2 * 3600 * 1000;
  const NEXT_SUPPORT_MAX = 5 * 3600 * 1000;
  const ASK_COOLDOWN = 60 * 60 * 1000; // 向角色要资助的冷却
  const ASK_RE = /(资助|给点钱|给钱|打钱|转点钱|转钱|借点钱|救济|赏点|要钱|包养|零花钱不够|没钱了|爆金币|爆点金币|金币|爆点|求资助|打款|给点)/;

  const JOB_INFO = {
    store: {
      title: "便利店·整理货架",
      desc: "把新到的商品摆上货架。连点 6 下「干活」，整理完就可以领工资。",
      min: 12, max: 16,
    },
    cafe: {
      title: "咖啡馆·帮忙看店",
      desc: "擦桌子、端盘子、招呼客人。连点 6 下「干活」，忙完领工资。",
      min: 15, max: 20,
    },
    flower: {
      title: "花店·整理花束",
      desc: "修剪枝叶、包花束、给花浇水。连点 6 下「干活」，忙完领工资。",
      min: 14, max: 18,
    },
  };

  function rand(n) { return Math.floor(Math.random() * n); }
  function randBetween(a, b) { return a + rand(b - a + 1); }
  function between(a, b) { return a + Math.random() * (b - a); }

  const DEFAULT = {
    v: 1,
    balance: START,
    nextSupportAt: 0,
    lastJobAt: 0,
    lastAskAt: 0,
    createdAt: 0,
  };

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || typeof s !== "object") return null;
      s.balance = Number.isFinite(+s.balance) ? Math.max(0, Math.floor(+s.balance)) : START;
      s.nextSupportAt = Number(s.nextSupportAt) || 0;
      s.lastJobAt = Number(s.lastJobAt) || 0;
      s.lastAskAt = Number(s.lastAskAt) || 0;
      s.createdAt = Number(s.createdAt) || 0;
      return s;
    } catch (e) {
      return null;
    }
  }

  let state = read();
  if (!state) {
    state = {
      ...DEFAULT,
      createdAt: Date.now(),
      nextSupportAt: Date.now() + between(SUPPORT_MIN, SUPPORT_MAX),
    };
    save();
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function emit() {
    try { window.dispatchEvent(new CustomEvent("box-wallet-changed", { detail: { balance: state.balance } })); } catch (e) {}
    paintBalance();
  }
  function getBalance() { return state.balance; }
  function canAfford(n) { return state.balance >= Math.max(0, Math.floor(+n || 0)); }
  function fmt(n) { return "¥" + Math.max(0, Math.floor(+n || 0)); }

  function spend(n, reason) {
    const amount = Math.max(0, Math.floor(+n || 0));
    if (!amount) return true;
    if (state.balance < amount) {
      notify("零花钱不够，还差 " + fmt(amount - state.balance), 2400, "bad");
      return false;
    }
    state.balance -= amount;
    save();
    emit();
    return true;
  }

  function earn(n, reason, silent) {
    const amount = Math.max(0, Math.floor(+n || 0));
    if (!amount) return 0;
    state.balance += amount;
    save();
    emit();
    if (!silent) notify("零花钱 +" + fmt(amount) + (reason ? " · " + reason : ""), 2200, "good");
    return amount;
  }

  /* ---------- 样式 ---------- */
  function injectStyle() {
    if (document.getElementById("wallet-style")) return;
    const st = document.createElement("style");
    st.id = "wallet-style";
    st.textContent = `
      #wallet-hud{position:absolute;left:calc(var(--u)*36);top:calc(var(--u)*142);z-index:6;
        display:flex;align-items:center;gap:calc(var(--u)*8);font-size:calc(var(--u)*13);color:var(--soft);
        background:rgba(252,247,237,.82);padding:calc(var(--u)*4) calc(var(--u)*12);
        border-radius:calc(var(--u)*10);backdrop-filter:blur(8px);
        box-shadow:0 calc(var(--u)*3) calc(var(--u)*10) rgba(40,30,20,.16);line-height:1.4}
      #wallet-hud b{color:var(--brass);font-size:calc(var(--u)*16);font-weight:600;font-variant-numeric:tabular-nums}
      .hot.named{width:auto;height:auto;min-width:calc(var(--u)*72);padding:calc(var(--u)*5) calc(var(--u)*12);
        margin:calc(var(--u)*-17) 0 0 calc(var(--u)*-36);border-radius:999px;
        display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*5);
        font-family:inherit;font-size:calc(var(--u)*14);color:var(--ink);
        background:rgba(255,250,241,.94);border:1px dashed rgba(198,110,88,.65);
        box-shadow:0 calc(var(--u)*3) calc(var(--u)*8) rgba(70,52,36,.18);white-space:nowrap}
      .hot.named::before{content:"✿";color:#c66e58;font-size:calc(var(--u)*14)}
      .hot.named::after{content:attr(data-label)}
      .hot.named.locked{color:#9a8f7f;border-color:rgba(150,138,120,.5);background:rgba(243,236,224,.94)}
      .hot.named.now{background:#fff2e2;animation:pulse 2s infinite}
      .order-wallet,.cab-wallet{font-size:calc(var(--u)*13);color:var(--soft);white-space:nowrap}
      .order-wallet{margin:calc(var(--u)*2) calc(var(--u)*8) calc(var(--u)*4);font-size:13px}
      .cab-wallet b{color:var(--brass);font-size:1.1em}
      .cab-actions{display:flex;align-items:center;gap:12px;flex:0 0 auto}
      .cab-price{font-size:11px;color:#b08e54;margin-top:2px;font-variant-numeric:tabular-nums}
      .order-price{display:inline-block;margin-left:6px;color:#b08e54;font-size:.86em;font-style:normal}
      .w-toast{position:fixed;left:50%;top:18px;transform:translateX(-50%) translateY(-8px);
        z-index:400;max-width:min(520px,90vw);padding:10px 16px;border-radius:14px;
        background:rgba(255,250,241,.96);color:#3a322c;font-size:14px;line-height:1.55;
        box-shadow:0 10px 30px rgba(40,30,20,.28);border:1px solid rgba(190,170,140,.6);
        opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;white-space:pre-line;text-align:center}
      .w-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
      .w-toast.good{border-color:rgba(127,170,120,.7)}
      .w-toast.bad{border-color:rgba(198,110,88,.75)}
      #btn-job{margin-top:0}
      #wallet-job{position:fixed;inset:0;z-index:185;display:flex;align-items:center;justify-content:center;
        padding:16px;background:rgba(24,18,12,.7);backdrop-filter:blur(5px)}
      .wj-panel{width:min(430px,92vw);background:#fffaf1;border:1px solid rgba(190,170,140,.6);
        border-radius:22px;padding:22px 22px 18px;box-shadow:0 24px 64px rgba(0,0,0,.5);
        color:#3a322c;text-align:center}
      .wj-title{font-size:20px;font-weight:700;letter-spacing:.06em}
      .wj-sub{font-size:12px;color:#8b7f6f;margin-top:4px}
      .wj-bal{display:inline-block;margin:14px 0 10px;padding:6px 14px;border-radius:999px;
        background:#f7efe1;color:#8b7f6f;font-size:13px}
      .wj-bal b{color:#b08e54;font-size:16px}
      .wj-desc{font-size:13px;line-height:1.7;color:#6d6257;min-height:44px}
      .wj-bar{height:10px;border-radius:99px;background:rgba(190,170,140,.28);overflow:hidden;margin-top:14px}
      .wj-bar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#e4b969,#c66e58);transition:width .16s}
      .wj-progress{font-size:12px;color:#8b7f6f;margin-top:6px;font-variant-numeric:tabular-nums}
      .wj-go{margin-top:14px;width:100%;padding:12px 0;border:none;border-radius:999px;
        background:#c66e58;color:#fffaf2;font-family:inherit;font-size:16px;cursor:pointer}
      .wj-go:disabled{opacity:.45;cursor:default}
      .wj-close{margin-top:8px;padding:7px 18px;border:none;background:none;color:#8b7f6f;
        font-family:inherit;font-size:13px;cursor:pointer}
      @media (max-height:520px){
        #wallet-hud{font-size:calc(var(--u)*11);padding:calc(var(--u)*3) calc(var(--u)*9)}
        #wallet-hud b{font-size:calc(var(--u)*13)}
        .wj-panel{padding:14px 16px 10px;border-radius:16px}
        .wj-title{font-size:16px}
        .wj-desc{font-size:12px;min-height:34px}
        .wj-bal{margin:8px 0 6px}
        .wj-go{margin-top:8px;padding:9px 0}
      }
    `;
    document.head.appendChild(st);
  }

  /* ---------- 显示 ---------- */
  let toastEl = null;
  let toastTimer = null;
  function ensureToast() {
    if (toastEl) return toastEl;
    toastEl = document.createElement("div");
    toastEl.className = "w-toast";
    toastEl.id = "wallet-toast";
    document.body.appendChild(toastEl);
    return toastEl;
  }
  function notify(msg, ms, cls) {
    const el = ensureToast();
    el.textContent = msg;
    el.className = "w-toast show" + (cls ? " " + cls : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = "w-toast" + (cls ? " " + cls : ""); }, ms || 2200);
  }

  function ensureHud() {
    if (document.getElementById("wallet-hud")) return;
    const frame = document.getElementById("frame") || document.getElementById("stage16");
    if (!frame) return;
    const d = document.createElement("div");
    d.id = "wallet-hud";
    d.innerHTML = '<span>零花钱</span><b id="wallet-amount">' + fmt(state.balance) + "</b>";
    frame.appendChild(d);
  }
  function paintBalance() {
    const el = document.getElementById("wallet-amount");
    if (el) el.textContent = fmt(state.balance);
    const hud = document.getElementById("wallet-hud");
    if (hud) hud.title = "零花钱：" + fmt(state.balance);
  }

  /* ---------- 零工 ---------- */
  function currentScene() {
    const loc = (document.getElementById("hud-loc") || {}).textContent || "";
    if (loc.indexOf("便利店") >= 0) return "store";
    if (loc.indexOf("咖啡馆") >= 0) return "cafe";
    if (loc.indexOf("花店") >= 0) return "flower";
    return "";
  }
  let jobBtn = null;
  function ensureJobButton() {
    if (jobBtn) return;
    const side = document.getElementById("side-tools");
    if (!side) return;
    jobBtn = document.createElement("button");
    jobBtn.id = "btn-job";
    jobBtn.type = "button";
    jobBtn.title = "打零工（便利店 / 咖啡馆）";
    jobBtn.hidden = true;
    jobBtn.innerHTML = "<span>工</span>";
    jobBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openJob();
    });
    side.appendChild(jobBtn);
  }
  function syncJobButton() {
    ensureJobButton();
    if (!jobBtn) return;
    jobBtn.hidden = !currentScene();
  }

  let jobPanel = null;
  function closeJob() {
    if (jobPanel) jobPanel.hidden = true;
  }
  function openJob() {
    const scene = currentScene();
    const info = JOB_INFO[scene];
    if (!info) return;
    closeJob();
    if (!jobPanel) {
      jobPanel = document.createElement("div");
      jobPanel.id = "wallet-job";
      document.body.appendChild(jobPanel);
      jobPanel.addEventListener("click", (e) => {
        if (e.target === jobPanel) closeJob();
      });
    }
    jobPanel.hidden = false;
    const now = Date.now();
    const left = Math.max(0, JOB_COOLDOWN - (now - state.lastJobAt));
    let step = 0;
    const need = 6;
    const done = left > 0;
    jobPanel.innerHTML =
      '<div class="wj-panel">' +
        '<div class="wj-title">' + info.title + "</div>" +
        '<div class="wj-sub">' + (left > 0 ? "刚干完一轮，休息一下" : "日结零工 · 干完就能拿钱") + "</div>" +
        '<div class="wj-bal">零花钱 <b>' + fmt(state.balance) + "</b></div>" +
        '<div class="wj-desc">' + (done ? ("还要等 " + Math.ceil(left / 60000) + " 分钟才能再接活。") : info.desc) + "</div>" +
        '<div class="wj-bar"><i></i></div>' +
        '<div class="wj-progress">0 / ' + need + "</div>" +
        '<button class="wj-go" type="button"' + (done ? " disabled" : "") + ">" + (done ? "休息中" : "干活") + "</button>" +
        '<button class="wj-close" type="button">收工</button>' +
      "</div>";
    const bar = jobPanel.querySelector(".wj-bar i");
    const prog = jobPanel.querySelector(".wj-progress");
    const go = jobPanel.querySelector(".wj-go");
    const closeBtn = jobPanel.querySelector(".wj-close");
    closeBtn.onclick = closeJob;
    if (done) return;
    go.onclick = () => {
      if (step >= need) return;
      step++;
      if (bar) bar.style.width = Math.round(step / need * 100) + "%";
      if (prog) prog.textContent = step + " / " + need;
      if (step < need) return;
      const reward = randBetween(info.min, info.max);
      state.lastJobAt = Date.now();
      state.balance += reward;
      save();
      emit();
      go.disabled = true;
      go.textContent = "收工";
      if (prog) prog.textContent = "工资 " + fmt(reward) + " 已到账";
      notify("打零工完成，工资 " + fmt(reward) + " 已到账", 2600, "good");
    };
  }

  /* ---------- 左见 / Load 的随机资助 ---------- */
  function checkSupport() {
    const now = Date.now();
    if (!state.nextSupportAt) {
      state.nextSupportAt = now + between(SUPPORT_MIN, SUPPORT_MAX);
      save();
      return;
    }
    if (now < state.nextSupportAt) return;
    let who = "load";
    try { who = localStorage.getItem("box_last_char") || ""; } catch (e) {}
    if (who !== "zuo" && who !== "load") {
      who = Math.random() < 0.5 ? "load" : "zuo";
    }
    const amount = who === "zuo"
      ? randBetween(10, 20) * 1000   // 左见：10000 ~ 20000
      : randBetween(8, 15) * 1000;   // Load：8000 ~ 15000
    const name = who === "zuo" ? "左见" : "Load";
    const lines = who === "zuo"
      ? ["给你转了点零花钱，拿去玩！", "刚想起来，给你转了点钱。别客气啊。", "拿着，今天心情好。"]
      : ["拿着。买点想吃的。", "……给你转了点钱。不够再跟我说。", "不够再跟我说。"];
    const line = lines[rand(lines.length)];
    state.balance += amount;
    state.nextSupportAt = now + between(NEXT_SUPPORT_MIN, NEXT_SUPPORT_MAX);
    save();
    emit();
    notify(name + " 转来 " + fmt(amount) + "\n「" + line + "」", 4200, "good");
  }

  /* ---------- 玩家主动开口要资助 ---------- */
  function askSupport(who, text) {
    if (!text || !ASK_RE.test(String(text))) return;
    if (who !== "load" && who !== "zuo") return; // 只有左见和 Load 会资助
    const now = Date.now();
    const name = who === "zuo" ? "左见" : "Load";
    if (now - state.lastAskAt < ASK_COOLDOWN) {
      const mins = Math.ceil((ASK_COOLDOWN - (now - state.lastAskAt)) / 60000);
      notify(name + "：钱已经转给你了。\n（" + mins + " 分钟后可以再问）", 2600);
      return;
    }
    const amount = who === "zuo"
      ? randBetween(10, 30) * 100    // 左见主动资助：1000 ~ 3000
      : randBetween(5, 20) * 100;    // Load主动资助：500 ~ 2000
    const lines = who === "zuo"
      ? ["行行行，给你转过去了。这点钱不算什么，想买什么买什么。", "真拿你没办法。转你了，不够再跟我说。", "给你转了，下次直接说，别跟我客气。"]
      : ["……知道了。已经转给你了。", "拿去买点想吃的。不够再跟我说。", "给你转了。想买什么就买什么。"];
    state.lastAskAt = now;
    state.nextSupportAt = Math.max(state.nextSupportAt || 0, now + between(NEXT_SUPPORT_MIN, NEXT_SUPPORT_MAX));
    state.balance += amount;
    save();
    emit();
    notify(name + " 转来 " + fmt(amount) + "\n「" + lines[rand(lines.length)] + "」", 4000, "good");
  }

  function debugSupport() {
    state.nextSupportAt = Date.now();
    checkSupport();
  }
  function debugSet(n) {
    state.balance = Math.max(0, Math.floor(+n || 0));
    save(); emit();
  }

  function init() {
    injectStyle();
    ensureHud();
    paintBalance();
    ensureJobButton();
    syncJobButton();
    setInterval(syncJobButton, 600);
    setTimeout(checkSupport, 1400);
    setInterval(checkSupport, 30000);
    window.addEventListener("box-wallet-changed", paintBalance);
    window.addEventListener("box-user-said", (e) => {
      const d = e && e.detail ? e.detail : {};
      askSupport(d.who, d.text);
    });
  }

  window.BOX_WALLET = {
    getBalance, canAfford, spend, earn, fmt,
    notify, checkSupport, debugSupport, debugSet,
    get state() { return { ...state }; },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
