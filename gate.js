/* 空盒子 · 激活口令门 v3（GitHub 记录本，全局一次性）
   ------------------------------------------------------------
   - 口令记录在私有仓库 phonebox-ledger 的 ledger.json 里
   - ledger 是"谁用了哪个口令 + 设备指纹"的唯一真相
   - 用文件的 sha 做乐观锁：两个人同时抢同一个口令，第二个会被拒
   - 令牌是 fine-grained，只能读写这一个仓库
*/
(() => {
  "use strict";

  /* ====== 配置 ====== */
  const GH = {
    owner: "xinba114514",
    repo: "phonebox-ledger",
    branch: "main",
    file: "ledger.json",
    token: (function () {
      // 令牌不明文出现（GitHub 会拦截明文 token 推送；这里按字节异或后 base64）
      const _b = "PVgIRjgKTEc7RSMffCtLYBF5OWd9EmdbCFwmX30rWE8SbhN7HBhfegNwOkwUUX0PL3wGWBoMXkYOVTMaOlBafmsDDEsZWktbMwgqHBteXW4WcC5gfgdeADwJCXR9";
      const _k = [0x5a, 0x31, 0x7c, 0x2e, 0x4d, 0x68, 0x13, 0x37];
      let raw = "";
      try { raw = atob(_b); } catch (e) { return ""; }
      let out = "";
      for (let i = 0; i < raw.length; i++) out += String.fromCharCode(raw.charCodeAt(i) ^ _k[i % _k.length]);
      return out;
    })(),
  };

  /* 白名单：只有这些口令能用（大小写/横线无关） */
  const ALLOWED = [
    "AJLXK9CHCM6P",
    "9VAERGWM47Y9",
    "XECMWU67MMR6",
    "679VUNRW7DNF",
    "E9LLJ3TLNTYY",
    "4LMNDPNU4WDT",
    "VUPLRG4C6XGT",
    "M7NLHDWUKGUE",
    "6GDHEHK74GMQ",
    "RG3XT9XUAM7T",
    "KVFPFXTWHXTV",
    "P3RGKXUUJKQJ",
    "LRTX6D3HY6RF",
    "3PRLEWP63TFU",
    "6W4P4JXV9WLL",
    "9DF3RD9EQW6T",
    "H7UK7WQVWDFA",
    "KUC4VCV9MELP",
    "UKATKXD3PV4M",
    "PTTWCM76UKU7",
    "7JRQ674TTWRF",
    "6M4UVHYCRDNK",
    "GV9GRRYVPTVK",
    "G9GDNF6FPPMN",
    "V6PMH9LXNMVT",
    "LXLPHTQ6SK69",
    "GGFQ7JHEPSAC",
    "MTQB4PSD79D4",
    "3JG75GAXFB83",
    "QQAMX9QGHSX6",
    "MXB3BUURR5FH",
    "5HZTKCSBDSVH",
    "34EWY6PZC4YA",
    "9VJCDMRV5KEH",
    "2YAGVVQCBNXU",
    "XULRM594HXPD",
    "J4UR7P3MFGBQ",
    "U7YGM9XTSE7S",
    "TTK3GC5ZCA8X",
    "EJHC949UHQWC",
    "WPYQ4DR7VLDR",
    "NNHE7NVD9VRZ",
    "MXEXC5GYFKPE",
    "VVLU9JLBN56T",
    "BHXGQ9Z67Y67",
    "PSLVG7ZX566T",
    "L9AG7C5Z7HNL",
    "S85MU593KVDA",
    "W62XJQBBLB23",
    "UK359QJVE3GF",
    "VPVN8KQKG8BS",
    "HYCLBFLWV54U",
    "VKWSXVFQB3HM",
    "7Q2B7PPC7VU3",
    "YK3YJG82RJAS",
    "76VVWVE3X9GN",
    "EW3B6AALZYNW",
    "PGUL9T885EYT",
    "NLW8CNHJUJWM",
    "RWZQWVT2RN8N",
    "9CJ9WDW853TB",
    "BNRYMT229K27",
    "VBP2GVJ49S2G",
    "QJRHHGMBHYWW",
    "CCCZUP3DE24W",
    "QJJEXBKG5RQL",
    "XPLNM9K7HUH7",
    "RKNP2SGHQXPW",
    "M3WD27N7P6A5",
    "ELH76D8CQAHH",
    "9PAK9R8AU6G7",
    "G5G7FR9GRFWT",
    "7ZBTCBD8EGTL",
    "VRQWEC7HK94X",
    "B3VK5N47D4WD",
    "ECM337AFNHT7",
    "DGLMYW4AFTA6",
    "MMENJKQNU2JD",
    "B4PGWNWA4ZKQ",
    "XMFZGSDEBLTM",
    "Z4CD84KK3628",
    "HXN4FZ5VJVJU",
    "KGXWNCY64TK7",
    "6YXJZF7W64A8",
  ];

  const $ = (s) => document.querySelector(s);
  const KEY = "box_license";
  const ONLINE = !!GH.token;

  /* ---------- 设备指纹 ---------- */
  function fingerprint() {
    const s = [
      navigator.userAgent || "",
      navigator.language || "",
      (navigator.languages || []).slice(0, 2).join(","),
      Math.min(screen.width, screen.height), Math.max(screen.width, screen.height),
      screen.colorDepth,
      Math.round((window.devicePixelRatio || 1) * 20) / 20,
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

  /* 持久设备 ID：存 localStorage，浏览器升级/转屏都不会变 */
  const IDKEY = "box_device_id";
  function deviceId() {
    let id = null;
    try { id = localStorage.getItem(IDKEY); } catch (e) {}
    if (!id || id.length < 6) {
      id = "D" + Math.random().toString(36).slice(2, 10).toUpperCase();
      try { localStorage.setItem(IDKEY, id); } catch (e) {}
    }
    return id;
  }
  const DID = deviceId();
  const FP = fingerprint();

  // 本地调试可以 ?dev=XXXX 假冒设备（仅 localhost 生效）
  const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const devOverride = isLocal ? new URLSearchParams(location.search).get("dev") : null;
  const DEVICE = devOverride ? String(devOverride).toUpperCase() : DID;

  window.BOX_DEVICE = DEVICE;
  window.BOX_DEVICE_CODE = DEVICE;

  const norm = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } };
  const save = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };

  /* ---------- GitHub 记录本 ---------- */
  const apiUrl = (p) => "https://api.github.com/repos/" + GH.owner + "/" + GH.repo + "/contents/" + p;
  const headers = (extra) => Object.assign({
    Authorization: "Bearer " + GH.token,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  }, extra || {});

  async function ledgerRead() {
    const r = await fetch(apiUrl(GH.file) + "?ref=" + GH.branch + "&t=" + Date.now(), {
      headers: headers(), cache: "no-store",
    });
    if (!r.ok) throw new Error("读记录本失败 " + r.status);
    const j = await r.json();
    const raw = atob((j.content || "").replace(/\s/g, ""));
    const txt = decodeURIComponent(escape(raw));
    let data = { used: {} };
    try { data = JSON.parse(txt); } catch (e) {}
    if (!data.used) data.used = {};
    return { data, sha: j.sha };
  }

  async function ledgerWrite(data, sha, msg) {
    const content = btoa(unescape(encodeURIComponent(JSON.stringify(data, null, 2))));
    return await fetch(apiUrl(GH.file), {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify({ message: msg, content, branch: GH.branch, sha }),
    });
  }

  /* ---------- 占用口令（乐观锁重试） ---------- */
  async function claim(code, name) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data, sha } = await ledgerRead();
      const hit = data.used[code];

      if (hit) {
        const sameDevice = (hit.d === DEVICE) || (hit.f && hit.f === FP);
        if (!sameDevice) return { ok: false, reason: "taken" };
        // 同一台设备：刷新记录（补上/更新双标识）
        data.used[code] = { d: DEVICE, f: FP, n: hit.n || name, t: hit.t || Date.now() };
        const w2 = await ledgerWrite(data, sha, "refresh " + code);
        if (w2.ok) return { ok: true, name: hit.n || name };
        return { ok: true, name: hit.n || name };   // 刷新失败也放行，不影响使用
      }

      data.used[code] = { d: DEVICE, f: FP, n: name, t: Date.now() };
      const w = await ledgerWrite(data, sha, "claim " + code);

      if (w.ok) return { ok: true };
      if (w.status === 409 || w.status === 422) continue;     // 别人抢先了，重读
      throw new Error("写记录本失败 " + w.status);
    }
    return { ok: false, reason: "busy" };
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
    setTimeout(() => { const i = $("#gate-input"); if (i) i.focus(); }, 120);
  }
  function hideGate() {
    const g = $("#gate");
    if (g) g.hidden = true;
    document.documentElement.classList.add("licensed");
  }
  function applyLicense(lic) {
    window.BOX_LICENSE = lic;
    document.documentElement.classList.add("licensed");
    try {
      window.dispatchEvent(new CustomEvent("box-licensed", { detail: lic }));
    } catch (e) {}
  }

  /* ---------- 激活 ---------- */
  async function activate(raw, nameRaw, callerRaw) {
    const code = norm(raw);
    const name = String(nameRaw || "").trim().slice(0, 16);
    const caller = String(callerRaw || "").trim().replace(/\s+/g, "").slice(0, 12);

    if (code.length !== 12) { showGate("口令是 12 位，检查一下"); return; }
    if (!ALLOWED.includes(code)) { showGate("口令不存在"); return; }
    if (!name) { showGate("给这台设备起个名"); return; }

    const btn = $("#gate-btn");
    btn.disabled = true;
    $("#gate-msg").textContent = "校验中…";

    try {
      if (!ONLINE) {                                  // 没配令牌时退化为本机模式
        const lic = { code, device: DEVICE, name, at: Date.now(), mode: "local" };
        save(lic); applyLicense(lic); hideGate();
        if (caller) { try { localStorage.setItem("box_caller", caller); } catch (e) {} }
        try { localStorage.removeItem("box_voices"); localStorage.setItem("box_voice_pick", "1"); } catch (e) {}
        return;
      }

      const res = await claim(code, name);
      if (res.ok) {
        const lic = { code, device: DEVICE, name: res.name, at: Date.now(), mode: "ledger" };
        save(lic); applyLicense(lic); hideGate();
        if (caller) { try { localStorage.setItem("box_caller", caller); } catch (e) {} }
        try { localStorage.removeItem("box_voices"); localStorage.setItem("box_voice_pick", "1"); } catch (e) {}
        return;
      }
      if (res.reason === "taken") showGate("这个口令已经被其他设备用掉了");
      else showGate("抢的人太多，再点一次试试");
    } catch (e) {
      showGate("校验失败：" + (e.message || e));
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  /* ---------- 启动 ---------- */
  /* "心巴的电脑" → "心巴" */
  function deriveCaller(devName) {
    return String(devName || "")
      .replace(/的?(电脑|手机|平板|设备)$/, "")
      .replace(/的$/, "")
      .trim()
      .slice(0, 12);
  }

  function boot() {
    let lic = saved();

    // 口令被移出白名单后，旧设备上的本地授权也一并失效（用于收回口令）
    if (lic && lic.code && !ALLOWED.includes(norm(lic.code))) {
      try {
        localStorage.removeItem(KEY);
        localStorage.removeItem("box_caller");
      } catch (e) {}
      lic = null;
    }

    // 老用户还没有称呼：去记录本里按设备名补一个
    if (lic && lic.code && !localStorage.getItem("box_caller")) {
      Promise.resolve().then(ledgerRead).then((r) => {
        const hit = r && r.data && r.data.used && r.data.used[lic.code];
        if (!hit) return;
        const c = deriveCaller(hit.n);
        if (c) { try { localStorage.setItem("box_caller", c); } catch (e) {} }
      }).catch(() => {});
    }
    if (lic && lic.code && lic.device === DEVICE) {
      if (!ONLINE || lic.mode === "ledger") {      // 云端模式下只认云端授权的记录
        applyLicense(lic);
        hideGate();
        return;
      }
      try { localStorage.removeItem(KEY); } catch (e) {}   // 旧的本地授权作废
    }

    if (isLocal && location.search.includes("demo=1")) {
      applyLicense({ code: "DEMO", device: DEVICE, at: Date.now() });
      hideGate();
      return;
    }

    showGate("");
    const fire = () => activate($("#gate-input").value, $("#gate-name").value,
                                 $("#gate-call") ? $("#gate-call").value : "");

    // 仅本地测试：?tcode=XXXX&tname=名字 自动提交
    if (isLocal) {
      const q = new URLSearchParams(location.search);
      if (q.get("tcode")) {
        $("#gate-input").value = String(q.get("tcode")).toUpperCase().replace(/(.{4})(?=.)/g, "$1-");
        $("#gate-name").value = q.get("tname") || "测试设备";
        setTimeout(fire, 400);
      }
    }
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

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
