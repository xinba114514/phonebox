/* 空盒子 · 电玩城抓娃娃机
   ------------------------------------------------------------
   7 种娃娃：Load/左见 的普通桌宠、毛茸茸、睡觉桌宠 + 林创睡觉桌宠
   左右移动爪子 → 按「下爪」→ 抓到就进洞里
*/
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);

  const TOYS = [
    { id: "load_idle",  name: "Load 桌宠",     img: "assets/mini/load_idle.png" },
    { id: "load_fluff", name: "Load 毛茸茸",   img: "assets/mini/load_fluff.png" },
    { id: "load_sleep", name: "Load 睡觉",     img: "assets/mini/load_sleep.png" },
    { id: "zuo_idle",   name: "左见 桌宠",     img: "assets/mini/zuo_idle.png" },
    { id: "zuo_fluff",  name: "左见 毛茸茸",   img: "assets/mini/zuo_fluff.png" },
    { id: "zuo_sleep",  name: "左见 睡觉",     img: "assets/mini/zuo_sleep.png" },
    { id: "lc_sleep",   name: "林创 睡觉",     img: "assets/mini/lc_sleep.png" },
  ];

  const STORE_KEY = "box_claw_bag";
  let pit = [];            // [{x, y, toy}]
  let clawX = 0.5;         // 0..1
  let busy = false, running = false;
  let onFinish = null;
  let dir = 0, raf = null;

  function loadBag() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveBag(b) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(b)); } catch (e) {}
  }

  /* ---------- 摆娃娃 ---------- */
  function refill() {
    pit = [];
    const cols = 4, rows = 2;
    // 7 种各一个，再随机补 1 个，打乱顺序
    const bag = TOYS.map((_, i) => i);
    bag.push(Math.floor(Math.random() * TOYS.length));
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    let k = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        pit.push({
          x: 0.16 + c * 0.225 + (Math.random() - 0.5) * 0.02,
          y: 0.30 + r * 0.40 + (Math.random() - 0.5) * 0.015,
          toy: bag[k++],
        });
      }
    }
    paintPit();
  }

  function paintPit() {
    const box = $("#claw-pit");
    if (!box) return;
    box.innerHTML = "";
    pit.forEach((p, i) => {
      const im = document.createElement("img");
      im.src = TOYS[p.toy].img;
      im.alt = TOYS[p.toy].name;
      im.className = "claw-toy";
      im.style.left = (p.x * 100) + "%";
      im.style.top = (p.y * 100) + "%";
      im.dataset.i = String(i);
      box.appendChild(im);
    });
  }

  function paintClaw() {
    const arm = $("#claw-arm");
    if (!arm) return;
    arm.style.left = (clawX * 100) + "%";
  }

  function paintBag() {
    const bag = loadBag();
    const box = $("#claw-bag");
    if (!box) return;
    box.innerHTML = "";
    let total = 0;
    TOYS.forEach((t) => {
      const n = bag[t.id] || 0;
      total += n;
      if (!n) return;
      const d = document.createElement("div");
      d.className = "claw-bagitem";
      d.innerHTML = '<img src="' + t.img + '" alt=""><span>' + t.name + " ×" + n + "</span>";
      box.appendChild(d);
    });
    const cnt = $("#claw-count");
    if (cnt) cnt.textContent = String(total);
  }

  /* ---------- 移动 ---------- */
  function moveLoop() {
    if (!running) { raf = null; return; }
    if (dir !== 0 && !busy) {
      clawX = Math.max(0.08, Math.min(0.92, clawX + dir * 0.016));
      paintClaw();
    }
    raf = requestAnimationFrame(moveLoop);
  }
  function startMove(d) {
    dir = d;
    if (!raf) raf = requestAnimationFrame(moveLoop);
  }
  function stopMove() { dir = 0; }

  /* ---------- 下爪 ---------- */
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function drop() {
    if (busy || !running) return;
    busy = true;
    const arm = $("#claw-arm");
    if (arm) arm.classList.add("down");
    await sleep(520);

    // 找离爪子最近的娃娃
    let best = -1, bestD = 9;
    pit.forEach((p, i) => {
      const d = Math.abs(p.x - clawX);
      if (d < bestD) { bestD = d; best = i; }
    });

    const TOO_FAR = 0.085;
    let got = -1;
    if (best >= 0 && bestD < TOO_FAR) {
      // 越靠近中心越容易抓稳
      const chance = 1 - (bestD / TOO_FAR) * 0.55;
      if (Math.random() < chance) got = best;
    }

    if (got >= 0) {
      const toy = pit[got].toy;
      const el = document.querySelector('#claw-pit .claw-toy[data-i="' + got + '"]');
      if (el) el.classList.add("grabbed");
      await sleep(220);
      if (el) el.remove();
      pit.splice(got, 1);

      // 升起来 → 移到洞口 → 松手
      if (arm) { arm.classList.remove("down"); arm.classList.add("carry"); }
      await sleep(520);
      clawX = 0.09;
      paintClaw();
      await sleep(620);
      if (arm) arm.classList.remove("carry");

      // 入袋
      const bag = loadBag();
      bag[TOYS[toy].id] = (bag[TOYS[toy].id] || 0) + 1;
      saveBag(bag);
      paintBag();
      toast("抓到了：「" + TOYS[toy].name + "」");

      // 补一个新的娃娃
      pit.push({
        x: 0.16 + Math.floor(Math.random() * 4) * 0.225,
        y: 0.30 + Math.floor(Math.random() * 2) * 0.40,
        toy: Math.floor(Math.random() * TOYS.length),
      });
      paintPit();
      await sleep(180);
      clawX = 0.5; paintClaw();
    } else {
      if (arm) arm.classList.remove("down");
      await sleep(380);
      toast(best >= 0 && bestD < 0.16 ? "滑掉了……" : "空的");
    }

    if (arm) arm.classList.remove("carry");
    busy = false;
  }

  /* ---------- 开关 ---------- */
  function open(cb) {
    onFinish = cb;
    const box = $("#claw");
    if (!box) return;
    box.hidden = false;
    running = true;
    busy = false; dir = 0;
    clawX = 0.5;
    refill(); paintClaw(); paintBag();
    if (!raf) raf = requestAnimationFrame(moveLoop);
  }

  function close() {
    const box = $("#claw");
    if (box) box.hidden = true;
    running = false; busy = false; dir = 0;
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  function bind() {
    const L = $("#claw-left"), R = $("#claw-right"), D = $("#claw-drop");
    if (!L || L.dataset.bound) return;
    L.dataset.bound = "1";
    [L, R].forEach((b) => {
      const d = b === L ? -1 : 1;
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); startMove(d); });
      b.addEventListener("pointerup", stopMove);
      b.addEventListener("pointerleave", stopMove);
      b.addEventListener("pointercancel", stopMove);
      b.addEventListener("touchstart", (e) => { e.preventDefault(); startMove(d); }, { passive: false });
      b.addEventListener("touchend", stopMove);
    });
    D && D.addEventListener("click", () => drop());
    $("#claw-close") && $("#claw-close").addEventListener("click", () => {
      const bag = loadBag();
      const total = Object.values(bag).reduce((a, b) => a + b, 0);
      close();
      if (onFinish) onFinish(total);
    });
    window.addEventListener("keydown", (e) => {
      if (!running) return;
      if (e.key === "ArrowLeft") startMove(-1);
      if (e.key === "ArrowRight") startMove(1);
      if (e.key === " " || e.key === "ArrowDown") { e.preventDefault(); drop(); }
    });
    window.addEventListener("keyup", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") stopMove();
    });
  }

  window.BOX_CLAW = { open, close, bind };
})();
