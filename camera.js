/* 空盒子 · 拍照 / 相册
   ------------------------------------------------------------
   把当前场景（背景 + 立绘 + 台词 + 日期）合成一张图，像拍立得
   存进浏览器本地相册（最多 12 张，超出自动丢最旧的）
*/
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const W = 1280, H = 720;

  const AKEY = "box_album";
  const MAX = 12;

  function lsGet(k, d) {
    try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  function loadImg(src) {
    return new Promise((res) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
  }

  /* 当前可见的背景图 URL */
  function currentBg() {
    if (window.BOX_BG_NAME) return "assets/loc/" + window.BOX_BG_NAME + ".webp?v=10";
    const layers = Array.from(document.querySelectorAll("#photo .bgimg"));
    const pick = (el) => {
      const raw = el.style.backgroundImage || getComputedStyle(el).backgroundImage || "";
      const m = raw.match(/url\(["']?(.*?)["']?\)/);
      return m ? decodeURI(m[1]) : null;
    };
    // 1) 带 on 的那层
    for (let i = layers.length - 1; i >= 0; i--) {
      if (layers[i].classList.contains("on")) {
        const u = pick(layers[i]);
        if (u) return u;
      }
    }
    // 2) 兜底：最后一张有图的
    for (let i = layers.length - 1; i >= 0; i--) {
      const u = pick(layers[i]);
      if (u) return u;
    }
    return null;
  }

  /* 合成一张照片 */
  async function shoot(meta) {
    const photo = $("#photo");
    if (!photo) return null;
    const pr = photo.getBoundingClientRect();

    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");

    // 底：纸色
    ctx.fillStyle = "#f4ece0";
    ctx.fillRect(0, 0, W, H);

    // 背景（按 cover 铺满）
    const bgSrc = currentBg();
    if (bgSrc) {
      const im = await loadImg(bgSrc);
      if (im) {
        const k = Math.max(W / im.width, H / im.height);
        const dw = im.width * k, dh = im.height * k;
        ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
      }
    }

    // 立绘（按 DOM 里的实际位置缩放）
    const sx = W / pr.width, sy = H / pr.height;
    const cards = Array.from(document.querySelectorAll("#actors img")).filter((el) => el.classList.contains("on"));
    for (const el of cards) {
      const r = el.getBoundingClientRect();
      if (r.width < 10) continue;
      const pic = await loadImg(el.currentSrc || el.src);
      if (!pic) continue;
      ctx.drawImage(
        pic,
        (r.left - pr.left) * sx, (r.top - pr.top) * sy,
        r.width * sx, r.height * sy
      );
    }

    // 台词条（跟游戏里那版一致：深色圆角 + 名牌）
    if (meta && meta.text) {
      const bx = 96, bh = 96, by = H - bh - 96, bw = W - 96 * 2;
      ctx.save();
      ctx.fillStyle = "rgba(26,26,28,.86)";
      roundRect(ctx, bx, by, bw, bh, 16); ctx.fill();
      if (meta.who) {
        ctx.fillStyle = "rgba(255,248,238,.72)";
        ctx.font = "500 18px 'Noto Serif SC','Songti SC',serif";
        ctx.fillText(meta.who, bx + 26, by + 30);
      }
      ctx.fillStyle = "#fdf8f0";
      ctx.font = "500 26px 'Noto Serif SC','Songti SC',serif";
      wrapText(ctx, meta.text, bx + 26, by + 66, bw - 52, 34);
      ctx.restore();
    }

    // 拍立得白边 + 日期
    ctx.fillStyle = "rgba(255,255,255,.94)";
    ctx.fillRect(0, 0, W, 26);
    ctx.fillRect(0, H - 26, W, 26);
    ctx.fillRect(0, 0, 26, H);
    ctx.fillRect(W - 26, 0, 26, H);

    const d = new Date();
    const stamp = (d.getMonth() + 1) + "月" + d.getDate() + "日";
    ctx.fillStyle = "rgba(60,48,36,.62)";
    ctx.font = "400 18px 'Noto Serif SC','Songti SC',serif";
    ctx.fillText(stamp, 40, H - 36);

    return cv.toDataURL("image/jpeg", 0.78);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(ctx, text, x, y, maxW, lineH) {
    const chars = String(text).split("");
    let line = "", yy = y;
    for (const c of chars) {
      if (ctx.measureText(line + c).width > maxW) {
        ctx.fillText(line, x, yy); line = c; yy += lineH;
        if (yy > y + lineH) { ctx.fillText(line + "…", x, yy); return; }
      } else line += c;
    }
    if (line) ctx.fillText(line, x, yy);
  }

  /* ---------- 相册 ---------- */
  function album() { return lsGet(AKEY, []) || []; }

  function save(dataUrl, meta) {
    const a = album();
    a.unshift({
      d: dataUrl,
      t: Date.now(),
      who: (meta && meta.who) || "",
      text: (meta && meta.text) || "",
    });
    while (a.length > MAX) a.pop();
    try {
      lsSet(AKEY, a);
    } catch (e) {
      a.pop();
      lsSet(AKEY, a);
      return false;
    }
    return true;
  }

  function remove(i) {
    const a = album();
    a.splice(i, 1);
    lsSet(AKEY, a);
  }

  /* ---------- 预览 ---------- */
  async function preview(meta) {
    const url = await shoot(meta);
    if (!url) return;
    const box = $("#shot");
    box.hidden = false;
    box.innerHTML = "";
    const img = document.createElement("img");
    img.src = url;
    img.className = "shot-img";
    box.appendChild(img);

    const bar = document.createElement("div");
    bar.className = "shot-bar";
    const bSave = document.createElement("button");
    bSave.textContent = "存进相册";
    bSave.onclick = () => {
      const ok = save(url, meta);
      box.hidden = true;
      window.dispatchEvent(new CustomEvent("box-shot-saved", { detail: ok }));
    };
    const bNo = document.createElement("button");
    bNo.textContent = "算了";
    bNo.onclick = () => { box.hidden = true; };
    bar.appendChild(bNo); bar.appendChild(bSave);
    box.appendChild(bar);
  }

  /* ---------- 相册列表 ---------- */
  function openAlbum() {
    const box = $("#album");
    box.hidden = false;
    box.innerHTML = "";
    const title = document.createElement("div");
    title.className = "sheet-title";
    title.textContent = "相册";
    box.appendChild(title);

    const list = album();
    if (!list.length) {
      const p = document.createElement("div");
      p.className = "album-empty";
      p.textContent = "还没有照片。到哪儿都可以拍一张。";
      box.appendChild(p);
    } else {
      const grid = document.createElement("div");
      grid.className = "album-grid";
      list.forEach((it, i) => {
        const cell = document.createElement("div");
        cell.className = "album-cell";
        const im = document.createElement("img");
        im.src = it.d;
        im.onclick = () => {
          const v = $("#album-view");
          v.hidden = false;
          v.innerHTML = "";
          const big = document.createElement("img");
          big.src = it.d; big.className = "album-big";
          v.appendChild(big);
          const del = document.createElement("button");
          del.className = "album-del";
          del.textContent = "删掉这张";
          del.onclick = () => { remove(i); v.hidden = true; openAlbum(); };
          const close = document.createElement("button");
          close.className = "album-close";
          close.textContent = "关上";
          close.onclick = () => { v.hidden = true; };
          v.appendChild(del); v.appendChild(close);
        };
        cell.appendChild(im);
        const dt = document.createElement("span");
        const d = new Date(it.t);
        dt.textContent = (d.getMonth() + 1) + "/" + d.getDate();
        cell.appendChild(dt);
        grid.appendChild(cell);
      });
      box.appendChild(grid);
    }

    const row = document.createElement("div");
    row.className = "row";
    const cls = document.createElement("button");
    cls.textContent = "收起来";
    cls.onclick = () => { box.hidden = true; };
    row.appendChild(cls);
    box.appendChild(row);
  }

  window.BOX_CAM = { shoot, preview, openAlbum, album };
})();
