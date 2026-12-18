/* 空盒子 · 图书馆自习（高中数学选择题）
   ------------------------------------------------------------
   只收高中数学选择题（含圆锥曲线），解析为简化后的版本
   点「学」→ 作业本特写 → 放大摊开 → 出题
   做对由角色现场鼓励；不会可以点「求助」看解析
*/
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);

  /* 题库：t 知识点 / q 题干 / o 四个选项 / a 正确答案下标 / e 简化解析 */
  const QUESTIONS = [
    { t: "集合", q: "已知集合 A = {1, 2, 3}，B = {2, 3, 4}，则 A ∩ B =（　）",
      o: ["{1, 2, 3, 4}", "{2, 3}", "{1, 4}", "∅"], a: 1,
      e: "交集就是两个集合公共的元素，这里只有 2 和 3。" },
    { t: "集合", q: "全集 U = {1, 2, 3, 4, 5}，A = {1, 3, 5}，则 ∁ᵤA =（　）",
      o: ["{1, 3, 5}", "{2, 4}", "{1, 2, 3, 4, 5}", "{2, 3, 4}"], a: 1,
      e: "补集是 U 中不属于 A 的元素，即 2、4。" },
    { t: "复数", q: "(1 + 2i) / (1 − i) =（　）",
      o: ["−1/2 + 3i/2", "−1/2 − 3i/2", "3/2 − i/2", "3/2 + i/2"], a: 0,
      e: "分子分母同乘 1+i：分子化为 −1+3i，分母为 2，得 −1/2 + 3i/2。" },
    { t: "复数", q: "若复数 z 满足 z(1 + i) = 2i，则 z =（　）",
      o: ["1 + i", "1 − i", "−1 + i", "−1 − i"], a: 0,
      e: "z = 2i/(1+i) = 2i(1−i)/2 = i(1−i) = 1 + i。" },
    { t: "不等式", q: "不等式 x² − 3x + 2 < 0 的解集是（　）",
      o: ["(1, 2)", "(−∞, 1) ∪ (2, +∞)", "[1, 2]", "(−1, 2)"], a: 0,
      e: "因式分解 (x−1)(x−2)<0，二次项系数为正，取两根之间：1<x<2。" },
    { t: "函数", q: "函数 f(x) = √(x − 1) 的定义域是（　）",
      o: ["[1, +∞)", "(1, +∞)", "(−∞, 1]", "R"], a: 0,
      e: "根号里要不小于 0：x−1 ≥ 0，即 x ≥ 1。" },
    { t: "函数", q: "已知 f(x) = 2x + 1，则 f(f(1)) =（　）",
      o: ["7", "5", "3", "9"], a: 0,
      e: "f(1)=3，再算 f(3)=2×3+1=7。" },
    { t: "函数", q: "下列函数中是偶函数的是（　）",
      o: ["y = x³", "y = 2ˣ", "y = x²", "y = log₂x"], a: 2,
      e: "偶函数满足 f(−x)=f(x)，只有 y=x² 满足。" },
    { t: "指对数", q: "log₂ 8 =（　）",
      o: ["2", "3", "4", "8"], a: 1,
      e: "8 = 2³，所以 log₂8 = 3。" },
    { t: "指对数", q: "设 a = 2^0.3，b = 0.3²，c = log₂0.3，则（　）",
      o: ["a > b > c", "b > a > c", "c > a > b", "a > c > b"], a: 0,
      e: "a=2^0.3>1，b=0.09∈(0,1)，c=log₂0.3<0，所以 a>b>c。" },
    { t: "三角函数", q: "sin(π/6) =（　）",
      o: ["1/2", "√3/2", "1", "0"], a: 0,
      e: "π/6 就是 30°，sin30° = 1/2。" },
    { t: "三角函数", q: "函数 y = sin(2x + π/3) 的最小正周期是（　）",
      o: ["2π", "π", "π/2", "4π"], a: 1,
      e: "周期 T = 2π/ω = 2π/2 = π。" },
    { t: "三角函数", q: "已知 sin α = 3/5，α ∈ (π/2, π)，则 cos α =（　）",
      o: ["4/5", "−4/5", "3/4", "−3/4"], a: 1,
      e: "α 在第二象限，cos α < 0；cos²α = 1 − 9/25 = 16/25，所以 cos α = −4/5。" },
    { t: "解三角形", q: "在 △ABC 中，a = 3，b = 4，C = 60°，则 c =（　）",
      o: ["√13", "13", "√7", "7"], a: 0,
      e: "余弦定理：c² = 9 + 16 − 2×3×4×cos60° = 25 − 12 = 13，所以 c = √13。" },
    { t: "数列", q: "等差数列 {aₙ} 中，a₁ = 1，公差 d = 2，则 a₅ =（　）",
      o: ["7", "8", "9", "10"], a: 2,
      e: "a₅ = a₁ + 4d = 1 + 4×2 = 9。" },
    { t: "数列", q: "等比数列 {aₙ} 中，a₁ = 2，公比 q = 3，则 a₄ =（　）",
      o: ["18", "54", "27", "6"], a: 1,
      e: "a₄ = a₁q³ = 2×27 = 54。" },
    { t: "数列", q: "等差数列 1, 4, 7, … 的前 10 项和 S₁₀ =（　）",
      o: ["145", "150", "140", "155"], a: 0,
      e: "a₁₀ = 1 + 9×3 = 28，S₁₀ = 10×(1+28)/2 = 145。" },
    { t: "数列", q: "等比数列中 a₂ = 2，a₅ = 16，则公比 q =（　）",
      o: ["2", "4", "8", "1/2"], a: 0,
      e: "a₅/a₂ = q³ = 8，q = 2。" },
    { t: "向量", q: "已知 a = (1, 2)，b = (x, −1)，且 a ⊥ b，则 x =（　）",
      o: ["2", "−2", "1/2", "−1/2"], a: 0,
      e: "垂直则点积为 0：1·x + 2·(−1) = 0，x = 2。" },
    { t: "向量", q: "已知 |a| = 3，|b| = 4，a·b = 6，则 a 与 b 的夹角为（　）",
      o: ["30°", "60°", "120°", "45°"], a: 1,
      e: "cos θ = 6/(3×4) = 1/2，夹角为 60°。" },
    { t: "立体几何", q: "棱长为 2 的正方体，体积是（　）",
      o: ["4", "6", "8", "12"], a: 2,
      e: "V = 2³ = 8。" },
    { t: "立体几何", q: "半径为 2 的球的体积是（　）",
      o: ["8π", "32π/3", "16π/3", "4π"], a: 1,
      e: "V = 4πr³/3 = 4π×8/3 = 32π/3。" },
    { t: "立体几何", q: "圆柱底面半径为 1，高为 3，侧面积是（　）",
      o: ["3π", "6π", "9π", "12π"], a: 1,
      e: "侧面积 = 2πrh = 2π×1×3 = 6π。" },
    { t: "直线与圆", q: "直线 y = 2x + 1 的斜率是（　）",
      o: ["1", "2", "1/2", "−2"], a: 1,
      e: "斜截式 y = kx + b 中 k 就是斜率，k = 2。" },
    { t: "直线与圆", q: "圆 (x − 1)² + (y + 2)² = 9 的圆心坐标是（　）",
      o: ["(1, 2)", "(−1, 2)", "(1, −2)", "(−1, −2)"], a: 2,
      e: "标准方程 (x−a)²+(y−b)²=r² 的圆心是 (a, b)，即 (1, −2)。" },
    { t: "直线与圆", q: "直线 x + y − 1 = 0 被圆 x² + y² = 4 截得的弦长是（　）",
      o: ["√14", "√7", "2√3", "√10"], a: 0,
      e: "圆心到直线距离 d = 1/√2，半弦长 = √(4 − 1/2) = √14/2，弦长 = √14。" },
    { t: "圆锥曲线", q: "椭圆 x²/25 + y²/9 = 1 的焦距是（　）",
      o: ["4", "8", "6", "10"], a: 1,
      e: "a²=25，b²=9，c²=25−9=16，c=4，焦距 2c=8。" },
    { t: "圆锥曲线", q: "双曲线 x²/9 − y²/16 = 1 的渐近线方程是（　）",
      o: ["y = ±(3/4)x", "y = ±(4/3)x", "y = ±(4/9)x", "y = ±(3/2)x"], a: 1,
      e: "x²/a²−y²/b²=1 的渐近线为 y=±(b/a)x，a=3，b=4，所以 y=±(4/3)x。" },
    { t: "圆锥曲线", q: "抛物线 y² = 8x 的焦点坐标是（　）",
      o: ["(2, 0)", "(4, 0)", "(0, 2)", "(0, 4)"], a: 0,
      e: "2p=8，p=4，焦点为 (p/2, 0) = (2, 0)。" },
    { t: "圆锥曲线", q: "椭圆 x²/16 + y²/7 = 1 的离心率 e =（　）",
      o: ["3/4", "4/3", "√7/4", "1/4"], a: 0,
      e: "c²=16−7=9，c=3，e=c/a=3/4。" },
    { t: "圆锥曲线", q: "双曲线 x²/4 − y²/12 = 1 的实轴长是（　）",
      o: ["2", "4", "2√3", "4√3"], a: 1,
      e: "a²=4，a=2，实轴长 2a=4。" },
    { t: "圆锥曲线", q: "抛物线 y = 2x² 的准线方程是（　）",
      o: ["y = −1/8", "y = 1/8", "x = −1/8", "y = −1/2"], a: 0,
      e: "化成 x² = y/2，2p=1/2，p=1/4，准线 y=−p/2=−1/8。" },
    { t: "圆锥曲线", q: "椭圆 x²/25 + y²/16 = 1 上一点到两焦点距离之和是（　）",
      o: ["8", "10", "16", "25"], a: 1,
      e: "椭圆定义：到两焦点距离之和等于 2a = 2×5 = 10。" },
    { t: "概率", q: "同时抛掷两枚均匀硬币，两枚都是正面的概率是（　）",
      o: ["1/2", "1/4", "1/3", "2/3"], a: 1,
      e: "两枚硬币共 4 种等可能结果，都正面只有 1 种，概率 1/4。" },
    { t: "统计", q: "数据 1, 2, 3, 4, 5 的平均数是（　）",
      o: ["2", "3", "4", "2.5"], a: 1,
      e: "总和 15 除以个数 5，平均数为 3。" },
    { t: "概率", q: "从 1, 2, 3, 4, 5 中任取一个数，取到偶数的概率是（　）",
      o: ["1/5", "2/5", "1/2", "3/5"], a: 1,
      e: "偶数有 2、4 两个，共 5 个数，概率 2/5。" },
    { t: "导数", q: "函数 f(x) = x³ 在 x = 1 处的导数是（　）",
      o: ["1", "2", "3", "4"], a: 2,
      e: "f′(x)=3x²，代入 x=1 得 3。" },
    { t: "导数", q: "函数 f(x) = x² − 4x + 5 的单调递增区间是（　）",
      o: ["(−∞, 2]", "[2, +∞)", "(−∞, 4]", "[4, +∞)"], a: 1,
      e: "f′(x)=2x−4，令 2x−4>0 得 x>2，所以增区间为 [2, +∞)。" },
    { t: "常用逻辑", q: "“x > 1”是“x > 0”的（　）",
      o: ["充分不必要条件", "必要不充分条件", "充要条件", "既不充分也不必要条件"], a: 0,
      e: "x>1 一定能推出 x>0，但 x>0 不一定 x>1，所以是充分不必要条件。" },
    { t: "解三角形", q: "在 △ABC 中，sin A : sin B : sin C = 3 : 4 : 5，则 a : b : c =（　）",
      o: ["3 : 4 : 5", "5 : 4 : 3", "9 : 16 : 25", "2 : 3 : 4"], a: 0,
      e: "正弦定理 a/sinA = b/sinB = c/sinC，所以 a:b:c = sinA:sinB:sinC = 3:4:5。" },
    { t: "圆锥曲线", q: "椭圆 x²/a² + y²/b² = 1 (a>b>0) 的离心率为 1/2，则 b/a =（　）",
      o: ["√3/2", "1/2", "√2/2", "3/4"], a: 0,
      e: "e²=1−b²/a²=1/4，所以 b²/a²=3/4，b/a=√3/2。" },
    { t: "圆锥曲线", q: "双曲线 x² − y²/3 = 1 的离心率 e =（　）",
      o: ["√3", "2", "√5", "3"], a: 1,
      e: "a=1，b=√3，c=√(a²+b²)=2，e=c/a=2。" },
    { t: "圆锥曲线", q: "抛物线 y² = 4x 上一点 M 到焦点的距离为 5，则 M 的横坐标是（　）",
      o: ["3", "4", "5", "6"], a: 1,
      e: "p=2，焦半径公式：到焦点距离 = x + p/2 = x + 1 = 5，所以 x = 4。" },
    { t: "圆锥曲线", q: "双曲线 y²/4 − x²/5 = 1 的焦点在（　）",
      o: ["x 轴上", "y 轴上", "无法确定", "原点"], a: 1,
      e: "正的项在 y²，所以焦点在 y 轴上。" },
    { t: "圆锥曲线", q: "椭圆 x²/4 + y²/3 = 1 的短轴长是（　）",
      o: ["2", "2√3", "4", "4√3"], a: 1,
      e: "b²=3，b=√3，短轴长 2b=2√3。" },
    { t: "圆锥曲线", q: "抛物线 y² = 8x 的准线方程是（　）",
      o: ["x = −2", "x = 2", "y = −2", "y = 2"], a: 0,
      e: "p=4，焦点 (2, 0)，准线在焦点另一侧：x = −p/2 = −2。" },
    { t: "圆锥曲线", q: "双曲线 x²/9 − y²/7 = 1 上一点到两焦点距离之差的绝对值是（　）",
      o: ["3", "6", "9", "14"], a: 1,
      e: "双曲线定义：到两焦点距离之差的绝对值等于 2a = 6。" },
    { t: "直线与圆", q: "直线 x − y + 2 = 0 与圆 (x − 1)² + y² = 2 的位置关系是（　）",
      o: ["相交", "相切", "相离", "无法确定"], a: 2,
      e: "圆心 (1, 0) 到直线的距离为 3/√2 ≈ 2.12，半径 √2 ≈ 1.41，d > r，相离。" },
    { t: "三角函数", q: "已知 tan α = 2，则 sin 2α =（　）",
      o: ["4/5", "2/5", "1/2", "4/3"], a: 0,
      e: "sin2α = 2tanα/(1+tan²α) = 4/(1+4) = 4/5。" },
    { t: "函数", q: "已知函数 f(x) = log₂(x + 1)，则 f(3) =（　）",
      o: ["1", "2", "3", "4"], a: 1,
      e: "x=3 时 x+1=4，log₂4 = 2。" },
  ];

  let list = [], idx = 0, cur = null, answered = false, busy = false, opts = {}, correctCount = 0;

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function addBubble(name, text, cls) {
    const box = $("#study-bubble");
    if (!box) return;
    const b = document.createElement("div");
    b.className = "study-msg" + (cls ? " " + cls : "");
    const nm = document.createElement("span");
    nm.className = "sm-name";
    nm.textContent = name;
    const tx = document.createElement("span");
    tx.className = "sm-text";
    tx.textContent = String(text);
    b.append(nm, tx);
    box.appendChild(b);
    box.scrollTop = box.scrollHeight;
  }

  function setProg() {
    const p = $("#study-prog");
    if (p) p.textContent = "第 " + (idx + 1) + " 题 / 共 " + QUESTIONS.length + " 题 · 已答对 " + correctCount;
  }

  function renderQuestion() {
    cur = list[idx % list.length];
    answered = false; busy = false;
    setProg();
    const qbox = $("#study-q");
    if (qbox) {
      qbox.innerHTML = "";
      const tp = document.createElement("div"); tp.className = "st-topic"; tp.textContent = cur.t;
      const qt = document.createElement("div"); qt.className = "st-qtext"; qt.textContent = cur.q;
      qbox.append(tp, qt);
    }
    const obox = $("#study-opts");
    if (obox) {
      obox.innerHTML = "";
      cur.o.forEach((op, i) => {
        const b = document.createElement("button");
        b.className = "st-opt";
        b.dataset.i = String(i);
        const lab = document.createElement("b"); lab.textContent = "ABCD"[i] + ".";
        const sp = document.createElement("span"); sp.textContent = " " + op;
        b.append(lab, sp);
        b.addEventListener("click", () => pick(i, b));
        obox.appendChild(b);
      });
    }
    const bub = $("#study-bubble"); if (bub) bub.innerHTML = "";
    const nxt = $("#study-next"); if (nxt) nxt.hidden = true;
    const hp = $("#study-help"); if (hp) { hp.hidden = false; hp.disabled = false; }
    const fb = $("#study-feedback"); if (fb) fb.textContent = "";
  }

  function lockOptions() {
    document.querySelectorAll("#study-opts .st-opt").forEach((b) => { b.disabled = true; });
  }

  function resume() {
    const box = $("#study"), cover = $("#study-cover"), book = $("#study-book");
    if (!box) return;
    box.hidden = false;
    if (cover) cover.hidden = true;
    if (book) book.hidden = false;
    box.classList.add("opened");
    renderQuestion();
    const fb = $("#study-feedback");
    if (fb) fb.textContent = "他刚讲完啦，再选一次吧";
  }

  async function explainAndReturn(kind, pickedIdx) {
    if (busy) return;
    busy = true;
    const q = cur;
    close();
    try { if (opts.onExplain) await opts.onExplain(q, kind, pickedIdx); } catch (e) {}
    busy = false;
    resume();
  }

  async function pick(i, btn) {
    if (answered || busy) return;
    if (i === cur.a) {
      answered = true; busy = true;
      btn.classList.add("right");
      lockOptions();
      const hp = $("#study-help"); if (hp) hp.hidden = true;
      const fb = $("#study-feedback"); if (fb) fb.textContent = "✔ 答对了";
      correctCount++;
      setProg();
      let msg = "";
      try { msg = await (opts.onCorrect ? opts.onCorrect(cur) : ""); } catch (e) { msg = ""; }
      if (msg) addBubble((opts.charName || "他") + " 的批注", msg);
      busy = false;
      const nxt = $("#study-next"); if (nxt) nxt.hidden = false;
    } else {
      btn.classList.add("wrong");
      await explainAndReturn("wrong", i);       // 做错：回到场景，由他通过对话框讲解
    }
  }

  function help() {
    if (answered || busy) return;
    explainAndReturn("help", -1);               // 求助：回到场景，由他讲解
  }

  function next() {
    if (busy) return;
    idx++;
    if (idx % list.length === 0) shuffle(list);
    renderQuestion();
    const book = $("#study-book");
    if (book) { book.classList.add("turn"); setTimeout(() => book.classList.remove("turn"), 260); }
  }

  function playIntro() {
    const box = $("#study");
    const cover = $("#study-cover");
    const book = $("#study-book");
    if (cover) { cover.hidden = false; cover.classList.remove("go"); }
    if (book) book.hidden = true;
    box.classList.remove("opened");
    // 先看作业本特写 → 放大 → 摊开露出题目
    setTimeout(() => { if (cover) cover.classList.add("go"); }, 950);
    setTimeout(() => {
      if (cover) cover.hidden = true;
      if (book) book.hidden = false;
      box.classList.add("opened");
    }, 1650);
  }

  function open(o) {
    opts = o || {};
    const box = $("#study");
    if (!box) return;
    list = shuffle(QUESTIONS.slice());
    idx = 0; correctCount = 0;
    const nm = $("#study-charname"); if (nm) nm.textContent = (opts.charName || "") + " 的批注";
    box.hidden = false;
    renderQuestion();
    playIntro();
  }

  function close() {
    const box = $("#study");
    if (box) box.hidden = true;
    busy = false; answered = false;
  }

  function bind() {
    const box = $("#study");
    if (!box || box.dataset.bound) return;
    box.dataset.bound = "1";
    const cl = $("#study-close");
    if (cl) cl.addEventListener("click", () => { close(); if (opts.onClose) opts.onClose(); });
    const hp = $("#study-help");
    if (hp) hp.addEventListener("click", help);
    const nx = $("#study-next");
    if (nx) nx.addEventListener("click", next);
  }

  window.BOX_STUDY = { open, close, bind, questions: QUESTIONS };
})();
