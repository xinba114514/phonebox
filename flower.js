/* 空盒子 · 花店与家里的花（独立模块） */
(() => {
  "use strict";

  const KEY = "box_home_flowers_v1";
  const SHEET = "assets/loc/flower_shelf.webp?v=121";
  const COLS = 5, ROWS = 2;

  const FLOWERS = [
    { id: "sunflower", name: "向日葵花束", price: 88, col: 0, row: 0 },
    { id: "pink_rose", name: "粉玫瑰花束", price: 128, col: 1, row: 0 },
    { id: "red_rose", name: "红玫瑰花束", price: 168, col: 2, row: 0 },
    { id: "lily", name: "白百合花束", price: 118, col: 3, row: 0 },
    { id: "tulip", name: "郁金香花束", price: 108, col: 4, row: 0 },
    { id: "hydrangea", name: "蓝绣球花", price: 128, col: 0, row: 1 },
    { id: "balloon_flower", name: "紫桔梗花束", price: 98, col: 1, row: 1 },
    { id: "lavender", name: "薰衣草洋甘菊", price: 88, col: 2, row: 1 },
    { id: "lily_valley", name: "铃兰花束", price: 138, col: 3, row: 1 },
    { id: "dried", name: "复古干花束", price: 78, col: 4, row: 1 },
  ];
  const CHARS = {
    load: { name: "Load", avatar: "assets/load/front/normal.webp" },
    zuo: { name: "左见", avatar: "assets/zuo/front/xf_normal.webp" },
    lc: { name: "林创", avatar: "assets/lc/uniform/normal.webp" },
  };

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "null");
      return s && Array.isArray(s.items) ? s : { v: 1, items: [] };
    } catch (e) { return { v: 1, items: [] }; }
  }
  let state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function byId(id) { return FLOWERS.find((f) => f.id === id); }
  function sp(item) {
    const x = (item.col / (COLS - 1)) * 100;
    const y = (item.row / (ROWS - 1)) * 100;
    return "background-image:url('" + SHEET + "');background-position:" + x + "% " + y + "%;background-size:500% 200%;";
  }
  function notify(msg, ms, cls) {
    if (window.BOX_WALLET && window.BOX_WALLET.notify) window.BOX_WALLET.notify(msg, ms, cls);
    else {
      const t = document.createElement("div");
      t.textContent = msg;
      t.style.cssText = "position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:400;background:#fffaf1;padding:10px 16px;border-radius:14px;box-shadow:0 10px 30px rgba(40,30,20,.28);font-size:14px;color:#3a322c;white-space:pre-line;text-align:center";
      document.body.appendChild(t);
      setTimeout(() => t.remove(), ms || 2400);
    }
  }

  function injectStyle() {
    if (document.getElementById("flower-style")) return;
    const st = document.createElement("style");
    st.id = "flower-style";
    st.textContent = `
      #btn-flower-shop span{font-size:13px}
      #flower-shop{position:fixed;inset:0;z-index:161;display:flex;align-items:center;justify-content:center;
        padding:clamp(12px,2.4vh,26px);background:rgba(24,18,12,.72);backdrop-filter:blur(5px)}
      .fl-panel{width:min(1040px,94vw);max-height:92vh;display:flex;flex-direction:column;
        background:#fffaf1;border:1px solid rgba(190,170,140,.6);border-radius:clamp(16px,2.4vh,26px);
        box-shadow:0 26px 70px rgba(0,0,0,.55);overflow:hidden;transform:rotate(-.15deg)}
      .fl-head{display:flex;align-items:center;justify-content:space-between;gap:12px;
        padding:clamp(12px,2vh,20px) clamp(16px,2.4vw,28px);
        background:linear-gradient(180deg,#fffdf8,#f7efe1);border-bottom:1px solid rgba(190,170,140,.35)}
      .fl-title{font-size:clamp(18px,2.8vh,26px);font-weight:700;letter-spacing:.06em;color:#3a322c}
      .fl-sub{font-size:clamp(11px,1.5vh,13px);color:#8b7f6f;margin-top:3px}
      .fl-head-right{display:flex;align-items:center;gap:12px;flex:0 0 auto}
      .fl-wallet{font-size:clamp(12px,1.6vh,14px);color:#8b7f6f;white-space:nowrap}
      .fl-wallet b{color:#b08e54;font-size:1.1em}
      .fl-close{padding:clamp(7px,1.2vh,10px) clamp(16px,2vw,24px);border:1px dashed rgba(176,142,84,.6);
        border-radius:999px;background:#fffaf1;color:#3a322c;font-family:inherit;
        font-size:clamp(12px,1.6vh,14px);cursor:pointer}
      .fl-body{flex:1;min-height:0;overflow-y:auto;padding:clamp(12px,2vh,20px) clamp(14px,2.2vw,26px) clamp(18px,2.4vh,26px);
        background:repeating-linear-gradient(0deg, rgba(120,100,80,.045) 0 1px, transparent 1px 44px),linear-gradient(180deg,#fffaf1,#f7eedf)}
      .fl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(118px,18vh,170px),1fr));
        gap:clamp(10px,1.6vh,16px)}
      .fl-item{display:flex;flex-direction:column;align-items:center;gap:6px;padding:clamp(8px,1.3vh,13px) clamp(6px,1vw,10px);
        border:1px solid rgba(190,170,140,.45);border-radius:clamp(12px,1.8vh,18px);
        background:linear-gradient(180deg,#fffdf9,#fbf4e8);color:#3a322c;cursor:pointer;font-family:inherit;
        box-shadow:0 6px 14px rgba(90,70,40,.08);transition:transform .12s ease,background .12s ease}
      .fl-item:active{transform:scale(.95);background:#fff3e2}
      .fl-pic{position:relative;width:100%;aspect-ratio:1/1;border-radius:clamp(8px,1.2vh,12px);
        background:radial-gradient(circle at 50% 45%, #fffdf7 0%, #f6eddf 100%);overflow:hidden}
      .fl-pic i{position:absolute;inset:4%;background-repeat:no-repeat;filter:drop-shadow(0 5px 5px rgba(80,60,35,.18))}
      .fl-name{font-size:clamp(12px,1.7vh,15px);line-height:1.2;text-align:center}
      .fl-price{font-size:12px;color:#b08e54;font-variant-numeric:tabular-nums}
      .fl-gift{position:fixed;inset:0;z-index:192;display:flex;align-items:center;justify-content:center;
        padding:16px;background:rgba(20,15,10,.72);backdrop-filter:blur(5px)}
      .fl-gift-panel{width:min(520px,92vw);background:#fffaf1;border:1px solid rgba(190,170,140,.6);
        border-radius:22px;padding:20px;box-shadow:0 24px 64px rgba(0,0,0,.5);text-align:center;color:#3a322c}
      .fl-gift-self{margin-top:10px;width:100%;padding:9px 14px;border:1px dashed rgba(176,142,84,.6);
        border-radius:999px;background:#fffaf1;color:#7a5a2f;font-family:inherit;font-size:13px;cursor:pointer}
      .fl-gift-self:active{transform:scale(.98);background:#fff3e2}
      .fl-gift-title{font-size:19px;font-weight:700}
      .fl-gift-sub{font-size:12px;color:#8b7f6f;margin-top:5px;line-height:1.6}
      .fl-gift-list{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:16px}
      .fl-gift-one{padding:10px 6px;border:1px solid rgba(190,170,140,.45);border-radius:14px;
        background:#fffdf8;color:#3a322c;font-family:inherit;font-size:13px;cursor:pointer;
        display:flex;flex-direction:column;align-items:center;gap:6px}
      .fl-gift-one img{width:52px;height:52px;border-radius:50%;object-fit:cover;object-position:50% 28%;
        background:#f0e5d3;border:1px solid rgba(190,170,140,.35)}
      .fl-gift-one:active{transform:scale(.96);background:#fff3e2}
      #home-flowers{position:absolute;left:30%;top:21%;width:25%;height:32%;z-index:1;pointer-events:none;
        display:flex;align-items:flex-end;justify-content:center;gap:0}
      #home-flowers[hidden]{display:none}
      .hf-b{width:42%;aspect-ratio:1/1;background-repeat:no-repeat;flex:0 0 auto;
        filter:drop-shadow(0 4px 5px rgba(60,40,20,.28));margin-left:-8%}
      .hf-b:first-child{margin-left:0}
      @media (max-height:520px){
        .fl-head{padding:8px 14px}.fl-title{font-size:16px}.fl-sub{display:none}
        .fl-body{padding:8px 12px 12px}.fl-grid{grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}
        .fl-item{padding:6px 5px;gap:3px}.fl-name{font-size:11px}.fl-price{font-size:10px}
        .fl-gift-panel{padding:14px;border-radius:16px}.fl-gift-list{gap:7px}.fl-gift-one img{width:42px;height:42px}
      }
    `;
    document.head.appendChild(st);
  }

  let shop = null, gift = null;
  function closeShop() { if (shop) shop.hidden = true; }
  function updateWalletLabel() {
    const b = shop && shop.querySelector(".fl-wallet b");
    if (b && window.BOX_WALLET) b.textContent = window.BOX_WALLET.fmt(window.BOX_WALLET.getBalance());
  }
  function openShop() {
    if (!shop) {
      shop = document.createElement("div");
      shop.id = "flower-shop";
      document.body.appendChild(shop);
      shop.addEventListener("click", (e) => { if (e.target === shop) closeShop(); });
    }
    const cards = FLOWERS.map((f) => {
      return '<button class="fl-item" type="button" data-fid="' + f.id + '">' +
        '<span class="fl-pic"><i style="' + sp(f) + '"></i></span>' +
        '<span class="fl-name">' + f.name + "</span>" +
        '<span class="fl-price">¥' + f.price + "</span>" +
        "</button>";
    }).join("");
    const bal = window.BOX_WALLET ? window.BOX_WALLET.fmt(window.BOX_WALLET.getBalance()) : "";
    shop.innerHTML =
      '<div class="fl-panel">' +
        '<div class="fl-head"><div><div class="fl-title">花店 · 鲜花货架</div>' +
          '<div class="fl-sub">挑一束花，送给在意的人</div></div>' +
          '<div class="fl-head-right"><div class="fl-wallet">零花钱 <b>' + bal + '</b></div>' +
          '<button class="fl-close" type="button">收起</button></div></div>' +
        '<div class="fl-body"><div class="fl-grid">' + cards + "</div></div>" +
      "</div>";
    shop.querySelector(".fl-close").onclick = closeShop;
    shop.querySelectorAll(".fl-item").forEach((btn) => {
      btn.onclick = async (e) => {
        e.stopPropagation();
        const f = byId(btn.dataset.fid);
        if (!f) return;
        if (window.BOX_WALLET && !(await window.BOX_WALLET.pay(f.price, "花店·" + f.name))) return;
        openGift(f);
      };
    });
    shop.hidden = false;
  }

  function openGift(f) {
    if (!gift) {
      gift = document.createElement("div");
      gift.id = "flower-gift";
      gift.className = "fl-gift";
      document.body.appendChild(gift);
    }
    gift.innerHTML =
      '<div class="fl-gift-panel"><div class="fl-gift-title">把「' + f.name + '」送给谁？</div>' +
        '<div class="fl-gift-sub">送给角色会由对方收下；也可以自己留着摆在家里。</div>' +
        '<div class="fl-gift-list">' +
          Object.keys(CHARS).map((id) => '<button class="fl-gift-one" type="button" data-who="' + id + '">' +
            '<img src="' + CHARS[id].avatar + '" alt=""><span>' + CHARS[id].name + "</span></button>").join("") +
        "</div>" +
        '<button class="fl-gift-self" type="button" data-who="self">自己留着</button>' +
      "</div>";
    gift.querySelectorAll(".fl-gift-one, .fl-gift-self").forEach((btn) => {
      btn.onclick = () => {
        const who = btn.dataset.who;
        state.items.push({ id: f.id, name: f.name, who, at: Date.now() });
        if (state.items.length > 30) state.items = state.items.slice(-30);
        save();
        gift.hidden = true;
        closeShop();
        const msg = who === "self"
          ? "把「" + f.name + "」留在了家里。\n已经摆在客厅里。"
          : CHARS[who].name + " 收下了「" + f.name + "」\n已经摆在客厅里。";
        notify(msg, 3200, "good");
        renderHomeFlowers();
      };
    });
    gift.hidden = false;
  }

  function renderHomeFlowers() {
    const box = document.getElementById("home-flowers");
    if (!box) return;
    const recent = state.items.slice(-3);
    box.innerHTML = recent.map((it) => {
      const f = byId(it.id);
      if (!f) return "";
      return '<span class="hf-b" style="' + sp(f) + '"></span>';
    }).join("");
    const loc = (document.getElementById("hud-loc") || {}).textContent || "";
    const kitchen = ((document.querySelector("#btn-kitchen span") || {}).textContent || "") === "回";
    const atHome = loc.indexOf("家") >= 0 && !kitchen;
    box.hidden = !(atHome && recent.length > 0);
  }

  function ensureButton() {
    if (document.getElementById("btn-flower-shop")) return;
    const side = document.getElementById("side-tools");
    if (!side) return;
    const b = document.createElement("button");
    b.id = "btn-flower-shop";
    b.type = "button";
    b.title = "花店";
    b.hidden = true;
    b.innerHTML = "<span>花</span>";
    b.addEventListener("click", (e) => { e.stopPropagation(); openShop(); });
    side.appendChild(b);
  }
  function sync() {
    ensureButton();
    const loc = (document.getElementById("hud-loc") || {}).textContent || "";
    const b = document.getElementById("btn-flower-shop");
    if (b) b.hidden = loc.indexOf("花店") < 0;
    renderHomeFlowers();
  }

  function init() {
    injectStyle();
    ensureButton();
    const photo = document.getElementById("photo");
    if (photo && !document.getElementById("home-flowers")) {
      const box = document.createElement("div");
      box.id = "home-flowers";
      box.hidden = true;
      photo.appendChild(box);
    }
    sync();
    setInterval(sync, 600);
  }

  window.BOX_FLOWERS = {
    open: openShop,
    flowers: FLOWERS,
    get items() { return state.items.slice(); },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
