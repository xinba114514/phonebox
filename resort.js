/* 空盒子 · 第零海岸（独立模块） */
(() => {
  "use strict";

  const KEY = "box_resort_v1";
  const OVERVIEW = "assets/loc/resort_overview.webp?v=132";
  const PROPS_SPRITE = "assets/loc/resort_props.webp?v=132";

  const PROPS = {
    perfume: { name: "编号私香", col: 0 },
    watch: { name: "停滞之钟", col: 1 },
    tea: { name: "雾庭茶器", col: 2 },
    wine: { name: "暮色陈酿", col: 3 },
    vinyl: { name: "深夜原声", col: 4 },
  };

  const LAYERS = {
    coast: "海岸迎宾层",
    mid: "半山艺文层",
    peak: "山顶星夜层",
  };
  const PERIODS = {
    day: "白天 / 午后",
    dusk: "黄昏",
    night: "夜晚",
  };

  const VENUES = [
    {
      id: "marina", name: "未命名港", loc: "resort_marina", layer: "coast", x: 34, y: 84,
      periods: ["dusk"], price: 288888, prop: null, chars: ["左见"],
      desc: "日落私人航线，游艇只为你一个人开。",
    },
    {
      id: "equestrian", name: "听风牧场", loc: "resort_equestrian", layer: "coast", x: 76, y: 81,
      periods: ["day"], price: 28888, prop: null, chars: ["林创"],
      desc: "白天的草场与马术体验，风很轻。",
    },
    {
      id: "salon", name: "拾音书廊", loc: "resort_salon", layer: "coast", x: 21, y: 55,
      periods: ["day", "dusk", "night"], price: 2888, prop: "vinyl", chars: ["左见"],
      desc: "入住接待、黑胶试听与古书阅读，随时可以来。",
    },
    {
      id: "omakase", name: "潮汐之席", loc: "resort_omakase", layer: "mid", x: 43, y: 47,
      periods: ["dusk"], price: 88888, prop: "wine", chars: ["左见"],
      desc: "黄昏时分的六到八席私密板前料理。",
    },
    {
      id: "gallery", name: "静默画廊", loc: "resort_gallery", layer: "mid", x: 63, y: 46,
      periods: ["day", "night"], price: 58888, prop: null, chars: ["Load", "林创"],
      desc: "白天看常规展，夜晚是只对她开放的闭馆夜展。",
    },
    {
      id: "hall", name: "休止乐厅", loc: "resort_hall", layer: "mid", x: 78, y: 55,
      periods: ["night"], price: 68888, prop: "vinyl", chars: ["左见"],
      desc: "包场包厢里的私人音乐会。",
    },
    {
      id: "perfume", name: "调香密室", loc: "resort_perfume", layer: "mid", x: 74, y: 62,
      periods: ["day"], price: 48888, prop: "perfume", chars: ["林创"],
      desc: "一对一调香定制，留下专属的香气编号。",
    },
    {
      id: "jewelry", name: "鎏光工坊", loc: "resort_jewelry", layer: "mid", x: 87, y: 60,
      periods: ["day"], price: 128888, prop: "watch", chars: ["Load"],
      desc: "高定礼服、孤品珠宝与限量时计鉴赏。",
    },
    {
      id: "onsen", name: "雾隐汤院", loc: "resort_onsen", layer: "peak", x: 18, y: 39,
      periods: ["night"], price: 158888, prop: "tea", chars: ["Load"],
      desc: "山间的私汤别院，过夜留宿与深夜谈心。",
    },
    {
      id: "stars", name: "观星穹顶", loc: "resort_stars", layer: "peak", x: 31, y: 20,
      periods: ["night"], price: 188888, prop: null, chars: ["Load"],
      desc: "整夜包场的观星穹顶，压轴星夜。",
    },
  ];

  /* 所有场景全时段开放 */
  VENUES.forEach((v) => { v.periods = ["day", "dusk", "night"]; });

  const HOUR_FORCE = (() => {
    const v = Number(new URLSearchParams(location.search).get("hour"));
    return Number.isFinite(v) && v >= 0 && v <= 23 ? v : null;
  })();
  function hourNow() { return HOUR_FORCE != null ? HOUR_FORCE : new Date().getHours(); }
  function periodNow() {
    const h = hourNow();
    if (h >= 5 && h <= 16) return "day";
    if (h >= 17 && h <= 18) return "dusk";
    return "night";
  }
  function periodText(periods) {
    if (periods.length >= 3) return "全时段开放";
    return periods.map((p) => PERIODS[p]).join(" / ");
  }
  function charName() {
    try {
      const id = localStorage.getItem("box_last_char") || "";
      return id === "zuo" ? "左见" : id === "lc" ? "林创" : id === "load" ? "Load" : "";
    } catch (e) { return ""; }
  }
  function nowText() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  const LEGACY_NAMES = {
    "迎宾黑胶与古书沙龙": "拾音书廊",
    "预约制 Omakase 板前料理厅": "潮汐之席",
    "Omakase 板前料理厅": "潮汐之席",
    "山间私汤温泉别院": "雾隐汤院",
    "山顶玻璃观星台": "观星穹顶",
    "私人画廊闭馆夜展": "静默画廊",
    "私人画廊": "静默画廊",
    "小型室内音乐厅": "休止乐厅",
    "独立调香工坊": "调香密室",
    "私人游艇码头": "未命名港",
    "马术俱乐部草场": "听风牧场",
    "高定礼服与私人珠宝沙龙": "鎏光工坊",
  };
  function readState() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "null");
      const out = {
        inResort: !!(s && s.inResort),
        visits: s && Array.isArray(s.visits)
          ? s.visits.slice(-100).map((it) => ({ ...it, name: LEGACY_NAMES[it.name] || it.name }))
          : [],
        props: s && s.props && typeof s.props === "object" ? s.props : {},
      };
      return out;
    } catch (e) { return { inResort: false, visits: [], props: {} }; }
  }
  let state = readState();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function isActive() {
    const loc = window.BOX_CURRENT_LOC ? window.BOX_CURRENT_LOC() : "";
    if (loc && loc.indexOf("resort_") === 0) state.inResort = true;
    return !!state.inResort;
  }

  function injectStyle() {
    if (document.getElementById("resort-style")) return;
    const st = document.createElement("style");
    st.id = "resort-style";
    st.textContent = `
      #resort-flight-entry{position:absolute;right:2.5%;bottom:3%;z-index:20;pointer-events:auto;padding:9px 18px;
        border:1px solid rgba(214,180,120,.75);border-radius:999px;
        background:linear-gradient(180deg,rgba(60,48,38,.94),rgba(36,29,24,.94));color:#f6e4be;
        font-family:inherit;font-size:14px;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.35);white-space:nowrap}
      #resort-flight-entry:active{transform:scale(.97)}
      #resort-flight{position:fixed;inset:0;z-index:3000;display:flex;align-items:center;justify-content:center;
        padding:20px;background:#161210;font-family:inherit;color:#f8efe2;overflow:hidden}
      .rf-bg{position:absolute;inset:0;background-position:center;background-size:cover;background-repeat:no-repeat}
      .rf-bg::after{content:"";position:absolute;inset:0;
        background:linear-gradient(180deg,rgba(16,12,10,.2),rgba(16,12,10,.52))}
      .rf-board{width:min(760px,94vw);background:rgba(24,20,24,.7)}
      .rf-sub{font-size:12px;color:rgba(248,239,226,.82);margin-top:8px;letter-spacing:.06em}
      .rf-ticket-img{display:block;width:min(650px,88vw);max-height:48vh;object-fit:contain;margin:14px auto 0;
        filter:drop-shadow(0 18px 28px rgba(0,0,0,.45))}
      .rf-panel{position:relative;width:min(720px,94vw);background:rgba(28,24,30,.72);
        border:1px solid rgba(240,210,160,.35);border-radius:22px;padding:24px;
        box-shadow:0 30px 80px rgba(0,0,0,.5);backdrop-filter:blur(10px);text-align:center}
      .rf-kicker{font-size:11px;letter-spacing:.28em;color:#d9b87d}
      .rf-title{font-size:clamp(22px,3.4vh,32px);font-weight:700;margin-top:6px}
      .rf-route{display:flex;align-items:center;justify-content:center;gap:18px;margin:16px 0 14px;
        font-size:clamp(15px,2.2vh,20px);color:#f8e7c8}
      .rf-route b{font-size:clamp(20px,3vh,28px)}
      .rf-route span{opacity:.65}
      .rf-ticket{background:linear-gradient(135deg,#fff8e8,#f2ddb8);color:#3c3228;border-radius:14px;
        padding:14px 18px;text-align:left;box-shadow:0 12px 30px rgba(0,0,0,.35);position:relative;overflow:hidden}
      .rf-ticket::after{content:"";position:absolute;right:18%;top:0;bottom:0;border-left:1px dashed rgba(120,90,50,.35)}
      .rf-ticket-top{display:flex;justify-content:space-between;font-size:11px;letter-spacing:.12em;color:#8b6a3e}
      .rf-ticket-main{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px}
      .rf-ticket-main b{font-size:clamp(16px,2.4vh,21px);display:block}
      .rf-ticket-main small{font-size:10px;color:#8b7a66;display:block;margin-top:2px}
      .rf-ticket-stub{font-size:12px;color:#6b5843;text-align:right;line-height:1.8}
      .rf-actions{display:flex;justify-content:center;gap:10px;margin-top:18px}
      .rf-actions button{padding:10px 22px;border-radius:999px;font-family:inherit;font-size:13px;cursor:pointer}
      .rf-cancel{border:1px dashed rgba(230,200,150,.55);background:transparent;color:#f1dfc0}
      .rf-go{border:none;background:#d9b87d;color:#2c241c}
      .rf-flying{font-size:13px;color:#f1dfc0;margin-top:16px;line-height:1.7}
      .rf-bar{height:4px;border-radius:99px;background:rgba(255,255,255,.18);margin-top:12px;overflow:hidden}
      .rf-bar i{display:block;height:100%;width:0;background:#e4c48d;border-radius:99px;animation:rfFly 1.7s ease forwards}
      @keyframes rfFly{to{width:100%}}

      #resort-map{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;
        padding:2vh 2vw;background:radial-gradient(circle at 50% 45%,#2d2824 0%,#171411 80%);
        backdrop-filter:blur(4px);font-family:inherit}
      .rm-map{position:relative;width:min(1344px,96vw,calc(92vh * 16 / 9));aspect-ratio:16/9;
        background:url('${OVERVIEW}') center/contain no-repeat;border-radius:18px;overflow:hidden;
        box-shadow:0 26px 80px rgba(0,0,0,.65)}
      .rm-map::after{content:"";position:absolute;inset:0;pointer-events:none;
        background:linear-gradient(180deg,rgba(16,12,10,.55),transparent 20%,transparent 76%,rgba(16,12,10,.55))}
      .rm-head{position:absolute;left:0;right:0;top:0;z-index:4;display:flex;align-items:center;justify-content:space-between;
        gap:10px;padding:clamp(10px,1.7vh,16px) clamp(14px,2vw,22px);pointer-events:none}
      .rm-head > *{pointer-events:auto}
      .rm-title{font-size:clamp(16px,2.6vh,24px);font-weight:700;letter-spacing:.08em;color:#fff3dd;
        text-shadow:0 2px 10px rgba(0,0,0,.6)}
      .rm-sub{font-size:clamp(10px,1.4vh,12px);color:rgba(255,243,221,.78);margin-top:2px}
      .rm-tools{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}
      .rm-btn{padding:7px 13px;border-radius:999px;border:1px solid rgba(255,230,190,.35);
        background:rgba(28,23,20,.62);color:#f7e8ce;font-family:inherit;font-size:12px;cursor:pointer;
        backdrop-filter:blur(6px);white-space:nowrap}
      .rm-btn:hover{background:rgba(52,42,32,.8)}
      .rm-hots{position:absolute;inset:0;z-index:3}
      .rm-hot{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;gap:5px;
        padding:4px 8px;border-radius:999px;border:1px solid rgba(255,240,210,.4);
        background:rgba(30,24,20,.68);color:#fff1d8;font-family:inherit;font-size:clamp(10px,1.4vh,12px);
        cursor:pointer;backdrop-filter:blur(4px);white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.35)}
      .rm-hot b{width:17px;height:17px;border-radius:50%;display:flex;align-items:center;justify-content:center;
        background:#c79d62;color:#2a2118;font-size:10px;font-weight:700;flex:0 0 auto}
      .rm-hot.layer-mid b{background:#9a8fb0}
      .rm-hot.layer-peak b{background:#7f9aae}
      .rm-hot.sel{background:rgba(150,112,66,.94);border-color:#ffe6b8;color:#fff}
      .rm-hot.locked{opacity:.68}
      .rm-info{position:absolute;left:3%;bottom:4%;z-index:5;width:min(360px,48%);max-height:62vh;overflow:auto;
        padding:14px 16px;border-radius:16px;border:1px solid rgba(240,210,160,.4);
        background:rgba(26,21,18,.86);backdrop-filter:blur(10px);color:#f4e8d7;
        box-shadow:0 16px 44px rgba(0,0,0,.5)}
      .rm-info h3{font-size:clamp(14px,2vh,18px);margin:0 0 6px;color:#ffe8c2}
      .rm-info .rm-layer{font-size:10px;letter-spacing:.12em;color:#d3ae76}
      .rm-info p{font-size:12px;line-height:1.65;color:rgba(244,232,215,.82);margin:7px 0}
      .rm-meta{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;font-size:11px;color:rgba(244,232,215,.86);margin-top:8px}
      .rm-meta span:nth-child(odd){color:rgba(244,232,215,.55)}
      .rm-go{margin-top:11px;width:100%;padding:9px 14px;border:none;border-radius:999px;
        background:#c79d62;color:#2a2118;font-family:inherit;font-size:13px;cursor:pointer}
      .rm-go:disabled{opacity:.48;cursor:not-allowed}
      .rm-note{font-size:11px;color:#e9b78f;margin-top:7px;line-height:1.55}
      .rm-hint{position:absolute;left:50%;bottom:5%;transform:translateX(-50%);z-index:2;
        padding:7px 16px;border-radius:999px;background:rgba(25,20,17,.7);color:#f3e4cc;
        font-size:12px;backdrop-filter:blur(4px);white-space:nowrap}
      .rm-sheet{position:absolute;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;
        padding:16px;background:rgba(15,12,10,.72);backdrop-filter:blur(5px)}
      .rm-sheet-panel{width:min(760px,92%);max-height:88%;overflow:auto;background:#fffaf1;color:#3a322c;
        border-radius:18px;padding:18px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
      .rm-sheet-title{font-size:18px;font-weight:700;text-align:center;color:#6c4e28}
      .rm-props{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px;margin-top:14px}
      .rm-prop{text-align:center;padding:10px;border:1px solid rgba(190,170,140,.4);border-radius:12px;background:#fffdf8;
        font-family:inherit;color:#3a322c;cursor:pointer;transition:transform .12s ease,background .12s ease}
      .rm-prop:hover{background:#fff3e2}
      .rm-prop:active{transform:scale(.96)}
      .rm-prop-pic{position:relative;width:100%;aspect-ratio:1/1;margin-bottom:5px;
        background:url('${PROPS_SPRITE}') 0 0/500% 100% no-repeat}
      .rm-prop-name{font-size:12px;line-height:1.4}
      .rm-prop-count{font-size:11px;color:#b08e54;margin-top:3px}
      .rm-records{display:flex;flex-direction:column;gap:8px;margin-top:12px}
      .rm-record{display:flex;justify-content:space-between;gap:12px;padding:9px 12px;border-radius:10px;
        background:rgba(190,170,140,.12);font-size:12px;line-height:1.5}
      .rm-empty{text-align:center;color:#8b7f6f;font-size:12px;padding:24px 0}
      #resort-prop-view{position:fixed;inset:0;z-index:2100;display:flex;align-items:center;justify-content:center;
        padding:16px;background:rgba(12,10,8,.84);backdrop-filter:blur(7px)}
      .rp-card{width:min(500px,92vw);max-height:92vh;overflow:auto;background:linear-gradient(180deg,#fffaf0,#f6ead2);
        border:1px solid rgba(214,176,104,.7);border-radius:22px;padding:20px;text-align:center;color:#3a322c;
        box-shadow:0 28px 80px rgba(0,0,0,.6)}
      .rp-kicker{font-size:11px;letter-spacing:.2em;color:#b08e54}
      .rp-name{font-size:21px;font-weight:700;margin-top:4px;color:#6c4e28}
      .rp-pic{width:min(380px,76vw);aspect-ratio:1/1;margin:14px auto 8px;background-repeat:no-repeat;
        filter:drop-shadow(0 12px 22px rgba(80,55,25,.28))}
      .rp-count{font-size:13px;color:#8b6a3e}
      .rp-desc{font-size:12px;color:#8b7f6f;margin-top:6px;line-height:1.7}
      .rp-close{display:block;margin:14px auto 0;padding:8px 22px;border-radius:999px;border:1px dashed #b08e54;
        background:#fffaf1;color:#7a5a2f;font-family:inherit;font-size:12px;cursor:pointer}
      .rm-sheet-close{display:block;margin:14px auto 0;padding:8px 20px;border-radius:999px;border:1px dashed #b08e54;
        background:#fffaf1;color:#7a5a2f;font-family:inherit;font-size:12px;cursor:pointer}
      @media (max-height:540px){
        .rm-info{padding:10px 12px;width:min(320px,48%)}.rm-info p{font-size:11px;margin:4px 0}
        .rm-meta{font-size:10px;margin-top:5px}.rm-go{padding:6px 10px;font-size:12px;margin-top:7px}
        .rm-hot{padding:3px 6px;font-size:10px}.rm-hot b{width:14px;height:14px;font-size:9px}
        .rm-btn{padding:5px 9px;font-size:11px}
      }
      @media (max-width:700px){
        .rm-info{width:min(300px,64%)}.rm-tools{gap:5px}.rm-btn{font-size:10px;padding:5px 8px}
        .rm-hot span{max-width:72px;overflow:hidden;text-overflow:ellipsis}
      }
    `;
    document.head.appendChild(st);
  }

  function propStyle(key) {
    const p = PROPS[key];
    if (!p) return "";
    return "background-position:" + ((p.col / 4) * 100) + "% 0%;background-size:500% 100%;";
  }

  /* ---------- 飞机抵达 / 返程 ---------- */
  const AIRPORT_BG = "assets/loc/airport_hall.webp?v=139";
  const CABIN_BG = "assets/loc/cabin.webp?v=139";
  const TICKET_IMG = "assets/loc/flight_ticket.webp?v=139";
  let flight = null;
  function closeFlight() { if (flight) flight.hidden = true; }
  function openFlight(direction) {
    if (!flight) {
      flight = document.createElement("div");
      flight.id = "resort-flight";
      document.body.appendChild(flight);
    }
    const toResort = direction !== "back";
    const from = toResort ? "空城" : "第零海岸";
    const to = toResort ? "第零海岸" : "空城";
    flight.innerHTML =
      '<div class="rf-bg" style="background-image:url(\'' + (toResort ? AIRPORT_BG : CABIN_BG) + '\')"></div>' +
      '<div class="rf-panel rf-board">' +
        '<div class="rf-kicker">' + (toResort ? "KONGCITY INTERNATIONAL AIRPORT" : "ZEROTH COAST AIR") + "</div>" +
        '<div class="rf-title">' + (toResort ? "空城国际机场 · 等候厅" : "返程航班") + "</div>" +
        '<div class="rf-sub">' + (toResort ? "登机口 A1 · 头等舱 · 前往第零海岸" : "第零海岸 → 空城") + "</div>" +
        (toResort
          ? '<img class="rf-ticket-img" src="' + TICKET_IMG + '" alt="登机牌">'
          : '<div class="rf-route"><b>' + from + '</b><span>✈</span><b>' + to + "</b></div>") +
        '<div class="rf-actions"><button class="rf-cancel" type="button">' + (toResort ? "先不去了" : "先不回去了") + "</button>" +
          '<button class="rf-go" type="button">' + (toResort ? "登机出发" : "登机返程") + "</button></div>" +
      "</div>";
    flight.querySelector(".rf-cancel").onclick = closeFlight;
    flight.querySelector(".rf-go").onclick = () => {
      flight.innerHTML =
        '<div class="rf-bg" style="background-image:url(\'' + CABIN_BG + '\')"></div>' +
        '<div class="rf-panel"><div class="rf-kicker">IN FLIGHT</div>' +
        '<div class="rf-title">飞机已经起飞</div>' +
        '<div class="rf-flying">正在穿过云层，前往' + to + "……</div>" +
        '<div class="rf-bar"><i></i></div></div>';
      setTimeout(() => {
        closeFlight();
        if (toResort) arrivalAtResort();
        else returnToCity();
      }, 1800);
    };
    flight.hidden = false;
  }

  function arrivalAtResort() {
    state.inResort = true;
    save();
    const cmap = document.getElementById("map");
    if (cmap) cmap.hidden = true;
    if (window.BOX_RESORT_GO) window.BOX_RESORT_GO("resort_salon");
    window.BOX_WALLET && window.BOX_WALLET.notify("飞机已降落 · 欢迎来到第零海岸", 2600, "good");
    setTimeout(() => openResortMap(), 260);
  }
  function returnToCity() {
    state.inResort = false;
    save();
    const rmap = document.getElementById("resort-map");
    if (rmap) rmap.hidden = true;
    if (window.BOX_RESORT_GO) window.BOX_RESORT_GO("home");
    window.BOX_WALLET && window.BOX_WALLET.notify("已返回空城", 2200, "good");
  }

  /* ---------- 地图入口（城市地图） ---------- */
  function injectMapEntry(box) {
    if (!box || state.inResort) return;
    if (box.querySelector("#resort-flight-entry")) return;
    const b = document.createElement("button");
    b.id = "resort-flight-entry";
    b.type = "button";
    b.textContent = "✈ 乘机前往第零海岸";
    b.onclick = (e) => { e.stopPropagation(); openFlight("to"); };
    box.appendChild(b);
  }

  /* ---------- 度假村地图 ---------- */
  let rmapEl = null, selectedVenue = null;
  function venueById(id) { return VENUES.find((v) => v.id === id); }
  function canAccess(v) {
    if (v.price <= 0) return true;
    const bound = !!(window.BOX_WALLET && window.BOX_WALLET.state.zuoCardBound);
    const balance = window.BOX_WALLET ? window.BOX_WALLET.getBalance() : 0;
    return bound || balance >= v.price;
  }
  function isOpenNow(v) { return v.periods.includes(periodNow()); }

  function openResortMap() {
    if (!rmapEl) {
      rmapEl = document.createElement("div");
      rmapEl.id = "resort-map";
      document.body.appendChild(rmapEl);
    }
    rmapEl.hidden = false;
    renderResortMap();
  }
  function closeResortMap() { if (rmapEl) rmapEl.hidden = true; }

  function renderResortMap() {
    if (!rmapEl) return;
    const selected = selectedVenue;
    const hotHtml = VENUES.map((v) => {
      const open = isOpenNow(v), access = canAccess(v);
      return '<button class="rm-hot layer-' + v.layer + (selected === v.id ? " sel" : "") + (!open || !access ? " locked" : "") +
        '" type="button" data-venue="' + v.id + '" style="left:' + v.x + '%;top:' + v.y + '%;">' +
        "<b>" + (VENUES.indexOf(v) + 1) + "</b><span>" + v.name + "</span></button>";
    }).join("");
    let infoHtml = '<div class="rm-hint">点击地图上的地点，查看开放时段与预约</div>';
    if (selected) {
      const v = venueById(selected);
      if (v) {
        const open = isOpenNow(v), access = canAccess(v);
        const bound = !!(window.BOX_WALLET && window.BOX_WALLET.state.zuoCardBound);
        let note = "";
        if (!open) note = "当前时段未开放，开放时段：" + periodText(v.periods);
        else if (!access) note = "需要绑定左见亲属卡（VIP 金卡），或零花钱达到 " + window.BOX_WALLET.fmt(v.price);
        const priceText = v.price > 0 ? window.BOX_WALLET.fmt(v.price) : "免费";
        infoHtml =
          '<div class="rm-info"><div class="rm-layer">' + LAYERS[v.layer] + "</div>" +
          "<h3>" + v.name + "</h3><p>" + v.desc + "</p>" +
          '<div class="rm-meta"><span>开放时段</span><span>' + periodText(v.periods) + "</span>" +
          "<span>适合角色</span><span>" + v.chars.join(" / ") + "</span>" +
          "<span>预约价格</span><span>" + priceText + "</span>" +
          "<span>纪念品</span><span>" + (v.prop ? PROPS[v.prop].name : "留念记录") + "</span>" +
          "<span>通行权限</span><span>" + (v.price <= 0 ? "所有访客" : bound ? "VIP 金卡可用" : "零花钱足够即可") + "</span></div>" +
          '<button class="rm-go" type="button"' + (open && access ? "" : " disabled") + ">" +
            (!open ? "当前未开放" : !access ? "需要 VIP 金卡" : (v.price > 0 ? "预约并前往 · " + priceText : "前往")) +
          "</button>" +
          (note ? '<div class="rm-note">' + note + "</div>" : "") +
          "</div>";
      }
    }
    rmapEl.innerHTML =
      '<div class="rm-map">' +
        '<div class="rm-head"><div><div class="rm-title">第零海岸</div>' +
          '<div class="rm-sub">' + LAYERS.coast + " · " + LAYERS.mid + " · " + LAYERS.peak + " · 现在" + PERIODS[periodNow()] + "</div></div>" +
          '<div class="rm-tools"><button class="rm-btn" type="button" data-act="props">纪念品</button>' +
          '<button class="rm-btn" type="button" data-act="records">来访记录</button>' +
          '<button class="rm-btn" type="button" data-act="back">乘机返回空城</button>' +
          '<button class="rm-btn" type="button" data-act="close">收起</button></div></div>' +
        '<div class="rm-hots">' + hotHtml + "</div>" + infoHtml +
        '<div class="rm-sheet" hidden></div>' +
      "</div>";
    rmapEl.querySelectorAll(".rm-hot").forEach((btn) => {
      btn.onclick = () => { selectedVenue = btn.dataset.venue; renderResortMap(); };
    });
    const go = rmapEl.querySelector(".rm-go");
    if (go) go.onclick = async () => {
      const v = venueById(selectedVenue);
      if (!v || !isOpenNow(v) || !canAccess(v)) return;
      if (v.price > 0) {
        if (!window.BOX_WALLET) return;
        const ok = await window.BOX_WALLET.pay(v.price, "第零海岸·" + v.name);
        if (!ok) return;
      }
      recordVisit(v);
      closeResortMap();
      if (window.BOX_RESORT_GO) window.BOX_RESORT_GO(v.loc);
    };
    rmapEl.querySelectorAll(".rm-btn").forEach((btn) => {
      btn.onclick = () => {
        const act = btn.dataset.act;
        if (act === "close") closeResortMap();
        else if (act === "back") openFlight("back");
        else if (act === "props") openSheet("props");
        else if (act === "records") openSheet("records");
      };
    });
  }

  function recordVisit(v) {
    const prop = v.prop;
    if (prop) state.props[prop] = (Number(state.props[prop]) || 0) + 1;
    state.visits.push({ venue: v.id, name: v.name, t: nowText(), who: charName(), prop: prop || "", price: v.price });
    if (state.visits.length > 100) state.visits = state.visits.slice(-100);
    save();
    if (prop && window.BOX_WALLET) {
      window.BOX_WALLET.notify("已留下纪念：" + PROPS[prop].name + "\n已收进第零海岸纪念品。", 2800, "good");
    }
  }

  function openSheet(kind) {
    if (!rmapEl) return;
    const sheet = rmapEl.querySelector(".rm-sheet");
    if (!sheet) return;
    let body = "";
    if (kind === "props") {
      const keys = Object.keys(PROPS).filter((k) => (Number(state.props[k]) || 0) > 0);
      body = keys.length
        ? '<div class="rm-props">' + keys.map((k) =>
            '<button class="rm-prop" type="button" data-prop="' + k + '"><div class="rm-prop-pic" style="' + propStyle(k) + '"></div>' +
            '<div class="rm-prop-name">' + PROPS[k].name + '</div><div class="rm-prop-count">×' + state.props[k] + "</div></button>"
          ).join("") + "</div>"
        : '<div class="rm-empty">还没有纪念品。完成一次场地体验就会留下专属纪念。</div>';
      sheet.innerHTML = '<div class="rm-sheet-panel"><div class="rm-sheet-title">纪念品</div>' + body +
        '<button class="rm-sheet-close" type="button">收起</button></div>';
    } else {
      const rows = state.visits.slice().reverse().map((it) =>
        '<div class="rm-record"><span>' + (it.name || it.venue) + "</span>" +
        "<span>" + it.t + (it.who ? " · " + it.who : "") + (it.prop ? " · 纪念：" + (PROPS[it.prop] ? PROPS[it.prop].name : "") : "") + "</span></div>"
      ).join("");
      body = rows ? '<div class="rm-records">' + rows + "</div>" : '<div class="rm-empty">还没有来访记录。</div>';
      sheet.innerHTML = '<div class="rm-sheet-panel"><div class="rm-sheet-title">来访记录</div>' + body +
        '<button class="rm-sheet-close" type="button">收起</button></div>';
    }
    sheet.hidden = false;
    const close = sheet.querySelector(".rm-sheet-close");
    if (close) close.onclick = () => { sheet.hidden = true; };
    sheet.onclick = (e) => { if (e.target === sheet) sheet.hidden = true; };
    if (kind === "props") {
      sheet.querySelectorAll(".rm-prop").forEach((btn) => {
        btn.onclick = (e) => { e.stopPropagation(); openPropView(btn.dataset.prop); };
      });
    }
  }

  let propView = null;
  function openPropView(key) {
    const p = PROPS[key];
    if (!p) return;
    if (!propView) {
      propView = document.createElement("div");
      propView.id = "resort-prop-view";
      document.body.appendChild(propView);
      propView.addEventListener("click", (e) => { if (e.target === propView) propView.hidden = true; });
    }
    const count = Number(state.props[key]) || 0;
    propView.innerHTML =
      '<div class="rp-card"><div class="rp-kicker">第零海岸 · 纪念品</div>' +
        '<div class="rp-name">' + p.name + "</div>" +
        '<div class="rp-pic" style="' + propStyle(key) + '"></div>' +
        '<div class="rp-count">已收藏 ×' + count + "</div>" +
        '<div class="rp-desc">完成对应场地体验后留下的专属纪念。</div>' +
        '<button class="rp-close" type="button">收起</button></div>';
    propView.querySelector(".rp-close").onclick = () => { propView.hidden = true; };
    propView.hidden = false;
  }

  function init() {
    injectStyle();
  }

  window.BOX_RESORT = { isActive, injectMapEntry, openMap: openResortMap, flight: openFlight };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
