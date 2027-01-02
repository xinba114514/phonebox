/* 空盒子 · 电玩城数字炸弹 v2
   ------------------------------------------------------------
   系统在 1~100 里定一个炸弹数，玩家和角色都不知道
   轮流猜数，猜中炸弹的人输
   游戏框里展示角色桌宠 + 聊天气泡
   角色输了 → 玩家选小惩罚（app.js 负责换桌宠形态并用气泡演出）
*/
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);

  let bomb = 0, lo = 1, hi = 100;
  let running = false, busy = false, over = false;
  let opts = {};

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  function setRange() {
    const l = $("#bomb-lo"), h = $("#bomb-hi");
    if (l) l.textContent = String(lo);
    if (h) h.textContent = String(hi);
    const inp = $("#bomb-number");
    if (inp) { inp.min = String(lo); inp.max = String(hi); inp.placeholder = "输入 " + lo + " ~ " + hi; }
  }

  function addLog(who, num, res) {
    const box = $("#bomb-log");
    if (!box) return;
    const row = document.createElement("div");
    row.className = "bomb-row" + (who === "me" ? " me" : "") + (res === "boom" ? " boom" : "");
    const nm = document.createElement("span");
    nm.className = "b-nm";
    nm.textContent = who === "me" ? "你" : (opts.charName || "他");
    const n = document.createElement("span");
    n.className = "b-num";
    n.textContent = String(num);
    const r = document.createElement("span");
    r.className = "b-res";
    r.textContent = res === "boom" ? "💥 炸弹！" : (res === "high" ? "大了" : res === "low" ? "小了" : "");
    row.append(nm, n, r);
    box.appendChild(row);
    box.scrollTop = box.scrollHeight;
  }

  function setTurn(t) {
    const el = $("#bomb-turn");
    if (el) el.textContent = t === "me" ? "轮到你猜" : ("轮到 " + (opts.charName || "他") + " 猜…");
    const box = $("#bomb-input");
    if (box) box.hidden = (t !== "me") || over;
  }

  function showResult(html) {
    const res = $("#bomb-result");
    if (!res) return;
    res.className = "";
    res.innerHTML = html;
    res.hidden = false;
  }

  function hideResult() {
    const res = $("#bomb-result");
    if (res) { res.hidden = true; res.innerHTML = ""; }
  }

  /* ---------- 气泡 ---------- */
  function say(text, who) {
    const box = $("#bomb-bubbles");
    if (!box || !text) return;
    const b = document.createElement("div");
    b.className = "bomb-bubble" + (who === "me" ? " me" : "");
    const nm = document.createElement("span");
    nm.className = "bb-name";
    nm.textContent = who === "me" ? "你" : (opts.charName || "他");
    const tx = document.createElement("span");
    tx.textContent = String(text);
    b.append(nm, tx);
    box.appendChild(b);
    box.scrollTop = box.scrollHeight;
    const pet = $("#bomb-pet-img");
    if (pet) { pet.classList.add("pop"); setTimeout(() => pet.classList.remove("pop"), 240); }
  }

  function setPet(src) {
    const pet = $("#bomb-pet-img");
    if (pet && src) pet.src = src;
  }

  function clearChat() {
    const b = $("#bomb-bubbles"), l = $("#bomb-log");
    if (b) b.innerHTML = "";
    if (l) l.innerHTML = "";
  }

  /* ---------- 开局 ---------- */
  function start() {
    bomb = rnd(1, 100);
    lo = 1; hi = 100; over = false; busy = false; running = true;
    clearChat();
    hideResult();
    setPet(opts.petSrc || "");
    setRange();
    setTurn("me");
    window.__bombNum = bomb;          // 调试用
    const inp = $("#bomb-number"); if (inp) inp.value = "";
  }

  function finishPlayerLose(num) {
    over = true; running = false;
    setTurn("me");
    const box = $("#bomb-input"); if (box) box.hidden = true;
    showResult(
      '<div class="bomb-res-title">你踩到炸弹了！</div>' +
      '<div class="bomb-res-sub">炸弹数就是 ' + bomb + '</div>' +
      '<div class="bomb-res-btns"><button data-bact="again">再来一局</button>' +
      '<button data-bact="leave-me">离开</button></div>'
    );
  }

  function finishCharLose(num) {
    over = true; running = false;
    const box = $("#bomb-input"); if (box) box.hidden = true;
    const optsHtml = (opts.options || []).map((op) =>
      '<button data-bact="punish" data-kind="' + op.id + '">' + op.label + '</button>').join("");
    showResult(
      '<div class="bomb-res-title">' + (opts.charName || "他") + ' 踩到炸弹了！</div>' +
      '<div class="bomb-res-sub">炸弹数就是 ' + bomb + ' · 选一个小惩罚</div>' +
      '<div class="bomb-res-btns">' + optsHtml + '</div>'
    );
  }

  function adjust(num) {
    if (num === bomb) return "boom";
    if (num < bomb) { lo = num + 1; return "low"; }
    hi = num - 1; return "high";
  }

  async function playerGuess(raw) {
    if (!running || busy || over) return;
    const n = Number(String(raw || "").trim());
    if (!Number.isInteger(n) || n < lo || n > hi) {
      const inp = $("#bomb-number");
      if (inp) { inp.focus(); inp.value = ""; }
      const turn = $("#bomb-turn");
      if (turn) turn.textContent = "请输入 " + lo + " ~ " + hi + " 之间的整数";
      setTimeout(() => { if (running && !busy && !over) setTurn("me"); }, 1400);
      return;
    }
    busy = true;
    const res = adjust(n);
    addLog("me", n, res);
    if (res === "boom") { finishPlayerLose(n); busy = false; return; }
    setRange();
    setTurn("opp");
    await sleep(500);
    if (!running) { busy = false; return; }
    let out = null;
    try {
      out = await (opts.onGuess ? opts.onGuess(lo, hi) : rnd(lo, hi));
    } catch (e) { out = null; }
    let cn, line = "";
    if (out && typeof out === "object") { cn = Number(out.num); line = out.text || ""; }
    else cn = Number(out);
    if (!Number.isInteger(cn) || cn < lo || cn > hi) cn = rnd(lo, hi);
    if (line) say(line, "opp");
    const cres = adjust(cn);
    addLog("opp", cn, cres);
    if (cres === "boom") { finishCharLose(cn); busy = false; return; }
    setRange();
    busy = false;
    setTurn("me");
    const inp = $("#bomb-number");
    if (inp && !inp.hidden) { try { inp.focus(); } catch (e) {} }
  }

  /* 惩罚演完 → 显示「回到场景」 */
  function showBack() {
    busy = false;
    const res = $("#bomb-result");
    if (!res) return;
    res.className = "light";
    res.innerHTML = '<div class="bomb-res-btns"><button data-bact="back">回到场景</button></div>';
    res.hidden = false;
  }

  /* ---------- 开关 ---------- */
  async function open(o) {
    opts = o || {};
    const box = $("#bomb");
    if (!box) return;
    if (window.BOX_WALLET && !(await window.BOX_WALLET.pay(3, "电玩城·数字炸弹"))) return;
    const nm = $("#bomb-pet-name");
    if (nm) nm.textContent = opts.charName || "";
    box.hidden = false;
    start();
  }

  function close() {
    const box = $("#bomb");
    if (box) box.hidden = true;
    running = false; busy = false; over = false;
  }

  function bind() {
    const box = $("#bomb");
    if (!box || box.dataset.bound) return;
    box.dataset.bound = "1";
    const go = $("#bomb-go");
    if (go) go.addEventListener("click", () => { const inp = $("#bomb-number"); playerGuess(inp ? inp.value : ""); });
    const inp = $("#bomb-number");
    if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); playerGuess(inp.value); } });
    const closeBtn = $("#bomb-close");
    if (closeBtn) closeBtn.addEventListener("click", () => { close(); if (opts.onClose) opts.onClose(); });
    const res = $("#bomb-result");
    if (res) res.addEventListener("click", async (e) => {
      const b = e.target.closest("button"); if (!b) return;
      const act = b.dataset.bact;
      if (act === "again") {
        if (window.BOX_WALLET && !(await window.BOX_WALLET.pay(3, "电玩城·数字炸弹"))) return;
        hideResult(); start();
      }
      else if (act === "leave-me") {
        const cb = opts.onPlayerLose; close();
        if (cb) cb();
      } else if (act === "back") {
        const cb = opts.onBack; close();
        if (cb) cb();
      } else if (act === "punish") {
        const kind = b.dataset.kind; const cb = opts.onPunish;
        hideResult();
        if (cb) Promise.resolve().then(() => cb(kind)).catch(() => {});
      }
    });
    window.addEventListener("resize", () => { if (running) setRange(); });
  }

  function debugBomb(n) { if (running) { bomb = Math.max(1, Math.min(100, n | 0)); window.__bombNum = bomb; } }
  function state() { return { bomb, lo, hi, running, over, busy }; }

  window.BOX_BOMB = { open, close, bind, debugBomb, state, say, setPet, showBack, clearChat };
})();
