/* 空盒子 · 食物 / 点单
   ------------------------------------------------------------
   厨房：让 Load 做 厚蛋烧 / 小熊松饼 / 蛋包饭
   咖啡馆：点单 —— 美式 / 矿泉水 / 可丽饼 / 芝士汉堡套餐
*/
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);

  const DISH = {
    tamagoyaki: { cn: "厚蛋烧", img: "assets/food/tamagoyaki.png" },
    pancake:    { cn: "小熊松饼", img: "assets/food/pancake.png" },
    omurice:    { cn: "蛋包饭", img: "assets/food/omurice.png" },
    coffee:     { cn: "美式咖啡", img: "assets/food/coffee.png" },
    water:      { cn: "矿泉水", img: "assets/food/water.png" },
    crepe:      { cn: "可丽饼", img: "assets/food/crepe.png" },
    burger:     { cn: "芝士汉堡套餐", img: "assets/food/burger.png" },
    oden:       { cn: "关东煮", img: "assets/food/oden.png" },
    chips:      { cn: "薯片", img: "assets/food/chips.png" },
    soda:       { cn: "汽水", img: "assets/food/soda.png" },
    orange:     { cn: "橙汁", img: "assets/food/orange.png" },
    tart:       { cn: "烤蛋挞", img: "assets/food/tart.png" },
    wafer:      { cn: "威化饼干", img: "assets/food/wafer.png" },
  };

  function show(key) {
    const item = DISH[key];
    if (!item) return;
    const box = $("#food-view");
    if (!box) return;
    box.innerHTML = "";
    const im = document.createElement("img");
    im.className = "fv-img";
    im.src = item.img;
    const t = document.createElement("div");
    t.className = "fv-title";
    t.textContent = item.cn;
    const btn = document.createElement("button");
    btn.className = "fv-close";
    btn.textContent = "放下";
    btn.onclick = () => { box.hidden = true; };
    box.appendChild(im); box.appendChild(t); box.appendChild(btn);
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

    ["coffee", "water", "crepe", "burger"].forEach((k) => {
      const b = document.createElement("button");
      b.className = "order-row";
      b.innerHTML = '<img src="' + DISH[k].img + '" alt=""><span>' + DISH[k].cn + "</span>";
      b.onclick = () => {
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

  /* 便利店购买面板 */
  function openBuyMenu(onPick) {
    const box = $("#buy-menu");
    if (!box) return;
    box.hidden = false;
    box.innerHTML = "";
    const title = document.createElement("div");
    title.className = "sheet-title";
    title.textContent = "买点什么";
    box.appendChild(title);

    ["oden", "chips", "soda", "orange", "tart", "wafer"].forEach((k) => {
      const b = document.createElement("button");
      b.className = "order-row";
      b.innerHTML = '<img src="' + DISH[k].img + '" alt=""><span>' + DISH[k].cn + "</span>";
      b.onclick = () => { box.hidden = true; if (onPick) onPick(k); };
      box.appendChild(b);
    });
    const cls = document.createElement("button");
    cls.textContent = "算了";
    cls.onclick = () => { box.hidden = true; };
    box.appendChild(cls);
  }

  window.BOX_FOOD = { show, hide, openOrderMenu, openBuyMenu, DISH };
})();
