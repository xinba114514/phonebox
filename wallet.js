/* 空盒子 · 零花钱系统（独立模块） */
(() => {
  "use strict";

  const KEY = "box_wallet_v1";
  const START = 100;
  const ZUO_CARD = "assets/props/zuo_gold_card.webp?v=123";
  const ZUO_CARD_BALANCE = "¥88,888,888";
  const JOB_COOLDOWN = 10 * 60 * 1000;
  const SUPPORT_MIN = 1.5 * 3600 * 1000;
  const SUPPORT_MAX = 4 * 3600 * 1000;
  const NEXT_SUPPORT_MIN = 2 * 3600 * 1000;
  const NEXT_SUPPORT_MAX = 5 * 3600 * 1000;
  const ASK_COOLDOWN = 0; // 主控开口要钱不设冷却，角色无条件满足
  const ASK_RE = /(资助|赞助|支援|救济|救救|给点|给些|给钱|给我.*钱|给.*钱|转.*钱|打.*钱|打款|转账|发.*红包|给.*红包|红包|零花|生活费|饭钱|钱不够|不够花|没钱|缺钱|手头.*紧|吃土|穷死|穷|要钱|求.*钱|借.*钱|借点|还钱|养我|包养|请我|帮我买|买.*给我|给我买|付钱|付款|刷卡|刷我的卡|转点|打点|发点|要.*钱|没.*钱|缺.*钱|爆金币|爆点金币|金币|爆点|v我|V我|支援|求资助|给.*零花|零花.*不够|转我|打给我|给我转|给我打)/i;
  const RELATIVE_CARD_RE = /(亲属卡|亲属卡绑定|绑定亲属卡|绑定.*亲属卡|给我.*亲属卡)/;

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
    zuoCardBound: false,
    zuoAskCount: 0,
    payMethod: "wallet",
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
      s.zuoCardBound = !!s.zuoCardBound;
      s.zuoAskCount = Number(s.zuoAskCount) || 0;
      s.payMethod = s.payMethod === "zuo" ? "zuo" : "wallet";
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
  function fmt(n) { return "¥" + Math.max(0, Math.floor(+n || 0)).toLocaleString("en-US"); }

  function spend(n, reason) {
    const amount = Math.max(0, Math.floor(+n || 0));
    if (!amount) return true;
    if (state.zuoCardBound && state.payMethod === "zuo") {
      notify("左见的亲属卡支付 " + fmt(amount) + (reason ? " · " + reason : ""), 1700, "good");
      return true;
    }
    if (state.balance < amount) {
      notify("零花钱不够，还差 " + fmt(amount - state.balance), 2400, "bad");
      return false;
    }
    state.balance -= amount;
    save();
    emit();
    return true;
  }
  /* 收银台显式选择的支付方式：wallet=零钱，zuo=左见亲属卡 */
  function payWith(method, n, reason) {
    const amount = Math.max(0, Math.floor(+n || 0));
    if (!amount) return true;
    if (method === "zuo") {
      if (!state.zuoCardBound) {
        notify("左见的亲属卡还没有绑定，先用零钱吧。", 2400, "bad");
        return false;
      }
      notify("左见的亲属卡支付 " + fmt(amount) + (reason ? " · " + reason : ""), 1700, "good");
      return true;
    }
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
      #wallet-method{margin-left:calc(var(--u)*4);padding:calc(var(--u)*2) calc(var(--u)*8);border-radius:999px;
        border:1px solid rgba(176,142,84,.45);background:#fff7e8;color:#8b6a3e;font-family:inherit;
        font-size:calc(var(--u)*11);line-height:1.4;cursor:pointer;white-space:nowrap}
      #wallet-method[hidden]{display:none}
      #wallet-method .wm-card{width:calc(var(--u)*22);height:auto;border-radius:3px;vertical-align:middle;
        margin-right:calc(var(--u)*4);box-shadow:0 1px 3px rgba(60,40,10,.35)}
      .hot.named{width:auto;height:auto;min-width:calc(var(--u)*72);padding:calc(var(--u)*5) calc(var(--u)*12);
        margin:calc(var(--u)*-17) 0 0 calc(var(--u)*-36);border-radius:999px;
        display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*5);
        font-family:inherit;font-size:calc(var(--u)*14);color:var(--ink);
        background:rgba(255,250,241,.94);border:1px dashed rgba(198,110,88,.65);
        box-shadow:0 calc(var(--u)*3) calc(var(--u)*8) rgba(70,52,36,.18);white-space:nowrap}
      .hot.named::before{content:attr(data-icon);color:#c66e58;font-size:calc(var(--u)*14)}
      .hot.named::after{content:attr(data-label)}
      .hot.named.locked{color:#9a8f7f;border-color:rgba(150,138,120,.5);background:rgba(243,236,224,.94)}
      .hot.named.now{background:#fff2e2;animation:pulse 2s infinite}
      .order-wallet,.cab-wallet{font-size:calc(var(--u)*13);color:var(--soft);white-space:nowrap}
      .order-wallet{margin:calc(var(--u)*2) calc(var(--u)*8) calc(var(--u)*4);font-size:13px}
      .cab-wallet b{color:var(--brass);font-size:1.1em}
      .cab-actions{display:flex;align-items:center;gap:12px;flex:0 0 auto}
      .cab-price{font-size:11px;color:#b08e54;margin-top:2px;font-variant-numeric:tabular-nums}
      .order-price{display:inline-block;margin-left:6px;color:#b08e54;font-size:.86em;font-style:normal}
      #zuo-bind{position:fixed;inset:0;z-index:10002;display:flex;align-items:center;justify-content:center;
        padding:16px;background:rgba(18,13,8,.78);backdrop-filter:blur(6px)}
      .zb-panel{width:min(560px,94vw);max-height:92vh;overflow:auto;background:linear-gradient(180deg,#fffaf0,#f6ead2);
        border:1px solid rgba(214,176,104,.75);border-radius:22px;padding:20px;
        box-shadow:0 28px 80px rgba(0,0,0,.6);text-align:center;color:#3a322c}
      .zb-title{font-size:20px;font-weight:700;letter-spacing:.08em;color:#7a5a2f}
      .zb-sub{font-size:12px;color:#9b7a4d;margin-top:4px}
      .zb-card{display:block;width:min(360px,80vw);margin:16px auto 0;border-radius:14px;
        box-shadow:0 16px 38px rgba(50,30,10,.45)}
      .zb-text{font-size:14px;line-height:1.85;color:#5b4a37;margin:14px 0 4px;white-space:pre-line}
      .zb-actions{display:flex;justify-content:center;gap:10px;margin-top:14px}
      .zb-actions button{padding:10px 22px;border-radius:999px;border:none;font-family:inherit;font-size:14px;cursor:pointer}
      .zb-ok{background:#b08e54;color:#fffaf1}
      .zb-later{background:rgba(176,142,84,.14);color:#7a5a2f}
      .w-toast{position:fixed;left:50%;top:18px;transform:translateX(-50%) translateY(-8px);
        z-index:400;max-width:min(520px,90vw);padding:10px 16px;border-radius:14px;
        background:rgba(255,250,241,.96);color:#3a322c;font-size:14px;line-height:1.55;
        box-shadow:0 10px 30px rgba(40,30,20,.28);border:1px solid rgba(190,170,140,.6);
        opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;white-space:pre-line;text-align:center}
      .w-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
      .w-toast.good{border-color:rgba(127,170,120,.7)}
      .w-toast.bad{border-color:rgba(198,110,88,.75)}
      .w-card-pop{position:fixed;left:50%;top:50%;z-index:10001;display:flex;align-items:center;gap:16px;
        padding:14px 18px;border-radius:18px;background:rgba(18,13,8,.94);
        border:1px solid rgba(230,190,110,.6);box-shadow:0 22px 60px rgba(0,0,0,.6);
        max-width:min(760px,94vw);opacity:0;pointer-events:none;
        transform:translate(-50%,-46%) scale(.94);transition:opacity .22s ease,transform .22s ease}
      .w-card-pop.show{opacity:1;transform:translate(-50%,-50%) scale(1)}
      .w-card-pop img{display:block;width:min(330px,42vw);border-radius:12px;
        box-shadow:0 10px 26px rgba(0,0,0,.45);flex:0 0 auto}
      .w-card-copy{color:#f7e7c8;min-width:0}
      .w-card-name{font-size:13px;letter-spacing:.12em;color:#d9b56f}
      .w-card-amount{font-size:clamp(20px,3.2vh,30px);font-weight:700;color:#ffe4a3;margin-top:4px;
        font-variant-numeric:tabular-nums;white-space:nowrap}
      .w-card-line{font-size:13px;line-height:1.6;color:rgba(255,245,225,.86);margin-top:8px}
      .w-card-bal{font-size:11px;color:rgba(217,181,111,.72);margin-top:8px;letter-spacing:.04em}
      @media (max-width:700px){
        .w-card-pop{gap:10px;padding:10px 12px}
        .w-card-pop img{width:min(220px,40vw)}
        .w-card-line{font-size:12px}
      }
      @media (max-height:520px){
        .w-card-pop{top:52%;padding:10px 14px;gap:10px}
        .w-card-pop img{width:min(220px,34vw)}
        .w-card-amount{font-size:20px}
      }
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

  let cardPop = null, cardTimer = null;
  function showZuoCard(amount, line) {
    if (!cardPop) {
      cardPop = document.createElement("div");
      cardPop.id = "zuo-card-pop";
      cardPop.className = "w-card-pop";
      document.body.appendChild(cardPop);
    }
    cardPop.innerHTML =
      '<img src="' + ZUO_CARD + '" alt="左见的银行金卡">' +
      '<div class="w-card-copy">' +
        '<div class="w-card-name">左见 · 转账</div>' +
        '<div class="w-card-amount">+' + fmt(amount) + "</div>" +
        '<div class="w-card-line">「' + line + "」</div>" +
        '<div class="w-card-bal">金卡余额 ' + ZUO_CARD_BALANCE + "</div>" +
      "</div>";
    cardPop.classList.add("show");
    clearTimeout(cardTimer);
    cardTimer = setTimeout(() => cardPop.classList.remove("show"), 4600);
  }

  function ensureHud() {
    if (document.getElementById("wallet-hud")) return;
    const frame = document.getElementById("frame") || document.getElementById("stage16");
    if (!frame) return;
    const d = document.createElement("div");
    d.id = "wallet-hud";
    d.innerHTML = '<span>零花钱</span><b id="wallet-amount">' + fmt(state.balance) +
      '</b><button id="wallet-method" type="button" hidden></button>';
    frame.appendChild(d);
    const mb = d.querySelector("#wallet-method");
    if (mb) mb.addEventListener("click", (e) => { e.stopPropagation(); togglePayMethod(); });
  }
  function togglePayMethod() {
    if (!state.zuoCardBound) return;
    state.payMethod = state.payMethod === "zuo" ? "wallet" : "zuo";
    save();
    paintBalance();
    notify(state.payMethod === "zuo" ? "支付方式：左见的亲属卡" : "支付方式：零花钱", 1700, "good");
  }
  function paintBalance() {
    const el = document.getElementById("wallet-amount");
    if (el) el.textContent = fmt(state.balance);
    const hud = document.getElementById("wallet-hud");
    if (hud) hud.title = "零花钱：" + fmt(state.balance);
    const mb = document.getElementById("wallet-method");
    if (mb) {
      mb.hidden = !state.zuoCardBound;
      mb.innerHTML = state.payMethod === "zuo"
        ? '<img class="wm-card" src="' + ZUO_CARD + '" alt="">付：左见亲属卡'
        : "付：零钱";
      mb.title = state.payMethod === "zuo" ? "当前使用左见的亲属卡支付，点击切换为零花钱" : "当前使用零花钱支付，点击切换为左见的亲属卡";
    }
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
    if (who !== "zuo" && who !== "load" && who !== "lc") {
      who = ["load", "zuo", "lc"][rand(3)];
    }
    const amount = who === "zuo"
      ? randBetween(5, 30) * 100     // 左见随机资助：500 ~ 3000
      : who === "lc"
        ? randBetween(3, 20) * 100   // 林创随机资助：300 ~ 2000
        : randBetween(2, 15) * 100;  // Load随机资助：200 ~ 1500
    const name = who === "zuo" ? "左见" : who === "lc" ? "林创" : "Load";
    const lines = who === "zuo"
      ? ["给你转了点零花钱，拿去玩！", "刚想起来，给你转了点钱。别客气啊。", "拿着，今天心情好。"]
      : who === "lc"
        ? ["给你转了点钱。想买什么就买什么。", "拿着，不够再跟我说。", "钱的事不用你操心。"]
        : ["拿去，想买什么就买什么。", "给你转了点钱。不够再跟我说。", "拿着，想买什么就买什么。"];
    const line = lines[rand(lines.length)];
    state.balance += amount;
    state.nextSupportAt = now + between(NEXT_SUPPORT_MIN, NEXT_SUPPORT_MAX);
    save();
    emit();
    if (who === "zuo") showZuoCard(amount, line);
    else notify(name + " 转来 " + fmt(amount) + "\n「" + line + "」", 4200, "good");
  }

  /* ---------- 玩家主动开口要资助 ---------- */
  function askSupport(who, text) {
    if (!text || !ASK_RE.test(String(text))) return;
    if (who !== "load" && who !== "zuo" && who !== "lc") return; // 三个人都会资助
    const now = Date.now();
    const name = who === "zuo" ? "左见" : who === "lc" ? "林创" : "Load";
    if (now - state.lastAskAt < ASK_COOLDOWN) {
      const mins = Math.ceil((ASK_COOLDOWN - (now - state.lastAskAt)) / 60000);
      notify(name + "：钱已经转给你了。\n（" + mins + " 分钟后可以再问）", 2600);
      return;
    }
    const amount = who === "zuo"
      ? randBetween(3, 8) * 1000      // 左见：3000 ~ 8000
      : who === "lc"
        ? randBetween(2, 5) * 1000    // 林创：2000 ~ 5000
        : randBetween(2, 6) * 1000;   // Load：2000 ~ 6000
    const lines = who === "zuo"
      ? ["给你转过去了。这点钱不算什么，想买什么买什么。", "转你了，不够再跟我说。", "给你转了，想买什么就买什么，别跟我客气。"]
      : who === "lc"
        ? ["给你转过去了。想买什么就买什么。", "拿着。不够再跟我说。", "转给你了，别跟我客气。"]
        : ["转给你了。想买什么就买什么。", "拿着。不够再告诉我。", "钱的事不用你操心。想买什么就买什么。"];
    state.lastAskAt = now;
    state.nextSupportAt = Math.max(state.nextSupportAt || 0, now + between(NEXT_SUPPORT_MIN, NEXT_SUPPORT_MAX));
    const line = lines[rand(lines.length)];
    if (who === "zuo") state.zuoAskCount = (Number(state.zuoAskCount) || 0) + 1;
    state.balance += amount;
    save();
    emit();
    if (who === "zuo") {
      if (!state.zuoCardBound && state.zuoAskCount >= 3) {
        state.zuoCardBound = true;
        state.payMethod = "zuo";
        save();
        paintBalance();
        showBindScene(amount, line);
      } else {
        showZuoCard(amount, line);
      }
    } else {
      notify(name + " 转来 " + fmt(amount) + "\n「" + line + "」", 4000, "good");
    }
  }

  /* ---------- 左见亲属卡绑定剧情 ---------- */
  function bindZuoCard() {
    state.zuoCardBound = true;
    state.payMethod = "zuo";
    save();
    paintBalance();
    notify("已绑定左见的亲属卡。付款时可以选择「左见卡」。", 2800, "good");
  }
  function showBindScene(amount, line) {
    let m = document.getElementById("zuo-bind");
    if (!m) {
      m = document.createElement("div");
      m.id = "zuo-bind";
      document.body.appendChild(m);
    }
    const extra = (amount ? "\n\n这次转给你 " + fmt(amount) + "。" : "") +
      (line ? "\n「" + line + "」" : "");
    m.innerHTML =
      '<div class="zb-panel">' +
        '<div class="zb-title">左见 · 亲属卡</div>' +
        '<div class="zb-sub">左见已经自动把亲属卡绑到了你的手机上</div>' +
        '<img class="zb-card" src="' + ZUO_CARD + '" alt="左见的银行金卡">' +
        '<div class="zb-text">左见把那张金卡塞进你手里。\n' +
          '「以后想买什么，直接刷这张。」\n' +
          '「额度？没有上限。你高兴就好。」' + extra + '</div>' +
        '<div class="zb-actions">' +
          '<button class="zb-ok" type="button">收下</button>' +
        '</div>' +
      '</div>';
    m.querySelector(".zb-ok").onclick = () => { m.hidden = true; };
    m.hidden = false;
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
      const text = d.text || "";
      if (d.who === "zuo" && RELATIVE_CARD_RE.test(text) && state.zuoCardBound) {
        notify("亲属卡已经绑好了，付款时选「左见亲属卡」就行。", 2500, "good");
        return;
      }
      askSupport(d.who, text);
    });
  }

  window.BOX_WALLET = {
    getBalance, canAfford, spend, payWith, earn, fmt,
    notify, checkSupport, debugSupport, debugSet,
    get state() { return { ...state }; },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
