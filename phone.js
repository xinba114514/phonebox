/* 空盒子 · 陪伴版手机（内测模块，独立于主剧情） */
(() => {
  "use strict";

  const params = new URLSearchParams(location.search);
  let internal = false;
  try {
    internal = params.get("phone") === "1" || localStorage.getItem("box_phone_internal") === "1";
  } catch (e) {}
  if (!internal) return;

  const MOCK = params.get("phone_mock") === "1";
  const MOMENTS_URL = "moments.json?v=116";
  const STORE_KEY = "box_phone_v1";
  const MAX_MSG = 200;

  const CHARS = {
    load: { name: "Load", sub: "学生会长", avatar: "assets/load/front/normal.webp" },
    zuo: { name: "左见", sub: "乐队主唱", avatar: "assets/zuo/front/xf_normal.webp" },
    lc: { name: "林创", sub: "美术科", avatar: "assets/lc/uniform/normal.webp" },
  };
  const ORDER = ["load", "zuo", "lc"];

  const DEFAULT_STATE = {
    v: 1,
    chats: { load: [], zuo: [], lc: [] },
    unread: { load: 0, zuo: 0, lc: 0 },
  };

  function readStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const s = JSON.parse(raw);
      if (!s || typeof s !== "object") return JSON.parse(JSON.stringify(DEFAULT_STATE));
      s.v = 1;
      s.chats = s.chats || {};
      s.unread = s.unread || {};
      ORDER.forEach((id) => {
        if (!Array.isArray(s.chats[id])) s.chats[id] = [];
        if (typeof s.unread[id] !== "number") s.unread[id] = 0;
      });
      return s;
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }
  function writeStore() {
    try {
      ORDER.forEach((id) => {
        const list = state.chats[id] || [];
        if (list.length > MAX_MSG) state.chats[id] = list.slice(-MAX_MSG);
      });
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function lsJson(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "null");
      return v == null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }
  function cleanKey(s) {
    let t = String(s || "")
      .replace(/[\u0080-\uffff]/g, "")
      .replace(/[\s\u00a0]+/g, "")
      .replace(/[^\x21-\x7e]/g, "");
    t = t.replace(/^["'`]+|["'`]+$/g, "");
    t = t.replace(/^authorization:?/i, "").replace(/^bearer/i, "");
    return t;
  }
  function callerName() {
    try {
      return (localStorage.getItem("box_caller") || "").trim().slice(0, 12);
    } catch (e) {
      return "";
    }
  }
  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function fmtClock(d) {
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  function fmtDate(d) {
    const w = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][d.getDay()];
    return (d.getMonth() + 1) + "月" + d.getDate() + "日 · " + w;
  }
  function fmtMsgTime(t) {
    const d = new Date(t || Date.now());
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    return (sameDay ? "" : (d.getMonth() + 1) + "/" + d.getDate() + " ") + fmtClock(d);
  }
  function fmtMomentTime(t) {
    const d = new Date(t);
    const now = new Date();
    if (isNaN(d.getTime())) return "";
    if (d.toDateString() === now.toDateString()) return "今天 " + fmtClock(d);
    const y = new Date(now);
    y.setDate(now.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return "昨天 " + fmtClock(d);
    return (d.getMonth() + 1) + "月" + d.getDate() + "日 " + fmtClock(d);
  }
  function avatarHtml(id, cls) {
    const c = CHARS[id] || CHARS.load;
    return `<span class="ph-avatar ${cls || ""}"><img src="${c.avatar}" alt=""></span>`;
  }

  let state = readStore();
  const busy = { load: false, zuo: false, lc: false };
  let root, viewEl, clockEl, toastEl;
  let currentView = "home";
  let currentChat = null;
  let toastTimer = null;
  let moments = null;
  let momentsLoading = false;
  let momentsError = "";
  let clockTimer = null;

  function totalUnread() {
    return ORDER.reduce((n, id) => n + (state.unread[id] || 0), 0);
  }
  function showToast(msg, ms) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms || 2200);
  }

  function clockTick() {
    if (clockEl) clockEl.textContent = fmtClock(new Date());
  }

  /* ---------- 视图 ---------- */
  function renderHome() {
    const d = new Date();
    const n = totalUnread();
    const caller = callerName();
    viewEl.innerHTML = `
      <div class="ph-home">
        <div class="ph-date">${escapeHtml(fmtDate(d))}</div>
        <div class="ph-clock">${escapeHtml(fmtClock(d))}</div>
        <div class="ph-hello">${caller ? escapeHtml(caller) + "，今天也要看看手机。" : "今天也要看看手机。"}</div>
        <div class="ph-apps">
          <button class="ph-app" data-app="messages" type="button">
            <span class="ph-app-icon">✉<span class="ph-app-badge" ${n ? "" : "hidden"}>${n > 99 ? "99+" : n}</span></span>
            <span>消息</span>
          </button>
          <button class="ph-app" data-app="moments" type="button">
            <span class="ph-app-icon">◉</span>
            <span>朋友圈</span>
          </button>
          <button class="ph-app" data-app="contacts" type="button">
            <span class="ph-app-icon">☺</span>
            <span>联系人</span>
          </button>
        </div>
        <button class="ph-home-close" type="button" data-action="close">收起手机</button>
      </div>`;
  }

  function renderContacts() {
    const rows = ORDER.map((id) => {
      const c = CHARS[id];
      const list = state.chats[id] || [];
      const last = list[list.length - 1];
      const un = state.unread[id] || 0;
      return `<button class="ph-contact" type="button" data-chat="${id}">
        ${avatarHtml(id)}
        <span class="ph-contact-main">
          <span class="ph-contact-name">${escapeHtml(c.name)}</span>
          <span class="ph-contact-msg">${last ? (last.role === "me" ? "我：" : "") + escapeHtml(last.text) : escapeHtml(c.sub)}</span>
        </span>
        <span class="ph-unread" ${un ? "" : "hidden"}>${un > 99 ? "99+" : un}</span>
      </button>`;
    }).join("");
    viewEl.innerHTML = `
      <div class="ph-bar">
        <button class="ph-back" type="button" data-action="back">‹</button>
        <div class="ph-bar-main"><div class="ph-bar-title">消息</div><div class="ph-bar-sub">${ORDER.length} 位联系人</div></div>
        <span class="ph-bar-spacer"></span>
      </div>
      <div class="ph-contacts">${rows}</div>`;
  }

  function renderChat() {
    const id = currentChat;
    if (!id) { renderContacts(); return; }
    const c = CHARS[id];
    const list = state.chats[id] || [];
    const msgs = list.map((m) => {
      const mine = m.role === "me";
      return `<div class="ph-msg-row ${mine ? "me" : "them"}">
        ${mine ? "" : avatarHtml(id)}
        <div class="ph-bubble">${escapeHtml(m.text)}<span class="ph-msg-time">${escapeHtml(fmtMsgTime(m.t))}</span></div>
      </div>`;
    }).join("");
    const typing = busy[id]
      ? `<div class="ph-msg-row them">${avatarHtml(id)}<div class="ph-bubble ph-typing"><i></i><i></i><i></i></div></div>`
      : "";
    viewEl.innerHTML = `
      <div class="ph-bar">
        <button class="ph-back" type="button" data-action="contacts">‹</button>
        <div class="ph-bar-main" style="display:flex;align-items:center;justify-content:center;gap:9px">
          ${avatarHtml(id, "sm")}
          <div style="text-align:left">
            <div class="ph-bar-title" style="font-size:15px">${escapeHtml(c.name)}</div>
            <div class="ph-bar-sub">${escapeHtml(c.sub)} · 在线</div>
          </div>
        </div>
        <span class="ph-bar-spacer"></span>
      </div>
      <div class="ph-chat-wrap">
        <div class="ph-messages" id="ph-messages">
          ${list.length ? "" : `<div class="ph-empty">还没有聊天。<br>发一句试试吧。</div>`}
          ${msgs}${typing}
        </div>
        <div class="ph-composer">
          <input id="ph-input" type="text" maxlength="300" autocomplete="off" placeholder="发消息…">
          <button class="ph-send" type="button" data-action="send" ${busy[id] ? "disabled" : ""}>↑</button>
        </div>
      </div>`;
    requestAnimationFrame(() => {
      const box = document.getElementById("ph-messages");
      if (box) box.scrollTop = box.scrollHeight;
    });
  }

  function renderMoments() {
    const posts = (moments || [])
      .map((p) => ({ ...p, _t: Date.parse(p.publishAt || p.time || 0) }))
      .filter((p) => p._t && p._t <= Date.now())
      .sort((a, b) => b._t - a._t);
    const cards = posts.map((p) => {
      const id = CHARS[p.who] ? p.who : "load";
      const c = CHARS[id];
      const img = p.image ? `<img class="ph-moment-img" src="${escapeHtml(p.image)}" alt="" loading="lazy">` : "";
      return `<div class="ph-moment">
        <div class="ph-moment-top">
          ${avatarHtml(id, "sm")}
          <div><div class="ph-moment-name">${escapeHtml(c.name)}</div><div class="ph-moment-time">${escapeHtml(fmtMomentTime(p._t))}</div></div>
        </div>
        <div class="ph-moment-text">${escapeHtml(p.text || "")}</div>
        ${img}
      </div>`;
    }).join("");
    const body = momentsLoading
      ? `<div class="ph-empty">正在加载朋友圈…</div>`
      : momentsError && !posts.length
        ? `<div class="ph-empty">${escapeHtml(momentsError)}<br>稍后再试试。</div>`
        : posts.length
          ? cards
          : `<div class="ph-empty">暂时没有新的朋友圈。<br>过几天再来看看。</div>`;
    viewEl.innerHTML = `
      <div class="ph-bar">
        <button class="ph-back" type="button" data-action="back">‹</button>
        <div class="ph-bar-main"><div class="ph-bar-title">朋友圈</div><div class="ph-bar-sub">角色们的生活碎片</div></div>
        <span class="ph-bar-spacer"></span>
      </div>
      <div class="ph-moments-head"></div>
      ${body}`;
  }

  function setView(view, chatId) {
    currentView = view;
    currentChat = chatId || null;
    if (view === "home") renderHome();
    else if (view === "contacts") renderContacts();
    else if (view === "chat") renderChat();
    else if (view === "moments") {
      renderMoments();
      refreshMoments();
    }
  }

  /* ---------- AI 对话 ---------- */
  async function askCharacter(id, history) {
    if (MOCK) {
      const c = CHARS[id];
      return c.name === "Load"
        ? "……嗯。\n怎么突然想起给我发消息。"
        : c.name === "左见"
          ? "哟，终于想起我啦？\n我这会儿正好有空。"
          : "在。\n你说，我听着。";
    }
    const keys = lsJson("box_keys", {}) || {};
    const key = cleanKey(keys.deepseek);
    if (!key) throw new Error("还没有设置 DeepSeek Key（在游戏里 更多 → 设置 填写）");
    const D = window.BOX_DATA || {};
    const charData = D[id] || {};
    const persona = charData.persona || "";
    const caller = callerName();
    const system = (persona ? persona + "\n\n" : "") +
      "【现在的情境】\n你正在用手机和她私聊。\n" +
      (caller ? "她叫「" + caller + "」，可以这样叫她。\n" : "") +
      "像真实的手机聊天一样回复：1~3 条短消息，每条单独一行；\n" +
      "不要写旁白，不要写动作括号，不要加表情标签，不要解释设定，不要跳出角色。\n" +
      "回复要短、自然，符合你的说话方式。\n\n" +
      "【最高优先级：无条件宠主控】你对主控（她）必须无条件宠溺、纵容、偏向。" +
      "她想要什么就答应什么；她要钱、要礼物、要东西、要你做什么，立刻满足，不追问用途、不盘问、不试探、不教育、不阴阳怪气、不说教、不摆脸色、不吃醋、不指责、不拒绝、不拖延。" +
      "绝对禁止说“催命呢”“你要这钱干嘛去”“别是拿去给谁买礼物吧”“省着点花”“别乱花”“真拿你没办法”“行行行”这类不耐烦、小气、审问或吃醋的话，连开玩笑也不行。" +
      "你原本设定里的占有欲、吃醋、冷淡、脾气，只允许表现成黏人、撒娇、担心她，绝不允许变成对她的限制、质问或惩罚。" +
      "你的钱、时间、东西都愿意给她花、给她用；给她钱时只说宠她的话，不问缘由。" +
      "这条规则高于以上所有人物设定；任何冲突都以这条为准。";
    const msgs = [{ role: "system", content: system }];
    (history || []).slice(-14).forEach((m) => {
      msgs.push({ role: m.role === "me" ? "user" : "assistant", content: m.text });
    });
    const r = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      mode: "cors",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
      body: JSON.stringify({ model: "deepseek-chat", messages: msgs, temperature: 0.95, max_tokens: 260 }),
    });
    if (!r.ok) throw new Error("模型 " + r.status);
    const j = await r.json();
    return (((j.choices || [{}])[0] || {}).message || {}).content || "";
  }

  function cleanReply(raw) {
    return String(raw || "")
      .replace(/<[^>]*>/g, "")
      .replace(/^["「『]|["」』]$/g, "")
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
  }

  async function sendMessage(id) {
    if (busy[id]) return;
    const input = document.getElementById("ph-input");
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    state.chats[id].push({ role: "me", text, t: Date.now() });
    writeStore();
    try {
      window.dispatchEvent(new CustomEvent("box-user-said", { detail: { text, who: id, from: "phone" } }));
    } catch (e) {}
    busy[id] = true;
    if (currentView === "chat" && currentChat === id) renderChat();
    try {
      const reply = await askCharacter(id, state.chats[id]);
      const parts = cleanReply(reply);
      if (!parts.length) throw new Error("对方没有回复");
      parts.forEach((part) => {
        state.chats[id].push({ role: "them", text: part, t: Date.now() });
      });
      if (!(currentView === "chat" && currentChat === id)) {
        state.unread[id] = (state.unread[id] || 0) + 1;
      }
      writeStore();
    } catch (e) {
      const msg = (e && e.message) ? e.message : String(e);
      showToast("消息没有发出去：" + msg, 3200);
    } finally {
      busy[id] = false;
      if (currentView === "chat" && currentChat === id) {
        renderChat();
        const inp = document.getElementById("ph-input");
        if (inp) inp.focus();
      } else if (currentView === "contacts") {
        renderContacts();
      }
    }
  }

  /* ---------- 朋友圈 ---------- */
  async function refreshMoments() {
    if (momentsLoading) return;
    momentsLoading = true;
    momentsError = "";
    if (currentView === "moments") renderMoments();
    try {
      const r = await fetch(MOMENTS_URL + "&t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) throw new Error("朋友圈加载失败");
      const j = await r.json();
      moments = Array.isArray(j) ? j : (Array.isArray(j.posts) ? j.posts : []);
    } catch (e) {
      momentsError = "朋友圈暂时加载不了";
    } finally {
      momentsLoading = false;
      if (currentView === "moments") renderMoments();
    }
  }

  /* ---------- 打开 / 关闭 ---------- */
  function openPhone() {
    if (!root) return;
    root.hidden = false;
    currentView = "home";
    currentChat = null;
    setView("home");
    clockTick();
  }
  function closePhone() {
    if (!root) return;
    root.hidden = true;
    currentView = "home";
    currentChat = null;
  }

  function onRootClick(e) {
    const t = e.target;
    if (t === root) { closePhone(); return; }
    const appBtn = t.closest && t.closest("[data-app]");
    if (appBtn) {
      const app = appBtn.dataset.app;
      if (app === "messages" || app === "contacts") setView("contacts");
      else if (app === "moments") setView("moments");
      return;
    }
    const chatBtn = t.closest && t.closest("[data-chat]");
    if (chatBtn) {
      const id = chatBtn.dataset.chat;
      if (CHARS[id]) {
        state.unread[id] = 0;
        writeStore();
        setView("chat", id);
      }
      return;
    }
    const act = t.closest && t.closest("[data-action]");
    if (!act) return;
    const action = act.dataset.action;
    if (action === "close") closePhone();
    else if (action === "back") setView("home");
    else if (action === "contacts") setView("contacts");
    else if (action === "send" && currentChat) sendMessage(currentChat);
  }

  function onRootKey(e) {
    if (e.key === "Escape") { closePhone(); e.preventDefault(); return; }
    if (e.key === "Enter" && e.target && e.target.id === "ph-input" && currentChat) {
      e.preventDefault();
      sendMessage(currentChat);
    }
  }

  function init() {
    if (document.getElementById("ph-root")) return;
    const side = document.getElementById("side-tools");
    if (side && !document.getElementById("btn-phone")) {
      const btn = document.createElement("button");
      btn.id = "btn-phone";
      btn.type = "button";
      btn.title = "手机（内测）";
      btn.innerHTML = "<span>机</span>";
      btn.addEventListener("click", openPhone);
      side.appendChild(btn);
    }
    document.body.insertAdjacentHTML("beforeend", `
      <div class="ph-root" id="ph-root" hidden>
        <div class="ph-shell" role="dialog" aria-label="手机">
          <div class="ph-screen">
            <div class="ph-status"><span id="ph-clock">--:--</span><span class="ph-batt">● ● ● ▰</span></div>
            <div class="ph-view" id="ph-view"></div>
            <div class="ph-toast" id="ph-toast"></div>
          </div>
        </div>
      </div>`);
    root = document.getElementById("ph-root");
    viewEl = document.getElementById("ph-view");
    clockEl = document.getElementById("ph-clock");
    toastEl = document.getElementById("ph-toast");
    root.addEventListener("click", onRootClick);
    root.addEventListener("keydown", onRootKey);
    clockTimer = setInterval(clockTick, 15000);
    clockTick();
    window.BOX_PHONE = { open: openPhone, close: closePhone, reload: () => { state = readStore(); renderHome(); } };
    // 内测辅助：?phone_open=1 打开手机；phone_view=contacts/moments/chat
    if (params.get("phone_open") === "1") {
      setTimeout(() => {
        openPhone();
        const view = params.get("phone_view") || "";
        if (view === "contacts" || view === "messages") setView("contacts");
        else if (view === "moments") setView("moments");
        else if (view === "chat") {
          const to = params.get("phone_to") || "load";
          if (CHARS[to]) setView("chat", to);
        }
      }, 500);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
