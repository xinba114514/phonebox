/* 空盒子 · 激活口令门 v2（云端一次性）
   ------------------------------------------------------------
   云端模式（填了 SB.url / SB.key 之后启用）：
     - 口令在 licenses 表里是主键 → 全局只能用一次
     - 记录设备指纹 → 换设备无法再用同一个口令
     - 你不需要跟任何人对接，后台表里能看到谁用了哪个口令
   本地模式（未填配置时）：
     - 只在本机记住，用于开发调试
*/
(() => {
  "use strict";

  /* ====== 配置：把 Supabase 的两个值填在这里 ====== */
  const SB = {
    url: "",          // 形如 https://abcdefgh.supabase.co
    key: "",          // anon public key（eyJ... 开头）
  };

  const $ = (s) => document.querySelector(s);
  const KEY = "box_license";
  const CLOUD = !!(SB.url && SB.key);

  /* ---------- 设备指纹 ---------- */
  function fingerprint() {
    const s = [
      navigator.userAgent || "",
      navigator.language || "",
      (navigator.languages || []).join(","),
      screen.width, screen.height, screen.colorDepth,
      window.devicePixelRatio || 1,
      new Date().getTimezoneOffset(),
      navigator.hardwareConcurrency || 0,
      navigator.maxTouchPoints || 0,
    ].join("|");
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ("0000000" + (h >>> 0).toString(36).toUpperCase()).slice(-8);
  }

  const DEVICE = fingerprint();
  window.BOX_DEVICE = DEVICE;
  window.BOX_DEVICE_CODE = DEVICE;

  const norm = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

  function saved() {
    try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; }
  }
  function save(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }

  /* ---------- Supabase REST ---------- */
  async function sb(path, opts) {
    const r = await fetch(SB.url + "/rest/v1/" + path, {
      cache: "no-store",
      ...opts,
      headers: {
        apikey: SB.key,
        Authorization: "Bearer " + SB.key,
        "Content-Type": "application/json",
        ...(opts && opts.headers ? opts.headers : {}),
      },
    });
    let body = null;
    try { body = await r.json(); } catch (e) {}
    return { ok: r.ok, status: r.status, body };
  }

  async function cloudGet(code) {
    const res = await sb("licenses?code=eq." + encodeURIComponent(code) + "&select=code,device,name");
    if (!res.ok) throw new Error("read " + res.status);
    return Array.isArray(res.body) ? res.body : [];
  }

  async function cloudClaim(code, name) {
    return await sb("licenses", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify([{ code, device: DEVICE, name }]),
    });                                  // 409 = 已被别人抢先占用
  }

  /* ---------- 界面 ---------- */
  function showGate(msg) {
    const gate = $("#gate");
    gate.hidden = false;
    const dev = $("#gate-dev-code");
    if (dev) dev.textContent = DEVICE;
    $("#gate-msg").textContent = msg || "";
    const b = $("#gate-btn");
    if (b) b.disabled = false;
    setTimeout(() => $("#gate-input").focus(), 120);
  }

  function hideGate() {
    const g = $("#gate");
    if (g) g.hidden = true;
    document.documentElement.classList.add("licensed");
  }

  function applyLicense(lic) {
    window.BOX_LICENSE = lic;
    document.documentElement.classList.add("licensed");
  }

  /* ---------- 激活 ---------- */
  async function activate(raw, nameRaw) {
    const code = norm(raw);
    const name = String(nameRaw || "").trim().slice(0, 16);

    if (code.length !== 12) { showGate("口令是 12 位，检查一下"); return; }
    if (!name) { showGate("给这台设备起个名"); return; }

    const btn = $("#gate-btn");
    btn.disabled = true;
    $("#gate-msg").textContent = "校验中…";

    const pass = (who) => {
      const lic = { code, device: DEVICE, name: who || name, at: Date.now(), mode: CLOUD ? "cloud" : "local" };
      save(lic); applyLicense(lic); hideGate();
    };

    try {
      if (!CLOUD) { pass(); return; }

      const rows = await cloudGet(code);
      if (rows.length) {
        if (rows[0].device === DEVICE) pass(rows[0].name);
        else showGate("这个口令已经被其他设备用掉了");
        return;
      }

      const res = await cloudClaim(code, name);
      if (res.ok) { pass(); return; }

      const again = await cloudGet(code);
      if (again.length && again[0].device === DEVICE) pass(name);
      else showGate("这个口令已经被用掉了");
    } catch (e) {
      showGate("校验失败：连不上服务器（" + (e.message || e) + "）");
    } finally {
      btn.disabled = false;
    }
  }

  /* ---------- 启动 ---------- */
  function boot() {
    const lic = saved();
    if (lic && lic.code && lic.device === DEVICE) {
      applyLicense(lic);
      hideGate();
      return;
    }

    const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    if (isLocal && location.search.includes("demo=1")) {
      applyLicense({ code: "DEMO", device: DEVICE, at: Date.now() });
      hideGate();
      return;
    }

    showGate("");
    const fire = () => activate($("#gate-input").value, $("#gate-name").value);
    const btn = $("#gate-btn");
    if (btn) btn.addEventListener("click", fire);
    ["#gate-input", "#gate-name"].forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); fire(); } });
    });
    const inp = $("#gate-input");
    if (inp) {
      inp.addEventListener("input", (e) => {
        const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
        e.target.value = v.replace(/(.{4})(?=.)/g, "$1-");
        $("#gate-msg").textContent = "";
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
