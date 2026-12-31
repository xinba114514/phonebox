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

  /* 家常菜（顺序对应 home_dishes.webp 的 4x4） */
  const HOME_DISHES = [
    { key: "sandwich", cn: "三明治", recipe: ["吐司", "火腿", "生菜", "番茄", "鸡蛋", "芝士", "沙拉酱"] },
    { key: "cola_chicken", cn: "可乐鸡翅", recipe: ["鸡翅", "可乐", "姜", "葱", "生抽", "老抽", "料酒", "盐"] },
    { key: "miso_soup", cn: "味增汤", recipe: ["味增", "豆腐", "裙带菜", "葱", "木鱼花", "水"] },
    { key: "sushi", cn: "寿司", recipe: ["米饭", "海苔", "寿司醋", "黄瓜", "蟹棒/三文鱼", "鸡蛋", "芥末", "酱油"] },
    { key: "pizza", cn: "披萨", recipe: ["高筋面粉", "酵母", "温水", "橄榄油", "番茄酱", "马苏里拉芝士", "香肠/培根", "青椒", "蘑菇"] },
    { key: "ramen", cn: "拉面", recipe: ["拉面", "猪骨/鸡骨汤", "叉烧肉", "溏心蛋", "海苔", "葱", "玉米", "酱油"] },
    { key: "curry_rice", cn: "日式咖喱饭", recipe: ["米饭", "咖喱块", "土豆", "胡萝卜", "洋葱", "鸡肉/牛肉", "水", "油"] },
    { key: "salmon", cn: "烤三文鱼", recipe: ["三文鱼", "盐", "黑胡椒", "橄榄油", "柠檬", "黄油"] },
    { key: "tomato_egg", cn: "番茄炒蛋", recipe: ["番茄", "鸡蛋", "葱", "盐", "糖", "油"] },
    { key: "bolognese", cn: "番茄肉酱意面", recipe: ["意面", "牛肉末", "番茄", "洋葱", "蒜", "番茄酱", "橄榄油", "盐", "黑胡椒", "芝士"] },
    { key: "bibimbap", cn: "石锅拌饭", recipe: ["米饭", "牛肉末/猪肉", "鸡蛋", "菠菜", "胡萝卜", "豆芽", "香菇", "韩式辣酱", "香油", "芝麻"] },
    { key: "braised_ribs", cn: "红烧排骨", recipe: ["排骨", "姜", "葱", "冰糖", "生抽", "老抽", "料酒", "八角", "桂皮", "盐"] },
    { key: "garlic_broccoli", cn: "蒜蓉西兰花", recipe: ["西兰花", "蒜", "盐", "油", "蚝油"] },
    { key: "omurice", cn: "蛋包饭", recipe: ["米饭", "鸡蛋", "鸡肉/火腿", "洋葱", "番茄酱", "盐", "油"] },
    { key: "butter_steak", cn: "香煎黄油牛排", recipe: ["牛排", "黄油", "盐", "黑胡椒", "橄榄油", "迷迭香/百里香", "蒜"] },
    { key: "mapo_tofu", cn: "麻婆豆腐", recipe: ["嫩豆腐", "牛肉末/猪肉末", "豆瓣酱", "花椒", "蒜", "姜", "葱", "生抽", "淀粉", "油"] },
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
      recipe: d.recipe,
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
      b.title = "食材：" + d.recipe.join("、");
      menu.insertBefore(b, back || null);
    });
  }
  addKitchenItems();

  window.BOX_FOOD = {
    show, hide, openOrderMenu, openBuyMenu, DISH,
    STORE_SECTIONS, STORE_SPRITE, HOME_DISHES,
    RECIPES: HOME_DISHES.reduce((o, d) => { o[d.key] = d.recipe; return o; }, {}),
  };
})();
