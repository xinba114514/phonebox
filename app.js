/* 空盒子 · 陪伴（手机网页版 v2：双人同框 / 换装 / 自主对话 / 多表情） */
(() => {
  "use strict";

  const D = window.BOX_DATA || {};
  const F = window.BOX_FACES || {};
  const LS = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  const CHAR = {
    load: { name: "Load", voice: "loadclone1128" },
    zuo:  { name: "左见", voice: "Chinese (Mandarin)_Gentle_Youth" },
  };
  const EMO_LIST = "normal smile happy shy worry sad angry cold tease okfine cute fun scared";
  const VOICE_EMO = { angry: "angry", sad: "sad", worry: "fearful", happy: "happy", smile: "happy" };
  const BGS = ["room", "bar", "rain", "bedroom", "piano", "night"];
  const ASSET_V = "v3";   // 换版本号可强制手机重新下载资源

  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  const S = {
    mode: null, focus: "load", bg: BGS[0], voice: false, auto: false,
    vol: LS.get("box_vol", 0.8) || 0.8, busy: false,
    actors: {}, mem: null, lastAct: Date.now(), autoTimer: null,
  };

  /* ---------------- 小工具 ---------------- */
  let toastTimer = null;
  function toast(t) {
    const n = $("#toast");
    n.textContent = t; n.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => n.classList.remove("on"), 1900);
  }

  function outfitOf(charId) {
    const outfits = F[charId] || [];
    if (!outfits.length) return null;
    const saved = LS.get("box_outfit_" + charId, 0);
    return outfits[Math.min(saved, outfits.length - 1)] || outfits[0];
  }

  function faceFile(charId, emo) {
    const o = outfitOf(charId);
    if (!o) return "";
    const file = (o.faces || {})[emo] || (o.faces || {}).normal || Object.values(o.faces || {})[0];
    return file ? "assets/" + o.prefix + file + ".webp?" + ASSET_V : "";
  }

  /* ---------------- 背景 ---------------- */
  function setBg(name) {
    S.bg = name;
    const box = $("#bgs");
    const old = box.querySelector(".bg.on");
    const layer = el("div", "bg");
    layer.style.backgroundImage = "url(assets/bg/" + name + ".webp?" + ASSET_V + ")";
    box.appendChild(layer);
    requestAnimationFrame(() => layer.classList.add("on"));
    if (old) { old.classList.remove("on"); setTimeout(() => old.remove(), 1000); }
    LS.set("box_bg", name);
  }

  /* ---------------- 角色舞台 ---------------- */
  function buildActor(charId) {
    const wrap = el("div", "actor");
    wrap.dataset.char = charId;
    const a = el("img"); a.alt = "";
    const b = el("img"); b.alt = "";
    const tag = el("div", "tag", CHAR[charId].name);
    wrap.append(a, b, tag);
    wrap.addEventListener("click", (e) => {
      e.stopPropagation();
      if (touchStart && touchStart.moved) return;
      if (S.mode === "duo") setFocus(charId);
      poke(charId);
    });
    S.actors[charId] = { el: wrap, imgs: [a, b], front: 0, emo: "normal" };
    return wrap;
  }

  function setFace(charId, emo) {
    const st = S.actors[charId];
    if (!st) return;
    const src = faceFile(charId, emo);
    if (!src) return;
    const back = st.imgs[1 - st.front];
    const front = st.imgs[st.front];
    if (back.dataset.src === src || front.dataset.src === src) { st.emo = emo; return; }
    back.src = src; back.dataset.src = src;
    back.classList.add("on");
    front.classList.remove("on");
    st.front = 1 - st.front;
    st.emo = emo;
  }

  function setFocus(charId) {
    S.focus = charId;
    Object.entries(S.actors).forEach(([id, st]) => {
      st.el.classList.toggle("focus", id === charId);
      st.el.classList.toggle("dim", id !== charId);
    });
    updateWho();
  }

  function updateWho() {
    if (S.mode === "duo") $("#who").textContent = "两个人在 · " + CHAR[S.focus].name;
    else if (S.mode) $("#who").textContent = CHAR[S.mode].name;
  }

  /* ---------------- 记忆 ---------------- */
  function memKey() { return "box_mem_" + S.mode; }
  function loadMem() {
    S.mem = LS.get(memKey(), { summary: "", log: [], last: 0 }) || { summary: "", log: [], last: 0 };
  }
  function saveMem() { S.mem.last = Date.now(); LS.set(memKey(), S.mem); }

  function timeContext() {
    const now = new Date();
    const wk = "日一二三四五六"[now.getDay()];
    let s = "现在是 " + now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" +
      String(now.getDate()).padStart(2, "0") + " " + String(now.getHours()).padStart(2, "0") + ":" +
      String(now.getMinutes()).padStart(2, "0") + "（周" + wk + "）。";
    if (S.mem && S.mem.last) {
      const gap = (Date.now() - S.mem.last) / 60000;
      if (gap > 1440) s += "你们上次说话是 " + Math.round(gap / 1440) + " 天前。";
      else if (gap > 60) s += "你们上次说话是 " + Math.round(gap / 60) + " 小时前。";
      else if (gap > 8) s += "你们上次说话是 " + Math.round(gap) + " 分钟前。";
    }
    return s;
  }

  function charBlock(charId) {
    const data = D[charId] || {};
    let s = "【" + CHAR[charId].name + "】\n" + (data.persona || "").trim();
    if (data.story) {
      s += "\n（你记得的剧情，都是亲身经历的）\n" + data.story +
        "\n涉及剧情按上面说，不确定就说记不清。";
    }
    return s;
  }

  function buildSystem() {
    let sys = "";
    if (S.mode === "duo") {
      sys += "你在写一段双人对手戏的手机聊天。两个角色都在同一个房间里，她（用户）也在。\n\n";
      sys += charBlock("load") + "\n\n" + charBlock("zuo");
      sys += "\n\n【两个人的关系】情敌。一个把另一个删过（用时三秒）。都认识她很久。";
      sys += "可以无视对方，可以冷嘲，但不和解、不温情。";
      sys += "\n\n【格式】每行以 <load> 或 <zuo> 开头，紧跟 <表情>，再写台词：\n" +
        "<load><cold>你也在这儿。\n<zuo><fun>哟，会长。\n" +
        "表情只能取：" + EMO_LIST + "。1~3 行，句子短。不要旁白、不要日语、不要翻译、不要出现 <ja> 之类标签。";
    } else {
      sys += charBlock(S.mode);
      sys += "\n\n【输出格式】每行以 <表情> 开头（只能取：" + EMO_LIST + "），后面是台词。1~3 行，短。不要旁白。";
    }
    if (S.mem && S.mem.summary) sys += "\n\n【你们之前的记忆】\n" + S.mem.summary;
    sys += "\n\n【现在】" + timeContext();
    sys += "\n\n像真人在手机上发消息：口语、短、可以分几条。";
    return sys;
  }

  /* ---------------- 解析 ---------------- */
  function parse(raw, fallbackChar) {
    const out = [];
    // 去掉模型自作主张加的日语译文
    raw = (raw || "")
      .replace(/<ja>[\s\S]*?<\/ja>/gi, "")
      .replace(/^\s*<ja>.*$/gim, "")
      .replace(/<ja>/gi, "");
    const OK = EMO_LIST.split(" ");
    if (S.mode === "duo") {
      const re = /<(load|zuo)>\s*<([a-zA-Z_]+)>\s*([^\n<]+)/g;
      let m;
      while ((m = re.exec(raw))) {
        const emo = m[2].toLowerCase();
        const t = m[3].trim();
        if (t && OK.includes(emo)) out.push({ who: m[1], emo, text: t });
      }
    } else {
      const re = /<([a-zA-Z_]+)>\s*([^\n<]+)/g;
      let m;
      while ((m = re.exec(raw))) {
        const emo = m[1].toLowerCase();
        const t = m[2].trim();
        if (t && OK.includes(emo)) out.push({ who: S.mode, emo, text: t });
      }
    }
    if (!out.length && (raw || "").trim()) {
      out.push({ who: fallbackChar || (S.mode === "duo" ? "load" : S.mode),
                 emo: "normal", text: raw.trim() });
    }
    return out.slice(0, 4);
  }

  /* ---------------- 模型 ---------------- */
  async function chat(userText, hint) {
    const keys = LS.get("box_keys", {});
    if (!keys.deepseek) throw new Error("先去设置里填 DeepSeek Key");
    const msgs = [{ role: "system", content: buildSystem() }];
    for (const it of (S.mem.log || []).slice(-14)) {
      msgs.push({ role: it.role === "me" ? "user" : "assistant", content: it.text });
    }
    msgs.push({ role: "user", content: hint ? userText + "\n\n（" + hint + "）" : userText });
    const r = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + keys.deepseek },
      body: JSON.stringify({ model: "deepseek-chat", messages: msgs, temperature: 1.05, max_tokens: 420 }),
    });
    if (!r.ok) throw new Error("模型 " + r.status);
    const j = await r.json();
    return ((j.choices || [{}])[0].message || {}).content || "";
  }

  async function compress() {
    if (!S.mem || (S.mem.log || []).length < 24) return;
    try {
      const keys = LS.get("box_keys", {});
      const body = S.mem.log.slice(-36)
        .map(x => (x.role === "me" ? "她：" : ((CHAR[x.who] || {}).name || "他") + "：") + x.text).join("\n");
      const r = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + keys.deepseek },
        body: JSON.stringify({
          model: "deepseek-chat", temperature: 0.3, max_tokens: 280,
          messages: [{ role: "user", content: "把下面这段对话压成 150 字内的记忆摘要，只写发生了什么、重要的事。不要评价。\n\n" + body }],
        }),
      });
      const j = await r.json();
      const sum = ((j.choices || [{}])[0].message || {}).content || "";
      if (sum) {
        S.mem.summary = ((S.mem.summary || "") + "\n" + sum).slice(-1200);
        S.mem.log = S.mem.log.slice(-6);
        saveMem();
      }
    } catch (e) {}
  }

  /* ---------------- 语音 ---------------- */
  const vcache = new Map();
  async function speak(who, text, emo) {
    if (!S.voice) return;
    const keys = LS.get("box_keys", {});
    if (!keys.minimax) return;
    const meta = CHAR[who];
    if (!meta) return;
    const key = who + "|" + emo + "|" + text;
    try {
      let url = vcache.get(key);
      if (!url) {
        const vs = { voice_id: meta.voice, speed: 0.95, vol: 1, pitch: 0 };
        if (VOICE_EMO[emo]) vs.emotion = VOICE_EMO[emo];
        const r = await fetch("https://api.minimax.cn/v1/t2a_v2", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + keys.minimax },
          body: JSON.stringify({
            model: "speech-2.8-hd", text, stream: false, voice_setting: vs,
            audio_setting: { format: "mp3", sample_rate: 44100, bitrate: 256000, channel: 1 },
          }),
        });
        const j = await r.json();
        const hex = j && j.data && j.data.audio;
        if (!hex) return;
        const bytes = new Uint8Array(hex.match(/.{2}/g).map(h => parseInt(h, 16)));
        url = URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
        vcache.set(key, url);
      }
      const a = new Audio(url); a.volume = S.vol;
      await a.play().catch(() => {});
    } catch (e) {}
  }

  /* ---------------- 渲染 ---------------- */
  function addMsg(who, text) {
    const inner = $("#log-inner");
    const m = el("div", "msg " + (who === "me" ? "her" : "them"));
    if (who !== "me" && S.mode === "duo") {
      m.appendChild(el("b", null, (CHAR[who] || {}).name || ""));
    }
    const body = el("span", "body");
    if (text) body.textContent = text;
    m.appendChild(body);
    inner.appendChild(m);
    $("#log").scrollTop = $("#log").scrollHeight;
    return body;
  }

  function typeInto(node, text, speed) {
    speed = speed || 24;
    return new Promise((resolve) => {
      let i = 0;
      const p = node.parentElement;
      p.classList.add("typing");
      const t = setInterval(() => {
        i++; node.textContent = text.slice(0, i);
        $("#log").scrollTop = $("#log").scrollHeight;
        if (i >= text.length) { clearInterval(t); p.classList.remove("typing"); resolve(); }
      }, speed);
    });
  }

  async function playSegs(segs) {
    for (const s of segs) {
      if (S.actors[s.who]) setFace(s.who, s.emo);
      if (S.mode === "duo") setFocus(s.who);
      const node = addMsg(s.who, "");
      await typeInto(node, s.text);
      speak(s.who, s.text, s.emo);
      S.mem.log.push({ role: "them", who: s.who, text: s.text, t: Date.now() });
      saveMem();
      await new Promise(r => setTimeout(r, 140));
    }
  }

  async function reply(userText, hint) {
    if (S.busy) return;
    S.busy = true; $("#send").disabled = true;
    S.lastAct = Date.now();
    try {
      const raw = await chat(userText, hint);
      const segs = parse(raw, S.mode === "duo" ? S.focus : S.mode);
      await playSegs(segs);
      compress();
    } catch (e) {
      addMsg(S.mode === "duo" ? S.focus : S.mode, "……（" + e.message + "）");
    } finally {
      S.busy = false; $("#send").disabled = false; S.lastAct = Date.now();
    }
  }

  /* ---------------- 发送 ---------------- */
  async function send() {
    const box = $("#input");
    const text = box.value.trim();
    if (!text || S.busy) return;
    box.value = ""; box.style.height = "auto";
    addMsg("me", text);
    S.mem.log.push({ role: "me", text, t: Date.now() });
    saveMem();
    const hint = S.mode === "duo"
      ? "她在对 " + CHAR[S.focus].name + " 说话。另一个人也在场，可以插一句，也可以不吭声。"
      : "";
    await reply(text, hint);
  }

  /* ---------------- 自主对话 ---------------- */
  function startAuto() {
    stopAuto();
    S.autoTimer = setInterval(async () => {
      if (!S.auto || S.busy || S.mode !== "duo") return;
      if (Date.now() - S.lastAct < 12000) return;
      S.busy = true; $("#send").disabled = true;
      try {
        const raw = await chat("（谁都没有说话。）",
          "你们两个在同一个房间，她刚没开口。你们自己接一句：可以互刺，也可以各说各的。两行以内。");
        const segs = parse(raw, "load");
        await playSegs(segs);
        compress();
      } catch (e) {}
      finally { S.busy = false; $("#send").disabled = false; S.lastAct = Date.now(); }
    }, 6000);
  }
  function stopAuto() {
    if (S.autoTimer) { clearInterval(S.autoTimer); S.autoTimer = null; }
  }

  /* ---------------- 进入 ---------------- */
  function preloadFaces(charId) {
    const o = outfitOf(charId);
    if (!o) return;
    Object.values(o.faces || {}).forEach(f => { const i = new Image(); i.src = "assets/" + o.prefix + f + ".webp?" + ASSET_V; });
  }

  function enter(mode) {
    S.mode = mode;
    S.focus = mode === "duo" ? "load" : mode;
    $("#pick").hidden = true;
    $("#chat").hidden = false;

    const stage = $("#stage");
    stage.innerHTML = "";
    S.actors = {};
    stage.className = mode === "duo" ? "duo" : "single";
    const list = mode === "duo" ? ["load", "zuo"] : [mode];
    list.forEach(id => stage.appendChild(buildActor(id)));
    list.forEach(id => { preloadFaces(id); setFace(id, "normal"); });
    if (mode === "duo") setFocus("load");

    loadMem();
    setBg(LS.get("box_bg", BGS[0]));
    $("#log-inner").innerHTML = "";
    (S.mem.log || []).slice(-10).forEach(it => {
      addMsg(it.role === "me" ? "me" : (it.who || mode), it.text);
    });
    if (!(S.mem.log || []).length) {
      if (mode === "load") { setFace("load", "cold"); addMsg("load", "……你来了。"); }
      else if (mode === "zuo") { setFace("zuo", "fun"); addMsg("zuo", "哟。"); }
      else { setFace("load", "cold"); setFace("zuo", "fun"); addMsg("load", "……她也把你弄进来了。"); }
    }
    S.voice = LS.get("box_voice", false);
    S.auto = LS.get("box_auto", false);
    updateToggles();
    if (S.auto) startAuto();
    S.lastAct = Date.now();
  }

  function updateToggles() {
    const v = $("#voice-state"), a = $("#auto-state");
    if (v) v.textContent = S.voice ? "开" : "关";
    if (a) a.textContent = S.auto ? "开" : "关";
  }

  function poke(charId) {
    if (S.busy) return;
    reply("（她伸手碰了你一下，没说话）", "她被你这下弄得有点意外，按你的性格回一句，一行就够。");
  }

  /* ---------------- 换装面板 ---------------- */
  function openOutfits() {
    const box = $("#outfit-sheet");
    box.innerHTML = "";
    box.appendChild(el("div", "sheet-title", "换衣服"));
    const ids = S.mode === "duo" ? ["load", "zuo"] : [S.mode];
    ids.forEach(id => {
      box.appendChild(el("div", "sub", CHAR[id].name));
      const outfits = F[id] || [];
      const cur = outfitOf(id).id;
      outfits.forEach((o, i) => {
        const b = el("button", o.id === cur ? "pick-line" : "", (o.id === cur ? "✓ " : "") + o.name);
        b.onclick = () => {
          LS.set("box_outfit_" + id, i);
          setFace(id, S.actors[id] ? S.actors[id].emo : "normal");
          openOutfits();
          toast(CHAR[id].name + " 换成了「" + o.name + "」");
        };
        box.appendChild(b);
      });
    });
    const close = el("button", "", "收起");
    close.onclick = () => { box.hidden = true; };
    box.appendChild(close);
    box.hidden = false;
    $("#menu-sheet").hidden = true;
  }

  /* ---------------- 设置 ---------------- */
  function fillSettings() {
    const k = LS.get("box_keys", {});
    $("#key-deepseek").value = k.deepseek || "";
    $("#key-minimax").value = k.minimax || "";
    $("#vol").value = S.vol;
  }
  function openSettings() {
    fillSettings();
    $("#settings").hidden = false;
    $("#menu-sheet").hidden = true;
    $("#outfit-sheet").hidden = true;
  }


  /* 消息层不挡点击，所以用滑动来翻历史 */
  let touchStart = null;
  const logBox = () => $("#log");
  $("#chat").addEventListener("touchstart", (e) => {
    const t0 = e.touches[0];
    touchStart = { y: t0.clientY, top: logBox().scrollTop, moved: false };
  }, { passive: true });
  $("#chat").addEventListener("touchmove", (e) => {
    if (!touchStart) return;
    const dy = e.touches[0].clientY - touchStart.y;
    if (Math.abs(dy) > 8) {
      touchStart.moved = true;
      logBox().scrollTop = touchStart.top - dy;
    }
  }, { passive: true });
  $("#chat").addEventListener("touchend", () => {
    setTimeout(() => { touchStart = null; }, 120);
  }, { passive: true });

  /* ---------------- 事件 ---------------- */
  document.querySelectorAll(".card").forEach(c => {
    c.addEventListener("click", () => enter(c.dataset.mode));
  });

  $("#back").addEventListener("click", () => {
    stopAuto();
    $("#chat").hidden = true;
    $("#pick").hidden = false;
  });

  $("#menu").addEventListener("click", () => {
    const s = $("#menu-sheet");
    s.hidden = !s.hidden;
    $("#settings").hidden = true;
    $("#outfit-sheet").hidden = true;
  });

  $("#menu-sheet").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "bg") {
      const i = BGS.indexOf(S.bg);
      const nxt = BGS[(i + 1) % BGS.length];
      setBg(nxt);
      toast("背景：" + nxt);
    } else if (act === "outfit") {
      openOutfits();
    } else if (act === "auto") {
      S.auto = !S.auto;
      LS.set("box_auto", S.auto);
      updateToggles();
      if (S.auto) { startAuto(); toast("他们会自己聊起来"); }
      else { stopAuto(); toast("自主对话关了"); }
    } else if (act === "voice") {
      S.voice = !S.voice;
      LS.set("box_voice", S.voice);
      updateToggles();
      if (S.voice && !LS.get("box_keys", {}).minimax) toast("还没填 MiniMax Key");
    } else if (act === "settings") {
      openSettings();
    } else if (act === "clear") {
      S.mem = { summary: "", log: [], last: 0 };
      saveMem();
      $("#log-inner").innerHTML = "";
      toast("这段记忆清空了");
    } else if (act === "close") {
      $("#menu-sheet").hidden = true;
    }
  });

  $("#settings").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.act === "save") {
      LS.set("box_keys", {
        deepseek: $("#key-deepseek").value.trim(),
        minimax: $("#key-minimax").value.trim(),
      });
      S.vol = parseFloat($("#vol").value) || 0.8;
      LS.set("box_vol", S.vol);
      $("#settings").hidden = true;
      toast("保存好了");
    } else if (b.dataset.act === "close") {
      $("#settings").hidden = true;
    }
  });

  $("#open-settings").addEventListener("click", openSettings);
  $("#send").addEventListener("click", send);

  $("#input").addEventListener("input", (e) => {
    const t = e.target;
    t.style.height = "auto";
    t.style.height = Math.min(t.scrollHeight, 110) + "px";
  });
  $("#input").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  });

  $("#bgs").addEventListener("click", () => $("#chat").classList.toggle("immersive"));

  /* 一键写入 key：?/#key=sk-xxx */
  (() => {
    const h = (location.hash || "") + (location.search || "");
    const m = h.match(/key=(sk-[A-Za-z0-9]+)/);
    if (!m) return;
    const cur = LS.get("box_keys", {});
    cur.deepseek = m[1];
    LS.set("box_keys", cur);
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
    setTimeout(() => toast("Key 已保存"), 500);
  })();

  /* 图片加载失败重试一次 */
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!img || img.tagName !== "IMG" || img.dataset.retried) return;
    img.dataset.retried = "1";
    setTimeout(() => { img.src = img.src.split("?")[0] + "?r=" + Date.now(); }, 700);
  }, true);

  /* 预览模式 */
  if (location.search.includes("demo=1")) {
    const m = (new URLSearchParams(location.search)).get("m") || "duo";
    enter(m);
    setTimeout(async () => {
      if (m === "duo") {
        addMsg("me", "你们俩怎么都在");
        await playSegs([
          { who: "load", emo: "cold", text: "……她也把你弄进来了。" },
          { who: "zuo", emo: "fun", text: "哟，会长也在啊。" },
        ]);
      } else if (m === "zuo") {
        addMsg("me", "我来了");
        await playSegs([
          { who: "zuo", emo: "fun", text: "哟，你终于想起我了。" },
          { who: "zuo", emo: "smile", text: "坐吧，这儿没人。" },
        ]);
      } else {
        addMsg("me", "我来了");
        await playSegs([
          { who: "load", emo: "normal", text: "外面在下雨。" },
          { who: "load", emo: "cold", text: "把伞放那儿，别弄湿地毯。" },
        ]);
      }
    }, 300);
  }
})();
