/* 空盒子 · 激活口令门
   ------------------------------------------------------------
   1) 页面加载先校验口令，通过才显示游戏
   2) 校验通过后写进本机 localStorage，以后不再问
   3) 口令清单在 codes.json（放在仓库根目录），可随时改
   4) 设备绑定：codes.json 里给某个口令填了 device 字段，
      就只有那台设备能用（设备码在设置里能看到）
   注意：纯静态站点无法真正防住技术手段，这层是拦普通转发
*/
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const KEY = "box_license";

  /* ---------- 设备码 ---------- */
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

  function norm(c) {
    return String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  function saved() {
    try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; }
  }
  function save(obj) {
    try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) {}
  }

  /* ---------- 校验 ---------- */
  async function loadCodes() {
    const urls = ["codes.json?v=" + Date.now(), "codes.json"];
    for (const u of urls) {
      try {
        const r = await fetch(u, { cache: "no-store" });
        if (r.ok) return await r.json();
      } catch (e) {}
    }
    return null;
  }

  function applyLicense(lic) {
    window.BOX_LICENSE = lic;
    document.documentElement.classList.add("licensed");
  }

  function showGate(msg) {
    const gate = $("#gate");
    gate.hidden = false;
    $("#gate-msg").textContent = msg || "";
    setTimeout(() => $("#gate-input").focus(), 120);
  }

  function hideGate() {
    const gate = $("#gate");
    gate.hidden = true;
    document.documentElement.classList.add("licensed");
  }

  async function activate(raw) {
    const code = norm(raw);
    if (code.length < 8) { showGate("口令不完整"); return; }

    $("#gate-btn").disabled = true;
    $("#gate-msg").textContent = "校验中…";
    const db = await loadCodes();
    $("#gate-btn").disabled = false;

    if (!db || !Array.isArray(db.codes)) {
      showGate("校验失败：拿不到口令清单（检查网络或 codes.json）");
      return;
    }

    const hit = db.codes.find((c) => norm(c.code) === code);
    if (!hit) { showGate("口令不对"); return; }
    if (hit.used) { showGate("这个口令已经用过了"); return; }
    if (hit.device && norm(hit.device) !== DEVICE) {
      showGate("这个口令绑定了别的设备（你的设备码：" + DEVICE + "）");
      return;
    }

    const lic = { code: hit.code, device: DEVICE, at: Date.now(), note: hit.note || "" };
    save(lic);
    applyLicense(lic);
    hideGate();
  }

  /* ---------- 启动 ---------- */
  function boot() {
    const lic = saved();
    if (lic && lic.code && norm(lic.device) === DEVICE) {
      applyLicense(lic);
      hideGate();
      return;
    }

    // 只有本地调试才允许 demo 绕过（线上无效）
    const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    if (isLocal && location.search.includes("demo=1")) {
      const lic2 = { code: "DEMO", device: DEVICE, at: Date.now() };
      applyLicense(lic2);
      hideGate();
      return;
    }

    showGate("");
    $("#gate-btn").addEventListener("click", () => activate($("#gate-input").value));
    $("#gate-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); activate($("#gate-input").value); }
    });
    $("#gate-input").addEventListener("input", (e) => {
      let v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
      e.target.value = v.replace(/(.{4})(?=.)/g, "$1-");
      $("#gate-msg").textContent = "";
    });
    // 允许粘贴带横线的口令
    setTimeout(() => { $("#gate-input").value = ""; }, 0);
  }

  window.BOX_DEVICE_CODE = DEVICE;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  /* 设置面板里显示设备码，方便用户抄给你做绑定 */
  window.boxDeviceLine = function () {
    return "设备码 " + DEVICE;
  };
})();
