/* 空盒子 · 厨房冰箱（所有食材库存展示） */
(() => {
  "use strict";

  const FRIDGE_IMG = "assets/loc/fridge_interior.webp?v=129";
  const COLS = 6, ROWS = 5;

  function injectStyle() {
    if (document.getElementById("fridge-style")) return;
    const st = document.createElement("style");
    st.id = "fridge-style";
    st.textContent = `
      #fridge-spot{position:absolute;left:30%;top:8%;width:17.5%;height:82%;z-index:4;
        border:none;background:transparent;cursor:pointer;border-radius:14px;padding:0}
      #fridge-spot[hidden]{display:none}
      #fridge-spot span{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);
        padding:4px 10px;border-radius:999px;background:rgba(255,250,241,.94);
        border:1px dashed rgba(176,142,84,.6);font-family:inherit;font-size:clamp(11px,1.5vh,13px);
        color:#6b5843;white-space:nowrap;box-shadow:0 4px 10px rgba(50,30,10,.18)}
      #fridge-spot:hover{box-shadow:0 0 0 2px rgba(255,255,255,.35)}
      #fridge{position:fixed;inset:0;z-index:165;display:flex;align-items:center;justify-content:center;
        padding:clamp(10px,2vh,24px);background:rgba(18,14,10,.7);backdrop-filter:blur(4px)}
      .fr-panel{position:relative;width:min(960px,94vw);max-height:92vh;border-radius:18px;overflow:hidden;
        box-shadow:0 26px 70px rgba(0,0,0,.6);background:#f4f7f8}
      .fr-img{display:block;width:100%;height:auto}
      .fr-grid{position:absolute;left:7.2%;right:7.2%;top:9%;height:55%;
        display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(4,1fr);gap:1%}
      .fr-item{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-height:0}
      .fr-pic{position:relative;width:min(76%,86px);aspect-ratio:1/1;flex:0 0 auto}
      .fr-pic i{position:absolute;inset:0;background-repeat:no-repeat;filter:drop-shadow(0 3px 4px rgba(60,45,25,.25))}
      .fr-qty{position:absolute;right:-5px;bottom:-4px;min-width:20px;height:20px;padding:0 5px;
        display:flex;align-items:center;justify-content:center;border-radius:999px;
        background:#c66e58;color:#fffaf1;font-family:inherit;font-size:11px;font-weight:600;
        box-shadow:0 2px 6px rgba(80,40,20,.35);white-space:nowrap}
      .fr-name{font-family:inherit;font-size:clamp(9px,1.2vh,11px);color:#465054;margin-top:2px;white-space:nowrap}
      .fr-empty{position:absolute;left:10%;right:10%;top:34%;text-align:center;color:#6c797d;
        font-family:inherit;font-size:clamp(12px,1.8vh,15px);line-height:1.7;pointer-events:none}
      .fr-close{position:absolute;top:12px;right:12px;padding:7px 16px;border-radius:999px;
        border:1px solid rgba(120,110,95,.45);background:rgba(255,252,245,.95);color:#4c463f;
        font-family:inherit;font-size:12px;cursor:pointer;box-shadow:0 4px 10px rgba(40,30,20,.2)}
      .fr-title{position:absolute;left:14px;top:12px;padding:7px 15px;border-radius:999px;
        background:rgba(255,252,245,.93);color:#4c463f;font-family:inherit;font-size:12px;
        box-shadow:0 4px 10px rgba(40,30,20,.2)}
      @media (max-height:520px){
        .fr-panel{width:min(820px,92vw)}.fr-grid{top:8%;height:55%}
        .fr-name{font-size:9px}.fr-qty{min-width:17px;height:17px;font-size:10px}
        .fr-close,.fr-title{font-size:11px;padding:5px 11px;top:8px}
      }
    `;
    document.head.appendChild(st);
  }

  function sprite(item, i) {
    const x = ((i % COLS) / (COLS - 1)) * 100;
    const y = (Math.floor(i / COLS) / (ROWS - 1)) * 100;
    const F = window.BOX_FOOD;
    return "background-image:url('" + (F.FRESH_SPRITE || "assets/food/fresh_ingredients.webp?v=127") +
      "');background-position:" + x.toFixed(4) + "% " + y.toFixed(4) + "%;background-size:" + (COLS * 100) + "% " + (ROWS * 100) + "%;";
  }

  let overlay = null;
  function render() {
    if (!overlay || overlay.hidden) return;
    const F = window.BOX_FOOD;
    if (!F || !F.INGREDIENTS) return;
    const grid = overlay.querySelector(".fr-grid");
    const empty = overlay.querySelector(".fr-empty");
    if (!grid) return;
    const owned = F.INGREDIENTS.map((it, i) => ({ it, i, n: F.getCount(it.id) })).filter((x) => x.n > 0);
    grid.innerHTML = owned.map(({ it, i, n }) =>
      '<div class="fr-item"><span class="fr-pic"><i style="' + sprite(it, i) + '"></i>' +
      (n > 1 ? '<b class="fr-qty">×' + n + "</b>" : "") +
      '</span><span class="fr-name">' + it.name + "</span></div>"
    ).join("");
    if (empty) empty.hidden = owned.length > 0;
  }

  function open() {
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "fridge";
      overlay.innerHTML =
        '<div class="fr-panel">' +
          '<img class="fr-img" src="' + FRIDGE_IMG + '" alt="冰箱">' +
          '<div class="fr-title">冰箱 · 我的食材</div>' +
          '<button class="fr-close" type="button">关上冰箱</button>' +
          '<div class="fr-grid"></div>' +
          '<div class="fr-empty" hidden>冰箱里还是空的。<br>去生鲜超市买点食材吧。</div>' +
        "</div>";
      document.body.appendChild(overlay);
      overlay.querySelector(".fr-close").onclick = () => { overlay.hidden = true; };
      overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.hidden = true; });
      window.addEventListener("box-inventory-changed", render);
    }
    overlay.hidden = false;
    render();
  }
  function close() { if (overlay) overlay.hidden = true; }

  function ensureSpot() {
    if (document.getElementById("fridge-spot")) return;
    const photo = document.getElementById("photo");
    if (!photo) return;
    const b = document.createElement("button");
    b.id = "fridge-spot";
    b.type = "button";
    b.title = "打开冰箱";
    b.hidden = true;
    b.innerHTML = "<span>冰箱</span>";
    b.addEventListener("click", (e) => { e.stopPropagation(); open(); });
    photo.appendChild(b);
  }
  function sync() {
    ensureSpot();
    const loc = (document.getElementById("hud-loc") || {}).textContent || "";
    const kitchen = ((document.querySelector("#btn-kitchen span") || {}).textContent || "") === "回";
    const b = document.getElementById("fridge-spot");
    if (b) b.hidden = !(kitchen && loc.indexOf("家") >= 0);
    if (overlay && !overlay.hidden) render();
  }
  function init() {
    injectStyle();
    ensureSpot();
    sync();
    setInterval(sync, 600);
  }
  window.BOX_FRIDGE = { open, close };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
