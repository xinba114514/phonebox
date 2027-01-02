/* 空盒子 · 生鲜超市（食材购买） */
(() => {
  "use strict";

  const PRODUCE_BG = "assets/loc/freshmart_produce.webp?v=127";
  const COLS = 6, ROWS = 5;

  function injectStyle() {
    if (document.getElementById("grocery-style")) return;
    const st = document.createElement("style");
    st.id = "grocery-style";
    st.textContent = `
      #btn-grocery span{font-size:13px}
      #grocery-shop{position:fixed;inset:0;z-index:162;display:flex;align-items:center;justify-content:center;
        padding:clamp(12px,2.4vh,26px);
        background:linear-gradient(rgba(18,14,10,.5),rgba(18,14,10,.72)),url('${PRODUCE_BG}') center/cover no-repeat;
        backdrop-filter:blur(3px)}
      .gr-panel{width:min(1080px,94vw);max-height:92vh;display:flex;flex-direction:column;
        background:rgba(255,250,241,.95);border:1px solid rgba(190,170,140,.6);
        border-radius:clamp(16px,2.4vh,26px);box-shadow:0 26px 70px rgba(0,0,0,.55);overflow:hidden}
      .gr-head{display:flex;align-items:center;justify-content:space-between;gap:12px;
        padding:clamp(12px,2vh,20px) clamp(16px,2.4vw,28px);
        background:linear-gradient(180deg,rgba(255,253,248,.97),rgba(247,239,225,.94));
        border-bottom:1px solid rgba(190,170,140,.35)}
      .gr-title{font-size:clamp(18px,2.8vh,26px);font-weight:700;letter-spacing:.06em;color:#3a322c}
      .gr-sub{font-size:clamp(11px,1.5vh,13px);color:#8b7f6f;margin-top:3px}
      .gr-head-right{display:flex;align-items:center;gap:12px;flex:0 0 auto}
      .gr-wallet{font-size:clamp(12px,1.6vh,14px);color:#8b7f6f;white-space:nowrap}
      .gr-wallet b{color:#b08e54;font-size:1.1em}
      .gr-close{padding:clamp(7px,1.2vh,10px) clamp(16px,2vw,24px);border:1px dashed rgba(176,142,84,.6);
        border-radius:999px;background:#fffaf1;color:#3a322c;font-family:inherit;
        font-size:clamp(12px,1.6vh,14px);cursor:pointer}
      .gr-body{flex:1;min-height:0;overflow-y:auto;padding:clamp(12px,2vh,20px) clamp(14px,2.2vw,26px) clamp(18px,2.4vh,24px);
        background:linear-gradient(180deg,rgba(255,250,241,.93),rgba(247,238,223,.92))}
      .gr-note{font-size:12px;color:#8b7f6f;margin-bottom:10px;text-align:center}
      .gr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(105px,16vh,150px),1fr));
        gap:clamp(9px,1.4vh,14px)}
      .gr-item{display:flex;flex-direction:column;align-items:center;gap:5px;padding:clamp(7px,1.1vh,12px) clamp(5px,.8vw,9px);
        border:1px solid rgba(190,170,140,.45);border-radius:clamp(11px,1.6vh,16px);
        background:linear-gradient(180deg,#fffdf9,#fbf4e8);color:#3a322c;cursor:pointer;font-family:inherit;
        box-shadow:0 6px 14px rgba(90,70,40,.08);transition:transform .12s ease,background .12s ease}
      .gr-item:active{transform:scale(.95);background:#fff3e2}
      .gr-pic{position:relative;width:100%;aspect-ratio:1/1;border-radius:clamp(8px,1.2vh,12px);
        background:radial-gradient(circle at 50% 45%,#fffdf7 0%,#f6eddf 100%);overflow:hidden}
      .gr-pic i{position:absolute;inset:5%;background-repeat:no-repeat;filter:drop-shadow(0 5px 5px rgba(80,60,35,.18))}
      .gr-name{font-size:clamp(12px,1.7vh,15px);line-height:1.2;text-align:center}
      .gr-price{font-size:12px;color:#b08e54;font-variant-numeric:tabular-nums}
      .gr-have{font-size:11px;color:#9a8f7f;min-height:1.4em}
      .gr-have b{color:#6f8f62}
      @media (max-height:520px){
        .gr-head{padding:8px 14px}.gr-title{font-size:16px}.gr-sub{display:none}
        .gr-body{padding:8px 12px 12px}.gr-grid{grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:7px}
        .gr-item{padding:5px 4px;gap:2px}.gr-name{font-size:11px}.gr-price,.gr-have{font-size:10px}
      }
    `;
    document.head.appendChild(st);
  }

  let shop = null;
  function closeShop() { if (shop) shop.hidden = true; }
  function sprite(item, i) {
    const x = ((i % COLS) / (COLS - 1)) * 100;
    const y = (Math.floor(i / COLS) / (ROWS - 1)) * 100;
    return "background-image:url('" + (window.BOX_FOOD.FRESH_SPRITE || "assets/food/fresh_ingredients.webp?v=127") +
      "');background-position:" + x.toFixed(4) + "% " + y.toFixed(4) + "%;background-size:" + (COLS * 100) + "% " + (ROWS * 100) + "%;";
  }
  function render() {
    if (!shop) return;
    const F = window.BOX_FOOD;
    if (!F || !F.INGREDIENTS) return;
    const oldBody = shop.querySelector(".gr-body");
    const top = oldBody ? oldBody.scrollTop : 0;
    const items = F.INGREDIENTS;
    const cards = items.map((it, i) => {
      const have = F.getCount(it.id);
      return '<button class="gr-item" type="button" data-ing="' + it.id + '">' +
        '<span class="gr-pic"><i style="' + sprite(it, i) + '"></i></span>' +
        '<span class="gr-name">' + it.name + "</span>" +
        '<span class="gr-price">¥' + it.price + "</span>" +
        '<span class="gr-have">' + (have > 0 ? "已有 <b>" + have + "</b>" : "还没有") + "</span>" +
        "</button>";
    }).join("");
    const bal = window.BOX_WALLET ? window.BOX_WALLET.fmt(window.BOX_WALLET.getBalance()) : "";
    shop.innerHTML =
      '<div class="gr-panel">' +
        '<div class="gr-head"><div><div class="gr-title">生鲜超市 · 果蔬区</div>' +
          '<div class="gr-sub">买好食材，回家就能下厨</div></div>' +
          '<div class="gr-head-right"><div class="gr-wallet">零花钱 <b>' + bal + '</b></div>' +
          '<button class="gr-close" type="button">收起</button></div></div>' +
        '<div class="gr-body"><div class="gr-note">点击食材购买一份；价格已经比普通商店稍高一点。</div>' +
          '<div class="gr-grid">' + cards + "</div></div>" +
      "</div>";
    shop.querySelector(".gr-close").onclick = closeShop;
    shop.querySelectorAll(".gr-item").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.dataset.ing;
        if (!window.BOX_FOOD.buyIngredient(id)) return;
        render();
        const b = shop.querySelector(".gr-body");
        if (b) b.scrollTop = top;
      };
    });
    const newBody = shop.querySelector(".gr-body");
    if (newBody) newBody.scrollTop = top;
  }
  function open() {
    if (!shop) {
      shop = document.createElement("div");
      shop.id = "grocery-shop";
      document.body.appendChild(shop);
      shop.addEventListener("click", (e) => { if (e.target === shop) closeShop(); });
      window.addEventListener("box-inventory-changed", () => {
        if (shop && !shop.hidden) {
          const b = shop.querySelector(".gr-body");
          const top = b ? b.scrollTop : 0;
          render();
          const nb = shop.querySelector(".gr-body");
          if (nb) nb.scrollTop = top;
        }
      });
    }
    render();
    shop.hidden = false;
  }
  function ensureButton() {
    if (document.getElementById("btn-grocery")) return;
    const side = document.getElementById("side-tools");
    if (!side) return;
    const b = document.createElement("button");
    b.id = "btn-grocery";
    b.type = "button";
    b.title = "生鲜超市";
    b.hidden = true;
    b.innerHTML = "<span>鲜</span>";
    b.addEventListener("click", (e) => { e.stopPropagation(); open(); });
    side.appendChild(b);
  }
  function sync() {
    ensureButton();
    const loc = (document.getElementById("hud-loc") || {}).textContent || "";
    const b = document.getElementById("btn-grocery");
    if (b) b.hidden = loc.indexOf("生鲜超市") < 0;
  }
  function init() {
    injectStyle();
    ensureButton();
    sync();
    setInterval(sync, 600);
  }
  window.BOX_GROCERY = { open };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
