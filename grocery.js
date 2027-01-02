/* 空盒子 · 生鲜超市（选购 -> 购物车 -> 收银台） */
(() => {
  "use strict";

  const PRODUCE_BG = "assets/loc/freshmart_produce.webp?v=127";
  const CHECKOUT_BG = "assets/loc/freshmart.webp?v=127";
  const CARD_IMG = "assets/props/zuo_gold_card.webp?v=123";
  const COLS = 6, ROWS = 5;

  let cart = {};
  let shop = null, checkout = null;
  let checkoutMethod = "wallet";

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
      .gr-body{flex:1;min-height:0;overflow-y:auto;padding:clamp(12px,2vh,20px) clamp(14px,2.2vw,26px) clamp(10px,1.4vh,14px);
        background:linear-gradient(180deg,rgba(255,250,241,.93),rgba(247,238,223,.92))}
      .gr-note{font-size:12px;color:#8b7f6f;margin-bottom:10px;text-align:center}
      .gr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(105px,16vh,150px),1fr));
        gap:clamp(9px,1.4vh,14px)}
      .gr-item{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;
        padding:clamp(7px,1.1vh,12px) clamp(5px,.8vw,9px);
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
      .gr-cart-badge{position:absolute;top:-6px;right:-6px;min-width:24px;height:24px;padding:0 5px;
        border-radius:999px;background:#c66e58;color:#fffaf1;font-family:inherit;font-size:12px;
        display:none;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(80,40,20,.35)}
      .gr-cart-badge.show{display:flex}
      .gr-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex:0 0 auto;
        padding:clamp(10px,1.6vh,16px) clamp(16px,2.4vw,26px);
        background:linear-gradient(180deg,rgba(250,242,227,.98),rgba(255,250,241,.98));
        border-top:1px solid rgba(190,170,140,.35)}
      .gr-sum{font-size:clamp(12px,1.6vh,14px);color:#7a6a57}
      .gr-sum b{color:#8b5f2f;font-size:1.08em;font-variant-numeric:tabular-nums}
      .gr-go{padding:9px 22px;border:none;border-radius:999px;background:#b08e54;color:#fffaf1;
        font-family:inherit;font-size:clamp(13px,1.8vh,15px);cursor:pointer;white-space:nowrap}
      .gr-go:disabled{opacity:.45;cursor:default}
      .gr-go:active:not(:disabled){transform:scale(.97)}

      #grocery-checkout{position:fixed;inset:0;z-index:170;display:flex;align-items:center;justify-content:center;
        padding:clamp(12px,2.4vh,26px);
        background:linear-gradient(rgba(18,14,10,.46),rgba(18,14,10,.7)),url('${CHECKOUT_BG}') center/cover no-repeat;
        backdrop-filter:blur(2px)}
      .ck-panel{width:min(720px,94vw);max-height:92vh;overflow-y:auto;border-radius:clamp(16px,2.4vh,26px);
        background:rgba(255,250,241,.97);border:1px solid rgba(190,170,140,.6);
        box-shadow:0 26px 70px rgba(0,0,0,.55);color:#3a322c}
      .ck-head{display:flex;align-items:center;justify-content:space-between;gap:12px;
        padding:clamp(12px,2vh,20px) clamp(16px,2.4vw,26px);border-bottom:1px solid rgba(190,170,140,.35);
        background:linear-gradient(180deg,#fffdf8,#f7efe1)}
      .ck-title{font-size:clamp(18px,2.7vh,25px);font-weight:700;letter-spacing:.06em}
      .ck-sub{font-size:12px;color:#8b7f6f;margin-top:3px}
      .ck-close{padding:7px 18px;border:1px dashed rgba(176,142,84,.6);border-radius:999px;
        background:#fffaf1;color:#3a322c;font-family:inherit;font-size:13px;cursor:pointer}
      .ck-body{padding:clamp(12px,2vh,20px) clamp(16px,2.4vw,26px)}
      .ck-list{display:flex;flex-direction:column;gap:7px;max-height:32vh;overflow-y:auto;margin-bottom:12px}
      .ck-row{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:10px;
        background:rgba(190,170,140,.1);font-size:13px}
      .ck-row-name{flex:1;min-width:0}
      .ck-row-qty{color:#8b7f6f;font-size:12px}
      .ck-row-price{color:#a57c42;font-variant-numeric:tabular-nums;white-space:nowrap}
      .ck-minus{width:24px;height:24px;border-radius:50%;border:1px solid rgba(176,142,84,.45);
        background:#fffaf1;color:#7a5a2f;font-family:inherit;font-size:14px;line-height:1;cursor:pointer}
      .ck-empty{text-align:center;color:#8b7f6f;font-size:13px;padding:20px 0}
      .ck-total{display:flex;justify-content:space-between;align-items:baseline;font-size:14px;
        padding:10px 2px;border-top:1px dashed rgba(190,170,140,.55);margin-bottom:12px}
      .ck-total b{font-size:22px;color:#8b5f2f;font-variant-numeric:tabular-nums}
      .ck-pay-title{font-size:13px;color:#7a6a57;margin-bottom:7px}
      .ck-pay-list{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:14px}
      .ck-pay{display:flex;align-items:center;justify-content:center;gap:10px;padding:12px 14px;border-radius:12px;
        border:1px solid rgba(190,170,140,.5);background:#fffdf8;color:#3a322c;font-family:inherit;
        font-size:14px;cursor:pointer;min-height:58px}
      .ck-pay.selected{border-color:#b08e54;background:#fff3e0;box-shadow:0 0 0 2px rgba(176,142,84,.18)}
      .ck-pay:disabled{opacity:.5;cursor:not-allowed}
      .ck-pay img{width:58px;height:auto;border-radius:5px;box-shadow:0 2px 5px rgba(60,40,10,.3);flex:0 0 auto}
      .ck-pay span{display:block;text-align:left;line-height:1.35}
      .ck-pay small{display:block;font-size:13px;color:#7a6a57;margin-top:3px}
      .ck-pay small b{font-size:16px;color:#8b5f2f;font-weight:700;font-variant-numeric:tabular-nums}
      .ck-actions{display:flex;gap:10px;justify-content:flex-end}
      .ck-back{padding:10px 18px;border:1px dashed rgba(176,142,84,.55);border-radius:999px;
        background:#fffaf1;color:#3a322c;font-family:inherit;font-size:13px;cursor:pointer}
      .ck-submit{padding:10px 26px;border:none;border-radius:999px;background:#b08e54;color:#fffaf1;
        font-family:inherit;font-size:14px;cursor:pointer}
      .ck-submit:disabled{opacity:.45;cursor:default}
      @media (max-height:520px){
        .gr-head{padding:8px 14px}.gr-title{font-size:16px}.gr-sub{display:none}
        .gr-body{padding:8px 12px}.gr-grid{grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:7px}
        .gr-item{padding:5px 4px;gap:2px}.gr-name{font-size:11px}.gr-price,.gr-have{font-size:10px}
        .gr-foot{padding:8px 14px}.gr-go{padding:6px 16px}
        .ck-head{padding:9px 14px}.ck-body{padding:9px 14px}.ck-pay img{width:38px}
        .ck-list{max-height:26vh}.ck-total b{font-size:18px}
      }
      @media (max-width:520px){ .ck-pay-list{grid-template-columns:1fr} }
    `;
    document.head.appendChild(st);
  }

  function cartCount() {
    return Object.keys(cart).reduce((n, id) => n + cart[id], 0);
  }
  function cartTotal() {
    const F = window.BOX_FOOD;
    if (!F) return 0;
    return Object.keys(cart).reduce((sum, id) => {
      const it = F.ING_MAP[id];
      return sum + (it ? it.price * cart[id] : 0);
    }, 0);
  }
  function addToCart(id) {
    if (!window.BOX_FOOD || !window.BOX_FOOD.ING_MAP[id]) return;
    cart[id] = (cart[id] || 0) + 1;
    renderShop();
  }
  function removeFromCart(id) {
    if (!cart[id]) return;
    cart[id] -= 1;
    if (cart[id] <= 0) delete cart[id];
  }
  function sprite(item, i) {
    const x = ((i % COLS) / (COLS - 1)) * 100;
    const y = (Math.floor(i / COLS) / (ROWS - 1)) * 100;
    return "background-image:url('" + (window.BOX_FOOD.FRESH_SPRITE || "assets/food/fresh_ingredients.webp?v=127") +
      "');background-position:" + x.toFixed(4) + "% " + y.toFixed(4) + "%;background-size:" + (COLS * 100) + "% " + (ROWS * 100) + "%;";
  }

  function renderShop() {
    if (!shop) return;
    const F = window.BOX_FOOD;
    if (!F || !F.INGREDIENTS) return;
    const oldBody = shop.querySelector(".gr-body");
    const top = oldBody ? oldBody.scrollTop : 0;
    const cards = F.INGREDIENTS.map((it, i) => {
      const have = F.getCount(it.id);
      const qty = cart[it.id] || 0;
      return '<button class="gr-item" type="button" data-ing="' + it.id + '">' +
        '<span class="gr-cart-badge' + (qty > 0 ? " show" : "") + '">×' + qty + "</span>" +
        '<span class="gr-pic"><i style="' + sprite(it, i) + '"></i></span>' +
        '<span class="gr-name">' + it.name + "</span>" +
        '<span class="gr-price">¥' + it.price + "</span>" +
        '<span class="gr-have">' + (have > 0 ? "已有 <b>" + have + "</b>" : "还没有") + "</span>" +
        "</button>";
    }).join("");
    const bal = window.BOX_WALLET ? window.BOX_WALLET.fmt(window.BOX_WALLET.getBalance()) : "";
    const count = cartCount();
    shop.innerHTML =
      '<div class="gr-panel">' +
        '<div class="gr-head"><div><div class="gr-title">生鲜超市 · 果蔬区</div>' +
          '<div class="gr-sub">挑好食材放进购物车，选完去收银台结账</div></div>' +
          '<div class="gr-head-right"><div class="gr-wallet">零花钱 <b>' + bal + '</b></div>' +
          '<button class="gr-close" type="button">收起</button></div></div>' +
        '<div class="gr-body"><div class="gr-note">点击食材加入购物车；结账时再选择支付方式。</div>' +
          '<div class="gr-grid">' + cards + "</div></div>" +
        '<div class="gr-foot"><div class="gr-sum">购物车 <b>' + count + '</b> 件 · 合计 <b>' + window.BOX_WALLET.fmt(cartTotal()) + '</b></div>' +
          '<button class="gr-go" type="button"' + (count ? "" : " disabled") + '>去结账</button></div>' +
      "</div>";
    shop.querySelector(".gr-close").onclick = (e) => { e.stopPropagation(); closeShop(); };
    shop.querySelectorAll(".gr-item").forEach((btn) => {
      btn.onclick = (e) => { e.stopPropagation(); addToCart(btn.dataset.ing); };
    });
    const go = shop.querySelector(".gr-go");
    if (go) go.onclick = (e) => { e.stopPropagation(); openCheckout(); };
    const nb = shop.querySelector(".gr-body");
    if (nb) nb.scrollTop = top;
  }

  function renderCheckout() {
    if (!checkout) return;
    const F = window.BOX_FOOD;
    const W = window.BOX_WALLET;
    if (!F || !W) return;
    const bound = !!(W.state && W.state.zuoCardBound);
    if (!bound) checkoutMethod = "wallet";
    const ids = Object.keys(cart);
    const rows = ids.map((id) => {
      const it = F.ING_MAP[id];
      if (!it) return "";
      return '<div class="ck-row"><span class="ck-row-name">' + it.name + '</span>' +
        '<span class="ck-row-qty">×' + cart[id] + "</span>" +
        '<span class="ck-row-price">' + W.fmt(it.price * cart[id]) + "</span>" +
        '<button class="ck-minus" type="button" data-id="' + id + '">−</button></div>';
    }).join("");
    const total = cartTotal();
    const payOpts =
      '<button class="ck-pay' + (checkoutMethod === "wallet" ? " selected" : "") + '" type="button" data-method="wallet">' +
        '<span>零钱支付<small>余额 <b>' + W.fmt(W.getBalance()) + "</b></small></span></button>" +
      (bound
        ? '<button class="ck-pay' + (checkoutMethod === "zuo" ? " selected" : "") + '" type="button" data-method="zuo">' +
            '<img src="' + CARD_IMG + '" alt=""><span>左见亲属卡<small>余额 <b>¥88,888,888</b></small></span></button>'
        : '<button class="ck-pay" type="button" disabled><img src="' + CARD_IMG + '" alt=""><span>左见亲属卡<small>余额 <b>¥88,888,888</b> · 未绑定</small></span></button>');
    checkout.innerHTML =
      '<div class="ck-panel">' +
        '<div class="ck-head"><div><div class="ck-title">生鲜超市 · 收银台</div>' +
          '<div class="ck-sub">确认食材和支付方式后结账</div></div>' +
          '<button class="ck-close" type="button">收起</button></div>' +
        '<div class="ck-body">' +
          (rows ? '<div class="ck-list">' + rows + "</div>" : '<div class="ck-empty">购物车还是空的，先回去挑食材吧。</div>') +
          '<div class="ck-total"><span>合计</span><b>' + W.fmt(total) + "</b></div>" +
          '<div class="ck-pay-title">选择支付方式</div>' +
          '<div class="ck-pay-list">' + payOpts + "</div>" +
          '<div class="ck-actions">' +
            '<button class="ck-back" type="button">返回货架</button>' +
            '<button class="ck-submit" type="button"' + (ids.length ? "" : " disabled") + '>确认支付 ' + W.fmt(total) + "</button>" +
          "</div>" +
        "</div>" +
      "</div>";
    checkout.querySelector(".ck-close").onclick = () => { closeCheckout(); closeShop(); };
    checkout.querySelector(".ck-back").onclick = () => { closeCheckout(); renderShop(); shop.hidden = false; };
    checkout.querySelectorAll(".ck-minus").forEach((btn) => {
      btn.onclick = () => {
        removeFromCart(btn.dataset.id);
        renderCheckout();
        if (shop) {
          const oldBody = shop.querySelector(".gr-body");
          const top = oldBody ? oldBody.scrollTop : 0;
          renderShop();
          const nb = shop.querySelector(".gr-body");
          if (nb) nb.scrollTop = top;
        }
      };
    });
    checkout.querySelectorAll(".ck-pay[data-method]").forEach((btn) => {
      btn.onclick = () => {
        if (btn.disabled) return;
        checkoutMethod = btn.dataset.method;
        renderCheckout();
      };
    });
    const submit = checkout.querySelector(".ck-submit");
    if (submit) submit.onclick = () => {
      if (!Object.keys(cart).length) return;
      const totalNow = cartTotal();
      if (!window.BOX_WALLET.payWith(checkoutMethod, totalNow, "生鲜超市")) return;
      Object.keys(cart).forEach((id) => window.BOX_FOOD.addIngredient(id, cart[id]));
      cart = {};
      closeCheckout();
      closeShop();
      window.BOX_WALLET.notify("结账成功，食材已经放进冰箱。", 2400, "good");
    };
  }

  function openCheckout() {
    if (!cartCount()) return;
    if (!checkout) {
      checkout = document.createElement("div");
      checkout.id = "grocery-checkout";
      document.body.appendChild(checkout);
    }
    const bound = !!(window.BOX_WALLET && window.BOX_WALLET.state.zuoCardBound);
    checkoutMethod = bound && window.BOX_WALLET.state.payMethod === "zuo" ? "zuo" : "wallet";
    renderCheckout();
    checkout.hidden = false;
  }
  function closeCheckout() { if (checkout) checkout.hidden = true; }
  function closeShop() { if (shop) shop.hidden = true; }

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
          renderShop();
          const nb = shop.querySelector(".gr-body");
          if (nb) nb.scrollTop = top;
        }
      });
    }
    renderShop();
    shop.hidden = false;
  }
  function ensureButton() {
    if (document.getElementById("btn-grocery")) return;
    const side = document.getElementById("side-tools");
    if (!side) return;
    const b = document.createElement("button");
    b.id = "btn-grocery";
    b.type = "button";
    b.title = "生鲜超市 · 购物";
    b.hidden = true;
    b.innerHTML = "<span>购</span>";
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
