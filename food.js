/* 空盒子 · 食物 / 点单
   ------------------------------------------------------------
   厨房：让 Load 做 厚蛋烧 / 小熊松饼 / 蛋包饭
   咖啡馆：点单 —— 美式 / 矿泉水 / 可丽饼 / 芝士汉堡套餐
   便利店：商品柜 —— 22 种商品，使用 store_shelf.webp 精灵图
*/
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);

  const STORE_SPRITE = "assets/food/store_shelf.webp";
  const SHEET_COLS = 6;
  const SHEET_ROWS = 4;

  /* 便利店商品柜分组（顺序必须与 store_shelf.webp 的 6x4 排布一致） */
  const STORE_SECTIONS = [
    {
      title: "饮料",
      items: [
        ["iced_americano", "冰美式"],
        ["matcha_latte", "抹茶拿铁"],
        ["lemon_black_tea", "柠檬红茶"],
        ["marshmallow_cocoa", "棉花糖热可可"],
        ["orange_soda", "橘子汽水"],
        ["bubble_tea", "珍珠奶茶"],
        ["strawberry_milk", "草莓牛奶"],
      ],
    },
    {
      title: "甜点 · 烘焙",
      items: [
        ["croissant", "可颂"],
        ["wafer", "威化饼干"],
        ["choco_sticks", "巧克力棒"],
        ["tart", "烤蛋挞"],
        ["caramel_pudding", "焦糖布丁"],
        ["strawberry_cake", "草莓奶油蛋糕"],
        ["dorayaki", "铜锣烧"],
        ["macaron", "马卡龙"],
        ["taiyaki", "鲷鱼烧"],
      ],
    },
    {
      title: "小吃 · 轻食",
      items: [
        ["takoyaki", "章鱼小丸子"],
        ["tanghulu", "糖葫芦"],
        ["popcorn", "爆米花"],
        ["fries", "薯条"],
        ["onigiri", "饭团"],
        ["popcorn_chicken", "鸡米花"],
      ],
    },
  ];

  const STORE_ITEMS = [];
  STORE_SECTIONS.forEach((sec) => sec.items.forEach(([key, cn]) => STORE_ITEMS.push({ key, cn })));

  /* 价格（零花钱） */
  const PRICES = {
    /* 便利店 */
    iced_americano: 8, matcha_latte: 10, lemon_black_tea: 9, marshmallow_cocoa: 10,
    orange_soda: 5, bubble_tea: 9, strawberry_milk: 6,
    croissant: 8, wafer: 5, choco_sticks: 6, tart: 7, caramel_pudding: 8,
    strawberry_cake: 14, dorayaki: 6, macaron: 9, taiyaki: 6,
    takoyaki: 10, tanghulu: 6, popcorn: 7, fries: 8, onigiri: 6, popcorn_chicken: 9,
    /* 咖啡馆 */
    coffee: 8, water: 3, crepe: 10, burger: 18,
  };

  const DISH = {
    tamagoyaki: { cn: "厚蛋烧", img: "assets/food/tamagoyaki.png" },
    pancake:    { cn: "小熊松饼", img: "assets/food/pancake.png" },
    omurice:    { cn: "蛋包饭", img: "assets/food/omurice.png" },
    coffee:     { cn: "美式咖啡", img: "assets/food/coffee.png" },
    water:      { cn: "矿泉水", img: "assets/food/water.png" },
    crepe:      { cn: "可丽饼", img: "assets/food/crepe.png" },
    burger:     { cn: "芝士汉堡套餐", img: "assets/food/burger.png" },
    /* 旧便利店商品保留兼容，但新商品柜不再展示 */
    oden:       { cn: "关东煮", img: "assets/food/oden.png" },
    chips:      { cn: "薯片", img: "assets/food/chips.png" },
    soda:       { cn: "汽水", img: "assets/food/soda.png" },
    orange:     { cn: "橙汁", img: "assets/food/orange.png" },
  };

  STORE_ITEMS.forEach((it, i) => {
    DISH[it.key] = {
      cn: it.cn,
      sheet: true,
      col: i % SHEET_COLS,
      row: Math.floor(i / SHEET_COLS),
    };
  });

  Object.keys(DISH).forEach((k) => {
    if (typeof PRICES[k] === "number") DISH[k].price = PRICES[k];
  });

  function pay(key, source) {
    const item = DISH[key];
    const price = item && item.price ? item.price : 0;
    if (!price || !window.BOX_WALLET) return true;
    return window.BOX_WALLET.spend(price, source + "·" + item.cn);
  }
  function walletText() {
    return window.BOX_WALLET ? ("零花钱 " + window.BOX_WALLET.fmt(window.BOX_WALLET.getBalance())) : "";
  }

  function spriteStyle(col, row) {
    const x = (col / (SHEET_COLS - 1)) * 100;
    const y = (row / (SHEET_ROWS - 1)) * 100;
    return "background-image:url('" + STORE_SPRITE + "');background-position:" + x.toFixed(4) + "% " + y.toFixed(4) + "%;";
  }

  function show(key) {
    const item = DISH[key];
    if (!item) return;
    const box = $("#food-view");
    if (!box) return;
    box.innerHTML = "";
    if (item.sheet) {
      const im = document.createElement("div");
      im.className = "fv-sprite";
      im.style.cssText = spriteStyle(item.col, item.row);
      box.appendChild(im);
    } else {
      const im = document.createElement("img");
      im.className = "fv-img";
      im.src = item.img;
      box.appendChild(im);
    }
    const t = document.createElement("div");
    t.className = "fv-title";
    t.textContent = item.cn;
    const btn = document.createElement("button");
    btn.className = "fv-close";
    btn.textContent = "放下";
    btn.onclick = () => { box.hidden = true; };
    box.appendChild(t); box.appendChild(btn);
    box.hidden = false;
  }

  function hide() {
    const box = $("#food-view");
    if (box) box.hidden = true;
  }

  /* 咖啡馆点单面板 */
  function openOrderMenu(onPick) {
    const box = $("#order-menu");
    if (!box) return;
    box.hidden = false;
    box.innerHTML = "";
    const title = document.createElement("div");
    title.className = "sheet-title";
    title.textContent = "点单";
    box.appendChild(title);
    const wallet = document.createElement("div");
    wallet.className = "order-wallet";
    wallet.textContent = walletText();
    box.appendChild(wallet);

    ["coffee", "water", "crepe", "burger"].forEach((k) => {
      const b = document.createElement("button");
      b.className = "order-row";
      b.innerHTML = '<img src="' + DISH[k].img + '" alt=""><span>' + DISH[k].cn +
        '<em class="order-price">¥' + (DISH[k].price || 0) + "</em></span>";
      b.onclick = () => {
        if (!pay(k, "咖啡馆")) return;
        box.hidden = true;
        if (onPick) onPick(k);
      };
      box.appendChild(b);
    });

    const cls = document.createElement("button");
    cls.textContent = "算了";
    cls.onclick = () => { box.hidden = true; };
    box.appendChild(cls);
  }

  /* 便利店：大商品柜 */
  function openBuyMenu(onPick) {
    const box = $("#buy-menu");
    if (!box) return;
    const sectionsHtml = STORE_SECTIONS.map((sec) => {
      const cards = sec.items.map(([key, cn]) => {
        const item = DISH[key];
        return '<button class="cab-item" type="button" data-key="' + key + '">' +
          '<span class="cab-pic"><span class="cab-sprite" style="' + spriteStyle(item.col, item.row) + '"></span></span>' +
          '<span class="cab-name">' + cn + "</span>" +
          '<span class="cab-price">¥' + (item.price || 0) + "</span>" +
          "</button>";
      }).join("");
      return '<div class="cab-section"><div class="cab-sec-title">' + sec.title + "</div>" +
        '<div class="cab-grid">' + cards + "</div></div>";
    }).join("");

    box.innerHTML =
      '<div class="cab-panel" role="dialog" aria-label="便利店商品柜">' +
        '<div class="cab-head">' +
          '<div><div class="cab-title">便利店 · 商品柜</div>' +
          '<div class="cab-sub">24 小时营业 · 挑一样带回去</div></div>' +
          '<div class="cab-actions"><div class="cab-wallet">零花钱 <b>' +
            (window.BOX_WALLET ? window.BOX_WALLET.fmt(window.BOX_WALLET.getBalance()) : "") +
          '</b></div><button class="cab-close" type="button">收起</button></div>' +
        "</div>" +
        '<div class="cab-body">' + sectionsHtml + "</div>" +
      "</div>";

    const close = () => { box.hidden = true; };
    box.querySelector(".cab-close").onclick = (e) => { e.stopPropagation(); close(); };
    box.querySelectorAll(".cab-item").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const k = btn.dataset.key;
        if (!pay(k, "便利店")) return;
        close();
        if (onPick) onPick(k);
      };
    });
    box.onclick = (e) => { if (e.target === box) { e.stopPropagation(); close(); } };
    box.hidden = false;
  }

  window.BOX_FOOD = {
    show, hide, openOrderMenu, openBuyMenu, DISH,
    STORE_SECTIONS, STORE_SPRITE,
  };
})();
