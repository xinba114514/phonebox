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

  /* ---------------- 地点 ---------------- */
  const LOCS = [
    { id: "home", name: "家", x: 330, y: 800, bg: "home", unlock: 0,
      bgVariants: { day: "home", evening: "home_even" },
      load: ["回来了。", "伞放门口，别弄湿地板。"], zuo: ["哟，回来了。", "屋里暖和吧。"] },
    { id: "school", name: "学校", x: 470, y: 300, bg: "school", unlock: 0,
      bgVariants: { day: "school", evening: "school_even" },
      load: ["走廊里没人。", "第二节是自习。"], zuo: ["这楼梯我走了三年。", "下课钟还是那么难听。"] },
    { id: "library", name: "图书馆", x: 690, y: 215, bg: "library", unlock: 0,
      bgVariants: { day: "library", evening: "library_even" },
      load: ["别在这儿说话。", "书看完放回原位。"], zuo: ["嘘——", "我在这儿睡过一觉。"] },
    { id: "street", name: "小巷", x: 800, y: 585, bg: "street", unlock: 0,
      bgVariants: { day: "street", evening: "street_night" },
      load: ["人多，跟紧。", "这家店换了招牌。"], zuo: ["这条街我熟。", "前头那家小吃摊还在。"] },
    { id: "store", name: "便利店", x: 1000, y: 700, bg: "store", unlock: 0,
      load: ["要买什么。", "别拿过期的。"], zuo: ["冰淇淋，两盒。", "老板认得我。"] },
    { id: "station", name: "车站", x: 1080, y: 430, bg: "station", unlock: 0,
      load: ["车还有四分钟。", "站台上风大。"], zuo: ["末班车还早。", "你看，车来了。"] },

    { id: "river", name: "河边", x: 450, y: 650, bg: "river", unlock: 70,
      load: ["水声把话都盖住了。", "再往前走一段。"], zuo: ["这儿风大。", "我常来这儿写歌。"] },
    { id: "bar", name: "酒吧", x: 900, y: 540, bg: "bar", unlock: 70,
      load: ["我不喝。", "杯子放下。"], zuo: ["这儿的酒不错。", "老板，老样子。"] },
    { id: "cinema", name: "电影院", x: 640, y: 445, bg: "cinema", unlock: 70,
      load: ["灯关了就安静了。", "你选片。"], zuo: ["爆米花要甜的。", "别看睡着了。"] },
    { id: "mall", name: "商场", x: 860, y: 345, bg: "store", unlock: 70,
      load: ["人太多。", "要买什么就快点。"], zuo: ["陪我逛一会儿。", "这层有家店不错。"] },
    { id: "cafe", name: "咖啡馆", x: 930, y: 455, bg: "cafe", unlock: 70,
      load: ["坐窗边。", "他们的豆子还行。"], zuo: ["两杯，谢谢。", "你喝甜的？"] },
    { id: "park", name: "公园", x: 165, y: 470, bg: "park_day", unlock: 70,
      bgVariants: { day: "park_day", afternoon: "park_after", evening: "park_even" },
      load: ["长椅上全是鸽子。", "风小了再走。"], zuo: ["喂，鸽子。", "小时候来过这儿。"],
      lc: ["风把叶子吹下来了。", "……这里的树，长得很好。"],
      night: ["……天黑了。", "坐一会儿再走。"] },

    { id: "bookstore", name: "书店", x: 700, y: 330, bg: "bookstore", unlock: 80,
      load: ["你要找哪本。", "角落那本不错。"], zuo: ["这家店没人。", "我翻过那本。"] },
    { id: "art", name: "美术馆", x: 430, y: 470, bg: "art", unlock: 80,
      load: ["灯有点暗。", "这幅我看过。"], zuo: ["他画得比我好。", "别碰，颜料没干。"] },
    { id: "roof", name: "天台", x: 600, y: 136, bg: "roof", unlock: 80,
      bgVariants: { day: "roof", evening: "roof_night" },
      load: ["上来干什么。", "栏杆不高，别靠。"], zuo: ["这上面能看见整个学校。", "逃课圣地。"] },
    { id: "arcade", name: "游戏厅", x: 1040, y: 560, bg: "arcade", unlock: 80,
      load: ["你玩这个？", "别投太多币。"], zuo: ["来一局。", "输的人请可乐。"] },
    { id: "livehouse", name: "Livehouse", x: 1130, y: 300, bg: "livehouse", unlock: 80,
      load: ["吵。", "站后面就行。"], zuo: ["今天这队不怎么样。", "我的位置在台上。"] },
    { id: "gym", name: "游泳馆", x: 590, y: 660, bg: "gym", unlock: 80,
      load: ["池边滑。", "别下水，冷。"], zuo: ["游两圈？", "水有点凉。"] },

    { id: "oldschool", name: "旧校舍", x: 360, y: 395, bg: "old_school", unlock: 90, isNew: true,
      load: ["这里早该拆了。", "别乱碰。"], zuo: ["传说有鬼。", "我在这儿待过一晚。"] },
    { id: "sea", name: "跨海大桥", x: 130, y: 700, bg: "sea", unlock: 90, isNew: true,
      load: ["风大，站里面。", "桥下有船。"], zuo: ["栏杆是凉的。", "……往下看会腿软。"],
      lc: ["桥在震。", "……车过的时候，声音很大。"] },
    { id: "ferris", name: "摩天乐园", x: 1250, y: 780, bg: "ferris", unlock: 90,
      ride: true,
      load: ["转一圈十二分钟。", "灯亮了。"],
      zuo: ["坐这个？", "晚上看最好。"],
      lc: ["……转得很慢。", "正好。"] },
    { id: "hospital", name: "医院", x: 1360, y: 660, bg: "hospital", unlock: 90,
      load: ["别来这种地方。", "走廊尽头的灯坏了。"], zuo: ["我不喜欢这儿。", "快点走。"] },
    { id: "beach", name: "海滩", x: 210, y: 880, bg: "beach", unlock: 70,
      load: ["沙是热的。", "站远一点，浪会上来。"],
      zuo: ["海把声音都吃了。", "……别站在潮线上。"],
      lc: ["风把沙吹平了。", "……你想写什么？"],
      sand: true },
    { id: "snowpark", name: "雪山", x: 1300, y: 175, bg: "snowpark", unlock: 90,
      load: ["手套戴上。", "雪是假的，冷是真的。"], zuo: ["打雪仗？", "这地方是新建的。"] },
  ];


  /* 林创在各处的台词 */
  const LC_LINES = {
  "home": [
    "……我在这里。",
    "你回来了。我把灯留着。"
  ],
  "school": [
    "走廊里没有别人。",
    "你的脚步，我听得出来。"
  ],
  "library": [
    "这里安静。",
    "我常坐在最里面那张桌子。"
  ],
  "street": [
    "人多。你跟紧我。",
    "这家店的味道，变了一点。"
  ],
  "store": [
    "甜的。谢谢。",
    "……我不太会挑东西。"
  ],
  "station": [
    "车还要三分钟。",
    "你站在我这边。别站太外面。"
  ],
  "river": [
    "水声会盖住声音。",
    "我偶尔来这里画东西。"
  ],
  "bar": [
    "我不喝酒。",
    "这里的光很适合画人。"
  ],
  "cinema": [
    "灯灭了就安静了。",
    "……你选什么，我都看。"
  ],
  "mall": [
    "人有点多。",
    "如果你要逛，我跟着。"
  ],
  "cafe": [
    "甜的。谢谢。",
    "这个位置的光，很好。"
  ],
  "park": [
    "椅子是干净的。",
    "我坐一会儿就好。"
  ],
  "bookstore": [
    "我在找一本旧书。",
    "这一排，我翻过。"
  ],
  "art": [
    "这里的光线太暗了。",
    "这幅画……我看了很久。"
  ],
  "roof": [
    "风有点大。",
    "……这里能看见整个学校。"
  ],
  "arcade": [
    "太吵了。",
    "你要玩的话，我看你玩。"
  ],
  "livehouse": [
    "太吵。",
    "站在后面就行。"
  ],
  "gym": [
    "水是凉的。",
    "……我不太会游泳。"
  ],
  "oldschool": [
    "这里早就该拆了。",
    "断口很新。别碰。"
  ],
  "sea": [
    "海是灰的。",
    "……声音很大。我喜欢。"
  ],
  "ferris": [
    "转到最高处要一会儿。",
    "……你怕高吗。"
  ],
  "hospital": [
    "我不喜欢这里。",
    "快点走。走廊的灯坏了。"
  ],
  "snowpark": [
    "手套戴上。",
    "雪是假的。冷是真的。"
  ]
};

  const $ = (s) => document.querySelector(s);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };

  const S = {
    mode: null, focus: "load", loc: "home", aff: 69, day: 1,
    actors: {}, mem: null, busy: false, voice: false, auto: false,
    vol: LS.get("box_vol", 1) || 1,
    shells: [], shellDay: -1,
    subLines: [], autoTimer: null, lastAct: Date.now(),
  };
  LOCS.forEach(l => { l.lc = LC_LINES[l.id] || l.load; });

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
  }
  function saveState() {
    LS.set(saveKey("aff"), S.aff);
    LS.set(saveKey("day"), S.day);
    LS.set(saveKey("loc"), S.loc);
    LS.set(saveKey("mem"), S.mem);
    LS.set(saveKey("shells"), S.shells || []);
    LS.set(saveKey("shellDay"), S.shellDay);
    LS.set(saveKey("seen"), Date.now());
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
    return outfits[Math.min(LS.get("box_outfit_" + id, 0), outfits.length - 1)] || outfits[0];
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
    $("#hud-date").textContent = "第 " + S.day + " 天";
    $("#hud-loc").textContent = loc.name;
    $("#hud-mood").textContent = moodText();
    const sq = $("#aff-sq");
    sq.innerHTML = "";
    const on = Math.round(S.aff / 10);
    for (let i = 0; i < 10; i++) {
      const c = document.createElement("i");
      if (i < on) c.className = "on";
      sq.appendChild(c);
    }
  }

  function addAff(n) { S.aff = Math.max(0, Math.min(100, S.aff + n)); renderHud(); saveState(); }

  /* ---------------- 字幕 ---------------- */
  function pushLine(who, text) {
    S.subLines.push({ who, text });
    if (S.subLines.length > 3) S.subLines.shift();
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
    let text = (raw || "")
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
    return out.slice(0, 3);
  }

  async function reply(userText, hint) {
    if (S.busy) return;
    S.busy = true; $("#send").disabled = true; S.lastAct = Date.now();
    const gen = S.gen || 0;
    try {
      const segs = parse(await ask(userText, hint));
      for (const s of segs) {
        if ((S.gen || 0) !== gen) break;           // 被打断就停
        if (S.actors[s.who]) setFace(s.who, s.emo);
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
      if (s) { S.mem.summary = ((S.mem.summary || "") + "\n" + s).slice(-1000); S.mem.log = S.mem.log.slice(-6); saveState(); }
    } catch (e) {}
  }

  /* ---------------- 语音 ---------------- */
  function applyVoiceChoices() {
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
          const vs = {
            voice_id: voiceId,
            speed: Math.max(0.5, Math.min(2, baseSpeed * (ttsCfg.speedMul || 1))),
            vol: 4,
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
      await waitGap(estMs(clean));                 // 同样可跳过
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
      const a = new Audio(url);
      curAudio = a;
      a.volume = Math.max(0.15, Math.min(1, S.vol || 1));
      await new Promise((res) => {
        let done = false;
        const fin = () => { if (!done) { done = true; curStop = null; lineSkip = null; setMore(false); res(); } };
        curStop = fin;
        lineSkip = () => { try { a.pause(); } catch (e) {} fin(); };   // 点一下：这句直接跳过
        setMore(true);
        a.onended = fin;
        a.onerror = fin;
        setTimeout(fin, estMs(clean) + 4000);
        a.play().catch(fin);
      });
    } catch (e) {
      toast("语音：" + (e.message || e));
      await new Promise(r => setTimeout(r, estMs(clean)));
    }
  }

  /* 设置里的「试听」 */
  window.BOX_TTS_TEST = async function () {
    const who = Object.keys(S.actors).length ? Object.keys(S.actors)[0] : "load";
    try {
      const ja = await toJapanese("你好，我是" + CHAR[who].name + "。");
      const url = await tts(ja || "こんにちは。", CHAR[who].voice, "normal", CHAR[who].speed);
      const a = new Audio(url); a.volume = 1;
      await a.play();
      return "ok";
    } catch (e) {
      const i = keyInfo();
      return (e.message || String(e)) + " ｜ key: 长度" + i.len + " 开头" + i.head + (i.jwt ? " (像JWT)" : "");
    }
  };

  /* ---------------- 厨房 / 点单 ---------------- */
  const DISH_HINT = {
    tamagoyaki: ["厚蛋烧", "她走进厨房，让你给她做厚蛋烧。"],
    pancake: ["小熊松饼", "她走进厨房，让你给她做小熊松饼（熊脸形状的松饼）。"],
    omurice: ["蛋包饭", "她走进厨房，让你给她做蛋包饭。"],
    coffee: ["美式咖啡", "你们在咖啡馆，她点了一杯美式咖啡。"],
    water: ["矿泉水", "你们在咖啡馆，她点了一瓶矿泉水。"],
    crepe: ["可丽饼", "你们在咖啡馆，她点了一份可丽饼。"],
    burger: ["芝士汉堡套餐", "你们在咖啡馆，她点了芝士汉堡套餐（汉堡＋咖啡）。"],
    oden: ["关东煮", "你们在便利店，她买了一份关东煮（萝卜、蛋、魔芋）。"],
    chips: ["薯片", "你们在便利店，她买了一包薯片。"],
    soda: ["汽水", "你们在便利店，她买了一罐汽水。"],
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
    if (!atHome && S.inKitchen) { S.inKitchen = false; setBg(bgFor(loc)); }
    const km = $("#kitchen-menu");
    if (km && (!atHome || !S.inKitchen)) km.hidden = true;
  }

  function goKitchen() {
    S.inKitchen = true;
    setBg("kitchen");
    const km = $("#kitchen-menu");
    if (km) km.hidden = false;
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

  async function serveDish(key) {
    const info = DISH_HINT[key];
    if (!info) return;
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
        if (S.actors[s.who]) setFace(s.who, s.emo);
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
        if (S.actors[s.who]) setFace(s.who, s.emo);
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
  const RIDE_LINES = {
    load: [
      ["normal", "……天要到这个时候，才肯把颜色全给你。"],
      ["shy", "（把你转过来，对着窗外）别动。"],
      ["normal", "（很久没说话）……这样就好。"],
    ],
    zuo: [
      ["happy", "哇哦——值了。"],
      ["shy", "（把额头抵在你肩上）许个愿吧，趁现在还亮着。"],
      ["tease", "……别看我。看外面。"],
    ],
    lc: [
      ["normal", "……这里的光，比美术馆的都好。"],
      ["shy", "（安静地看了很久）……你脸上的颜色在变。"],
      ["smile", "……我想记久一点。"],
    ],
  };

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
            if (S.actors[s.who]) setFace(s.who, s.emo);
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
        await window.BOX_SAND.open((n) => {
          const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
          const txt = n > 12 ? "写了这么多。……我看完了。"
                    : (n > 4 ? "……我看见了。" : "就写这几个字？");
          pushLine(who, txt);
          setFace(who, "smile");
          S.mem.log.push({ role: "them", who, text: txt, t: Date.now() });
          saveState();
        });
      });
    }
  }

  /* ---------------- 移动 ---------------- */
  function goTo(id, opts) {
    const loc = LOCS.find(l => l.id === id);
    if (!loc) return;
    const first = !(S.mem.visited || []).includes(id);
    S.loc = id;
    if (!S.mem.visited) S.mem.visited = [];
    if (first) S.mem.visited.push(id);
    setBg(bgFor(loc)); renderHud();
    const who = Object.keys(S.actors).length > 1 ? S.focus : S.mode;
    const isNight = loc.id === "park" && (hourNow() >= 18 || hourNow() < 5);
    const pool = (isNight && S.aff >= 85 && loc.night) ? loc.night : (loc[who] || loc.load || ["……"]);
    S.subLines = [];
    pushLine(who, pool[Math.floor(Math.random() * pool.length)]);
    setFace(who, "normal");
    if (first) { addAff(5); toast("第一次来「" + loc.name + "」 好感 +5"); }
    updateSandSpot();
    updateRideBtn();
    updateShellSpot();
    updateServiceBtns();
    saveState();
  }

  /* ---------------- 地图 ---------------- */
  function openMap() {
    const box = $("#map-hots"); box.innerHTML = "";
    LOCS.forEach(l => {
      const locked = S.aff < l.unlock;
      const b = el("button", "hot" + (locked ? " locked" : "") + (l.id === S.loc ? " now" : ""));
      b.style.left = (l.x / 1600 * 100) + "%";
      b.style.top = (l.y / 1000 * 100) + "%";
      b.onclick = () => showMapInfo(l, locked);
      box.appendChild(b);
    });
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
    addAff(1);
    const hint = Object.keys(S.actors).length > 1
      ? "她在对 " + CHAR[S.focus].name + " 说话，另一个人也在场。" : "";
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
          "你们在同一个地方，她刚没开口。按现在的场景说一句，一行。"));
        for (const s of segs) {
          if (S.actors[s.who]) setFace(s.who, s.emo);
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
    const who = mode === "duo" ? "load" : mode;
    pushLine(who, (loc[who] || ["……"])[0]);
    setPhotoFull(LS.get("box_full", true));
    updateSandSpot();
    updateRideBtn();
    updateShellSpot();
    updateServiceBtns();
    layout();
  }

  /* ---------------- 面板 ---------------- */
  function openOutfits() {
    const box = $("#outfit");
    box.innerHTML = ""; box.appendChild(el("div", "sheet-title", "换衣服"));
    Object.keys(S.actors).forEach(id => {
      box.appendChild(el("div", "sub", CHAR[id].name));
      (F[id] || []).forEach((o, i) => {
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
    stopAuto();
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
      pushLine(who, "……");
      reply("（我把你拍了下来）",
        "她刚才举起相机把你拍了下来，照片会一直留着。你说 1~2 句，符合你的性格：" +
        "可以有点不自在、别开脸，或者干脆由着她拍、说一句让她心跳的话。" +
        "绝对不要说\"删掉\"\"别拍\"，也不要赶她。");
    }, { once: true });
  }
  $("#btn-camera") && $("#btn-camera").addEventListener("click", (e) => { e.stopPropagation(); shootNow(); });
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

  $("#tts-test") && $("#tts-test").addEventListener("click", async () => {
    if (!LS.get("box_keys", {}).minimax) { toast("先填 MiniMax Key 再试听"); return; }
    toast("试听中…");
    const i = keyInfo();
    if (!i.len) { toast("Key 是空的（可能没保存，或被清洗光了）"); return; }
    const r = await window.BOX_TTS_TEST();
    toast(r === "ok" ? "试听成功，有声音吗？" : ("失败：" + r));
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
  layout();
  $("#voice-state").textContent = LS.get("box_voice", false) ? "开" : "关";
  $("#auto-state").textContent = LS.get("box_auto", false) ? "开" : "关";

  if (location.search.includes("demo=1")) {
    const q = new URLSearchParams(location.search);
    enter(q.get("m") || "load");
    if (q.get("map") === "1") setTimeout(openMap, 200);
    if (q.get("full") === "1") setTimeout(togglePhotoFull, 300);
    if (q.get("kitchen") === "1") setTimeout(() => { if (typeof goKitchen === "function") goKitchen(); }, 500);
    if (q.get("buy") === "1") setTimeout(() => { if (window.BOX_FOOD) window.BOX_FOOD.openBuyMenu(() => {}); }, 500);
    if (q.get("order") === "1") setTimeout(() => { if (window.BOX_FOOD) window.BOX_FOOD.openOrderMenu(() => {}); }, 500);
    if (q.get("dish")) setTimeout(() => { if (window.BOX_FOOD) window.BOX_FOOD.show(q.get("dish")); }, 700);
    if (q.get("shellview") === "1") setTimeout(() => { const v = $("#shell-view"); if (v) { $("#sv-who").textContent = "Load"; v.hidden = false; v.dataset.who = S.mode; } }, 500);
    if (q.get("shells")) { const n = Number(q.get("shells")) || 0; S.shells = Array.from({length:n}, () => Date.now()); }
    if (q.get("ride") === "1") setTimeout(() => { if (typeof rideToggle === "function") rideToggle(); }, 700);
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
  }
  } catch (e) { document.title = "ERR " + e.message; }
})();
