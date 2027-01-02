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
  const DISH_SPRITE = "assets/food/home_dishes.webp?v=121";
  const SHEET_COLS = 6;
  const SHEET_ROWS = 4;

  /* 生鲜超市食材（顺序对应 fresh_ingredients.webp 的 6x5） */
  const INGREDIENTS = [
    { id: "salmon", name: "三文鱼", price: 88 },
    { id: "rock_sugar", name: "冰糖", price: 18 },
    { id: "cola", name: "可乐", price: 12 },
    { id: "toast", name: "吐司", price: 16 },
    { id: "miso", name: "味增", price: 22 },
    { id: "curry", name: "咖喱块", price: 28 },
    { id: "potato", name: "土豆", price: 12 },
    { id: "rice", name: "大米", price: 20 },
    { id: "ribs", name: "排骨", price: 68 },
    { id: "lemon", name: "柠檬", price: 14 },
    { id: "seaweed", name: "海苔", price: 16 },
    { id: "ham", name: "火腿", price: 26 },
    { id: "milk", name: "牛奶", price: 18 },
    { id: "beef", name: "牛肉", price: 78 },
    { id: "soy_sauce", name: "生抽", price: 18 },
    { id: "tomato", name: "番茄", price: 14 },
    { id: "ketchup", name: "番茄酱", price: 18 },
    { id: "salt", name: "盐", price: 10 },
    { id: "cheese", name: "芝士", price: 32 },
    { id: "garlic", name: "蒜", price: 8 },
    { id: "broccoli", name: "西兰花", price: 18 },
    { id: "doubanjiang", name: "豆瓣酱", price: 22 },
    { id: "tofu", name: "豆腐", price: 10 },
    { id: "noodles", name: "面条", price: 12 },
    { id: "flour", name: "面粉", price: 14 },
    { id: "korean_chili", name: "韩式辣酱", price: 26 },
    { id: "chicken", name: "鸡肉", price: 38 },
    { id: "egg", name: "鸡蛋", price: 12 },
    { id: "butter", name: "黄油", price: 28 },
    { id: "black_pepper", name: "黑胡椒", price: 20 },
  ];
  const ING_MAP = {};
  INGREDIENTS.forEach((it) => { ING_MAP[it.id] = it; });

  /* 家常菜（顺序对应 home_dishes.webp 的 4x4）；recipe 存食材 id */
  const HOME_DISHES = [
    { key: "sandwich", cn: "三明治", recipe: ["toast", "egg", "ham", "tomato"] },
    { key: "cola_chicken", cn: "可乐鸡翅", recipe: ["chicken", "cola", "soy_sauce"] },
    { key: "miso_soup", cn: "味增汤", recipe: ["tofu", "seaweed", "miso"] },
    { key: "sushi", cn: "寿司", recipe: ["rice", "seaweed", "salmon"] },
    { key: "pizza", cn: "披萨", recipe: ["flour", "cheese", "tomato", "ketchup"] },
    { key: "ramen", cn: "拉面", recipe: ["noodles", "chicken", "egg", "soy_sauce"] },
    { key: "curry_rice", cn: "日式咖喱饭", recipe: ["rice", "chicken", "potato", "curry"] },
    { key: "salmon", cn: "烤三文鱼", recipe: ["salmon", "lemon", "butter", "black_pepper"] },
    { key: "tomato_egg", cn: "番茄炒蛋", recipe: ["tomato", "egg", "salt"] },
    { key: "bolognese", cn: "番茄肉酱意面", recipe: ["noodles", "beef", "tomato", "ketchup"] },
    { key: "bibimbap", cn: "石锅拌饭", recipe: ["rice", "beef", "egg", "korean_chili"] },
    { key: "braised_ribs", cn: "红烧排骨", recipe: ["ribs", "soy_sauce", "rock_sugar"] },
    { key: "garlic_broccoli", cn: "蒜蓉西兰花", recipe: ["broccoli", "garlic", "salt"] },
    { key: "omurice", cn: "蛋包饭", recipe: ["rice", "egg", "ketchup"] },
    { key: "butter_steak", cn: "香煎黄油牛排", recipe: ["beef", "butter", "black_pepper"] },
    { key: "mapo_tofu", cn: "麻婆豆腐", recipe: ["tofu", "beef", "doubanjiang"] },
  ];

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
      sheetImg: STORE_SPRITE,
      cols: SHEET_COLS,
      rows: SHEET_ROWS,
      col: i % SHEET_COLS,
      row: Math.floor(i / SHEET_COLS),
    };
  });

  HOME_DISHES.forEach((d, i) => {
    DISH[d.key] = {
      cn: d.cn,
      sheet: true,
      sheetImg: DISH_SPRITE,
      cols: 4,
      rows: 4,
      col: i % 4,
      row: Math.floor(i / 4),
      recipeIds: d.recipe,
      recipe: d.recipe.map((id) => (ING_MAP[id] || {}).name || id),
    };
  });
  DISH.tamagoyaki.recipeIds = ["egg", "milk"];
  DISH.tamagoyaki.recipe = DISH.tamagoyaki.recipeIds.map((id) => ING_MAP[id].name);
  DISH.pancake.recipeIds = ["flour", "egg", "milk"];
  DISH.pancake.recipe = DISH.pancake.recipeIds.map((id) => ING_MAP[id].name);

  Object.keys(DISH).forEach((k) => {
    if (typeof PRICES[k] === "number") DISH[k].price = PRICES[k];
  });

  /* ---------- 食材库存 ---------- */
  const INV_KEY = "box_ingredients_v1";
  function readInv() {
    try {
      const s = JSON.parse(localStorage.getItem(INV_KEY) || "null");
      const counts = s && s.counts && typeof s.counts === "object" ? s.counts : {};
      const out = {};
      Object.keys(counts).forEach((k) => {
        const n = Math.max(0, Math.floor(+counts[k] || 0));
        if (n > 0) out[k] = n;
      });
      return out;
    } catch (e) { return {}; }
  }
  let inv = readInv();
  function saveInv() {
    try { localStorage.setItem(INV_KEY, JSON.stringify({ v: 1, counts: inv })); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("box-inventory-changed")); } catch (e) {}
  }
  function getCount(id) { return Math.max(0, Math.floor(+inv[id] || 0)); }
  function addIngredient(id, n) {
    if (!ING_MAP[id]) return;
    inv[id] = getCount(id) + Math.max(1, Math.floor(+n || 1));
    saveInv();
  }
  async function buyIngredient(id) {
    const it = ING_MAP[id];
    if (!it) return false;
    if (window.BOX_WALLET && !(await window.BOX_WALLET.pay(it.price, "生鲜超市·" + it.name))) return false;
    addIngredient(id, 1);
    if (window.BOX_WALLET && window.BOX_WALLET.notify) {
      window.BOX_WALLET.notify("买了「" + it.name + "」\n已有 " + getCount(id) + " 份", 1800, "good");
    }
    return true;
  }
  function tryCook(key) {
    const item = DISH[key];
    const ids = item && item.recipeIds;
    if (!ids || !ids.length) return { ok: true };
    const missing = ids.filter((id) => getCount(id) < 1)
      .map((id) => (ING_MAP[id] || {}).name || id);
    if (missing.length) return { ok: false, missing };
    ids.forEach((id) => {
      inv[id] = getCount(id) - 1;
      if (inv[id] <= 0) delete inv[id];
    });
    saveInv();
    return { ok: true };
  }

  async function pay(key, source) {
    const item = DISH[key];
    const price = item && item.price ? item.price : 0;
    if (!price || !window.BOX_WALLET) return true;
    return await window.BOX_WALLET.pay(price, source + "·" + item.cn);
  }
  function walletText() {
    return window.BOX_WALLET ? ("零花钱 " + window.BOX_WALLET.fmt(window.BOX_WALLET.getBalance())) : "";
  }

  function spriteStyle(item) {
    const cols = item.cols || SHEET_COLS, rows = item.rows || SHEET_ROWS;
    const x = (item.col / (cols - 1)) * 100;
    const y = (item.row / (rows - 1)) * 100;
    return "background-image:url('" + (item.sheetImg || STORE_SPRITE) + "');background-position:" +
      x.toFixed(4) + "% " + y.toFixed(4) + "%;background-size:" + (cols * 100) + "% " + (rows * 100) + "%;";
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
      im.style.cssText = spriteStyle(item);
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
      b.onclick = async () => {
        if (!(await pay(k, "咖啡馆"))) return;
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
          '<span class="cab-pic"><span class="cab-sprite" style="' + spriteStyle(item) + '"></span></span>' +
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
      btn.onclick = async (e) => {
        e.stopPropagation();
        const k = btn.dataset.key;
        if (!(await pay(k, "便利店"))) return;
        close();
        if (onPick) onPick(k);
      };
    });
    box.onclick = (e) => { if (e.target === box) { e.stopPropagation(); close(); } };
    box.hidden = false;
  }

  /* 把新家常菜追加到厨房菜单（app.js 随后会统一绑定点击） */
  function addKitchenItems() {
    const menu = document.getElementById("kitchen-menu");
    if (!menu) return;
    const back = document.getElementById("kitchen-back");
    HOME_DISHES.forEach((d) => {
      if (menu.querySelector('[data-dish="' + d.key + '"]')) return;
      const b = document.createElement("button");
      b.dataset.dish = d.key;
      b.textContent = d.cn;
      b.title = "需要食材：" + (DISH[d.key].recipe || []).join("、");
      menu.insertBefore(b, back || null);
    });
  }
  addKitchenItems();

  window.BOX_FOOD = {
    show, hide, openOrderMenu, openBuyMenu, DISH,
    STORE_SECTIONS, STORE_SPRITE, HOME_DISHES,
    INGREDIENTS, ING_MAP, FRESH_SPRITE: "assets/food/fresh_ingredients.webp?v=127",
    getCount, addIngredient, buyIngredient, tryCook,
    get inventory() { return { ...inv }; },
    RECIPES: Object.keys(DISH).reduce((o, k) => {
      if (DISH[k].recipe) o[k] = DISH[k].recipe;
      return o;
    }, {}),
  };
})();
