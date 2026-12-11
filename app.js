/* 空盒子 · 陪伴（手机网页版） */
(() => {
  "use strict";

  const D = window.BOX_DATA || {};
  const LS = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };

  const CHARS = {
    load: {
      name: "Load", voice: "loadclone1128", vol: 1,
      faces: {
        normal: "normal", cold: "eye", smile: "smile", happy: "smile_say",
        shy: "shy_normal", worry: "worry", sad: "cry", angry: "eye_angry",
        okfine: "okfine", cute: "cute_sad", tease: "smile_say", scared: "eye",
      },
      def: "normal",
    },
    zuo: {
      name: "左见", voice: "Chinese (Mandarin)_Gentle_Youth", vol: 1,
      faces: {
        normal: "xf_normal", cold: "xf_normal_say", smile: "xf_smile",
        happy: "xf_happy", shy: "xf_shy", worry: "xf_worry", sad: "xf_worry",
        angry: "xf_angry", okfine: "xf_smile_say", cute: "xf_happy_say",
        fun: "xf_fun_normal", tease: "xf_fun_say", scared: "xf_worry",
      },
      def: "xf_normal",
    },
  };

  const BGS = ["room", "bar", "rain", "bedroom", "piano", "night"];
  const EMO_LIST = "normal smile happy shy worry sad angry cold tease okfine cute fun scared";
  const VOICE_EMO = { angry: "angry", sad: "sad", worry: "fearful", happy: "happy", smile: "happy", cold: "neutral" };

  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  let S = {
    char: null, bg: BGS[0], voice: false, vol: LS.get("box_vol", 0.8) || 0.8,
    mem: null, busy: false,
  };

  /* ---------------- 提示 ---------------- */
  let toastTimer = null;
  function toast(t) {
    const n = $("#toast");
    n.textContent = t;
    n.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => n.classList.remove("on"), 1800);
  }

  /* ---------------- 背景 ---------------- */
  function setBg(name, animate = true) {
    S.bg = name;
    const box = $("#bgs");
    const old = box.querySelector(".bg.on");
    const layer = el("div", "bg");
    layer.style.backgroundImage = `url(assets/bg/${name}.webp)`;
    box.appendChild(layer);
    requestAnimationFrame(() => layer.classList.add("on"));
    if (old) {
      old.classList.remove("on");
      setTimeout(() => old.remove(), 1000);
    }
    LS.set("box_bg", name);
  }

  /* ---------------- 立绘表情 ---------------- */
  let frontLayer = 0;
  function setFace(emo) {
    const meta = CHARS[S.char];
    const file = meta.faces[emo] || meta.faces[meta.def] || meta.def;
    const src = `assets/${S.char}/${file}.webp`;
    const layers = [$("#p1"), $("#p2")];
    const back = layers[1 - frontLayer];
    const front = layers[frontLayer];
    if (front.dataset.src === src) return;
    const img = new Image();
    img.onload = () => {
      back.src = src;
      back.dataset.src = src;
      back.classList.add("on");
      front.classList.remove("on");
      frontLayer = 1 - frontLayer;
    };
    img.onerror = () => {};
    img.src = src;
  }

  /* ---------------- 记忆 ---------------- */
  function memKey() { return "box_mem_" + S.char; }

  function loadMem() {
    S.mem = LS.get(memKey(), { summary: "", log: [], last: 0 }) || { summary: "", log: [], last: 0 };
    return S.mem;
  }
  function saveMem() {
    S.mem.last = Date.now();
    LS.set(memKey(), S.mem);
  }

  function timeContext() {
    const now = new Date();
    const week = "日一二三四五六"[now.getDay()];
    let s = `现在是 ${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ` +
      `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}（周${week}）。`;
    const last = S.mem && S.mem.last;
    if (last) {
      const gap = (Date.now() - last) / 60000;
      if (gap > 1440) s += `你们上次说话是 ${Math.round(gap / 1440)} 天前。`;
      else if (gap > 60) s += `你们上次说话是 ${Math.round(gap / 60)} 小时前。`;
      else if (gap > 8) s += `你们上次说话是 ${Math.round(gap)} 分钟前。`;
    }
    return s;
  }

  function buildSystem() {
    const meta = CHARS[S.char];
    const data = D[S.char] || {};
    let sys = (data.persona || "").trim();
    if (data.story) {
      sys += `\n\n【你记得的剧情（都是你亲身经历过的事）】\n${data.story}\n\n` +
        "回答涉及剧情时按上面的事实说，不要瞎编；记不清就说记不清。";
    }
    if (S.mem && S.mem.summary) sys += `\n\n【你记得的事】\n${S.mem.summary}`;
    sys += `\n\n【现在】${timeContext()}`;
    sys += "\n\n【你现在在手机上和她聊天】回复要像真人发消息：短、口语、可以分几行。";
    sys += `\n\n【输出格式（必须遵守）】每一行都以 <表情> 开头，表情只能取：\n${EMO_LIST}\n` +
      "每行一句台词，1~3 行。不要旁白，不要括号动作以外的解释，不要输出任何没有表情标记的行。\n" +
      "示例：\n<normal>你还没睡？\n<cold>灯关了说话。";
    return sys;
  }

  /* ---------------- 解析 ---------------- */
  function parse(raw) {
    const out = [];
    const re = /<([a-zA-Z_]+)>\s*([^\n<]+)/g;
    let m;
    while ((m = re.exec(raw || ""))) {
      const emo = m[1].toLowerCase();
      const text = m[2].trim();
      if (!text) continue;
      out.push({ emo, text });
    }
    if (!out.length && (raw || "").trim()) out.push({ emo: "normal", text: raw.trim() });
    return out.slice(0, 4);
  }

  /* ---------------- 模型 ---------------- */
  async function askModel(userText, hint = "") {
    const cfg = LS.get("box_keys", {});
    if (!cfg.deepseek) throw new Error("没填 DeepSeek Key");
    const msgs = [{ role: "system", content: buildSystem() }];
    for (const it of (S.mem.log || []).slice(-16)) {
      msgs.push({ role: it.role === "me" ? "user" : "assistant", content: it.text });
    }
    msgs.push({ role: "user", content: hint ? `${userText}\n\n（${hint}）` : userText });

    const r = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + cfg.deepseek },
      body: JSON.stringify({
        model: "deepseek-chat", messages: msgs, temperature: 1.05, max_tokens: 400,
      }),
    });
    if (!r.ok) throw new Error("模型返回 " + r.status);
    const j = await r.json();
    return ((j.choices || [{}])[0].message || {}).content || "";
  }

  async function compressMem() {
    if (!S.mem || (S.mem.log || []).length < 26) return;
    try {
      const cfg = LS.get("box_keys", {});
      const body = S.mem.log.slice(-40).map(x => (x.role === "me" ? "她：" : CHARS[S.char].name + "：") + x.text).join("\n");
      const r = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + cfg.deepseek },
        body: JSON.stringify({
          model: "deepseek-chat", temperature: 0.3, max_tokens: 300,
          messages: [{ role: "user", content: "把下面这段对话压成 150 字以内的记忆摘要，只写发生了什么、她说了什么重要的事、你们的关系变化。不要评价。\n\n" + body }],
        }),
      });
      const j = await r.json();
      const sum = ((j.choices || [{}])[0].message || {}).content || "";
      if (sum) {
        S.mem.summary = ((S.mem.summary || "") + "\n" + sum).slice(-1200);
        S.mem.log = S.mem.log.slice(-8);
        saveMem();
      }
    } catch (e) {}
  }

  /* ---------------- 语音 ---------------- */
  const voiceCache = new Map();
  async function speak(text, emo) {
    if (!S.voice) return;
    const cfg = LS.get("box_keys", {});
    if (!cfg.minimax) return;
    const meta = CHARS[S.char];
    const key = S.char + "|" + emo + "|" + text;
    try {
      let url = voiceCache.get(key);
      if (!url) {
        const vs = { voice_id: meta.voice, speed: 0.95, vol: 1, pitch: 0 };
        const em = VOICE_EMO[emo];
        if (em) vs.emotion = em;
        const r = await fetch("https://api.minimax.cn/v1/t2a_v2", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + cfg.minimax },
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
        voiceCache.set(key, url);
      }
      const a = new Audio(url);
      a.volume = S.vol;
      await a.play().catch(() => {});
    } catch (e) {}
  }

  /* ---------------- 对话渲染 ---------------- */
  function addMsg(who, text, opts = {}) {
    const box = $("#log-inner") || $("#log");
    const scroller = $("#log");
    const m = el("div", "msg " + (who === "me" ? "her" : "them"));
    if (who !== "me" && opts.showWho !== false) {
      m.appendChild(el("span", "who", CHARS[S.char].name));
    }
    const body = el("span", "body");
    if (text) body.textContent = text;
    m.appendChild(body);
    box.appendChild(m);
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
    return body;
  }

  function typeInto(node, text, speed = 26) {
    return new Promise((resolve) => {
      let i = 0;
      const parent = node.parentElement;
      parent.classList.add("typing");
      const timer = setInterval(() => {
        i += 1;
        node.textContent = text.slice(0, i);
        const sc = $("#log");
        if (sc) sc.scrollTop = sc.scrollHeight;
        if (i >= text.length) {
          clearInterval(timer);
          parent.classList.remove("typing");
          resolve();
        }
      }, speed);
      node._skip = () => { clearInterval(timer); node.textContent = text; parent.classList.remove("typing"); resolve(); };
    });
  }

  async function runReply(userText, hint) {
    if (S.busy) return;
    S.busy = true;
    $("#send").disabled = true;
    try {
      const raw = await askModel(userText, hint);
      const segs = parse(raw);
      if (!segs.length) throw new Error("没有解析出回复");
      for (const s of segs) {
        setFace(s.emo);
        const node = addMsg("them", "", { showWho: false });
        await typeInto(node, s.text);
        speak(s.text, s.emo);
        S.mem.log.push({ role: "them", text: s.text, t: Date.now() });
        saveMem();
        await new Promise(r => setTimeout(r, 160));
      }
      compressMem();
    } catch (e) {
      addMsg("them", "……（" + e.message + "）", { showWho: false });
    } finally {
      S.busy = false;
      $("#send").disabled = false;
    }
  }

  /* ---------------- 发消息 ---------------- */
  async function send() {
    const box = $("#input");
    const text = box.value.trim();
    if (!text || S.busy) return;
    box.value = "";
    box.style.height = "auto";
    addMsg("me", text);
    S.mem.log.push({ role: "me", text, t: Date.now() });
    saveMem();
    setFace("normal");
    await runReply(text);
  }

  /* ---------------- 进入聊天 ---------------- */
  function enter(char) {
    S.char = char;
    $("#pick").hidden = true;
    $("#chat").hidden = false;
    $("#who").textContent = CHARS[char].name;
    loadMem();
    setBg(LS.get("box_bg", BGS[0]), false);
    setFace(CHARS[char].def);
    $("#log-inner").innerHTML = "";
    const log = (S.mem.log || []).slice(-10);
    for (const it of log) {
      addMsg(it.role === "me" ? "me" : "them", it.text, { showWho: false });
    }
    if (!log.length) {
      addMsg("them", char === "load" ? "……你来了。" : "哟。", { showWho: false });
      setFace(char === "load" ? "cold" : "xf_fun_normal");
    }
    S.voice = LS.get("box_voice", false);
    updateVoiceLabel();
  }

  function updateVoiceLabel() {
    const n = $("#voice-state");
    if (n) n.textContent = S.voice ? "开" : "关";
  }

  /* ---------------- 事件 ---------------- */
  document.querySelectorAll(".card").forEach(c => {
    c.addEventListener("click", () => enter(c.dataset.char));
  });

  $("#back").addEventListener("click", () => {
    $("#chat").hidden = true;
    $("#pick").hidden = false;
  });

  $("#menu").addEventListener("click", () => {
    const s = $("#menu-sheet");
    s.hidden = !s.hidden;
    $("#settings").hidden = true;
  });

  $("#menu-sheet").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "bg") {
      const i = BGS.indexOf(S.bg);
      setBg(BGS[(i + 1) % BGS.length]);
    } else if (act === "voice") {
      S.voice = !S.voice;
      LS.set("box_voice", S.voice);
      updateVoiceLabel();
      if (S.voice && !LS.get("box_keys", {}).minimax) toast("还没填 MiniMax Key");
    } else if (act === "settings") {
      openSettings();
    } else if (act === "clear") {
      S.mem = { summary: "", log: [], last: 0 };
      saveMem();
      $("#log-inner").innerHTML = "";
      toast("记忆清空了");
    } else if (act === "close") {
      $("#menu-sheet").hidden = true;
    }
  });

  function openSettings() {
    const k = LS.get("box_keys", {});
    $("#key-deepseek").value = k.deepseek || "";
    $("#key-minimax").value = k.minimax || "";
    $("#vol").value = S.vol;
    $("#settings").hidden = false;
    $("#menu-sheet").hidden = true;
  }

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

  $("#open-settings").addEventListener("click", () => {
    const k = LS.get("box_keys", {});
    $("#key-deepseek").value = k.deepseek || "";
    $("#key-minimax").value = k.minimax || "";
    $("#vol").value = S.vol;
    $("#settings").hidden = false;
  });

  $("#send").addEventListener("click", send);
  $("#input").addEventListener("input", (e) => {
    const t = e.target;
    t.style.height = "auto";
    t.style.height = Math.min(t.scrollHeight, 112) + "px";
  });
  $("#input").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  });

  // 点场景＝沉浸模式开关
  $("#bgs").addEventListener("click", () => {
    $("#chat").classList.toggle("immersive");
  });

  // 点立绘＝戳一下
  $("#stage").addEventListener("click", async (e) => {
    if ($("#chat").classList.contains("immersive")) return;
    if (S.busy) return;
    e.stopPropagation();
    await runReply("（她伸手碰了你一下，没说话）", "她被你这下弄得有点意外，按你的性格回一句，一行就够。");
  });


  // 预览模式：?demo=1，不调接口，直接铺几条对话看效果
  if (location.search.includes("demo=1")) {
    const c = (new URLSearchParams(location.search)).get("c") || "load";
    enter(c);
    setTimeout(() => {
      const demoLines = c === "load"
        ? [["cold", "……你来了。"], ["normal", "外面在下雨。"], ["smile", "把伞放那儿，别弄湿地毯。"]]
        : [["xf_fun_normal", "哟，你终于想起我了。"], ["xf_smile", "坐吧，这儿没人。"], ["xf_fun_say", "会长不在，别东张西望。"]];
      let i = 0;
      const tick = () => {
        if (i >= demoLines.length) return;
        const [e2, tx] = demoLines[i++];
        setFace(e2);
        addMsg("them", tx, { showWho: false });
        setTimeout(tick, 500);
      };
      addMsg("me", "我来了");
      setTimeout(tick, 400);
    }, 200);
  }


  /* ---------------- 弱网兜底 ---------------- */
  // 图片加载失败自动重试一次（隧道偶尔抽风）
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!img || img.tagName !== "IMG") return;
    if (img.dataset.retried) return;
    img.dataset.retried = "1";
    const src = img.src.split("?")[0];
    setTimeout(() => { img.src = src + "?r=" + Date.now(); }, 800);
  }, true);

  // 首屏兜底：3 秒还没进入就提示重试
  setTimeout(() => {
    if (!$("#chat").hidden || !$("#pick").hidden === false) {
      // 已经在界面里就什么都不做
    }
  }, 3000);

  // 首次进入如果没有 key，提示配置
  const k0 = LS.get("box_keys", {});
  if (!k0.deepseek) {
    setTimeout(() => {
      if (!$("#settings").hidden) return;
    }, 300);
  }
})();
