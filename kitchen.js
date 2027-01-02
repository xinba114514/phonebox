/* 空盒子 · 厨房做饭入口与菜品展示栏 */
(() => {
  "use strict";

  function injectStyle() {
    if (document.getElementById("kitchen-ui-style")) return;
    const st = document.createElement("style");
    st.id = "kitchen-ui-style";
    st.textContent = `
      #btn-cook-start{position:absolute;left:50%;bottom:5.5%;transform:translateX(-50%);z-index:4;
        padding:11px 26px;border:1px solid rgba(255,255,255,.5);border-radius:999px;
        background:rgba(255,250,241,.94);color:#6b5843;font-family:inherit;
        font-size:clamp(13px,1.9vh,16px);cursor:pointer;white-space:nowrap;
        box-shadow:0 8px 22px rgba(40,30,20,.25);transition:transform .12s ease,background .12s ease}
      #btn-cook-start[hidden]{display:none}
      #btn-cook-start:hover{background:#fffdf7}
      #btn-cook-start:active{transform:translateX(-50%) scale(.96)}
      #dish-display{position:fixed;inset:0;z-index:164;display:flex;align-items:center;justify-content:center;
        padding:clamp(12px,2.4vh,26px);background:rgba(20,15,10,.72);backdrop-filter:blur(5px)}
      .dd-panel{width:min(1080px,94vw);max-height:92vh;display:flex;flex-direction:column;
        background:linear-gradient(180deg,#fffaf1,#f7eee0);border:1px solid rgba(190,170,140,.6);
        border-radius:clamp(16px,2.4vh,26px);box-shadow:0 26px 70px rgba(0,0,0,.55);overflow:hidden}
      .dd-head{display:flex;align-items:center;justify-content:space-between;gap:12px;
        padding:clamp(12px,2vh,20px) clamp(16px,2.4vw,28px);
        border-bottom:1px solid rgba(190,170,140,.35);background:linear-gradient(180deg,#fffdf8,#f7efe1)}
      .dd-title{font-size:clamp(18px,2.8vh,26px);font-weight:700;letter-spacing:.06em;color:#3a322c}
      .dd-sub{font-size:12px;color:#8b7f6f;margin-top:3px}
      .dd-close{padding:clamp(7px,1.2vh,10px) clamp(16px,2vw,24px);border:1px dashed rgba(176,142,84,.6);
        border-radius:999px;background:#fffaf1;color:#3a322c;font-family:inherit;
        font-size:clamp(12px,1.6vh,14px);cursor:pointer}
      .dd-body{flex:1;min-height:0;overflow-y:auto;padding:clamp(12px,2vh,20px) clamp(14px,2.2vw,26px) clamp(18px,2.4vh,26px)}
      .dd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(125px,20vh,180px),1fr));
        gap:clamp(10px,1.6vh,16px)}
      .dd-card{display:flex;flex-direction:column;align-items:center;gap:5px;padding:clamp(8px,1.3vh,13px) clamp(6px,1vw,10px);
        border:1px solid rgba(190,170,140,.45);border-radius:clamp(12px,1.8vh,18px);
        background:linear-gradient(180deg,#fffdf9,#fbf4e8);color:#3a322c;cursor:pointer;font-family:inherit;
        box-shadow:0 6px 14px rgba(90,70,40,.08);transition:transform .12s ease,background .12s ease}
      .dd-card:active{transform:scale(.96);background:#fff3e2}
      .dd-pic{position:relative;width:100%;aspect-ratio:1/1;border-radius:clamp(8px,1.2vh,12px);
        background:radial-gradient(circle at 50% 45%,#fffdf7 0%,#f6eddf 100%);overflow:hidden}
      .dd-pic i{position:absolute;inset:4%;background-repeat:no-repeat;filter:drop-shadow(0 5px 5px rgba(80,60,35,.18))}
      .dd-pic img{position:absolute;inset:4%;width:92%;height:92%;object-fit:contain}
      .dd-name{font-size:clamp(12px,1.7vh,15px);text-align:center;line-height:1.2}
      .dd-ing{font-size:10px;line-height:1.4;color:#8b7f6f;text-align:center;min-height:2.6em}
      .dd-ok{font-size:10px;color:#6f8f62;min-height:1.4em}
      .dd-miss{font-size:10px;color:#b06a4a;min-height:1.4em}
      @media (max-height:520px){
        .dd-head{padding:8px 14px}.dd-title{font-size:16px}.dd-sub{display:none}
        .dd-body{padding:8px 12px 12px}.dd-grid{grid-template-columns:repeat(auto-fill,minmax(95px,1fr));gap:8px}
        .dd-card{padding:6px 5px;gap:3px}.dd-name{font-size:11px}.dd-ing{font-size:9px}.dd-ok,.dd-miss{font-size:9px}
      }
    `;
    document.head.appendChild(st);
  }

  let display = null;

  function dishPic(item) {
    if (!item) return "";
    if (item.sheet) {
      const cols = item.cols || 4, rows = item.rows || 4;
      const x = (item.col / (cols - 1)) * 100;
      const y = (item.row / (rows - 1)) * 100;
      const style = "background-image:url('" + (item.sheetImg || "") + "');background-position:" +
        x.toFixed(4) + "% " + y.toFixed(4) + "%;background-size:" + (cols * 100) + "% " + (rows * 100) + "%;";
      return '<span class="dd-pic"><i style="' + style + '"></i></span>';
    }
    return '<span class="dd-pic"><img src="' + (item.img || "") + '" alt=""></span>';
  }

  function dishKeys() {
    return Array.from(document.querySelectorAll("#kitchen-menu [data-dish]"))
      .map((b) => b.dataset.dish);
  }

  function renderDisplay() {
    if (!display || display.hidden) return;
    const F = window.BOX_FOOD;
    if (!F) return;
    const body = display.querySelector(".dd-body");
    const top = body ? body.scrollTop : 0;
    const keys = dishKeys();
    const cards = keys.map((key) => {
      const item = F.DISH[key];
      if (!item) return "";
      const recipeIds = item.recipeIds || [];
      const missing = recipeIds.filter((id) => F.getCount(id) < 1)
        .map((id) => (F.ING_MAP[id] || {}).name || id);
      const ing = (item.recipe || []).join(" · ");
      const status = missing.length
        ? '<span class="dd-miss">还差 ' + missing.length + " 种食材</span>"
        : '<span class="dd-ok">食材齐全</span>';
      return '<button class="dd-card" type="button" data-dish="' + key + '">' +
        dishPic(item) +
        '<span class="dd-name">' + item.cn + "</span>" +
        '<span class="dd-ing">' + ing + "</span>" +
        status +
        "</button>";
    }).join("");
    display.innerHTML =
      '<div class="dd-panel">' +
        '<div class="dd-head"><div><div class="dd-title">开始做饭 · 菜品展示栏</div>' +
          '<div class="dd-sub">所有菜品都在这里，点击一道开始做；缺什么会提示</div></div>' +
          '<button class="dd-close" type="button">收起</button></div>' +
        '<div class="dd-body"><div class="dd-grid">' + cards + "</div></div>" +
      "</div>";
    display.querySelector(".dd-close").onclick = () => { display.hidden = true; };
    display.querySelectorAll(".dd-card").forEach((btn) => {
      btn.onclick = () => {
        const key = btn.dataset.dish;
        display.hidden = true;
        const hiddenBtn = document.querySelector('#kitchen-menu [data-dish="' + key + '"]');
        if (hiddenBtn) hiddenBtn.click();
      };
    });
    const nb = display.querySelector(".dd-body");
    if (nb) nb.scrollTop = top;
  }

  function openDisplay() {
    if (!display) {
      display = document.createElement("div");
      display.id = "dish-display";
      document.body.appendChild(display);
      window.addEventListener("box-inventory-changed", () => {
        if (display && !display.hidden) renderDisplay();
      });
    }
    display.hidden = false;
    renderDisplay();
  }
  function closeDisplay() { if (display) display.hidden = true; }

  function ensureStart() {
    if (document.getElementById("btn-cook-start")) return;
    const photo = document.getElementById("photo");
    if (!photo) return;
    const b = document.createElement("button");
    b.id = "btn-cook-start";
    b.type = "button";
    b.hidden = true;
    b.textContent = "开始做饭";
    b.addEventListener("click", (e) => { e.stopPropagation(); openDisplay(); });
    photo.appendChild(b);
  }
  function sync() {
    ensureStart();
    const loc = (document.getElementById("hud-loc") || {}).textContent || "";
    const kitchen = ((document.querySelector("#btn-kitchen span") || {}).textContent || "") === "回";
    const inKitchen = kitchen && loc.indexOf("家") >= 0;
    const b = document.getElementById("btn-cook-start");
    if (b) b.hidden = !inKitchen;
    if (!inKitchen) closeDisplay();
  }
  function init() {
    injectStyle();
    ensureStart();
    sync();
    setInterval(sync, 600);
  }
  window.BOX_KITCHEN = { openMenu: openDisplay };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
