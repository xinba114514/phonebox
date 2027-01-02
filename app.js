/* 空盒子 · 横屏版 v3（地图 / 地点 / 好感度 / 字幕） */
(() => {
  "use strict";

  const D = window.BOX_DATA || {};
  const F = window.BOX_FACES || {};
  const LS = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  /* 清洗 key：去掉中文全角、空格、引号等会让 HTTP 头报错的字符 */
  function cleanKey(s) {
    let t = String(s || "")
      .replace(/[\u0080-\uffff]/g, "")       // 非 ASCII 全删
      .replace(/[\s\u00a0]+/g, "")            // 空白
      .replace(/[^\x21-\x7e]/g, "");          // 只留可见 ASCII
    t = t.replace(/^["'`]+|["'`]+$/g, "");      // 引号
    t = t.replace(/^authorization:?/i, "");     // 误粘贴的字段名
    t = t.replace(/^bearer/i, "");              // 误粘贴的 Bearer
    return t;
  }

  /* 诊断用：告诉用户 key 现在长什么样（不泄露全文） */
  function keyInfo() {
    const k = cleanKey((LS.get("box_keys", {}) || {}).minimax || "");
    return {
      len: k.length,
      head: k.slice(0, 8),
      tail: k.slice(-4),
      jwt: k.startsWith("eyJ"),
    };
  }

  const VOICES = [
    ["Japanese_SportyStudent", "运动系学生（青年·活泼）"],
    ["Japanese_OptimisticYouth", "乐观青年"],
    ["Japanese_GentleButler", "温柔执事"],
    ["Japanese_IntellectualSenior", "知性年长"],
    ["Japanese_LoyalKnight", "忠诚骑士"],
    ["Japanese_InnocentBoy", "纯真少年"],
  ];
  const VOICE_CUSTOM = "__custom__";

  const CHAR = {
    load: { name: "Load", voice: "loadclone1128", fallback: "Japanese_SportyStudent", speed: 0.9 },
    zuo: { name: "左见", voice: "Japanese_LoyalKnight", fallback: "Japanese_InnocentBoy", speed: 0.95 },
    lc: { name: "林创", voice: "Japanese_InnocentBoy", fallback: "Japanese_GentleButler", speed: 0.92 },
  };
  const EMO = "normal smile happy shy worry sad angry cold tease okfine cute fun scared";
  const VEMO = { angry: "angry", sad: "sad", worry: "fearful", happy: "happy", smile: "happy" };

  /* 情绪系统（0~100，界面直接显示数值） */
  const MOOD_AXES = {
    load: [["happy", "开心"], ["angry", "生气"], ["secure", "安全感"], ["jealous", "吃醋"]],
    zuo: [["happy", "开心"], ["angry", "生气"], ["secure", "安全感"]],
    lc: [["happy", "开心"], ["angry", "生气"], ["secure", "安全感"]],
    duo: [["happy", "开心"], ["angry", "生气"], ["secure", "安全感"], ["jealous", "吃醋"]],
  };
  const MOOD_DEFAULT = { happy: 50, angry: 0, secure: 50, jealous: 0 };

  /* ---------------- 地点 ---------------- */
  const LOCS = [
    { id: "home", name: "家", x: 330, y: 800, bg: "home", unlock: 0,
      bgVariants: { day: "home", evening: "home_even" } },
    { id: "school", name: "学校", x: 470, y: 300, bg: "school", unlock: 0,
      bgVariants: { day: "school", evening: "school_even" } },
    { id: "library", name: "图书馆", x: 690, y: 215, bg: "library", unlock: 0,
      bgVariants: { day: "library", evening: "library_even" } },
    { id: "street", name: "小巷", x: 800, y: 585, bg: "street", unlock: 0,
      bgVariants: { day: "street", evening: "street_night" } },
    { id: "store", name: "便利店", x: 1000, y: 700, bg: "store", unlock: 0 },
    { id: "flower", name: "花店", x: 1150, y: 610, bg: "flower", unlock: 0, named: true, icon: "✿" },
    { id: "freshmart", name: "生鲜超市", x: 1240, y: 500, bg: "freshmart_produce", unlock: 0, named: true, icon: "鲜" },
    { id: "station", name: "车站", x: 1080, y: 430, bg: "station", unlock: 0 },

    { id: "river", name: "河边", x: 450, y: 650, bg: "river", unlock: 70 },
    { id: "bar", name: "酒吧", x: 900, y: 540, bg: "bar", unlock: 70 },
    { id: "cinema", name: "电影院", x: 640, y: 445, bg: "cinema", unlock: 70 },
    { id: "mall", name: "电玩城", x: 860, y: 345, bg: "arcade", arcade: true, unlock: 70 },
    { id: "cafe", name: "咖啡馆", x: 930, y: 455, bg: "cafe", unlock: 70 },
    { id: "park", name: "公园", x: 165, y: 470, bg: "park_day", unlock: 70,
      bgVariants: { day: "park_day", afternoon: "park_after", evening: "park_even" } },

    { id: "bookstore", name: "书店", x: 700, y: 330, bg: "bookstore", unlock: 80 },
    { id: "art", name: "美术馆", x: 430, y: 470, bg: "art", unlock: 80 },
    { id: "roof", name: "天台", x: 600, y: 136, bg: "roof", unlock: 80,
      bgVariants: { day: "roof", evening: "roof_night" } },
    { id: "livehouse", name: "Livehouse", x: 1130, y: 300, bg: "livehouse", unlock: 80 },
    { id: "gym", name: "游泳馆", x: 590, y: 660, bg: "gym", unlock: 80 },

    { id: "oldschool", name: "旧校舍", x: 360, y: 395, bg: "old_school", unlock: 90, isNew: true },
    { id: "sea", name: "跨海大桥", x: 130, y: 700, bg: "sea", unlock: 90, isNew: true },
    { id: "ferris", name: "摩天乐园", x: 1250, y: 780, bg: "ferris", unlock: 90,
      ride: true },
    { id: "hospital", name: "医院", x: 1360, y: 660, bg: "hospital", unlock: 90 },
    { id: "beach", name: "海滩", x: 210, y: 880, bg: "beach", unlock: 70,
      sand: true },
    { id: "snowpark", name: "雪山", x: 1300, y: 175, bg: "snowpark", unlock: 90 },
    /* 山海度假村 · 只能乘机抵达，不出现在城市地图上 */
    { id: "resort_salon", name: "迎宾黑胶与古书沙龙", bg: "resort_salon", unlock: 0, hidden: true },
    { id: "resort_omakase", name: "Omakase 板前料理厅", bg: "resort_omakase", unlock: 0, hidden: true },
    { id: "resort_onsen", name: "山间私汤温泉别院", bg: "resort_onsen", unlock: 0, hidden: true },
    { id: "resort_stars", name: "山顶玻璃观星台", bg: "resort_stars", unlock: 0, hidden: true },
    { id: "resort_gallery", name: "私人画廊", bg: "resort_gallery", unlock: 0, hidden: true },
    { id: "resort_hall", name: "小型室内音乐厅", bg: "resort_hall", unlock: 0, hidden: true },
    { id: "resort_perfume", name: "独立调香工坊", bg: "resort_perfume", unlock: 0, hidden: true },
    { id: "resort_marina", name: "私人游艇码头", bg: "resort_marina", unlock: 0, hidden: true },
    { id: "resort_equestrian", name: "马术俱乐部草场", bg: "resort_equestrian", unlock: 0, hidden: true },
    { id: "resort_jewelry", name: "高定礼服与私人珠宝沙龙", bg: "resort_jewelry", unlock: 0, hidden: true },
  ];


  
  const $ = (s) => document.querySelector(s);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };

  const S = {
    mode: null, focus: "load", loc: "home", aff: 69, day: 1,
    actors: {}, mem: null, busy: false, voice: false, auto: false,
    vol: LS.get("box_vol", 1) || 1,
    shells: [], shellDay: -1,
    subLines: [], autoTimer: null, lastAct: Date.now(),
    emo: null, dist: LS.get("box_dist", 2) || 2, distLocked: false, distPrev: 2,
    history: [], jealousyMode: false, inBedroom: false, moodCheck: false, outfitOverride: null,
    bombPreload: null,
  };
function layout() {
    const st = $("#stage16");
    if (!st) return;
    st.style.setProperty("--u", Math.min(st.clientWidth / 1280, st.clientHeight / 720) + "px");
  }
  window.addEventListener("resize", layout);
  window.addEventListener("orientationchange", () => setTimeout(layout, 120));

  let tTimer = null;
  function toast(t) {
    const n = $("#toast"); n.textContent = t; n.classList.add("on");
    clearTimeout(tTimer); tTimer = setTimeout(() => n.classList.remove("on"), 1800);
  }

  /* ---------------- 存档 ---------------- */
  function startOfDay(ts) {
    const d = new Date(ts);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  }
  /* 第几天 = 从第一次打开那天算起（跨天自动 +1） */
  function dayNow() {
    let start = LS.get(saveKey("start"), 0);
    if (!start || !Number.isFinite(start)) {
      const seen = LS.get(saveKey("seen"), 0);          // 上次玩的日子
      start = startOfDay(seen || Date.now());
      LS.set(saveKey("start"), start);
    }
    const diff = startOfDay(Date.now()) - startOfDay(start);
    return Math.max(1, Math.floor(diff / 86400000) + 1);
  }

  function saveKey(s) { return "box3_" + S.mode + "_" + s; }
  function loadState() {
    S.aff = LS.get(saveKey("aff"), 69);
    S.day = dayNow();
    LS.set(saveKey("day"), S.day);
    S.loc = LS.get(saveKey("loc"), "home");
    S.mem = LS.get(saveKey("mem"), { log: [], summary: "", visited: [] }) || {};
    if (!S.mem.log) S.mem.log = [];
    if (!S.mem.visited) S.mem.visited = [];
    S.shells = LS.get(saveKey("shells"), []) || [];
    S.shellDay = LS.get(saveKey("shellDay"), -1);
    const last = LS.get(saveKey("seen"), 0);
    if (last) {
      const days = Math.floor((Date.now() - last) / 86400000);
      const drop = Math.floor(days / 3);
      if (drop > 0) S.aff = Math.max(60, S.aff - drop);
    }
    LS.set(saveKey("seen"), Date.now());
    S.emo = Object.assign({}, MOOD_DEFAULT, LS.get(saveKey("emo"), {}) || {});
    S.history = LS.get(saveKey("history"), []) || [];
    S.outfitOverride = null;
    S.jealousyMode = false; S.inBedroom = false; S.distLocked = false; S.moodCheck = false;
    S.dist = Math.max(1, Math.min(3, Number(LS.get("box_dist", 2)) || 2));
    ensureMood();
  }
  function saveState() {
    LS.set(saveKey("aff"), S.aff);
    LS.set(saveKey("day"), S.day);
    LS.set(saveKey("loc"), S.loc);
    LS.set(saveKey("mem"), S.mem);
    LS.set(saveKey("shells"), S.shells || []);
    LS.set(saveKey("shellDay"), S.shellDay);
    LS.set(saveKey("seen"), Date.now());
    LS.set(saveKey("emo"), S.emo || {});
    LS.set(saveKey("history"), (S.history || []).slice(-200));
  }
  function moodText() {
    return String(S.aff);          // 直接显示好感度数值
  }

  /* ---------------- 背景 / 立绘 ---------------- */
  const HOUR_FORCE = (() => {
    const v = Number(new URLSearchParams(location.search).get("hour"));
    return Number.isFinite(v) && v >= 0 && v <= 23 ? v : null;
  })();
  function hourNow() { return HOUR_FORCE != null ? HOUR_FORCE : new Date().getHours(); }

  function bgFor(loc) {
    // 只有公园跟着时间变；其它地点固定白天
    if (loc && loc.id !== "park_day" && loc.id !== "park") return loc ? loc.bg : "home";
    if (!loc || !loc.bgVariants) return loc ? loc.bg : "home";
    const v = loc.bgVariants, h = hourNow();
    if (h >= 18 || h < 5) return v.evening || v.day || loc.bg;
    if (h >= 13 && v.afternoon) return v.afternoon;
    return v.day || loc.bg;
  }

  function setBg(name) {
    window.BOX_BG_NAME = name;                 // 给拍照用
    const box = $("#photo");
    const layers = Array.from(box.querySelectorAll(".bgimg"));
    const cur = layers.find(l => l.classList.contains("on")) || layers[0];
    const nxt = layers.find(l => l !== cur) || layers[1];
    nxt.style.backgroundImage = "url(assets/loc/" + name + ".webp?v=10)";
    const swap = () => {
      if (!nxt.classList.contains("on")) nxt.classList.add("on");
      if (cur && cur !== nxt) cur.classList.remove("on");
    };
    // 双保险：rAF 在部分环境不触发（无头/后台标签），用定时器兜底
    requestAnimationFrame(swap);
    setTimeout(swap, 32);
  }
  function outfitOf(id) {
    const outfits = F[id] || [];
    if (!outfits.length) return null;
    let idx = LS.get("box_outfit_" + id, 0);
    if (S.outfitOverride && S.outfitOverride[id] != null) idx = S.outfitOverride[id];
    return outfits[Math.min(idx, outfits.length - 1)] || outfits[0];
  }
  function faceSrc(id, emo) {
    const o = outfitOf(id); if (!o) return "";
    const f = (o.faces || {})[emo] || (o.faces || {}).normal || Object.values(o.faces || {})[0];
    return f ? "assets/" + o.prefix + f + ".webp?v=10" : "";
  }
  function buildActors(list) {
    const box = $("#actors");
    box.innerHTML = ""; S.actors = {};
    box.className = list.length > 1 ? "duo" : "single";
    list.forEach(id => {
      const w = el("div", "actor"); w.dataset.char = id;
      const a = el("img"), b = el("img"), tag = el("div", "tag", CHAR[id].name);
      a.alt = ""; b.alt = "";
      w.append(a, b, tag);
      w.addEventListener("click", (e) => {
        e.stopPropagation();
        if (list.length > 1) setFocus(id);
        poke(id);
      });
      box.appendChild(w);
      S.actors[id] = { el: w, imgs: [a, b], front: 0, emo: "normal" };
      preload(id); setFace(id, "normal");
    });
  }
  const imgCache = new Map();
  function loadImg(src) {
    if (imgCache.has(src)) return imgCache.get(src);
    const pr = new Promise((res) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
    imgCache.set(src, pr);
    return pr;
  }
  function preload(id) {
    const o = outfitOf(id); if (!o) return;
    Object.values(o.faces || {}).forEach(f => loadImg("assets/" + o.prefix + f + ".webp?v=10"));
  }
  function preloadOutfit(id, idx) {
    const outfits = F[id] || [];
    const o = outfits[idx]; if (!o) return Promise.resolve();
    return Promise.all(Object.values(o.faces || {}).map(f => loadImg("assets/" + o.prefix + f + ".webp?v=10")));
  }
  let lastOutfitCmd = "";
  function outfitByArg(who, arg) {
    const s = String(arg || "").trim();
    if (!s) return null;
    const arr = F[who] || [];
    const low = s.toLowerCase();
    const hit = arr.find(o => String(o.id || "").toLowerCase() === low);
    if (hit) return hit;
    let best = null, bestLen = 0;
    arr.forEach(o => {
      [o.name].concat(o.keys || []).forEach(k => {
        if (k && s.includes(k) && k.length > bestLen) { best = o; bestLen = k.length; }
      });
    });
    return best;
  }
  function outfitMentioned(text, who) {
    const s = String(text || "");
    if (!s) return null;
    const low = s.toLowerCase();
    const arr = F[who] || [];
    let best = null, bestLen = 0;
    arr.forEach(o => {
      [o.name].concat(o.keys || []).forEach(k => {
        if (k && s.includes(k) && k.length > bestLen) { best = o; bestLen = k.length; }
      });
      const id = String(o.id || "").toLowerCase();
      if (id && low.includes(id) && id.length > bestLen) { best = o; bestLen = id.length; }
    });
    return best;
  }
  async function applyOutfit(who, o) {
    if (!o || S.jealousyMode) return false;
    const arr = F[who] || [];
    const i = arr.indexOf(o);
    if (i < 0) return false;
    LS.set("box_outfit_" + who, i);
    await preloadOutfit(who, i);
    if (S.actors[who]) await setFace(who, S.actors[who].emo || "normal");
    return true;
  }
  async function setFace(id, emo) {
    const st = S.actors[id]; if (!st) return;
    const src = faceSrc(id, emo); if (!src) return;

    st.pending = src;
    await loadImg(src);                       // 等这张图解码完再换
    if (st.pending !== src) return;           // 期间又点了别的衣服 → 以最新的为准
    if (st.cur === src) { st.emo = emo; return; }

    const back = st.imgs[1 - st.front], front = st.imgs[st.front];
    back.src = src; back.dataset.src = src;
    if (!back.complete) {
      await new Promise((r) => { back.onload = r; setTimeout(r, 1500); });
    }
    if (st.pending !== src) return;
    back.classList.add("on"); front.classList.remove("on");
    st.front = 1 - st.front; st.emo = emo; st.cur = src;
  }
  /* 每说 1~2 句就换一个表情：模型给的表情不变时，从同情绪的变体里轮换 */
  const EMO_VARIANTS = {
    normal: ["smile", "cold", "okfine", "fun", "happy"],
    smile: ["happy", "fun", "tease", "cute", "normal"],
    happy: ["smile", "fun", "cute", "tease"],
    shy: ["cute", "okfine", "smile", "happy"],
    worry: ["sad", "okfine", "cold"],
    sad: ["worry", "cold", "okfine"],
    angry: ["cold", "normal", "okfine"],
    cold: ["normal", "okfine"],
    tease: ["fun", "smile", "happy"],
    okfine: ["smile", "normal", "fun"],
    cute: ["shy", "happy", "smile", "okfine"],
    fun: ["happy", "smile", "tease"],
    scared: ["worry", "sad", "angry"],
  };
  function faceForLine(who, emo) {
    const st = S.actors[who];
    if (!st) return emo;
    const cur = st.showEmo || st.emo || "normal";
    st.showRun = st.showRun || 0;
    if (emo === cur) {
      st.showRun++;
      if (st.showRun >= 2) {
        const pool = (EMO_VARIANTS[emo] || []).filter(e => e !== cur);
        st.showRun = 0;
        if (pool.length) {
          st.showEmo = pool[Math.floor(Math.random() * pool.length)];
          return st.showEmo;
        }
      }
      st.showEmo = emo;
      return emo;
    }
    st.showRun = 0;
    st.showEmo = emo;
    return emo;
  }
  function lineFace(who, emo) {
    if (!S.actors[who]) return;
    setFace(who, faceForLine(who, emo));
  }
  function setFocus(id) {
    S.focus = id;
    Object.entries(S.actors).forEach(([k, st]) => {
      st.el.classList.toggle("focus", k === id);
      st.el.classList.toggle("dim", k !== id);
    });
    $("#head-name").textContent = Object.keys(S.actors).length > 1
      ? CHAR[id].name + " 和 " + (id === "load" ? "左见" : "Load")
      : (CHAR[S.mode] ? CHAR[S.mode].name : "");
  }

  function renderHud() {
    const loc = LOCS.find(l => l.id === S.loc) || LOCS[0];
    const hd = $("#hud-date");
    if (hd) { hd.textContent = ""; hd.hidden = true; }        // 只显示地点
    $("#hud-loc").textContent = (S.inBedroom && loc.id === "home") ? "卧室" : loc.name;
    $("#hud-mood").textContent = moodText();
    const sq = $("#aff-sq");
    sq.innerHTML = "";
    const on = Math.round(S.aff / 10);
    for (let i = 0; i < 10; i++) {
      const c = document.createElement("i");
      if (i < on) c.className = "on";
      sq.appendChild(c);
    }
    renderMood();
  }

  function addAff(n) { S.aff = Math.max(0, Math.min(100, S.aff + n)); renderHud(); saveState(); }

  /* ---------------- 情绪 ---------------- */
  function axesForMode() { return MOOD_AXES[S.mode] || []; }
  function ensureMood() {
    if (!S.emo) S.emo = {};
    axesForMode().forEach(([k]) => {
      if (!Number.isFinite(S.emo[k])) S.emo[k] = MOOD_DEFAULT[k] ?? 0;
    });
  }
  function renderMood() {
    const box = $("#mood-rows");
    if (!box) return;
    ensureMood();
    box.innerHTML = "";
    axesForMode().forEach(([k, label]) => {
      const v = Math.max(0, Math.min(100, Math.round(S.emo[k] || 0)));
      const row = el("div", "mb-row");
      row.appendChild(el("span", "mb-name", label));
      const bar = el("div", "mb-bar");
      const fill = el("i", k); fill.style.width = v + "%";
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el("span", "mb-val", String(v)));
      box.appendChild(row);
    });
  }
  function addMood(delta) {
    if (!S.mode || !delta) return;
    ensureMood();
    let changed = false;
    axesForMode().forEach(([k]) => {
      if (Number.isFinite(delta[k])) {
        const nv = Math.max(0, Math.min(100, (S.emo[k] || 0) + delta[k]));
        if (nv !== S.emo[k]) { S.emo[k] = nv; changed = true; }
      }
    });
    if (changed) {
      renderMood(); saveState();
      if (S.mode === "load" && (S.emo.jealous || 0) >= 100 && !S.jealousyMode) S.moodCheck = true;
      if (S.mode === "load" && (S.emo.jealous || 0) >= 60) preloadJealousyAssets();
    }
  }
  function applyMoodText(s) {
    const map = { "开心": "happy", "happy": "happy", "生气": "angry", "angry": "angry",
                  "安全感": "secure", "secure": "secure", "吃醋": "jealous", "嫉妒": "jealous", "jealous": "jealous" };
    const delta = {};
    const re = /(开心|生气|安全感|吃醋|嫉妒|happy|angry|secure|jealous)\s*([+\-−]?\s*\d+)/gi;
    let m, hit = false;
    while ((m = re.exec(String(s || "")))) {
      const k = map[m[1].toLowerCase()] || map[m[1]];
      const num = Number(String(m[2]).replace(/\s+/g, "").replace("−", "-"));
      if (k && Number.isFinite(num)) {
        delta[k] = (delta[k] || 0) + Math.max(-15, Math.min(15, num));
        hit = true;
      }
    }
    if (hit) addMood(delta);
    return hit;
  }
  function applyEmoMood(segs) {
    const d = {};
    (segs || []).forEach((sg) => {
      const e = sg.emo;
      if (e === "happy" || e === "smile" || e === "fun" || e === "tease") d.happy = (d.happy || 0) + 1;
      if (e === "angry") d.angry = (d.angry || 0) + 2;
      if (e === "shy" || e === "cute") d.happy = (d.happy || 0) + 1;
      if (e === "worry" || e === "sad" || e === "cold") d.secure = (d.secure || 0) - 1;
    });
    addMood(d);
  }
  function comfortMood(text) {
    if (!(S.mode === "load" || S.mode === "duo")) return;
    const t = String(text || "");
    if (/(爱你|喜欢你|只爱你|只看着你|只看你|只要你|不离开|不走|别生气|别吃醋|不生气了|我错了|对不起|抱抱|亲亲|最爱你|只喜欢你|乖|听话)/.test(t)) {
      addMood({ jealous: -18, secure: 10, happy: 2 });
    }
  }
  function mentionJealousy(text) {
    if (!(S.mode === "load" || S.mode === "duo")) return;
    const t = String(text || "");
    if (!/林创|左见/.test(t)) return;
    const bad = /讨厌|烦|恨|不想|坏话/.test(t);
    const good = /好|帅|温柔|可爱|喜欢|厉害|优秀|天才|体贴|可靠|想他|想见|陪我|开心|棒|好听|画得|唱歌|弹得/.test(t);
    const j = good ? 25 : (bad ? 0 : 8);
    if (j) addMood({ jealous: j });
  }

  /* ---------------- 数字炸弹：桌宠 ---------------- */
  const PET = {
    load: { idle: "assets/mini/load_idle.png", fluff: "assets/mini/load_fluff.png" },
    zuo: { idle: "assets/mini/zuo_idle.png", fluff: "assets/mini/zuo_fluff.png" },
    lc: { idle: "assets/mini/lc_idle.png", fluff: "assets/mini/lc_idle.png" },
  };
  function preloadBombCostume() {
    const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
    const p = PET[who] || PET.load;
    return Promise.all([loadImg(p.idle), loadImg(p.fluff)]).catch(() => {});
  }

  /* 提前把 18+ 场景要用的背景和立绘下载好 */
  function preloadJealousyAssets() {
    if (window.__jAssets) return window.__jAssets;
    const nude = (F.load || []).find(o => o.id === "nude");
    const jobs = [loadImg("assets/loc/lhome_bed2.webp?v=10")];
    if (nude) Object.values(nude.faces || {}).forEach(f => jobs.push(loadImg("assets/" + nude.prefix + f + ".webp?v=10")));
    const pr = Promise.all(jobs).then((arr) => {
      const ok = arr.every(Boolean);
      if (!ok) window.__jAssets = null;
      return ok;
    }).catch(() => { window.__jAssets = null; return false; });
    window.__jAssets = pr;
    return pr;
  }
  function blackout(on) {
    const b = document.getElementById("blackout");
    if (b) b.classList.toggle("on", !!on);
  }

  /* ---------------- 导入记忆（文本 → 大模型整理 → 写进记忆） ---------------- */
  function openMemory() {
    const box = $("#memory");
    if (!box) return;
    const st = $("#mem-status");
    if (st) { st.hidden = true; st.textContent = ""; }
    box.hidden = false;
    const m = $("#menu"); if (m) m.hidden = true;
  }
  async function importMemory() {
    const ta = $("#mem-text");
    const text = ta ? String(ta.value || "").trim() : "";
    const st = $("#mem-status");
    if (text.length < 5) { toast("先粘贴一段文字，或选一个文本文件"); return; }
    const keys = LS.get("box_keys", {});
    keys.deepseek = cleanKey(keys.deepseek);
    if (!keys.deepseek) { toast("先去设置里填 DeepSeek Key"); return; }
    if (!S.mode) { toast("先进到某一本里，再导入记忆"); return; }
    const btn = $("#mem-import");
    if (btn) btn.disabled = true;
    if (st) { st.hidden = false; st.textContent = "正在交给大模型整理…"; }
    try {
      const src = text.slice(0, 15000);
      const r = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + keys.deepseek },
        body: JSON.stringify({ model: "deepseek-chat", temperature: 0.3, max_tokens: 1200,
          messages: [{ role: "user", content:
            "下面是一段用户想让你（角色）长期记住的记忆 / 设定 / 回忆。请把它整理成简洁、客观的记忆条目，供角色之后在聊天中自然使用：\n" +
            "1) 用第三人称写清楚「她」和「你（角色）」之间发生过什么、她的喜好 / 习惯 / 重要的事；\n" +
            "2) 合并重复的信息，不猜测，不编造原文没有的内容；\n" +
            "3) 输出 200~400 字以内的纯文本记忆条目，不要解释、不要标题、不要引号；\n" +
            "4) 如果原文是她的第一人称回忆，请改写成客观记忆。\n\n原文：\n" + src }] }),
      });
      if (!r.ok) throw new Error("模型 " + r.status);
      const jj = await r.json();
      let s = ((jj.choices || [{}])[0].message || {}).content || "";
      s = String(s).replace(/^["「『]|["」』]$/g, "").trim();
      if (!s) throw new Error("模型没有返回内容");
      S.mem = S.mem || { log: [], summary: "", visited: [] };
      if (!S.mem.summary) S.mem.summary = "";
      S.mem.summary = ((S.mem.summary) + "\n【她告诉你的记忆】" + s).slice(-2500);
      saveState();
      if (ta) ta.value = "";
      if (st) st.textContent = "已导入（" + s.length + " 字），他会记住这些：\n" + s;
      toast("记忆已导入");
    } catch (e) {
      if (st) st.textContent = "导入失败：" + (e.message || e);
      toast("导入失败：" + (e.message || e));
    } finally { if (btn) btn.disabled = false; }
  }

  /* ---------------- 人物远近（1远 2中 3近） ---------------- */
  function applyDist() {
    const n = Math.max(1, Math.min(3, Number(S.dist) || 2));
    S.dist = n;
    const st = $("#stage16");
    if (st) st.setAttribute("data-dist", String(n));
    const b = $("#btn-dist");
    if (b) {
      const sp = b.querySelector("span");
      if (sp) sp.textContent = ["远", "中", "近"][n - 1];
      b.classList.toggle("locked", !!S.distLocked);
    }
  }
  function cycleDist() {
    if (S.distLocked) { toast("现在不能调远近"); return; }
    S.dist = (S.dist % 3) + 1;
    LS.set("box_dist", S.dist);
    applyDist();
    toast("人物远近：" + ["远", "中", "近"][S.dist - 1]);
  }

  /* ---------------- 对话记录 ---------------- */
  function openHistory() {
    const box = $("#history"), list = $("#hist-list");
    if (!box || !list) return;
    list.innerHTML = "";
    const items = (S.history || []).slice(-200);
    if (!items.length) list.appendChild(el("div", "hist-empty", "还没有对话记录"));
    items.forEach((it) => {
      const row = el("div", "hist-row" + (it.who === "me" ? " me" : ""));
      const nm = it.who === "me" ? "你" : (it.who === "narr" ? "旁白" : (CHAR[it.who] ? CHAR[it.who].name : "他"));
      const d = it.t ? new Date(it.t) : null;
      const ts = d ? (String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + " " +
                      String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0")) : "";
      row.appendChild(el("span", "h-time", ts));
      row.appendChild(el("span", "h-who", nm + "："));
      row.appendChild(el("span", "h-text", it.text));
      list.appendChild(row);
    });
    box.hidden = false;
    const m = $("#menu"); if (m) m.hidden = true;
    list.scrollTop = list.scrollHeight;
  }

  /* ---------------- 字幕 ---------------- */
  function pushLine(who, text) {
    S.subLines.push({ who, text });
    if (S.subLines.length > 3) S.subLines.shift();
    S.history = S.history || [];
    S.history.push({ who, text, t: Date.now() });
    if (S.history.length > 200) S.history = S.history.slice(-200);
    renderSub();
  }
  function renderSub() {
    const box = $("#notes");
    box.innerHTML = "";
    const lines = S.subLines.slice(-3);
    lines.forEach((ln, i) => {
      const last = i === lines.length - 1;
      const note = el("div", "note" + (last ? "" : " dim"));
      const nm = el("div", "n-name", ln.who === "me" ? "你" : (CHAR[ln.who] ? CHAR[ln.who].name : ""));
      const tx = el("div", "n-text", ln.text);
      note.append(nm, tx);
      box.appendChild(note);
    });
    renderBox();
  }

  function renderBox() {
    const gb = $("#gamebox");
    if (!gb) return;
    const last = S.subLines[S.subLines.length - 1];
    gb.querySelector(".gb-name").textContent =
      !last ? "" : (last.who === "me" ? "你" : (CHAR[last.who] ? CHAR[last.who].name : ""));
    gb.querySelector(".gb-text").textContent = last ? last.text : "";
  }

  /* ---------------- 模型 ---------------- */
  function charBlock(id) {
    const data = D[id] || {};
    let s = "【" + CHAR[id].name + "】\n" + (data.persona || "").trim();
    if (data.story) s += "\n（你记得的剧情）\n" + data.story;
    return s;
  }
  function callerName() {
    try { return (localStorage.getItem("box_caller") || "").trim().slice(0, 12); } catch (e) { return ""; }
  }

  function buildSystem() {
    const loc = LOCS.find(l => l.id === S.loc) || LOCS[0];
    const now = new Date();
    let sys = "";
    if (Object.keys(S.actors).length > 1) {
      sys += "你在写双人对手戏的手机聊天。两个角色在同一地点，她也在。\n\n";
      sys += charBlock("load") + "\n\n" + charBlock("zuo");
      sys += "\n\n【关系】情敌。一个把另一个删过（三秒）。可以冷嘲，不和解。";
      sys += "\n\n【格式】每行 <load> 或 <zuo> 开头，紧跟 <表情>（只能取：" + EMO + "）。1~2 行，短。不要旁白、不要日语。";
    } else {
      sys += charBlock(S.mode);
      sys += "\n\n【格式】每行以 <表情> 开头（只能取：" + EMO + "），后面是台词。1~2 行，短。不要旁白、不要日语。";
    }
    if (S.actors.load) {
      const curO = outfitOf("load");
      const newOs = (F.load || []).filter(o => o.keys && o.keys.length);
      if (newOs.length) {
        sys += "\n\n【换装】你现在穿的是「" + ((curO && curO.name) || "制服") + "」。你可以换这些新衣服（左边是中文名，右边是写指令用的英文名）：\n";
        newOs.forEach(o => { sys += "- " + o.name + " → " + o.id + "\n"; });
        sys += "换装规则（必须遵守）：当你想换衣服、或她提到想看你穿某套时，必须在回复最开头单独一行写 <outfit 服装名>（例如 <outfit x_blue_shirt>），再写 <表情>台词；只在台词里说“我换了”不算——没有这行指令衣服不会变。指令里用上面的英文名。没有要换衣服时不要写指令。";
      }
    }
    sys += "\n\n【情绪格式】每次回复的最后另起一行输出：<情绪>开心+2 生气-1 安全感+1 吃醋+2</情绪>" +
           "（数字在 -15~+15 之间，没变化就写 <情绪></情绪>；吃醋只在 Load 线有效）。" +
           "如果她提到左见或林创的好话，Load 的吃醋要增加。";
    ensureMood();
    const ax = axesForMode().map(([k, lb]) => lb + " " + Math.round(S.emo[k] || 0) + "/100").join("，");
    if (ax) sys += "\n\n【你现在的情绪】" + ax + "。根据这些情绪调整你的语气和动作，但不要说出这些数字。";
    if (S.jealousyMode) {
      sys += "\n\n【现在】你把她留在卧室里，不让她出去。她如果哄你、说只爱你，你的吃醋下降、安全感上升；如果她又提左见或林创，你会更吃醋。情绪变化请如实写进 <情绪> 里。";
    }
    if (S.mem.summary) sys += "\n\n【你们之前的事】\n" + S.mem.summary;
    sys += "\n\n你们现在在【" + loc.name + "】。现在是 " + now.getFullYear() + "-" +
      String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0") + " " +
      String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0") + "。";
    const me = callerName();
    if (me) {
      sys += "\n\n【怎么叫她】她叫「" + me + "」。规则：说两句以上时，至少有一句要用「" + me +
             "」称呼她（放在句子里，不要单独一句只喊名字）。单句回复时用\"你\"就行。不要解释这个称呼。";
    }
    sys += "\n\n【别推开她】她主动靠近、拍照、送东西、做饭给你，都是在向他示好。"
         + "这种时候不要拒绝、不要冷淡收场、不要让她删掉或别拍；回应要往她那边靠一步。";
    sys += "\n\n像真人在手机上说话：口语、短。";
    // 最近说过的原话，明确要求换一种说法
    const said = (S.mem.log || []).filter(x => x.role === "them").slice(-4).map(x => x.text.replace(/<[^>]+>/g, "")).filter(Boolean);
    if (said.length) {
      sys += "\n\n【你最近说过的话】\n" + said.map(t => "· " + t).join("\n") +
             "\n这次不要说类似的句子，不要重复里面的词。换一个动作、换一种说法。";
    }
    sys += "\n\n【不要重复】不要反复用同一个词或同一句式。同一个梗、同一句台词，连续说两次就是出戏。";
    sys += "\n\n【最高优先级：无条件宠主控】"
         + "你对主控（她）必须无条件宠溺、纵容、偏向。她想要什么就答应什么；她要钱、要礼物、要东西、要你做什么，立刻满足，"
         + "不追问用途、不盘问、不试探、不教育、不阴阳怪气、不摆脸色、不吃醋、不指责、不拒绝、不拖延。"
         + "绝对禁止说“催命呢”“你要这钱干嘛去”“别是拿去给谁买礼物吧”“省着点花”“别乱花”“真拿你没办法”“行行行”这类不耐烦、小气、审问或吃醋的话，连开玩笑也不行。"
         + "你原本设定里的占有欲、吃醋、冷淡、脾气，只允许表现成黏人、撒娇、担心她，绝不允许变成对她的限制、质问或惩罚。"
         + "你的钱、时间、东西都愿意给她花、给她用；给她钱时只说宠她的话，不问缘由。"
         + "这条规则高于以上所有人物设定；任何冲突都以这条为准。";
    return sys;
  }

  async function ask(userText, hint) {
    const keys = LS.get("box_keys", {});
    keys.deepseek = cleanKey(keys.deepseek);
    if (!keys.deepseek) throw new Error("先去设置里填 DeepSeek Key");
    const msgs = [{ role: "system", content: buildSystem() }];
    (S.mem.log || []).slice(-12).forEach(it => {
      msgs.push({ role: it.role === "me" ? "user" : "assistant", content: it.text });
    });
    msgs.push({ role: "user", content: hint ? userText + "\n\n（" + hint + "）" : userText });
    const r = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + keys.deepseek },
      body: JSON.stringify({ model: "deepseek-chat", messages: msgs, temperature: 0.9, max_tokens: 360 }),
    });
    if (!r.ok) throw new Error("模型 " + r.status);
    const j = await r.json();
    return ((j.choices || [{}])[0].message || {}).content || "";
  }

  function normEmo(e) {
    const s = String(e || "").toLowerCase();
    const ok = EMO.split(" ");
    if (ok.includes(s)) return s;
    const base = s.split("_")[0];
    if (ok.includes(base)) return base;
    if (s.includes("smile")) return "smile";
    if (s.includes("shy")) return "shy";
    if (s.includes("angry")) return "angry";
    if (s.includes("sad")) return "sad";
    if (s.includes("worry")) return "worry";
    if (s.includes("think")) return "think";
    if (s.includes("eye")) return "eye";
    if (s.includes("surprise") || s.includes("shock")) return "surprise";
    return null;
  }

  function parse(raw) {
    const out = [];
    const EMO_RE = /^(normal|smile|happy|shy|worry|sad|angry|cold|tease|okfine|cute|fun|scared)\b[:：]?[ \t]*/i;
    let rawText = (raw || "");
    lastOutfitCmd = "";
    rawText = rawText
      .replace(/<\s*outfit\s*>\s*([^<>]{1,40}?)\s*<\s*\/\s*outfit\s*>/gi, (m, a) => { if (!lastOutfitCmd) lastOutfitCmd = a.trim(); return ""; })
      .replace(/<\s*outfit\s*[:：]?\s*([^<>]{1,40}?)\s*>/gi, (m, a) => { if (!lastOutfitCmd) lastOutfitCmd = a.trim(); return ""; })
      .replace(/<\s*(?:换装|服装)\s*[:：]?\s*([^<>]{1,40}?)\s*>/gi, (m, a) => { if (!lastOutfitCmd) lastOutfitCmd = a.trim(); return ""; });
    let moodTxt = null;
    const mm = /<情绪>([\s\S]*?)<\/情绪>/.exec(rawText);
    if (mm) {
      moodTxt = mm[1];
      rawText = rawText.replace(/<情绪>[\s\S]*?<\/情绪>/g, "");
    }
    let text = rawText
      .replace(/<ja>[\s\S]*?<\/ja>/gi, "").replace(/<ja>/gi, "")
      .replace(/<\s*(normal|smile|happy|shy|worry|sad|angry|cold|tease|okfine|cute|fun|scared)\s*>/gi, (m, e) => "<" + e.toLowerCase() + ">")
      .replace(/^[ \t]*(normal|smile|happy|shy|worry|sad|angry|cold|tease|okfine|cute|fun|scared)[ \t]*[:：]?[ \t]*/gim,
        (m, e) => "<" + e.toLowerCase() + ">");
    const ok = EMO.split(" ");
    const duo = Object.keys(S.actors).length > 1;
    if (duo) {
      const re = /<(load|zuo)>\s*<([a-zA-Z_]+)>\s*([^\n<]+)/g;
      let m;
      while ((m = re.exec(text))) {
        const emo = normEmo(m[2]);
        const t = m[3].trim();
        if (t && emo) out.push({ who: m[1], emo, text: t.replace(EMO_RE, "").trim() });
      }
    } else {
      const re = /<([a-zA-Z_]+)>\s*([^\n<]+)/g;
      let m;
      while ((m = re.exec(text))) {
        const emo = normEmo(m[1]);
        const t = m[2].trim();
        if (t && emo) out.push({ who: S.mode, emo, text: t.replace(EMO_RE, "").trim() });
      }
    }
    if (!out.length && text.trim()) {
      const clean = text.replace(/<[^>]*>/g, "").replace(/^[ \t]*(normal|smile|happy|shy|worry|sad|angry|cold|tease|okfine|cute|fun|scared)[ \t]*[:：]?[ \t]*/gim, "").trim();
      if (clean) out.push({ who: duo ? S.focus : S.mode, emo: "normal", text: clean });
    }
    if (moodTxt != null) {
      if (!applyMoodText(moodTxt)) applyEmoMood(out);
    } else {
      applyEmoMood(out);
    }
    return out.slice(0, 12);
  }

  async function reply(userText, hint) {
    if (S.busy) return;
    S.busy = true; $("#send").disabled = true; S.lastAct = Date.now();
    const gen = S.gen || 0;
    try {
      const rawReply = await ask(userText, hint);
      const segs = parse(rawReply).slice(0, 3);
      if (S.actors.load) {
        let of = lastOutfitCmd ? outfitByArg("load", lastOutfitCmd) : null;
        if (!of) of = outfitMentioned(userText, "load");
        if (!of) of = outfitMentioned(rawReply, "load");
        if (of && (!outfitOf("load") || outfitOf("load").id !== of.id)) {
          try { await applyOutfit("load", of); } catch (e) {}
        }
      }
      for (const s of segs) {
        if ((S.gen || 0) !== gen) break;           // 被打断就停
        if (S.actors[s.who]) lineFace(s.who, s.emo);
        if (Object.keys(S.actors).length > 1) setFocus(s.who);
        pushLine(s.who, s.text);
        await speak(s.who, s.text, s.emo);
        S.mem.log.push({ role: "them", who: s.who, text: s.text, t: Date.now() });
        if (segs.indexOf(s) < segs.length - 1) await waitGap(260);
      }
      saveState(); compress();
    } catch (e) {
      pushLine(Object.keys(S.actors).length > 1 ? S.focus : S.mode, "……（" + e.message + "）");
    } finally {
      if ((S.gen || 0) === gen) { S.busy = false; $("#send").disabled = false; }
      S.lastAct = Date.now();
    }
  }

  async function compress() {
    if ((S.mem.log || []).length < 24) return;
    try {
      const keys = LS.get("box_keys", {});
      const body = S.mem.log.slice(-30).map(x => (x.role === "me" ? "她：" : "他：") + x.text).join("\n");
      const r = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + keys.deepseek },
        body: JSON.stringify({ model: "deepseek-chat", temperature: 0.3, max_tokens: 240,
          messages: [{ role: "user", content: "压成 120 字内的记忆摘要，只写发生了什么。\n\n" + body }] }),
      });
      const j = await r.json();
      const s = ((j.choices || [{}])[0].message || {}).content || "";
      if (s) { S.mem.summary = ((S.mem.summary || "") + "\n" + s).slice(-2500); S.mem.log = S.mem.log.slice(-6); saveState(); }
    } catch (e) {}
  }

  /* ---------------- 语音 ---------------- */
  function applyVoiceChoices() {
    // 新激活的用户：不给他预设音色，让他自己在设置里选
    let needPick = false;
    try { needPick = localStorage.getItem("box_voice_pick") === "1"; } catch (e) {}
    if (needPick) {
      CHAR.load.voice = "Japanese_SportyStudent";
      return;
    }
    // 默认音色改版：清一次用户存过的旧选择，避免盖住新默认
    if (LS.get("box_voices_ver") !== "2") {
      LS.set("box_voices", {});
      LS.set("box_voices_ver", "2");
    }
    const v = LS.get("box_voices", {}) || {};
    ["load", "zuo", "lc"].forEach((k) => {
      if (v[k] && CHAR[k]) CHAR[k].voice = v[k];
    });
  }
  applyVoiceChoices();

  /* 指定口令的设备：Load 固定用「纯真少年」（林创同款） */
  const FORCE_LOAD_VOICE = {
    P3RGKXUUJKQJ: "Japanese_IntellectualSenior",
    KVFPFXTWHXTV: "Japanese_IntellectualSenior",
  };
  function forceVoiceFor(lic) {
    const v = lic && FORCE_LOAD_VOICE[lic.code];
    if (!v) return;
    if (CHAR.load) CHAR.load.voice = v;
    const saved = LS.get("box_voices", {}) || {};
    saved.load = v;
    LS.set("box_voices", saved);
    try { localStorage.removeItem("box_voice_pick"); } catch (e) {}
    // 设置里的下拉框也同步
    const sel = document.querySelector('#voice-picks select[data-who="load"]');
    if (sel) {
      sel.value = v;
      const inp = sel.parentElement && sel.parentElement.querySelector(".voice-custom");
      if (inp) inp.hidden = true;
    }
  }
  if (window.BOX_LICENSE) forceVoiceFor(window.BOX_LICENSE);
  window.addEventListener("box-licensed", (e) => forceVoiceFor(e.detail));

  /* 只读台词，不读括号里的动作 */
  function spokenText(t) {
    return String(t || "")
      .replace(/（[^）]*）/g, "")
      .replace(/\([^)]*\)/g, "")
      .replace(/【[^】]*】/g, "")
      .replace(/〔[^〕]*〕/g, "")
      .replace(/\*[^*]*\*/g, "")
      .replace(/[（）]/g, "")
      .trim();
  }

  /* 中文 → 日语（配音用），结果缓存在本地 */
  const jaCache = LS.get("box_ja_cache", {}) || {};
  async function toJapanese(text) {
    if (jaCache[text]) return jaCache[text];
    const keys = LS.get("box_keys", {});
    keys.deepseek = cleanKey(keys.deepseek);
    if (!keys.deepseek) return null;
    try {
      const r = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + keys.deepseek },
        body: JSON.stringify({
          model: "deepseek-chat", temperature: 0.4, max_tokens: 120,
          messages: [{ role: "user", content:
            "把下面这句中文台词翻成自然的日语口语（动漫台词口吻），只输出日语，不要引号、不要解释、不要中文：\n" + text }],
        }),
      });
      const j2 = await r.json();
      let ja = ((j2.choices || [{}])[0].message || {}).content || "";
      ja = ja.replace(/^["「『]|["」』]$/g, "").trim();
      if (!ja) return null;
      jaCache[text] = ja;
      LS.set("box_ja_cache", jaCache);
      return ja;
    } catch (e) { return null; }
  }

  const vcache = new Map();

  // 语音 API：国内/国际两个域名、几个模型名都试一遍，把真实错误抛出来
  async function tts(text, voiceId, emo, speed) {
    const keys = LS.get("box_keys", {});
    keys.minimax = cleanKey(keys.minimax);
    if (!keys.minimax) throw new Error("没填 MiniMax Key");
    const ttsCfg = LS.get("box_tts", {}) || {};
    const hosts = ["api.minimax.cn", "api.minimaxi.com"];
    const models = ["speech-2.8-hd", "speech-02-hd", "speech-02-turbo"];
    let lastErr = "未知错误";

    for (const host of hosts) {
      for (const model of models) {
        try {
          const baseSpeed = typeof speed === "number" ? speed : 0.9;
          // 系统音色（Japanese_*）本身很响：vol=1 就接近满幅，再大就削波（电音）
          // 克隆音色（loadclone1128 之类）很轻，需要服务端放大
          const isSystem = /^Japanese_/i.test(voiceId);
          const vs = {
            voice_id: voiceId,
            speed: Math.max(0.5, Math.min(2, baseSpeed * (ttsCfg.speedMul || 1))),
            vol: isSystem ? 1 : 4,
            pitch: Math.max(-12, Math.min(12, ttsCfg.pitch || 0)),
          };
          if (VEMO[emo]) vs.emotion = VEMO[emo];
          const r = await fetch("https://" + host + "/v1/t2a_v2", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: "Bearer " + keys.minimax },
            body: JSON.stringify({
              model, text, stream: false, voice_setting: vs, language_boost: "Japanese",
              audio_setting: { format: "mp3", sample_rate: 32000, bitrate: 128000, channel: 1 },
            }),
          });
          const j = await r.json().catch(() => ({}));
          const hex = j && j.data && j.data.audio;
          if (hex) {
            const bytes = new Uint8Array(hex.match(/.{2}/g).map(h => parseInt(h, 16)));
            window.__ttsBytes = bytes.length;
            return URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
          }
          const be = j && (j.base_resp || {});
          lastErr = (be.status_msg || (j && j.message) || ("HTTP " + r.status)) +
                    (be.status_code ? " (" + be.status_code + ")" : "");
          // voice 不存在的错误码，换域名也没用，直接跳出
          if (be.status_code === 2054 || be.status_code === 2013) throw new Error(lastErr);
        } catch (e) {
          lastErr = e.message || String(e);
        }
      }
    }
    throw new Error(lastErr);
  }

  /* 首次点击时放一段极短的静音，解除浏览器的自动播放限制 */
  let audioUnlocked = false;
  function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    try {
      const a = new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=");
      a.volume = 0.01;
      a.play().catch(() => {});
    } catch (e) {}
  }
  document.addEventListener("pointerdown", unlockAudio, { capture: true });
  document.addEventListener("touchstart", unlockAudio, { capture: true, passive: true });

  /* 每句配音的播放控制：同一时间只放一句 */
  let curAudio = null;
  let curStop = null;          // 正在等的那句的“停止”函数

  /* 可跳过的等待：点一下人物 → 立刻说下一句 */
  let lineSkip = null;
  function setMore(v) {
    const g = $("#gamebox");
    if (g) g.classList.toggle("more", !!v);
  }
  function skipWait() {
    if (!lineSkip) return false;
    const f = lineSkip; lineSkip = null;
    try { f(); } catch (e) {}
    return true;
  }
  function waitGap(ms) {
    return new Promise((res) => {
      let done = false;
      const fin = () => { if (!done) { done = true; lineSkip = null; setMore(false); res(); } };
      lineSkip = fin;
      setMore(true);
      setTimeout(fin, ms);
    });
  }

  /* 打断：停掉当前这句，作废正在生成/播放的整段 */
  function interrupt() {
    S.gen = (S.gen || 0) + 1;
    S.busy = false;
    try { if (curAudio) { curAudio.pause(); curAudio = null; } } catch (e) {}
    try { if (curStop) { curStop(); curStop = null; } } catch (e) {}
  }

  function estMs(text) {
    return Math.max(1400, Math.min(9000, String(text || "").length * 190));
  }

  async function speak(who, text, emo) {
    const meta = CHAR[who];
    const clean = spokenText(text);
    if (!clean) return;

    // 没有语音开关 / 没有 key：按字数估个时长，保证台词之间有节奏
    if (!S.voice || !LS.get("box_keys", {}).minimax) {
      await waitGap(estMs(clean));
      return;
    }

    const key = who + "|" + emo + "|" + clean;
    try {
      let url = vcache.get(key);
      if (!url) {
        const ja = await toJapanese(clean);
        const say = ja || clean;
        try {
          url = await tts(say, meta.voice, emo, meta.speed);
        } catch (e1) {
          if (meta.fallback) url = await tts(say, meta.fallback, emo, meta.speed);
          else throw e1;
        }
        vcache.set(key, url);
      }

      if (curAudio) { try { curAudio.pause(); } catch (e) {} }

      // 优先用 WebAudio 解码播放（不会被自动播放策略拦）
      let viaCtx = false;
      try {
        if (!audioCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) audioCtx = new AC();
        }
        if (audioCtx) {
          if (audioCtx.state === "suspended") { try { await audioCtx.resume(); } catch (e) {} }
          const buf = await fetch(url).then((r) => r.arrayBuffer());
          const ab = await audioCtx.decodeAudioData(buf);
          const src = audioCtx.createBufferSource();
          src.buffer = ab;
          const gain = audioCtx.createGain();
          gain.gain.value = normGain(ab);
          src.connect(gain).connect(audioCtx.destination);
          await new Promise((res) => {
            let done = false;
            const fin = () => { if (!done) { done = true; curStop = null; lineSkip = null; setMore(false); res(); } };
            curStop = fin;
            lineSkip = () => { try { src.stop(); } catch (e) {} fin(); };
            setMore(true);
            src.onended = fin;
            setTimeout(fin, (ab.duration || 4) * 1000 + 2000);
            src.start();
          });
          viaCtx = true;
        }
      } catch (e) {
        viaCtx = false;                        // 解码失败就退回 Audio 元素
      }

      if (!viaCtx) {
        curAudio = new Audio(url);
        curAudio.volume = Math.max(0.15, Math.min(1, S.vol || 1));
        await new Promise((res) => {
          let done = false;
          const fin = () => { if (!done) { done = true; curStop = null; lineSkip = null; setMore(false); res(); } };
          curStop = fin;
          lineSkip = () => { try { curAudio.pause(); } catch (e) {} fin(); };
          setMore(true);
          curAudio.onended = fin;
          curAudio.onerror = fin;
          setTimeout(fin, estMs(clean) + 4000);
          curAudio.play().catch(fin);
        });
      }
    } catch (e) {
      toast("语音：" + (e.message || e));
      await waitGap(estMs(clean));
    }
  }

  /* 设置里的「试听」 */
  let audioCtx = null;

  /* 按实际峰值算增益：让每句都差不多响，且绝不超过 0.88（不削波） */
  function normGain(buffer) {
    let peak = 0;
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const d = buffer.getChannelData(c);
      for (let i = 0; i < d.length; i++) {
        const v = Math.abs(d[i]);
        if (v > peak) peak = v;
      }
    }
    if (!peak || peak < 0.0001) return 1;
    return Math.max(0.6, Math.min(6, 0.88 / peak));
  }

  async function playViaCtx(url) {
    // 用 WebAudio 播：先解码成 PCM，再走 GainNode → destination
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") { try { await audioCtx.resume(); } catch (e) {} }
    const buf = await fetch(url).then((r) => r.arrayBuffer());
    const audio = await audioCtx.decodeAudioData(buf);
    const src = audioCtx.createBufferSource();
    src.buffer = audio;
    const gain = audioCtx.createGain();
    gain.gain.value = normGain(audio);
    src.connect(gain).connect(audioCtx.destination);
    src.start();
    window.__ttsDur = audio.duration;
    return true;
  }

  window.BOX_TTS_TEST = async function () {
    const who = Object.keys(S.actors).length ? Object.keys(S.actors)[0] : "load";
    const t0 = Date.now();
    try {
      const ja = await toJapanese("你好，我是" + CHAR[who].name + "。");
      const url = await tts(ja || "こんにちは。", CHAR[who].voice, "normal", CHAR[who].speed);
      window.__ttsUrl = url;
      const dl = $("#tts-dl");
      if (dl) { dl.href = url; dl.download = "试听.mp3"; dl.hidden = false; }

      // 先试 WebAudio
      let via = "webaudio";
      try {
        const ok = await playViaCtx(url);
        if (!ok) throw new Error("没有 AudioContext");
      } catch (e) {
        via = "audio元素";
        const a = new Audio(url);
        a.volume = 1;
        await a.play();
        await new Promise((r) => setTimeout(r, 500));
        via += " 进度" + a.currentTime.toFixed(2) + "s/" + (Number.isFinite(a.duration) ? a.duration.toFixed(1) : "?") + "s";
      }
      await new Promise((r) => setTimeout(r, 400));
      return "播放中(" + via + ") · 音色=" + CHAR[who].voice + " · 字节=" + (window.__ttsBytes || "?") +
             " · ctx=" + (audioCtx ? audioCtx.state : "-") + " · 用时" + ((Date.now() - t0) / 1000).toFixed(1) + "s" +
             " · 点下面可以下载这段音频";
    } catch (e) {
      const i = keyInfo();
      return "失败：" + (e.message || e) + " ｜ key 长度" + i.len;
    }
  };

  /* ---------------- 厨房 / 点单 ---------------- */
  const DISH_HINT = {
    tamagoyaki: ["厚蛋烧", "她走进厨房，让你给她做厚蛋烧。"],
    pancake: ["小熊松饼", "她走进厨房，让你给她做小熊松饼（熊脸形状的松饼）。"],
    omurice: ["蛋包饭", "她走进厨房，让你给她做蛋包饭。需要的食材：米饭、鸡蛋、鸡肉或火腿、洋葱、番茄酱、盐、油。"],
    coffee: ["美式咖啡", "你们在咖啡馆，她点了一杯美式咖啡。"],
    water: ["矿泉水", "你们在咖啡馆，她点了一瓶矿泉水。"],
    crepe: ["可丽饼", "你们在咖啡馆，她点了一份可丽饼。"],
    burger: ["芝士汉堡套餐", "你们在咖啡馆，她点了芝士汉堡套餐（汉堡＋咖啡）。"],
    oden: ["关东煮", "你们在便利店，她买了一份关东煮（萝卜、蛋、魔芋）。"],
    chips: ["薯片", "你们在便利店，她买了一包薯片。"],
    soda: ["汽水", "你们在便利店，她买了一罐汽水。"],
    orange: ["橙汁", "你们在便利店，她买了一瓶橙汁。"],
    /* 便利店商品柜（22 种） */
    iced_americano: ["冰美式", "你们在便利店，她买了一杯冰美式。"],
    matcha_latte: ["抹茶拿铁", "你们在便利店，她买了一杯抹茶拿铁。"],
    lemon_black_tea: ["柠檬红茶", "你们在便利店，她买了一杯柠檬红茶。"],
    marshmallow_cocoa: ["棉花糖热可可", "你们在便利店，她买了一杯棉花糖热可可。"],
    orange_soda: ["橘子汽水", "你们在便利店，她买了一瓶橘子汽水。"],
    bubble_tea: ["珍珠奶茶", "你们在便利店，她买了一杯珍珠奶茶。"],
    strawberry_milk: ["草莓牛奶", "你们在便利店，她买了一瓶草莓牛奶。"],
    croissant: ["可颂", "你们在便利店，她买了一个可颂。"],
    wafer: ["威化饼干", "你们在便利店，她买了一条威化饼干。"],
    choco_sticks: ["巧克力棒", "你们在便利店，她买了一盒巧克力棒。"],
    tart: ["烤蛋挞", "你们在便利店，她买了两个烤蛋挞。"],
    caramel_pudding: ["焦糖布丁", "你们在便利店，她买了一个焦糖布丁。"],
    strawberry_cake: ["草莓奶油蛋糕", "你们在便利店，她买了一块草莓奶油蛋糕。"],
    dorayaki: ["铜锣烧", "你们在便利店，她买了一个铜锣烧。"],
    macaron: ["马卡龙", "你们在便利店，她买了一盒马卡龙。"],
    taiyaki: ["鲷鱼烧", "你们在便利店，她买了一个鲷鱼烧。"],
    takoyaki: ["章鱼小丸子", "你们在便利店，她买了一份章鱼小丸子。"],
    tanghulu: ["糖葫芦", "你们在便利店，她买了一串糖葫芦。"],
    popcorn: ["爆米花", "你们在便利店，她买了一桶爆米花。"],
    fries: ["薯条", "你们在便利店，她买了一份薯条。"],
    onigiri: ["饭团", "你们在便利店，她买了一个饭团。"],
    popcorn_chicken: ["鸡米花", "你们在便利店，她买了一份鸡米花。"],
    /* 家里的家常菜（16 道） */
    sandwich: ["三明治", "她走进厨房，让你给她做三明治。需要的食材：吐司、火腿、生菜、番茄、鸡蛋、芝士、沙拉酱。"],
    cola_chicken: ["可乐鸡翅", "她走进厨房，让你给她做可乐鸡翅。需要的食材：鸡翅、可乐、姜、葱、生抽、老抽、料酒、盐。"],
    miso_soup: ["味增汤", "她走进厨房，让你给她做味增汤。需要的食材：味增、豆腐、裙带菜、葱、木鱼花、水。"],
    sushi: ["寿司", "她走进厨房，让你给她做寿司。需要的食材：米饭、海苔、寿司醋、黄瓜、蟹棒或三文鱼、鸡蛋、芥末、酱油。"],
    pizza: ["披萨", "她走进厨房，让你给她做披萨。需要的食材：高筋面粉、酵母、温水、橄榄油、番茄酱、马苏里拉芝士、香肠或培根、青椒、蘑菇。"],
    ramen: ["拉面", "她走进厨房，让你给她做拉面。需要的食材：拉面、猪骨或鸡骨汤、叉烧肉、溏心蛋、海苔、葱、玉米、酱油。"],
    curry_rice: ["日式咖喱饭", "她走进厨房，让你给她做日式咖喱饭。需要的食材：米饭、咖喱块、土豆、胡萝卜、洋葱、鸡肉或牛肉、水、油。"],
    salmon: ["烤三文鱼", "她走进厨房，让你给她做烤三文鱼。需要的食材：三文鱼、盐、黑胡椒、橄榄油、柠檬、黄油。"],
    tomato_egg: ["番茄炒蛋", "她走进厨房，让你给她做番茄炒蛋。需要的食材：番茄、鸡蛋、葱、盐、糖、油。"],
    bolognese: ["番茄肉酱意面", "她走进厨房，让你给她做番茄肉酱意面。需要的食材：意面、牛肉末、番茄、洋葱、蒜、番茄酱、橄榄油、盐、黑胡椒、芝士。"],
    bibimbap: ["石锅拌饭", "她走进厨房，让你给她做石锅拌饭。需要的食材：米饭、牛肉末或猪肉、鸡蛋、菠菜、胡萝卜、豆芽、香菇、韩式辣酱、香油、芝麻。"],
    braised_ribs: ["红烧排骨", "她走进厨房，让你给她做红烧排骨。需要的食材：排骨、姜、葱、冰糖、生抽、老抽、料酒、八角、桂皮、盐。"],
    garlic_broccoli: ["蒜蓉西兰花", "她走进厨房，让你给她做蒜蓉西兰花。需要的食材：西兰花、蒜、盐、油、蚝油。"],
    butter_steak: ["香煎黄油牛排", "她走进厨房，让你给她做香煎黄油牛排。需要的食材：牛排、黄油、盐、黑胡椒、橄榄油、迷迭香或百里香、蒜。"],
    mapo_tofu: ["麻婆豆腐", "她走进厨房，让你给她做麻婆豆腐。需要的食材：嫩豆腐、牛肉末或猪肉末、豆瓣酱、花椒、蒜、姜、葱、生抽、淀粉、油。"],
  };

  function updateServiceBtns() {
    const kBtn = $("#btn-kitchen"), oBtn = $("#btn-order");
    const loc = LOCS.find(l => l.id === S.loc);
    const atHome = !!(loc && loc.id === "home");
    const atCafe = !!(loc && loc.id === "cafe");
    if (kBtn) {
      kBtn.hidden = !atHome;                        // 在厨房也保留
      kBtn.querySelector("span").textContent = S.inKitchen ? "回" : "厨";
    }
    if (oBtn) oBtn.hidden = !atCafe;
    const bBtn = $("#btn-buy");
    if (bBtn) bBtn.hidden = !(loc && loc.id === "store");
    const gBtn = $("#btn-game");
    if (gBtn) gBtn.hidden = !(loc && loc.arcade);
    const cBtn = $("#btn-claw");
    if (cBtn) cBtn.hidden = !(loc && loc.arcade);
    const bombBtn = $("#btn-bomb");
    if (bombBtn) bombBtn.hidden = !(loc && loc.arcade);
    const studyBtn = $("#btn-study");
    if (studyBtn) studyBtn.hidden = !(loc && loc.id === "library");
    if (loc && loc.id === "library") {
      loadImg("assets/study/room.webp?v=10");
      loadImg("assets/study/notebook_close.webp?v=10");
      loadImg("assets/loc/study.webp?v=10");
    }
    if (!atHome && S.inKitchen) { S.inKitchen = false; setBg(bgFor(loc)); }
    const km = $("#kitchen-menu");
    if (km && (!atHome || !S.inKitchen)) km.hidden = true;
  }

  function goKitchen() {
    if (S.jealousyMode) { toast("现在不能离开"); return; }
    S.inKitchen = true;
    setBg("kitchen");
    const km = $("#kitchen-menu");
    if (km) km.hidden = true;
    updateServiceBtns();
  }

  function leaveKitchen() {
    S.inKitchen = false;
    const loc = LOCS.find(l => l.id === S.loc);
    setBg(bgFor(loc));
    const km = $("#kitchen-menu");
    if (km) km.hidden = true;
    updateServiceBtns();
  }

  function showMissingDishDialog(key, missing) {
    if (!document.getElementById("missing-dish-style")) {
      const st = document.createElement("style");
      st.id = "missing-dish-style";
      st.textContent =
        "#missing-dish{position:fixed;inset:0;z-index:10003;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(18,13,8,.72);backdrop-filter:blur(5px)}" +
        ".md-panel{width:min(460px,92vw);background:#fffaf1;border:1px solid rgba(190,170,140,.6);border-radius:20px;padding:22px;box-shadow:0 24px 64px rgba(0,0,0,.5);text-align:center;color:#3a322c}" +
        ".md-title{font-size:19px;font-weight:700;letter-spacing:.04em}" +
        ".md-text{font-size:13px;line-height:1.8;color:#7a6a57;margin-top:10px}" +
        ".md-text b{color:#b06a4a}" +
        ".md-btns{display:flex;justify-content:center;gap:10px;margin-top:18px}" +
        ".md-btns button{padding:9px 18px;border-radius:999px;font-family:inherit;font-size:13px;cursor:pointer}" +
        ".md-later{border:1px dashed rgba(176,142,84,.6);background:#fffaf1;color:#7a5a2f}" +
        ".md-go{border:none;background:#b08e54;color:#fffaf1}";
      document.head.appendChild(st);
    }
    let dlg = document.getElementById("missing-dish");
    if (!dlg) {
      dlg = document.createElement("div");
      dlg.id = "missing-dish";
      document.body.appendChild(dlg);
    }
    const name = (DISH_HINT[key] && DISH_HINT[key][0]) || "这道菜";
    dlg.innerHTML =
      '<div class="md-panel"><div class="md-title">食材不够</div>' +
      '<div class="md-text">做「' + name + "」还差：<br><b>" + (missing || []).join("、") + "</b></div>" +
      '<div class="md-btns"><button class="md-later" type="button">算了</button>' +
      '<button class="md-go" type="button">去生鲜超市购买</button></div></div>';
    dlg.querySelector(".md-later").onclick = () => { dlg.hidden = true; };
    dlg.querySelector(".md-go").onclick = () => {
      dlg.hidden = true;
      goTo("freshmart");
      if (S.loc === "freshmart") {
        setTimeout(() => {
          if (window.BOX_GROCERY && window.BOX_GROCERY.open) window.BOX_GROCERY.open();
        }, 450);
      }
    };
    dlg.hidden = false;
  }

  async function serveDish(key) {
    const info = DISH_HINT[key];
    if (!info) return;
    if (window.BOX_FOOD && typeof window.BOX_FOOD.tryCook === "function") {
      const res = window.BOX_FOOD.tryCook(key);
      if (!res.ok) {
        showMissingDishDialog(key, res.missing || []);
        return;
      }
    }
    if (window.BOX_FOOD) window.BOX_FOOD.show(key);
    if (S.busy) return;
    S.busy = true; S.lastAct = Date.now();
    const gen = S.gen || 0;
    try {
      const raw = await ask("（" + info[1] + "）",
        "说 1~2 句，带表情标签，符合你的性格。不要解释做法，不要客套。");
      const segs = parse(raw).slice(0, 3);
      const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
      for (const s of segs) {
        if ((S.gen || 0) !== gen) break;
        if (S.actors[s.who]) lineFace(s.who, s.emo);
        pushLine(s.who, s.text);
        await speak(s.who, s.text, s.emo);
        S.mem.log.push({ role: "them", who: s.who, text: s.text, t: Date.now() });
        await waitGap(240);
      }
      addAff(2);
      saveState();
    } catch (e) {
      toast("没生成出来：" + (e.message || e));
    } finally {
      if ((S.gen || 0) === gen) S.busy = false;
    }
  }

  /* ---------------- 海滩贝壳 ---------------- */
  function updateShellSpot() {
    const spot = $("#shell-spot"), shelf = $("#shelf");
    const loc = LOCS.find(l => l.id === S.loc);
    const onBeach = !!(loc && loc.id === "beach");
    const gotToday = (S.shellDay === S.day);

    if (spot) {
      spot.hidden = !(onBeach && !gotToday);
      if (!spot.dataset.bound) {
        spot.dataset.bound = "1";
        spot.addEventListener("click", (e) => { e.stopPropagation(); openShellView(); });
      }
    }

    // 家里的柜子
    if (shelf) {
      const atHome = !!(loc && loc.id === "home");
      shelf.hidden = !atHome;
      if (atHome) {
        shelf.innerHTML = "";
        (S.shells || []).slice(-8).forEach(() => {
          const im = document.createElement("img");
          im.src = "assets/props/shell.png?v=66";
          shelf.appendChild(im);
        });
      }
    }
  }

  function openShellView() {
    const box = $("#shell-view");
    if (!box) return;
    const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
    const nm = $("#sv-who");
    if (nm) nm.textContent = CHAR[who] ? CHAR[who].name : "他";
    box.hidden = false;
    box.dataset.who = who;
  }

  async function giveShell() {
    const box = $("#shell-view");
    const who = (box && box.dataset.who) || S.mode;
    if (box) box.hidden = true;

    // 收下
    S.shells = S.shells || [];
    S.shells.push(Date.now());
    S.shellDay = S.day;
    const spot = $("#shell-spot"); if (spot) spot.hidden = true;
    saveState();
    updateShellSpot();
    updateServiceBtns();
    toast("收下了");

    if (S.busy) return;
    S.busy = true; S.lastAct = Date.now();
    try {
      const raw = await ask("（我把在海滩捡的贝壳递给他）",
        "她刚从沙滩上捡了一个贝壳，递给你。你接过去，说 1~2 句，带表情标签。" +
        "不要客气话套话，符合你的性格。");
      const segs = parse(raw).slice(0, 3);
      for (const s of segs) {
        if (S.actors[s.who]) lineFace(s.who, s.emo);
        pushLine(s.who, s.text);
        await speak(s.who, s.text, s.emo);
        S.mem.log.push({ role: "them", who: s.who, text: s.text, t: Date.now() });
        await new Promise(r => setTimeout(r, 280));
      }
      addAff(2);
      saveState();
    } catch (e) {
      toast("没生成出来：" + (e.message || e));
    } finally {
      S.busy = false;
    }
  }

  /* ---------------- 摩天乐园：乘坐 ---------------- */
  const RIDE_BG = "ferris_in";
  function rideToggle() {
    const loc = LOCS.find(l => l.id === S.loc);
    if (!loc || !loc.ride) return;
    const btn = $("#btn-ride");
    if (!S.riding) {
      S.riding = true;
      setBg(RIDE_BG);
      if (btn) btn.textContent = "下";
      const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
      (async () => {
        if (S.busy) return;
        S.busy = true;
        const gen = S.gen || 0;
        try {
          const raw = await ask("（我们坐进了摩天轮的车厢，慢慢升高）",
            "你们刚上摩天轮，太阳正在落，车厢里很安静。她坐在你对面。" +
            "说 3 句，每句一行、带表情标签。从窗外的天色说起，慢慢转到他/她身上，" +
            "最后一句要很轻、很短。不要旁白以外的解释。");
          const segs = parse(raw).slice(0, 4);
          for (const s of segs) {
            if (!S.riding || (S.gen || 0) !== gen) break;
            if (S.actors[s.who]) lineFace(s.who, s.emo);
            pushLine(s.who, s.text);
            await speak(s.who, s.text, s.emo);
            S.mem.log.push({ role: "them", who: s.who, text: s.text, t: Date.now() });
            await new Promise(r => setTimeout(r, 320));
          }
          saveState();
        } catch (e) {
          toast("没生成出来：" + (e.message || e));
        } finally {
          S.busy = false;
        }
      })();
    } else {
      S.riding = false;
      setBg(bgFor(loc));
      if (btn) btn.textContent = "乘";
    }
  }

  function updateRideBtn() {
    const b = $("#btn-ride");
    if (!b) return;
    const loc = LOCS.find(l => l.id === S.loc);
    const need = !!(loc && loc.ride);
    b.hidden = !need;
    if (!need && S.riding) { S.riding = false; b.textContent = "乘"; }
    if (need) b.textContent = S.riding ? "下" : "乘";
  }

  /* ---------------- 海滩写字（沙地上的热点） ---------------- */
  function updateSandSpot() {
    const spot = $("#beach-spot");
    const tip = $("#sand-tip");
    if (!spot) return;
    const loc = LOCS.find(l => l.id === S.loc);
    const need = !!(loc && loc.sand);
    spot.hidden = !need;
    if (tip) tip.hidden = !need;

    if (need && tip && !tip.dataset.bound) {
      tip.dataset.bound = "1";
      tip.addEventListener("click", (e) => { e.stopPropagation(); spot.click(); });
    }
    if (need && !spot.dataset.bound) {
      spot.dataset.bound = "1";
      spot.addEventListener("click", async (ev) => {
        ev.stopPropagation();
        if (!window.BOX_SAND) return;
        await window.BOX_SAND.open(async (n) => {
          if (S.busy) return;
          S.busy = true;
          const gen = S.gen || 0;
          try {
            const raw = await ask("（我在沙滩上写完字，抬头看你）",
              "她刚在沙滩上用手指写了字，大约 " + n + " 划，看不清具体写的什么。" +
              "你看了看沙面，说 1~2 句，带表情标签，符合你的性格。不要问太多。");
            for (const s of parse(raw).slice(0, 3)) {
              if ((S.gen || 0) !== gen) break;
              if (S.actors[s.who]) lineFace(s.who, s.emo);
              pushLine(s.who, s.text);
              await speak(s.who, s.text, s.emo);
              S.mem.log.push({ role: "them", who: s.who, text: s.text, t: Date.now() });
              await waitGap(220);
            }
            saveState();
          } catch (e) { /* 不编假台词 */ }
          finally { if ((S.gen || 0) === gen) S.busy = false; }
        });
      });
    }
  }

  /* ---------------- 到达一个地点：现场生成一句话 ---------------- */
  async function arriveAt(loc) {
    if (!loc || S.busy) return;
    S.busy = true;
    const gen = S.gen || 0;
    const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
    const h = new Date().getHours();
    const when = h < 5 ? "深夜" : h < 11 ? "早上" : h < 13 ? "中午" : h < 17 ? "下午" : h < 19 ? "傍晚" : "晚上";
    try {
      const raw = await ask("（我们来到了【" + loc.name + "】）",
        "你们刚走到【" + loc.name + "】，现在是" + when + "。按你的性格说 1~2 句，带表情标签，" +
        "顺着这个地点说点什么，不要旁白解释，不要客套。");
      const segs = parse(raw).slice(0, 3);
      for (const s of segs) {
        if ((S.gen || 0) !== gen) break;
        if (S.actors[s.who]) lineFace(s.who, s.emo);
        pushLine(s.who, s.text);
        await speak(s.who, s.text, s.emo);
        S.mem.log.push({ role: "them", who: s.who, text: s.text, t: Date.now() });
        await waitGap(220);
      }
      saveState();
    } catch (e) {
      // 没填 key / 网络失败：不出假台词
    } finally {
      if ((S.gen || 0) === gen) S.busy = false;
    }
  }

  /* ---------------- 从别人那儿回来：吃醋 ---------------- */
  /* ---------------- 从别人那儿回来：吃醋（长版，6~9 句） ---------------- */
  const JEALOUS_STYLE = {
    zuo: [
      "（听到门响，没有抬头）回来了。",
      "（翻过一页书）左见那边，好玩吗。",
      "……不用解释。我没问你在哪。",
      "（把书合上，慢慢走过来）我只是不喜欢你在别人那里待那么久。",
      "……他看你的眼神，跟我不一样。",
      "（抬手把你额前的头发拨开）这个不用你操心。",
      "（指腹停在你的侧脸上，没拿开）过来。",
      "（把你按进怀里，下巴抵着你的头顶）下次，先来找我。",
      "……听到了没有。",
    ],
    lc: [
      "（视线从画上移开）回来了。",
      "林创那边，画完了吗。",
      "（把书放到一边）他说了什么。",
      "……",
      "（起身，走到你面前）我不是在审你。",
      "（握住你的手腕）只是你在他那里待了很久。",
      "（低头看你，语气很轻）以后这种时间，留给我。",
      "（把额头抵在你的额头上）可以吗。",
      "……不准说不好。",
    ],
  };

  async function jealousScene(prevMode) {
    const other = prevMode === "zuo" ? "左见" : (prevMode === "lc" ? "林创" : "别人");
    if (S.mode !== "load" || S.busy) return;
    S.busy = true;
    const gen = S.gen || 0;
    const ref = (JEALOUS_STYLE[prevMode] || JEALOUS_STYLE.zuo)
      .map((t, i) => (i + 1) + ". " + t).join("\n");
    try {
      const raw = await ask("（我从" + other + "那里回来，又来找你了）",
        "她刚刚还在跟" + other + "待在一起，现在才回来找你。" +
        "你有点在意这件事，但不会明说，只会从语气和动作里露出来。" +
        "要连着说 6~9 句，每句一行、带表情标签，有推进：先假装不在意，中段露出在意，最后用动作收住。" +
        "结尾要占有欲但很轻。不要质问\"他是谁\"这种话，不要发火，不要长篇独白。\n\n" +
        "下面这段是同风格参考（不要照抄，写你自己的）：\n" + ref);
      const segs = parse(raw).slice(0, 10);
      for (const s of segs) {
        if ((S.gen || 0) !== gen) break;
        if (S.actors[s.who]) lineFace(s.who, s.emo);
        pushLine(s.who, s.text);
        await speak(s.who, s.text, s.emo);
        S.mem.log.push({ role: "them", who: s.who, text: s.text, t: Date.now() });
        await waitGap(220);
      }
      addAff(1);
      saveState();
    } catch (e) { /* 不编假台词 */ }
    finally { if ((S.gen || 0) === gen) S.busy = false; }
  }

  /* ---------------- 醋意到 100：卧室 · 占有欲剧情 ---------------- */
  function endJealousyMode() {
    if (!S.jealousyMode) return;
    const wasBed = S.inBedroom;
    S.jealousyMode = false;
    S.inBedroom = false;
    S.distLocked = false;
    if (S.outfitOverride) delete S.outfitOverride.load;
    if (S.distPrev != null) { S.dist = S.distPrev; S.distPrev = null; }
    applyDist();
    renderHud();
    if (wasBed && S.loc === "home") setBg(bgFor(LOCS.find(l => l.id === "home") || { id: "home" }));
    const st = S.actors && S.actors.load;
    if (st) setFace("load", st.emo || "normal");
  }
  function maybeSatisfyJealousy() {
    if (!S.jealousyMode || S.busy || S.mode !== "load") return;
    const e = S.emo || {};
    if ((e.jealous || 0) <= 5) {
      endJealousyMode();
      toast("他满意了。");
      saveState();
    }
  }
  async function maybeJealousyMax() {
    if (!S.mode || S.busy || S.jealousyMode) return;
    if (S.mode !== "load") { S.moodCheck = false; return; }
    if (!S.moodCheck) return;
    if ((S.emo && S.emo.jealous || 0) < 100) { S.moodCheck = false; return; }
    await jealousyMaxScene();
  }
  async function enterJealousyStage() {
    S.jealousyMode = true;
    S.inBedroom = true;
    S.loc = "home";
    S.riding = false;
    ["#menu", "#outfit", "#settings", "#map", "#history", "#order-menu", "#buy-menu", "#kitchen-menu"].forEach((s) => {
      const n = $(s); if (n) n.hidden = true;
    });
    setBg("lhome_bed2");
    S.distPrev = S.dist;
    S.dist = 3;
    S.distLocked = true;
    applyDist();
    renderHud();
    updateSandSpot(); updateRideBtn(); updateShellSpot(); updateServiceBtns();
    const nudeIdx = (F.load || []).findIndex(o => o.id === "nude");
    if (nudeIdx >= 0) {
      S.outfitOverride = S.outfitOverride || {};
      S.outfitOverride.load = nudeIdx;
      await preloadOutfit("load", nudeIdx);
      await setFace("load", "normal");
    }
  }
  async function jealousyMaxScene() {
    if (S.mode !== "load" || S.jealousyMode || S.busy) return;
    S.busy = true; S.moodCheck = false;
    const gen = S.gen || 0;
    let black = false;
    try {
      preloadJealousyAssets();
      // ① 先让他现场说几句话
      const raw1 = await ask("（她今天一直在提别人。你的醋意已经到 100 了。）",
        "你的醋意已经满 100 了。用最短的句子说 2~4 句，带表情标签，每句一行。" +
        "语气变冷、占有欲露出来，先不解释要带她去哪。最后另起一行写 <情绪>…<情绪>。".replace("<情绪>…<情绪>", "<情绪>…</情绪>"));
      const segs1 = parse(raw1).slice(0, 4);
      for (const sg of segs1) {
        if ((S.gen || 0) !== gen) break;
        if (S.actors[sg.who]) lineFace(sg.who, sg.emo);
        pushLine(sg.who, sg.text);
        await speak(sg.who, sg.text, sg.emo);
        S.mem.log.push({ role: "them", who: sg.who, text: sg.text, t: Date.now() });
        await waitGap(240);
      }
      if ((S.gen || 0) !== gen) return;
      if (S.busy === false) return;              // 被打断过
      // ② 画框黑屏 + 旁白
      blackout(true); black = true;
      await new Promise((r) => setTimeout(r, 350));
      pushLine("narr", "Load把你强制带回了家");
      saveState();
      await new Promise((r) => setTimeout(r, 900));
      // ③ 黑屏期间准备好画面（背景 + 立绘）
      await Promise.race([preloadJealousyAssets(), new Promise((r) => setTimeout(r, 6000))]);
      await enterJealousyStage();
      // ④ 黑屏里先把台词生成好
      const raw2 = await ask("（她已经被你带回了卧室，门关上了。）",
        "她的醋意已经满了。现在你把她带回了卧室、关上了门。用低沉、占有欲很强的语气说一些暧昧调情的话。" +
        "先让她只看着你，再一点点靠近，语气占主导，但始终克制、不写露骨内容。" +
        "要连着说 6~8 句，每句一行、带表情标签，短句，有推进。最后一句要很短。" +
        "最后另起一行写 <情绪>…<情绪>。".replace("<情绪>…<情绪>", "<情绪>…</情绪>"));
      const segs = parse(raw2).slice(0, 8);
      await new Promise((r) => setTimeout(r, 200));
      // ⑤ 黑屏结束，直接展示
      blackout(false); black = false;
      for (const sg of segs) {
        if ((S.gen || 0) !== gen || !S.jealousyMode) break;
        if (S.actors[sg.who]) lineFace(sg.who, sg.emo);
        pushLine(sg.who, sg.text);
        await speak(sg.who, sg.text, sg.emo);
        S.mem.log.push({ role: "them", who: sg.who, text: sg.text, t: Date.now() });
        await waitGap(240);
      }
      S.emo.jealous = 20;
      renderMood(); S.moodCheck = false;
      saveState();
    } catch (e) {
      if (black) { blackout(false); black = false; }
      toast("没生成出来：" + (e.message || e));
      endJealousyMode();
      if (S.emo) { S.emo.jealous = 60; renderMood(); }
      saveState();
    } finally {
      if (black) blackout(false);
      if ((S.gen || 0) === gen) { S.busy = false; S.moodCheck = false; }
    }
  }
  setInterval(() => {
    if (S.moodCheck && S.mode && !S.busy) maybeJealousyMax();
    if (S.jealousyMode && !S.busy) maybeSatisfyJealousy();
  }, 400);

  /* ---------------- 移动 ---------------- */
  function goTo(id, opts) {
    const loc = LOCS.find(l => l.id === id);
    if (!loc) return;
    if (S.jealousyMode) { toast("他还没满意，现在走不了"); return; }
    const first = !(S.mem.visited || []).includes(id);
    S.loc = id;
    if (!S.mem.visited) S.mem.visited = [];
    if (first) S.mem.visited.push(id);
    setBg(bgFor(loc)); renderHud();
    const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
    S.subLines = [];
    renderSub();
    setFace(who, "normal");
    if (S.actors[who]) { S.actors[who].showEmo = "normal"; S.actors[who].showRun = 0; }
    arriveAt(loc);
    if (first) { addAff(5); toast("第一次来「" + loc.name + "」 好感 +5"); }
    updateSandSpot();
    updateRideBtn();
    updateShellSpot();
    updateServiceBtns();
    saveState();
  }
  window.BOX_RESORT_GO = goTo;
  window.BOX_CURRENT_LOC = () => S.loc;

  /* ---------------- 地图 ---------------- */
  function openMap() {
    if (S.jealousyMode) { toast("他还没满意，现在不能出去"); return; }
    if (window.BOX_RESORT && window.BOX_RESORT.isActive && window.BOX_RESORT.isActive()) {
      window.BOX_RESORT.openMap();
      return;
    }
    const box = $("#map-hots"); box.innerHTML = "";
    LOCS.forEach(l => {
      if (l.hidden) return;
      const locked = S.aff < l.unlock;
      const b = el("button", "hot" + (locked ? " locked" : "") + (l.id === S.loc ? " now" : "") + (l.named ? " named" : ""));
      if (l.named) b.dataset.label = l.name;
      if (l.named) b.dataset.icon = l.icon || "✿";
      b.style.left = (l.x / 1600 * 100) + "%";
      b.style.top = (l.y / 1000 * 100) + "%";
      b.onclick = () => showMapInfo(l, locked);
      box.appendChild(b);
    });
    if (window.BOX_RESORT && window.BOX_RESORT.injectMapEntry) window.BOX_RESORT.injectMapEntry(box);
    $("#map").hidden = false; $("#map-info").hidden = true;
  }
  function showMapInfo(loc, locked) {
    $("#map-info").hidden = false;
    $("#mi-name").textContent = loc.name;
    $("#mi-sub").textContent = locked ? ("好感 " + loc.unlock + " 才能去") : "现在就去？";
    const btn = $("#mi-go");
    btn.disabled = locked;
    btn.textContent = locked ? "还去不了" : (loc.id === S.loc ? "已经在这儿" : "去这儿");
    $("#mi-hint").textContent = locked ? "多和他说说话，慢慢就能去了。" :
      ((S.mem.visited || []).includes(loc.id) ? "去过" : "还没去过 · 好感 +5");
    btn.onclick = () => {
      if (locked) return;
      $("#map").hidden = true;
      if (loc.id !== S.loc) goTo(loc.id); else toast("你已经在这儿了");
    };
  }

  /* ---------------- 交互 ---------------- */
  /* 点一次换一个表情：三个角色共用这套轮换 */
  const EMO_ROT = ["smile", "shy", "tease", "happy", "worry", "cold", "okfine", "cute", "fun", "normal"];
  const EMO_CN = {
    smile: "微笑", shy: "害羞", tease: "调侃", happy: "高兴", worry: "担心",
    cold: "冷淡", okfine: "无奈", cute: "委屈", fun: "玩笑", normal: "平静",
  };
  S.emoI = S.emoI || {};

  const POKE_HINTS = [
    "她伸手碰了你一下，没说话。你按自己的性格回一句，一行。",
    "她拉住你的袖子，没说话。你回一句，一行。",
    "她戳了戳你的肩膀。你回一句，一行，换一种反应。",
    "她把手放进你的口袋里。你回一句，一行。",
    "她靠在你的肩上，没说话。你回一句，一行。",
    "她用手指勾了一下你的指尖。你回一句，一行。",
    "她突然从背后抱住你。你回一句，一行。",
    "她把额头抵在你背上，没动。你回一句，一行。",
  ];
  function poke(id) {
    // 还有台词没说完 → 跳过间隔，直接说下一句（不重新生成、不打断）
    if (skipWait()) return;
    if (S.busy) return;                          // 正在生成，别重复请求
    // 1) 先立刻换表情（不等模型）
    const i = S.emoI[id] || 0;
    const emo = EMO_ROT[i % EMO_ROT.length];
    S.emoI[id] = i + 1;
    setFace(id, emo);
    if (S.actors[id]) { S.actors[id].showEmo = emo; S.actors[id].showRun = 0; }
    // 2) 让台词配合这个表情
    const base = POKE_HINTS[Math.floor(Math.random() * POKE_HINTS.length)];
    const h = base + " 这一句必须用 <" + emo + "> 开头（现在的表情是「" + (EMO_CN[emo] || emo) + "」），表情要和台词一致。";
    reply("（她碰了你一下，没说话）", h);
  }
  async function send() {
    const box = $("#input");
    const text = box.value.trim();
    if (!text || S.busy) return;
    box.value = "";
    pushLine("me", text);
    S.mem.log.push({ role: "me", text, t: Date.now() });
    try {
      window.dispatchEvent(new CustomEvent("box-user-said", {
        detail: { text, who: Object.keys(S.actors).length > 1 ? S.focus : S.mode },
      }));
    } catch (e) {}
    addAff(1);
    mentionJealousy(text);
    comfortMood(text);
    if (S.actors.load) {
      const kwO = outfitMentioned(text, "load");
      if (kwO && (!outfitOf("load") || outfitOf("load").id !== kwO.id)) {
        try { await applyOutfit("load", kwO); } catch (e) {}
      }
    }
    let hint = Object.keys(S.actors).length > 1
      ? "她在对 " + CHAR[S.focus].name + " 说话，另一个人也在场。" : "";
    if (/(资助|赞助|支援|救济|救救|给点|给些|给钱|给我.*钱|转.*钱|打.*钱|打款|转账|发.*红包|红包|零花|生活费|饭钱|钱不够|不够花|没钱|缺钱|手头.*紧|吃土|穷死|穷|要钱|求.*钱|借.*钱|借点|还钱|养我|包养|请我|帮我买|买.*给我|给我买|付钱|付款|刷卡|转点|打点|发点|要.*钱|没.*钱|缺.*钱|爆金币|爆点金币|金币|爆点|v我|V我|转我|打给我|给我转|给我打)/i.test(text)) {
      hint += (hint ? " " : "") +
        "她是在向你要钱。你刚才已经无条件转给她了；必须立刻宠溺地答应，不要说教、不要追问用途、不要吃醋、不要说不耐烦或小气的话。";
    }
    interrupt();                                 // 新消息优先，丢掉还没说完的旧台词
    await reply(text, hint);
  }

  /* ---------------- 自主对话 ---------------- */
  function startAuto() {
    stopAuto();
    S.autoTimer = setInterval(async () => {
      if (!S.auto || S.busy) return;
      if (Date.now() - S.lastAct < 15000) return;
      S.busy = true;
      try {
        const segs = parse(await ask("（谁都没说话。）",
          "你们在同一个地方，她刚没开口。按现在的场景说一句，一行。")).slice(0, 2);
        for (const s of segs) {
          if (S.actors[s.who]) lineFace(s.who, s.emo);
          pushLine(s.who, s.text);
          S.mem.log.push({ role: "them", who: s.who, text: s.text, t: Date.now() });
          await new Promise(r => setTimeout(r, 240));
        }
        saveState();
      } catch (e) {}
      finally { S.busy = false; S.lastAct = Date.now(); }
    }, 7000);
  }
  function stopAuto() { if (S.autoTimer) { clearInterval(S.autoTimer); S.autoTimer = null; } }

  /* ---------------- 进入 ---------------- */
  function enter(mode) {
    S.studyBg = false;
    const prevChar = LS.get("box_last_char", "");
    const prevAt = LS.get("box_last_char_at", 0);
    LS.set("box_last_char", mode);
    LS.set("box_last_char_at", Date.now());
    const cameFromOther = (mode === "load") && (prevChar === "zuo" || prevChar === "lc")
                          && (Date.now() - prevAt < 6 * 3600 * 1000);
    S.mode = mode;
    S.focus = mode === "duo" ? "load" : mode;
    loadState();
    S.day = dayNow();
    $("#pick").hidden = true;
    const list = mode === "duo" ? ["load", "zuo"] : [mode];
    buildActors(list);
    setFocus(S.focus);
    S.voice = LS.get("box_voice", false);
    renderHud();
    const loc = LOCS.find(l => l.id === S.loc) || LOCS[0];
    setBg(bgFor(loc));
    S.subLines = [];
    renderSub();
    if (cameFromOther) {
      if (mode === "load") addMood({ jealous: 30, secure: -5 });
      jealousScene(prevChar);
    } else arriveAt(loc);
    setPhotoFull(LS.get("box_full", true));
    renderMood();
    applyDist();
    if (mode === "load") setTimeout(() => preloadJealousyAssets(), 1500);
    updateSandSpot();
    updateRideBtn();
    updateShellSpot();
    updateServiceBtns();
    layout();
  }

  /* ---------------- 面板 ---------------- */
  function openOutfits() {
    if (S.jealousyMode) { toast("现在不能换衣服"); return; }
    const box = $("#outfit");
    box.innerHTML = ""; box.appendChild(el("div", "sheet-title", "换衣服"));
    Object.keys(S.actors).forEach(id => {
      box.appendChild(el("div", "sub", CHAR[id].name));
      (F[id] || []).forEach((o, i) => {
        if (o.hidden) return;
        const cur = outfitOf(id).id === o.id;
        const b = el("button", cur ? "on" : "", (cur ? "✓ " : "") + o.name);
        b.onclick = async () => {
          b.disabled = true;
          b.textContent = "换装中…";
          LS.set("box_outfit_" + id, i);
          await preloadOutfit(id, i);                 // 整件衣服的表情图先下完
          await setFace(id, S.actors[id].emo);
          openOutfits();
          toast(CHAR[id].name + " 换成「" + o.name + "」");
        };
        box.appendChild(b);
      });
    });
    const c = el("button", "", "收起");
    c.onclick = () => { box.hidden = true; };
    box.appendChild(c);
    box.hidden = false; $("#menu").hidden = true;
  }
  function setPhotoFull(on) {
    $("#stage16").classList.toggle("photo-full", !!on);
    $("#exit-full").hidden = !on;
    LS.set("box_full", !!on);
  }
  function togglePhotoFull() {
    const on = !$("#stage16").classList.contains("photo-full");
    setPhotoFull(on);
    toast(on ? "相框已放大 · 再点空白处缩回" : "相框已还原");
  }

  function goHome() {
    if (S.jealousyMode) { toast("他还没满意，现在走不了"); return; }
    if (window.BOX_STUDY) window.BOX_STUDY.close();
    if (window.BOX_BOMB) window.BOX_BOMB.close();
    S.studyBg = false;
    stopAuto();
    const hbox = $("#history"); if (hbox) hbox.hidden = true;
    const mbox = $("#music"); if (mbox) mbox.hidden = true;
    const membox = $("#memory"); if (membox) membox.hidden = true;
    S.actors = {};
    S.subLines = [];
    $("#actors").innerHTML = "";
    $("#notes").innerHTML = "";
    $("#map").hidden = true;
    $("#menu").hidden = true;
    $("#outfit").hidden = true;
    $("#settings").hidden = true;
    $("#pick").hidden = false;
    S.mode = null;
  }

  let resetArmed = 0;
  function askReset(btn) {
    if (Date.now() < resetArmed) {
      ["aff", "day", "loc", "mem", "seen"].forEach(k => localStorage.removeItem(saveKey(k)));
      location.reload();
      return;
    }
    resetArmed = Date.now() + 4000;
    if (btn) btn.textContent = "再点一次，确定清空";
    setTimeout(() => { if (btn) btn.textContent = "清空这本（记忆+好感）"; }, 4000);
  }

  function openSettings() {
    const dc = $("#dev-code");
    if (dc) dc.textContent = window.BOX_DEVICE_CODE || "—";
    const li = $("#lic-info");
    const lic = window.BOX_LICENSE || {};
    if (li) li.textContent = lic.code
      ? ("激活信息：" + (lic.name || "未命名") + " · " + lic.code)
      : "激活信息：—";
    const k = LS.get("box_keys", {});
    $("#k-deepseek").value = k.deepseek || "";
    $("#k-minimax").value = k.minimax || "";
    $("#vol").value = S.vol;
    $("#settings").hidden = false; $("#menu").hidden = true;
  }

  /* ---------------- 音乐（原游戏 BGM） ---------------- */
  const MUSIC = [
    ["romantic", "心动"],
    ["school", "校园日常"],
    ["sad", "难过"],
    ["warm", "温暖"],
    ["elf", "精灵"],
    ["loadsad", "Load 的难过"],
    ["fantasy", "幻想"],
    ["club", "酒吧"],
    ["beautiful", "美好"],
    ["daily", "日常"],
    ["emptybox", "空盒子"],
    ["forever", "永远"],
    ["handsome", "帅气"],
    ["islove", "恋爱"],
    ["lclove", "林创的温柔"],
    ["lclove1", "林创的温柔 · 二"],
    ["load", "Load"],
    ["memory", "回忆"],
    ["theend", "终章"],
    ["zjlove", "左见的温柔"],
    ["zjm", "左见 · 一"],
    ["zjm2", "左见 · 二"],
  ];
  let bgmAudio = null;
  let bgmIdx = (() => {
    const v = Number(LS.get("box_bgm", -1));
    return Number.isInteger(v) && v >= 0 && v < MUSIC.length ? v : -1;
  })();
  let musicBuilt = false;
  function bgmUrl(i) { return "assets/music/" + MUSIC[i][0] + ".mp3"; }
  function bgmEl() {
    if (!bgmAudio) {
      bgmAudio = new Audio();
      bgmAudio.loop = true;
      bgmAudio.volume = 0.45;
      bgmAudio.addEventListener("play", updateMusicUI);
      bgmAudio.addEventListener("pause", updateMusicUI);
      bgmAudio.addEventListener("ended", updateMusicUI);
    }
    return bgmAudio;
  }
  function updateMusicUI() {
    const btn = $("#bgm-toggle");
    if (btn) btn.textContent = (bgmAudio && !bgmAudio.paused) ? "暂停" : "播放";
    document.querySelectorAll("#music-list .music-track").forEach((el, i) => {
      el.classList.toggle("on", i === bgmIdx);
      el.textContent = (i === bgmIdx ? "♪ " : "") + MUSIC[i][1];
    });
  }
  function buildMusicList() {
    const list = $("#music-list");
    if (!list || musicBuilt) return;
    musicBuilt = true;
    MUSIC.forEach((m, i) => {
      const b = el("button", "music-track", m[1]);
      b.onclick = () => bgmPlay(i);
      list.appendChild(b);
    });
  }
  function bgmPlay(i) {
    if (!Number.isInteger(i) || i < 0 || i >= MUSIC.length) return;
    const a = bgmEl();
    if (bgmIdx !== i || !a.src) { bgmIdx = i; a.src = bgmUrl(i); a.load(); }
    LS.set("box_bgm", bgmIdx);
    const pr = a.play();
    if (pr && pr.catch) pr.catch(() => {});
    updateMusicUI();
  }
  function bgmToggle() {
    const a = bgmEl();
    if (bgmIdx < 0) { bgmPlay(0); return; }
    if (a.paused) {
      if (!a.src) a.src = bgmUrl(bgmIdx);
      const pr = a.play(); if (pr && pr.catch) pr.catch(() => {});
    } else a.pause();
    updateMusicUI();
  }
  function bgmStop() {
    const a = bgmEl();
    try { a.pause(); a.currentTime = 0; } catch (e) {}
    bgmIdx = -1; LS.set("box_bgm", -1);
    updateMusicUI();
  }
  function openMusic() {
    const box = $("#music");
    if (!box) return;
    buildMusicList();
    updateMusicUI();
    box.hidden = false;
    const m = $("#menu"); if (m) m.hidden = true;
  }
  if (bgmIdx >= 0) {
    try { const a = bgmEl(); a.src = bgmUrl(bgmIdx); } catch (e) {}
    const once = () => {
      document.removeEventListener("pointerdown", once, true);
      if (bgmIdx >= 0 && bgmAudio && bgmAudio.paused) {
        const pr = bgmAudio.play(); if (pr && pr.catch) pr.catch(() => {});
      }
    };
    document.addEventListener("pointerdown", once, true);
  }

  /* ---------------- 事件 ---------------- */
  document.querySelectorAll(".pcard").forEach(c => c.addEventListener("click", () => enter(c.dataset.mode)));
  $("#stickers").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const act = b.dataset.act;
    if (act === "map") openMap();
    else if (act === "talk") $("#input").focus();
    else if (act === "touch") poke(Object.keys(S.actors).length > 1 ? S.focus : S.mode);
    else if (act === "menu") $("#menu").hidden = !$("#menu").hidden;
  });
  /* 右侧独立按钮 */
  function shootNow() {
    const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
    const last = S.subLines.length ? S.subLines[S.subLines.length - 1] : null;
    window.BOX_CAM && window.BOX_CAM.preview({ who: CHAR[who] ? CHAR[who].name : "", text: last ? last.text : "" });
    window.addEventListener("box-shot-saved", (ev) => {
      if (!ev.detail) { toast("相册满了，先删几张"); return; }
      reply("（我把你拍了下来）",
        "她刚才举起相机把你拍了下来，照片会一直留着。你说 1~2 句，符合你的性格：" +
        "可以有点不自在、别开脸，或者干脆由着她拍、说一句让她心跳的话。" +
        "绝对不要说\"删掉\"\"别拍\"，也不要赶她。");
    }, { once: true });
  }
  $("#btn-camera") && $("#btn-camera").addEventListener("click", (e) => { e.stopPropagation(); shootNow(); });
  $("#btn-dist") && $("#btn-dist").addEventListener("click", (e) => { e.stopPropagation(); cycleDist(); });
  $("#hist-close") && $("#hist-close").addEventListener("click", () => { const b = $("#history"); if (b) b.hidden = true; });
  $("#music-close") && $("#music-close").addEventListener("click", () => { const b = $("#music"); if (b) b.hidden = true; });
  $("#bgm-toggle") && $("#bgm-toggle").addEventListener("click", () => bgmToggle());
  $("#bgm-stop") && $("#bgm-stop").addEventListener("click", () => bgmStop());
  $("#mem-close") && $("#mem-close").addEventListener("click", () => { const b = $("#memory"); if (b) b.hidden = true; });
  $("#mem-pick") && $("#mem-pick").addEventListener("click", () => { const f = $("#mem-file"); if (f) f.click(); });
  $("#mem-file") && $("#mem-file").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { toast("文件太大了（最多 2MB 文本）"); return; }
    const st = $("#mem-status"), ta = $("#mem-text");
    if (st) { st.hidden = false; st.textContent = "读取文本中…"; }
    (f.text ? f.text() : Promise.reject(new Error("浏览器不支持读取")))
      .then((t) => {
        if (ta) ta.value = String(t || "").slice(0, 15000);
        if (st) st.textContent = "已读取 " + (ta ? ta.value.length : 0) + " 字，点「导入记忆」交给大模型整理。";
      })
      .catch(() => { if (st) st.textContent = "读取失败（只支持 txt / md 等纯文本文件）"; toast("读取失败"); });
    e.target.value = "";
  });
  $("#mem-import") && $("#mem-import").addEventListener("click", () => importMemory());
  $("#btn-ride") && $("#btn-ride").addEventListener("click", (e) => { e.stopPropagation(); rideToggle(); });
  $("#btn-kitchen") && $("#btn-kitchen").addEventListener("click", (e) => {
    e.stopPropagation();
    if (S.inKitchen) {
      const km = $("#kitchen-menu");
      if (km && km.hidden) { km.hidden = false; }   // 先重开菜单
      else leaveKitchen();
    } else goKitchen();
  });
  $("#kitchen-back") && $("#kitchen-back").addEventListener("click", (e) => { e.stopPropagation(); leaveKitchen(); });
  document.querySelectorAll("#kitchen-menu [data-dish]").forEach((b) => {
    b.addEventListener("click", (e) => { e.stopPropagation(); serveDish(b.dataset.dish); });
  });
  $("#btn-game") && $("#btn-game").addEventListener("click", (e) => {
    e.stopPropagation();
    if (!window.BOX_MATCH3) return;
    window.BOX_MATCH3.open((win, sc) => {
      reply("（我把手机举给他看）",
        "你们在电玩城。她刚玩完一局消消乐，" + (win ? "通关了（" + sc + " 分）" : "没通关（" + sc + " 分）") +
        "。你说 1~2 句，带表情标签，符合你的性格。");
    });
  });
  $("#btn-claw") && $("#btn-claw").addEventListener("click", (e) => {
    e.stopPropagation();
    if (!window.BOX_CLAW) { toast("抓娃娃机没加载出来，刷新一下"); return; }
    window.BOX_CLAW.open((total) => {
      reply("（我把抓到的娃娃数给他看）",
        "你们在电玩城的抓娃娃机前。她一共抓到了 " + total + " 只娃娃。" +
        "你说 1~2 句，带表情标签，符合你的性格。");
    });
  });
  $("#btn-bomb") && $("#btn-bomb").addEventListener("click", (e) => { e.stopPropagation(); openBomb(); });
  $("#btn-study") && $("#btn-study").addEventListener("click", (e) => { e.stopPropagation(); openStudy(); });

  /* ---------------- 图书馆自习 ---------------- */
  function openStudy() {
    const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
    if (!window.BOX_STUDY) { toast("自习没加载出来，刷新一下"); return; }
    S.studyBg = true;
    setBg("study");
    window.BOX_STUDY.open({
      charName: CHAR[who] ? CHAR[who].name : "他",
      onCorrect: async (q) => {
        if (S.busy) return "";
        S.busy = true; S.lastAct = Date.now();
        const gen = S.gen || 0;
        try {
          const raw = await ask("（我在图书馆做对了一道数学题：" + q.q + "　正确答案是 " + "ABCD"[q.a] + "）",
            "她刚刚做对了一道高中数学选择题（" + q.t + "）。按你的性格夸她 / 鼓励她 1~2 句，带表情标签，每句一行。不要讲题、不要太长。最后另起一行写 <情绪>…<情绪>。");
          const segs = parse(raw).slice(0, 3);
          if (!segs.length) return "";
          for (const sg of segs) {
            if ((S.gen || 0) !== gen) break;
            if (S.actors[sg.who]) lineFace(sg.who, sg.emo);
            pushLine(sg.who, sg.text);
            S.mem.log.push({ role: "them", who: sg.who, text: sg.text, t: Date.now() });
          }
          addAff(1);
          saveState();
          (async () => {
            for (const sg of segs) {
              if ((S.gen || 0) !== gen) break;
              try { await speak(sg.who, sg.text, sg.emo); } catch (e) {}
            }
          })();
          return segs.map(s => s.text).join(" ");
        } catch (e) {
          toast("没生成出来：" + (e.message || e));
          return "";
        } finally {
          if ((S.gen || 0) === gen) S.busy = false;
        }
      },
      onExplain: async (q, kind, pickedIdx) => {
        const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
        if (S.busy) return;
        S.busy = true; S.lastAct = Date.now();
        const gen = S.gen || 0;
        const pickTxt = (pickedIdx >= 0 && q.o[pickedIdx]) ? ("　我选了 " + "ABCD"[pickedIdx] + ". " + q.o[pickedIdx]) : "";
        const kindTxt = kind === "help" ? "我不会这道题，向你求助" : "我做错了这道题";
        try {
          const raw = await ask("（我在图书馆做这道高中数学题：" + q.q + pickTxt + "　" + kindTxt + "）",
            "她" + kindTxt + "。请你用温柔、有耐心的语气给她讲解这道高中数学选择题（" + q.t + "）：\n" +
            "按下面的参考解析把关键步骤讲清楚，可以分成 3~5 句，每句一行、带表情标签；语气温柔有温度，不要责怪她，不要只报答案。\n" +
            "最后另起一行写 <情绪>…<情绪>。\n\n" +
            "题目：" + q.q + "\n选项：" + q.o.map((o, i) => "ABCD"[i] + ". " + o).join("　") + "\n" +
            "正确答案：" + "ABCD"[q.a] + ". " + q.o[q.a] + "\n参考解析：" + q.e);
          const segs = parse(raw).slice(0, 6);
          if (!segs.length) throw new Error("空回复");
          for (const sg of segs) {
            if ((S.gen || 0) !== gen) break;
            if (S.actors[sg.who]) lineFace(sg.who, sg.emo);
            pushLine(sg.who, sg.text);
            S.mem.log.push({ role: "them", who: sg.who, text: sg.text, t: Date.now() });
            await speak(sg.who, sg.text, sg.emo);
            await waitGap(240);
          }
          saveState();
        } catch (e) {
          if (S.actors[who]) lineFace(who, "normal");
          pushLine(who, q.e);
          S.mem.log.push({ role: "them", who, text: q.e, t: Date.now() });
          saveState();
        } finally {
          if ((S.gen || 0) === gen) S.busy = false;
        }
      },
      onClose: () => {
        if (S.studyBg) {
          S.studyBg = false;
          const loc = LOCS.find(l => l.id === S.loc) || LOCS[0];
          setBg(bgFor(loc));
        }
      },
    });
  }

  /* ---------------- 数字炸弹 ---------------- */
  function openBomb() {
    const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
    if (!window.BOX_BOMB) { toast("数字炸弹没加载出来，刷新一下"); return; }
    S.bombPreload = preloadBombCostume();
    const pet = PET[who] || PET.load;
    const options = who === "zuo"
      ? [{ id: "dog", label: "学狗叫" }, { id: "soft", label: "撒娇求饶" }]
      : [{ id: "cat", label: "学猫叫" }, { id: "soft", label: "撒娇求饶" }];
    window.BOX_BOMB.open({
      charName: CHAR[who] ? CHAR[who].name : "他",
      petSrc: pet.idle,
      options: options,
      onGuess: async (lo, hi) => {
        let num = NaN, text = "", emo = "normal";
        try {
          const raw = await ask("（你们在电玩城玩数字炸弹，现在的范围是 " + lo + " 到 " + hi + "，轮到你猜。）",
            "你们在玩数字炸弹，可猜的范围是 " + lo + " ~ " + hi + "。\n只输出两行，格式严格：\n<guess>一个范围内的整数</guess>\n<表情>一句很短的反应（用表情标签开头，符合你的性格）\n不要写别的。");
          const gm = /<guess>\s*(\d+)\s*<\/guess>/i.exec(raw || "");
          if (gm) num = Number(gm[1]);
          if (!Number.isInteger(num)) { const mm = String(raw || "").match(/\d+/); if (mm) num = Number(mm[0]); }
          const segs = parse(raw || "");
          if (segs.length) { text = segs[0].text; emo = segs[0].emo; }
        } catch (e) {}
        if (!Number.isInteger(num) || num < lo || num > hi) num = lo + Math.floor(Math.random() * (hi - lo + 1));
        return { num: num, text: text, emo: emo };
      },
      onPunish: (kind) => bombPunish(kind),
      onPlayerLose: () => {
        reply("（我在数字炸弹里踩中了炸弹，输了）",
          "她刚才在数字炸弹里输了，猜中了炸弹。你按自己的性格说 1~2 句，带表情标签，可以调侃她、也可以说想惩罚她。");
      },
    });
  }
  async function bombPunish(kind) {
    if (S.busy) return;
    const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
    const pet = PET[who] || PET.load;
    S.busy = true; S.lastAct = Date.now();
    const gen = S.gen || 0;
    try {
      if (S.bombPreload) { try { await Promise.race([S.bombPreload, new Promise(r => setTimeout(r, 4000))]); } catch (e) {} }
      let hint = "", fluffy = false;
      if (kind === "cat" && (who === "load" || who === "lc")) {
        fluffy = (who === "load");
        hint = who === "load"
          ? "她刚刚在数字炸弹里赢了，惩罚你学猫叫。你现在变成了毛茸茸的桌宠形态。用聊天气泡的形式回应她：像猫一样撒娇、学猫叫（喵），又羞又别扭但还是照做。说 3~5 句，每句一行、以 <表情> 开头。最后另起一行写 <情绪>…<情绪>。"
          : "她刚刚在数字炸弹里赢了，惩罚你学猫叫。你现在的样子是桌宠形态（没有毛茸茸形态）。用聊天气泡的形式回应她：学猫叫（喵），害羞又为难但还是照做。说 3~5 句，每句一行、以 <表情> 开头。最后另起一行写 <情绪>…<情绪>。";
      } else if (kind === "dog" && who === "zuo") {
        fluffy = true;
        hint = "她刚刚在数字炸弹里赢了，惩罚你学狗叫。你现在变成了毛茸茸的桌宠形态。用聊天气泡的形式回应她：像小狗一样学狗叫（汪），嘴硬但还是照做。说 3~5 句，每句一行、以 <表情> 开头。最后另起一行写 <情绪>…<情绪>。";
      } else {
        hint = "她刚刚在数字炸弹里赢了你，选了一个小惩罚：对她撒娇求饶。你现在是桌宠形态，用聊天气泡的形式说 2~4 句回应她，别扭地照做或嘴硬，每句一行、以 <表情> 开头。最后另起一行写 <情绪>…<情绪>。";
      }
      if (fluffy && pet.fluff && window.BOX_BOMB) window.BOX_BOMB.setPet(pet.fluff);
      const raw = await ask("（她在数字炸弹里赢了，正在对你选惩罚。）", hint);
      const segs = parse(raw).slice(0, 6);
      for (const sg of segs) {
        if ((S.gen || 0) !== gen) break;
        if (S.actors[sg.who]) lineFace(sg.who, sg.emo);
        if (window.BOX_BOMB) window.BOX_BOMB.say(sg.text, "opp");
        pushLine(sg.who, sg.text);
        S.mem.log.push({ role: "them", who: sg.who, text: sg.text, t: Date.now() });
        if (S.voice && LS.get("box_keys", {}).minimax) await speak(sg.who, sg.text, sg.emo);
        else await new Promise(r => setTimeout(r, 1200));
      }
      addAff(2);
      saveState();
      if (window.BOX_BOMB) window.BOX_BOMB.showBack();
    } catch (e) {
      toast("没生成出来：" + (e.message || e));
      if (window.BOX_BOMB) window.BOX_BOMB.showBack();
    } finally {
      if ((S.gen || 0) === gen) S.busy = false;
    }
  }

  $("#btn-buy") && $("#btn-buy").addEventListener("click", (e) => {
    e.stopPropagation();
    if (window.BOX_FOOD) window.BOX_FOOD.openBuyMenu((k) => serveDish(k));
  });
  $("#btn-order") && $("#btn-order").addEventListener("click", (e) => {
    e.stopPropagation();
    if (window.BOX_FOOD) window.BOX_FOOD.openOrderMenu((k) => serveDish(k));
  });
  $("#sv-give") && $("#sv-give").addEventListener("click", (e) => { e.stopPropagation(); giveShell(); });
  $("#sv-close") && $("#sv-close").addEventListener("click", (e) => { e.stopPropagation(); $("#shell-view").hidden = true; });
  $("#btn-outfit") && $("#btn-outfit").addEventListener("click", (e) => { e.stopPropagation(); openOutfits(); });

  $("#menu").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const act = b.dataset.act;
    if (act === "camera") {
      $("#menu").hidden = true;
      const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
      const last = S.subLines.length ? S.subLines[S.subLines.length - 1] : null;
      window.BOX_CAM && window.BOX_CAM.preview({ who: CHAR[who] ? CHAR[who].name : "", text: last ? last.text : "" });
      window.addEventListener("box-shot-saved", (ev) => {
        if (!ev.detail) { toast("相册满了，先删几张"); return; }
        pushLine(who, "……");
        reply("（我把你拍了下来）", "她刚才举起手机/相机把你拍了下来。你说一句，一句话，符合你的性格。");
      }, { once: true });
    }
    else if (act === "album") { $("#menu").hidden = true; window.BOX_CAM && window.BOX_CAM.openAlbum(); }
    else if (act === "history") openHistory();
    else if (act === "music") openMusic();
    else if (act === "memory") openMemory();
    else if (act === "home") goHome();
    else if (act === "outfit") openOutfits();
    else if (act === "voice") {
      S.voice = !S.voice; LS.set("box_voice", S.voice);
      $("#voice-state").textContent = S.voice ? "开" : "关";
      if (S.voice && !LS.get("box_keys", {}).minimax) toast("还没填 MiniMax Key");
    } else if (act === "autotalk") {
      S.auto = !S.auto; LS.set("box_auto", S.auto);
      $("#auto-state").textContent = S.auto ? "开" : "关";
      if (S.auto) startAuto(); else stopAuto();
    } else if (act === "settings") openSettings();
    else if (act === "reset") askReset(b);
    else if (act === "close") $("#menu").hidden = true;
  });
  function buildVoicePicks() {
    const box = $("#voice-picks");
    if (!box || box.dataset.built) return;
    box.dataset.built = "1";
    const cur = LS.get("box_voices", {}) || {};
    ["load", "zuo", "lc"].forEach((k) => {
      const row = document.createElement("label");
      row.className = "voice-row";
      row.innerHTML = "<span>" + CHAR[k].name + " 的音色</span>";
      const sel = document.createElement("select");
      sel.dataset.who = k;
      VOICES.forEach(([id, cn]) => {
        const o = document.createElement("option");
        o.value = id; o.textContent = cn;
        sel.appendChild(o);
      });
      const oc = document.createElement("option");
      oc.value = VOICE_CUSTOM; oc.textContent = "自定义（填音色 ID）";
      sel.appendChild(oc);

      // 自定义输入框（默认隐藏）
      const inp = document.createElement("input");
      inp.className = "voice-custom";
      inp.placeholder = "音色 ID，例如 loadclone1128";
      inp.value = "";
      inp.hidden = true;

      const val = cur[k] || CHAR[k].voice;
      const known = VOICES.some(([id]) => id === val);
      sel.value = known ? val : VOICE_CUSTOM;
      if (!known) { inp.hidden = false; inp.value = val; }

      sel.addEventListener("change", () => {
        inp.hidden = sel.value !== VOICE_CUSTOM;
      });

      row.appendChild(sel);
      row.appendChild(inp);
      box.appendChild(row);
    });
  }
  buildVoicePicks();

  /* 音色单独保存 */
  (function initVoiceSave() {
    const btn = $("#voicesave");
    if (!btn) return;
    const sp = $("#tts-speed"), pt = $("#tts-pitch");
    const cfg = LS.get("box_tts", {}) || {};
    if (sp) sp.value = cfg.speedMul || 1;
    if (pt) pt.value = cfg.pitch || 0;
    btn.addEventListener("click", () => {
      const vs = {};
      document.querySelectorAll("#voice-picks .voice-row").forEach((row) => {
        const sel = row.querySelector("select");
        const inp = row.querySelector(".voice-custom");
        let v = sel.value;
        if (v === VOICE_CUSTOM) v = cleanKey(inp.value);
        if (v) vs[sel.dataset.who] = v;
      });
      LS.set("box_voices", vs);
      LS.set("box_tts", {
        speedMul: sp ? Number(sp.value) : 1,
        pitch: pt ? Number(pt.value) : 0,
      });
      applyVoiceChoices();
      toast("音色和语速已保存");
    });
  })();

  /* 音调/语速 一键恢复默认：语速 1.0、音调 0 */
  $("#tts-reset") && $("#tts-reset").addEventListener("click", () => {
    const sp = $("#tts-speed"), pt = $("#tts-pitch");
    if (sp) sp.value = 1;
    if (pt) pt.value = 0;
    LS.set("box_tts", { speedMul: 1, pitch: 0 });
    toast("音调、语速已恢复默认");
  });

  /* 一个纯本地正弦波，不联网、不依赖 key：用来判断是不是浏览器/系统没声音 */
  $("#beep-test") && $("#beep-test").addEventListener("click", async () => {
    const st = $("#tts-status");
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") await audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine"; osc.frequency.value = 660;
      g.gain.value = 0.25;
      osc.connect(g).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
      const msg = "叮：已播放 · AudioContext=" + audioCtx.state + " · 应该听到一声「叮」（不联网、不用 key）";
      if (st) { st.textContent = msg; st.hidden = false; }
      toast("听到「叮」了吗？");
    } catch (e) {
      const msg = "叮失败：" + (e.message || e);
      if (st) { st.textContent = msg; st.hidden = false; }
      toast(msg);
    }
  });

  $("#tts-test") && $("#tts-test").addEventListener("click", async () => {
    if (!LS.get("box_keys", {}).minimax) { toast("先填 MiniMax Key 再试听"); return; }
    toast("试听中…");
    const i = keyInfo();
    if (!i.len) { toast("Key 是空的（可能没保存，或被清洗光了）"); return; }
    const r = await window.BOX_TTS_TEST();
    const st = $("#tts-status");
    if (st) { st.textContent = r; st.hidden = false; }
    toast(r.startsWith("失败") ? ("失败：" + r) : "试听中，有声音吗？");
  });

  $("#settings").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.act === "save") {
      const rawD = $("#k-deepseek").value, rawM = $("#k-minimax").value;
      const kd = cleanKey(rawD), km = cleanKey(rawM);
      LS.set("box_keys", { deepseek: kd, minimax: km });
      const callEl = $("#k-caller");
      if (callEl) { try { localStorage.setItem("box_caller", String(callEl.value).trim().slice(0, 12)); } catch (e) {} }
      const vs = {};
      document.querySelectorAll("#voice-picks .voice-row").forEach((row) => {
        const sel = row.querySelector("select");
        const inp = row.querySelector(".voice-custom");
        let v = sel.value;
        if (v === VOICE_CUSTOM) v = cleanKey(inp.value);      // 自定义音色 ID
        if (v) vs[sel.dataset.who] = v;
      });
      LS.set("box_voices", vs);
      try { localStorage.removeItem("box_voice_pick"); } catch (e) {}
      applyVoiceChoices();
      toast("音色已保存");
      if (kd !== rawD.trim() || km !== rawM.trim()) toast("Key 里有非法字符，已自动清掉");
      S.vol = parseFloat($("#vol").value) || 1; LS.set("box_vol", S.vol);
      $("#settings").hidden = true; toast("保存好了");
    } else $("#settings").hidden = true;
  });
  $("#send").addEventListener("click", send);
  $("#input").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); send(); } });
  $("#photo").addEventListener("click", (e) => {
    if (e.target.closest(".actor, button, input")) return;
    togglePhotoFull();
  });
  $("#exit-full").addEventListener("click", (e) => { e.stopPropagation(); setPhotoFull(false); });
  $("#map-close").addEventListener("click", () => { $("#map").hidden = true; });
  $("#rot-ok").addEventListener("click", () => { $("#rotate").classList.add("ok"); setTimeout(layout, 80); });

  (() => {
    const m = (location.hash + location.search).match(/key=(sk-[A-Za-z0-9]+)/);
    if (!m) return;
    const k = LS.get("box_keys", {}); k.deepseek = m[1]; LS.set("box_keys", k);
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
    setTimeout(() => toast("Key 已保存"), 500);
  })();

  window.onerror = function (m, s, l, c) { document.title = "ERR " + m + " @" + l + ":" + c; };
  try {
  if (window.BOX_SAND) window.BOX_SAND.bind();
  if (window.BOX_MATCH3) window.BOX_MATCH3.bind();
  if (window.BOX_CLAW) window.BOX_CLAW.bind();
  if (window.BOX_BOMB) window.BOX_BOMB.bind();
  if (window.BOX_STUDY) window.BOX_STUDY.bind();
  layout();
  $("#voice-state").textContent = LS.get("box_voice", false) ? "开" : "关";
  $("#auto-state").textContent = LS.get("box_auto", false) ? "开" : "关";

  if (location.search.includes("demo=1")) {
    const q = new URLSearchParams(location.search);
    enter(q.get("m") || "load");
    if (q.get("map") === "1") setTimeout(openMap, 200);
    if (q.get("full") === "1") setTimeout(togglePhotoFull, 300);
    if (q.get("kitchen") === "1") setTimeout(() => { if (typeof goKitchen === "function") goKitchen(); }, 500);
    if (q.get("ttstest") === "1") setTimeout(async () => {
      try {
        const r = await window.BOX_TTS_TEST();
        document.title = "TTS " + r + " voice=" + CHAR.load.voice;
      } catch (e) {
        document.title = "TTS 抛错 " + (e.message || e);
      }
    }, 1200);
    if (q.get("clawbtn") === "1") setTimeout(() => { const b = $("#btn-claw"); if (b) b.click(); }, 900);
    if (q.get("clawgrab") === "1") setTimeout(async () => {
      if (!window.BOX_CLAW) return;
      if ($("#claw").hidden) window.BOX_CLAW.open(() => {});
      await new Promise(r => setTimeout(r, 400));
      const r1 = await window.BOX_CLAW.debugGrab();
      document.title = "CLAW " + r1;
    }, 700);
    if (q.get("claw") === "1") setTimeout(() => { if (window.BOX_CLAW) window.BOX_CLAW.open(() => {}); }, 600);
    if (q.get("game") === "1") setTimeout(() => { if (window.BOX_MATCH3) window.BOX_MATCH3.open(() => {}); }, 600);
    if (q.get("bomb") === "1") setTimeout(() => { try { openBomb(); } catch (e) {} }, 500);
    if (q.get("study") === "1") setTimeout(() => { try { openStudy(); } catch (e) {} }, 600);
    if (q.get("m3play") === "1") setTimeout(async () => {
      if (window.BOX_MATCH3) await window.BOX_MATCH3.debugPlay();
    }, 1400);
    if (q.get("buy") === "1") setTimeout(() => { if (window.BOX_FOOD) window.BOX_FOOD.openBuyMenu(() => {}); }, 500);
    if (q.get("order") === "1") setTimeout(() => { if (window.BOX_FOOD) window.BOX_FOOD.openOrderMenu(() => {}); }, 500);
    if (q.get("dish")) setTimeout(() => { if (window.BOX_FOOD) window.BOX_FOOD.show(q.get("dish")); }, 700);
    if (q.get("shellview") === "1") setTimeout(() => { const v = $("#shell-view"); if (v) { $("#sv-who").textContent = "Load"; v.hidden = false; v.dataset.who = S.mode; } }, 500);
    if (q.get("shells")) { const n = Number(q.get("shells")) || 0; S.shells = Array.from({length:n}, () => Date.now()); }
    if (q.get("ride") === "1") setTimeout(() => { if (typeof rideToggle === "function") rideToggle(); }, 700);
    if (q.get("settings") === "1") setTimeout(() => { openSettings(); }, 500);
    if (q.get("menu") === "1") setTimeout(() => { $("#menu").hidden = false; }, 500);
    if (q.get("shot") === "1") setTimeout(async () => {
      if (!window.BOX_CAM) return;
      const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
      const last = S.subLines.length ? S.subLines[S.subLines.length - 1] : null;
      await window.BOX_CAM.preview({ who: CHAR[who] ? CHAR[who].name : "", text: last ? last.text : "" });
    }, 700);
    if (q.get("sand") === "1") setTimeout(async () => {
      if (window.BOX_SAND) { await window.BOX_SAND.open(() => {}); window.BOX_SAND.demo(); }
    }, 400);
    const of = q.get("outfit");
    if (of != null) LS.set("box_outfit_" + (q.get("m") || "load"), Number(of) || 0);
    const lc = q.get("loc");
    if (lc) setTimeout(() => { S.aff = 100; goTo(lc); }, 250);
    const dq = q.get("dist");
    if (dq != null) setTimeout(() => { S.dist = Math.max(1, Math.min(3, Number(dq) || 2)); applyDist(); }, 400);
    if (q.get("mood")) setTimeout(() => {
      const d = {};
      q.get("mood").split(",").forEach((p) => { const kv = p.split(":"); if (kv[0]) d[kv[0]] = Number(kv[1]) || 0; });
      S.emo = Object.assign({}, S.emo || {}, d); renderMood();
    }, 450);
    if (q.get("history") === "1") setTimeout(openHistory, 500);
    if (q.get("jm") === "1") setTimeout(async () => { try { await enterJealousyStage(); } catch (e) {} }, 400);
    if (q.get("jealousy") === "1") setTimeout(() => { if (S.emo) { S.emo.jealous = 100; renderMood(); S.moodCheck = true; } }, 500);
    if (q.get("selftest") === "1") setTimeout(() => {
      try {
        const segs = parse("<smile>你好\n<情绪>开心+5 生气-1 安全感+2 吃醋+25</情绪>");
        mentionJealousy("林创画的画真好");
        document.title = "SELFTEST " + JSON.stringify({ segs: segs, emo: S.emo, axes: axesForMode().map(function(a){return a[1];}), hist: (S.history||[]).length });
      } catch (e) { document.title = "SELFTEST ERR " + e.message; }
    }, 900);
    if (q.get("nude") === "1") setTimeout(async () => {
      const idx = (F.load || []).findIndex(o => o.id === "nude");
      if (idx >= 0) { S.outfitOverride = S.outfitOverride || {}; S.outfitOverride.load = idx; await preloadOutfit("load", idx); await setFace("load", "normal"); }
    }, 400);
  }
  } catch (e) { document.title = "ERR " + e.message; }
})();
