/* 空盒子 · 沙地书写 v2
   ------------------------------------------------------------
   笔刷 = 预制印章（凹陷暗核 + 左上受光棱 + 沙粒），沿线盖章
   这样每一笔都有"被拨开"的立体感，而不是一团糊影
*/
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);

  const S = {
    open: false, drawing: false, last: null, size: 26,
    canvas: null, ctx: null, dpr: 1, strokes: 0,
    stamp: null, stampSize: 72,
  };

  /* ---------- 预制印章 ---------- */
  function buildStamp(size) {
    const box = size * 3;
    const c = document.createElement("canvas");
    c.width = c.height = box;
    const g = c.getContext("2d");
    const cx = box / 2, r = size / 2;

    // 1) 凹陷暗核
    const dark = g.createRadialGradient(cx, cx, 0, cx, cx, r);
    dark.addColorStop(0.0, "rgba(62,46,32,0.58)");
    dark.addColorStop(0.45, "rgba(66,50,34,0.40)");
    dark.addColorStop(0.75, "rgba(74,56,38,0.18)");
    dark.addColorStop(1.0, "rgba(74,56,38,0)");
    g.fillStyle = dark;
    g.beginPath(); g.arc(cx, cx, r, 0, Math.PI * 2); g.fill();

    // 2) 左上受光棱（光源在左上方）
    const ox = r * 0.42, oy = r * 0.42;
    const light = g.createRadialGradient(cx - ox, cx - oy, 0, cx - ox, cx - oy, r * 0.9);
    light.addColorStop(0.0, "rgba(255,250,236,0.52)");
    light.addColorStop(0.45, "rgba(255,250,236,0.26)");
    light.addColorStop(1.0, "rgba(255,250,236,0)");
    g.fillStyle = light;
    g.beginPath(); g.arc(cx - ox, cx - oy, r * 0.9, 0, Math.PI * 2); g.fill();

    // 3) 沙粒（打破平滑）
    for (let i = 0; i < size * 6; i++) {
      const a = Math.random() * Math.PI * 2;
      const rr = Math.random() * r * 1.15;
      const px = cx + Math.cos(a) * rr, py = cx + Math.sin(a) * rr;
      const s = 0.7 + Math.random() * 1.5;
      g.fillStyle = Math.random() < 0.55
        ? "rgba(70,52,36," + (0.12 + Math.random() * 0.25).toFixed(2) + ")"
        : "rgba(255,250,236," + (0.10 + Math.random() * 0.22).toFixed(2) + ")";
      g.fillRect(px, py, s, s);
    }
    return c;
  }

  /* ---------- 画布尺寸 ---------- */
  function canvasSize() {
    const c = S.canvas;
    const rect = c.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const tw = Math.round(rect.width * dpr), th = Math.round(rect.height * dpr);
    if (c.width === tw && c.height === th && S.w) return;      // 尺寸没变就不动（动了会清空）
    const prev = (c.width > 2 && c.height > 2) ? c.toDataURL("image/png") : null;
    c.width = tw; c.height = th;
    S.dpr = dpr;
    S.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    S.ctx.clearRect(0, 0, rect.width, rect.height);
    S.w = rect.width; S.h = rect.height;
    if (prev) {
      const img = new Image();
      img.onload = () => S.ctx.drawImage(img, 0, 0, S.w, S.h);
      img.src = prev;
    }
  }

  /* ---------- 盖章 ---------- */
  function stampAt(x, y, scale) {
    const s = S.stamp;
    const k = scale || 1;
    const w = (s.width / 3) * 1.6 * k;
    S.ctx.drawImage(s, x - w / 2, y - w / 2, w, w);
  }

  function segment(x0, y0, x1, y1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const step = Math.max(1.6, S.size * 0.16);
    const n = Math.max(1, Math.ceil(dist / step));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const jx = (Math.random() - 0.5) * S.size * 0.16;
      const jy = (Math.random() - 0.5) * S.size * 0.16;
      stampAt(x0 + (x1 - x0) * t + jx, y0 + (y1 - y0) * t + jy, 0.88 + Math.random() * 0.26);
    }
  }

  /* ---------- 输入 ---------- */
  function pt(e) {
    const rect = S.canvas.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    return { x: p.clientX - rect.left, y: p.clientY - rect.top };
  }
  function down(e) {
    e.preventDefault();
    S.drawing = true;
    S.last = pt(e);
    S.size = 26;
    stampAt(S.last.x, S.last.y, 1.05);
    S.strokes++;
  }
  function move(e) {
    if (!S.drawing) return;
    e.preventDefault();
    const p = pt(e);
    const d = Math.hypot(p.x - S.last.x, p.y - S.last.y);
    if (d < 1) return;
    S.size = Math.max(16, Math.min(34, 34 - d * 0.9));
    segment(S.last.x, S.last.y, p.x, p.y);
    S.last = p;
  }
  function up() { S.drawing = false; S.last = null; }

  /* ---------- 开关 ---------- */
  async function open(onDone) {
    const box = $("#sand");
    box.hidden = false;
    S.open = true;
    S.onDone = onDone;
    S.canvas = $("#sand-canvas");
    S.ctx = S.canvas.getContext("2d");
    S.stamp = buildStamp(S.stampSize);
    canvasSize();
    S.strokes = 0;
    const hint = $("#sand-hint");
    if (hint) hint.textContent = "用手指（或鼠标）在沙上写字";
  }

  function close() {
    const box = $("#sand");
    if (box) box.hidden = true;
    S.open = false; S.drawing = false;
  }

  function clearAll() { S.ctx.clearRect(0, 0, S.w, S.h); S.strokes = 0; }

  /* ---------- 绑定 ---------- */
  function bind() {
    const c = $("#sand-canvas");
    if (!c || c.dataset.bound) return;
    c.dataset.bound = "1";
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    c.addEventListener("touchstart", down, { passive: false });
    c.addEventListener("touchmove", move, { passive: false });
    c.addEventListener("touchend", up);
    window.addEventListener("resize", () => { if (S.open) canvasSize(); });

    const done = $("#sand-done");
    if (done) done.addEventListener("click", () => {
      const n = S.strokes;
      close();
      if (S.onDone) S.onDone(n);
    });
    const clr = $("#sand-clear"); if (clr) clr.addEventListener("click", clearAll);
    const ex = $("#sand-close"); if (ex) ex.addEventListener("click", close);
  }

  /* 调试：自动画一段（headless 截不到 canvas，用来看轨迹是否连续） */
  function demo() {
    const cx = S.w / 2, cy = S.h / 2;
    const pts = [];
    for (let i = 0; i <= 40; i++) pts.push({ x: cx - 240 + i * 12, y: cy + Math.sin(i / 6) * 42 });
    for (let i = 1; i < pts.length; i++) { S.size = 26; segment(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y); }
    S.strokes = 4;
  }

  window.BOX_SAND = { open, close, bind, demo };
})();
