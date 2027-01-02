/* 空盒子 · 电玩城消消乐
   ------------------------------------------------------------
   5 种桌宠：Load 毛茸茸 / 左见 毛茸茸 / Load 睡觉 / 左见 睡觉 / 林创 睡觉
   横或竖 3 个以上同款一起消，每消 1 个 +3 分
   60 秒内 100 分通关
*/
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);

  const COLS = 8, ROWS = 7;
  const GOAL = 100, SECONDS = 60, PER = 3;

  /* 五种桌宠（图片还没定稿的先占位，之后换图片只要改这里） */
  const TYPES = [
    { id: "load_fluff", name: "Load 毛茸茸", img: "assets/mini/load_fluff.png" },
    { id: "zuo_fluff",  name: "左见 毛茸茸", img: "assets/mini/zuo_fluff.png" },
    { id: "load_sleep", name: "Load 睡觉",   img: "assets/mini/load_sleep.png" },
    { id: "zuo_sleep",  name: "左见 睡觉",   img: "assets/mini/zuo_sleep.png" },
    { id: "lc_sleep",   name: "林创 睡觉",   img: "assets/mini/lc_sleep.png" },
  ];

  let grid = [];            // grid[r][c] = 类型下标
  let score = 0, left = SECONDS, timer = null;
  let running = false, picking = null, busy = false;
  let onFinish = null;

  const rand = () => Math.floor(Math.random() * TYPES.length);

  /* ---------- 初始化棋盘（保证开局没有三连） ---------- */
  function newBoard() {
    do {
      grid = [];
      for (let r = 0; r < ROWS; r++) {
        grid.push([]);
        for (let c = 0; c < COLS; c++) {
          let t = rand();
          let guard = 0;
          while (guard++ < 30 && (
            (c >= 2 && grid[r][c-1] === t && grid[r][c-2] === t) ||
            (r >= 2 && grid[r-1][c] === t && grid[r-2][c] === t)
          )) t = rand();
          grid[r][c] = t;
        }
      }
    } while (findMatches().length > 0);
  }

  /* ---------- 找所有三连以上 ---------- */
  function findMatches() {
    const hit = new Set();
    // 横向
    for (let r = 0; r < ROWS; r++) {
      let run = 1;
      for (let c = 1; c <= COLS; c++) {
        const same = c < COLS && grid[r][c] === grid[r][c-1];
        if (same) run++;
        else {
          if (run >= 3) for (let k = c - run; k < c; k++) hit.add(r * COLS + k);
          run = 1;
        }
      }
    }
    // 纵向
    for (let c = 0; c < COLS; c++) {
      let run = 1;
      for (let r = 1; r <= ROWS; r++) {
        const same = r < ROWS && grid[r][c] === grid[r-1][c];
        if (same) run++;
        else {
          if (run >= 3) for (let k = r - run; k < r; k++) hit.add(k * COLS + c);
          run = 1;
        }
      }
    }
    return Array.from(hit);
  }

  /* ---------- 消除 + 下落 + 补新 ---------- */
  async function resolve() {
    let combos = 0;
    while (true) {
      const hit = findMatches();
      if (!hit.length) break;
      combos++;
      score += hit.length * PER;
      updateHud();

      // 动画：标记要消的格子
      hit.forEach((idx) => {
        const el = cellEl(idx % COLS, Math.floor(idx / COLS));
        if (el) el.classList.add("pop");
      });
      await sleep(180);
      hit.forEach((idx) => { grid[Math.floor(idx / COLS)][idx % COLS] = -1; });

      // 下落
      for (let c = 0; c < COLS; c++) {
        const col = [];
        for (let r = ROWS - 1; r >= 0; r--) {
          if (grid[r][c] !== -1) col.push(grid[r][c]);
        }
        for (let r = ROWS - 1; r >= 0; r--) {
          grid[r][c] = (ROWS - 1 - r) < col.length ? col[ROWS - 1 - r] : rand();
        }
      }
      paint();
      await sleep(90);
      if (score >= GOAL) break;
    }
    return combos;
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- 交换 ---------- */
  function swap(a, b) {
    const ar = Math.floor(a / COLS), ac = a % COLS;
    const br = Math.floor(b / COLS), bc = b % COLS;
    const t = grid[ar][ac]; grid[ar][ac] = grid[br][bc]; grid[br][bc] = t;
  }

  async function trySwap(a, b) {
    if (busy || !running) return;
    const ar = Math.floor(a / COLS), ac = a % COLS;
    const br = Math.floor(b / COLS), bc = b % COLS;
    if (Math.abs(ar - br) + Math.abs(ac - bc) !== 1) return;   // 不相邻
    busy = true;
    swap(a, b);
    paint();
    await sleep(120);

    if (findMatches().length === 0) {
      swap(a, b);                      // 没消 → 换回来
      paint();
      // 抖一下，提示“这两个换不成”
      [a, b].forEach((idx) => {
        const el = cellEl(idx % COLS, Math.floor(idx / COLS));
        if (el) el.classList.add("no");
      });
      setTimeout(() => {
        [a, b].forEach((idx) => {
          const el = cellEl(idx % COLS, Math.floor(idx / COLS));
          if (el) el.classList.remove("no");
        });
      }, 260);
      busy = false;
      return;
    }
    await resolve();
    if (score >= GOAL) { finish(true); busy = false; return; }
    busy = false;
  }

  /* ---------- 画面 ---------- */
  function cellEl(c, r) {
    const box = $("#m3-board");
    if (!box) return null;
    return box.children[r * COLS + c] || null;
  }

  function paint() {
    const box = $("#m3-board");
    if (!box) return;
    box.innerHTML = "";
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = grid[r][c];
        const b = document.createElement("button");
        b.className = "m3-cell";
        b.dataset.idx = String(r * COLS + c);
        if (t >= 0) {
          const im = document.createElement("img");
          im.src = TYPES[t].img;
          im.alt = TYPES[t].name;
          b.appendChild(im);
        }
        box.appendChild(b);
      }
    }
    markPick();
  }

  function markPick() {
    const box = $("#m3-board");
    if (!box) return;
    Array.from(box.children).forEach((el) => {
      el.classList.toggle("pick", picking != null && Number(el.dataset.idx) === picking);
    });
  }

  function updateHud() {
    const s = $("#m3-score"), t = $("#m3-time");
    if (s) s.textContent = String(score);
    if (t) t.textContent = String(Math.max(0, left));
  }

  /* ---------- 计时 ---------- */
  function startTimer() {
    stopTimer();
    left = SECONDS; updateHud();
    timer = setInterval(() => {
      left--;
      updateHud();
      if (left <= 0) { stopTimer(); finish(score >= GOAL); }
    }, 1000);
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  /* ---------- 结束 ---------- */
  function finish(win) {
    running = false;
    stopTimer();
    const res = $("#m3-result");
    if (res) {
      res.hidden = false;
      res.innerHTML = "";
      const h = document.createElement("div");
      h.className = "m3-res-title";
      h.textContent = win ? "通关了" : "时间到了";
      const p = document.createElement("div");
      p.className = "m3-res-sub";
      p.textContent = win ? ("得分 " + score + " · 剩 " + Math.max(0, left) + " 秒")
                          : ("得分 " + score + " / " + GOAL);
      const again = document.createElement("button");
      again.textContent = "再来一局";
      again.onclick = async () => {
        if (window.BOX_WALLET && !(await window.BOX_WALLET.pay(5, "电玩城·消消乐"))) return;
        res.hidden = true; start();
      };
      const quit = document.createElement("button");
      quit.textContent = "离开";
      quit.onclick = () => { res.hidden = true; close(); if (onFinish) onFinish(win, score); };
      res.append(h, p, again, quit);
    }
    if (onFinish) onFinish(win, score);
  }

  /* ---------- 开关 ---------- */
  function start() {
    score = 0; left = SECONDS; picking = null; busy = false; running = true;
    const res = $("#m3-result"); if (res) res.hidden = true;
    newBoard(); paint(); updateHud(); startTimer();
  }

  async function open(cb) {
    onFinish = cb;
    const box = $("#match3");
    if (!box) return;
    if (window.BOX_WALLET && !(await window.BOX_WALLET.pay(5, "电玩城·消消乐"))) return;
    box.hidden = false;
    start();
  }

  function close() {
    const box = $("#match3");
    if (box) box.hidden = true;
    running = false; stopTimer(); busy = false; picking = null;
  }

  /* ---------- 事件 ---------- */
  function bind() {
    const board = $("#m3-board");
    if (!board || board.dataset.bound) return;
    board.dataset.bound = "1";
    board.addEventListener("click", (e) => {
      const el = e.target.closest(".m3-cell");
      if (!el || !running || busy) return;
      const idx = Number(el.dataset.idx);
      if (picking == null) { picking = idx; markPick(); return; }
      if (picking === idx) { picking = null; markPick(); return; }
      const a = picking; picking = null; markPick();
      trySwap(a, idx);
    });
    const closeBtn = $("#m3-close");
    if (closeBtn) closeBtn.addEventListener("click", () => { close(); if (onFinish) onFinish(false, score, true); });
    window.addEventListener("resize", () => { if (running) paint(); });
  }

  /* 调试：自动找一步能消的交换并走掉（无头浏览器用） */
  async function debugPlay() {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const a = r * COLS + c;
        for (const [dr, dc] of [[0,1],[1,0]]) {
          const nr = r + dr, nc = c + dc;
          if (nr >= ROWS || nc >= COLS) continue;
          const b = nr * COLS + nc;
          swap(a, b);
          const has = findMatches().length > 0;
          swap(a, b);
          if (has) {
            picking = null;
            await trySwap(a, b);
            document.title = "M3 score=" + score + " busy=" + busy;
            return score;
          }
        }
      }
    }
    document.title = "M3 没有可消的步：" + score;
    return 0;
  }

  window.BOX_MATCH3 = { open, close, bind, debugPlay };
})();
