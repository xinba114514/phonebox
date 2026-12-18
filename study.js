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
  const EASY_QUESTIONS = [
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

  /* 困难题库：高考中档偏难～较难，详细解析（供角色温柔讲解用） */
  const HARD_QUESTIONS = [
    { t: "圆锥曲线", q: "已知双曲线 C：x²/a² − y²/b² = 1（a>0，b>0）的一条渐近线与直线 x + 2y − 3 = 0 垂直，且焦距为 10，则双曲线 C 的实轴长为（　）",
      o: ["2√5", "4√5", "√5", "4"], a: 0,
      e: "直线 x + 2y − 3 = 0 的斜率是 −1/2，渐近线与之垂直，所以渐近线斜率为 2。双曲线的渐近线是 y = ±(b/a)x，所以 b/a = 2，即 b = 2a。焦距 2c = 10，得 c = 5。再由 c² = a² + b² = a² + 4a² = 5a²，得 a² = 5，a = √5，所以实轴长 2a = 2√5。" },
    { t: "导数", q: "已知函数 f(x) = x·eˣ − ax 有两个极值点，则实数 a 的取值范围是（　）",
      o: ["(−1/e², 0)", "(0, 1/e²)", "(−∞, −1/e²)", "(0, e²)"], a: 0,
      e: "求导：f′(x) = (x+1)eˣ − a。令 g(x) = (x+1)eˣ，则 g′(x) = (x+2)eˣ，所以 g 在 (−∞,−2) 递减、在 (−2,+∞) 递增，最小值 g(−2) = −e⁻²。又 x 趋于负无穷时 g 从负方向趋于 0，x 趋于正无穷时 g 趋于正无穷。f 有两个极值点等价于方程 g(x) = a 有两个不同的根，所以 −1/e² < a < 0。" },
    { t: "圆锥曲线", q: "已知抛物线 C：y² = 4x 的焦点为 F，过 F 的直线交 C 于 A、B 两点，若 |AF| = 4，则 |BF| =（　）",
      o: ["4/3", "3", "2", "8/3"], a: 0,
      e: "y² = 4x 中 p = 2。抛物线的焦点弦有一个常用性质：1/|AF| + 1/|BF| = 2/p = 1。代入 |AF| = 4，得 1/|BF| = 1 − 1/4 = 3/4，所以 |BF| = 4/3。" },
    { t: "立体几何", q: "已知三棱锥 P−ABC 中，PA ⊥ 平面 ABC，AB ⊥ AC，PA = AB = AC = 1，则三棱锥 P−ABC 外接球的表面积为（　）",
      o: ["3π", "4π", "6π", "12π"], a: 0,
      e: "PA、AB、AC 两两垂直，长为 1，可以把三棱锥补成棱长为 1 的正方体的一角，外接球就是该正方体的外接球。正方体体对角线为 √3，等于外接球直径，所以半径 R = √3/2，表面积 4πR² = 4π × 3/4 = 3π。" },
    { t: "数列", q: "已知数列 {aₙ} 满足 a₁ = 1，aₙ₊₁ = 2aₙ + 2ⁿ（n∈N*），则 aₙ =（　）",
      o: ["n·2ⁿ⁻¹", "n·2ⁿ", "(n−1)·2ⁿ", "2ⁿ − 1"], a: 0,
      e: "递推式两边同除以 2ⁿ⁺¹，得 aₙ₊₁/2ⁿ⁺¹ = aₙ/2ⁿ + 1/2。令 bₙ = aₙ/2ⁿ，则 b₁ = 1/2，且 {bₙ} 是公差为 1/2 的等差数列，所以 bₙ = n/2，aₙ = n·2ⁿ⁻¹。" },
    { t: "解三角形", q: "在 △ABC 中，a = 2，B = 45°，若这样的三角形有两个，则 b 的取值范围是（　）",
      o: ["(2, 2√2)", "(√2, 2)", "(2, +∞)", "(0, 2)"], a: 0,
      e: "已知两边及一边的对角，三角形有两解的条件是 b·sinB < a < b。sinB = √2/2，代入得 (√2/2)b < 2 < b，解得 b>2 且 b<2√2，即 (2, 2√2)。" },
    { t: "函数", q: "已知 f(x) 是 R 上的奇函数，当 x > 0 时 f(x) = x² − 2x，则不等式 f(x) < 0 的解集为（　）",
      o: ["(−∞, −2) ∪ (0, 2)", "(−2, 0) ∪ (2, +∞)", "(−∞, −2) ∪ (2, +∞)", "(−2, 0) ∪ (0, 2)"], a: 0,
      e: "x > 0 时，x² − 2x < 0，得 0 < x < 2。x < 0 时，f(x) = −f(−x) = −[(−x)² − 2(−x)] = −x² − 2x = −x(x+2)，令它小于 0 得 x(x+2) > 0，得 x < −2。又 f(0) = 0 不满足，所以解集是 (−∞,−2) ∪ (0,2)。" },
    { t: "三角函数", q: "已知 tan α = 2，则 cos 2α + sin 2α =（　）",
      o: ["1/5", "2/5", "3/5", "4/5"], a: 0,
      e: "用万能公式：cos2α = (1−tan²α)/(1+tan²α) = (1−4)/(1+4) = −3/5；sin2α = 2tanα/(1+tan²α) = 4/5。相加得 −3/5 + 4/5 = 1/5。" },
    { t: "数列", q: "等差数列 {aₙ} 的前 n 项和为 Sₙ，若 Sₘ = 2，S₂ₘ = 10，则 S₃ₘ =（　）",
      o: ["24", "26", "30", "36"], a: 0,
      e: "等差数列中，Sₘ、S₂ₘ − Sₘ、S₃ₘ − S₂ₘ 也成等差数列。已知前两项为 2 和 10−2 = 8，所以第三项为 8 + (8−2) = 14，S₃ₘ = S₂ₘ + 14 = 10 + 14 = 24。" },
    { t: "立体几何", q: "正方体 ABCD−A₁B₁C₁D₁ 中，异面直线 A₁B 与 B₁C 所成角的大小为（　）",
      o: ["30°", "45°", "60°", "90°"], a: 2,
      e: "设棱长为 1，以 A 为原点建系：A₁(0,0,1)、B(1,0,0)、B₁(1,0,1)、C(1,1,0)。A₁B = (1,0,−1)，B₁C = (0,1,−1)。点积 = 1，两向量长度都是 √2，所以 cosθ = 1/2，θ = 60°。" },
    { t: "概率", q: "甲、乙两人独立解同一道题，甲解出的概率为 2/3，乙解出的概率为 1/2，则该题被解出的概率为（　）",
      o: ["5/6", "2/3", "1/2", "3/5"], a: 0,
      e: "用对立事件：两人都没解出的概率是 (1 − 2/3)×(1 − 1/2) = 1/3 × 1/2 = 1/6，所以被解出的概率为 1 − 1/6 = 5/6。" },
    { t: "计数原理", q: "二项式 (x + 1/x)⁶ 展开式中的常数项为（　）",
      o: ["15", "20", "30", "60"], a: 1,
      e: "通项为 C(6,k)·x^(6−k)·x^(−k) = C(6,k)·x^(6−2k)。令 6−2k = 0 得 k = 3，常数项为 C(6,3) = 20。" },
    { t: "圆锥曲线", q: "已知 F₁、F₂ 是椭圆 C 的两个焦点，P 是 C 上一点，若 ∠F₁PF₂ = 60°，|PF₁|·|PF₂| = 4，则 △PF₁F₂ 的面积为（　）",
      o: ["√3", "2√3", "4√3", "2"], a: 0,
      e: "三角形面积公式：S = 1/2 × |PF₁| × |PF₂| × sin∠F₁PF₂ = 1/2 × 4 × sin60° = 2 × √3/2 = √3。" },
    { t: "导数", q: "若函数 f(x) = x³ − 3x 在区间 (a, a+2) 上单调递减，则实数 a 的值为（　）",
      o: ["−1", "0", "1", "−2"], a: 0,
      e: "f′(x) = 3x² − 3 = 3(x+1)(x−1)，令 f′(x) ≤ 0 得 −1 ≤ x ≤ 1，即减区间是 [−1, 1]。区间 (a, a+2) 长度为 2，要包含在 [−1,1] 内只能是 a = −1。" },
    { t: "不等式", q: "已知 x > 0，y > 0，且 x + 2y = 1，则 1/x + 1/y 的最小值为（　）",
      o: ["3 + 2√2", "4", "5", "6"], a: 0,
      e: "用“1”的代换：(1/x + 1/y)(x + 2y) = 1 + 2y/x + x/y + 2 = 3 + (2y/x + x/y)。由基本不等式，2y/x + x/y ≥ 2√2，当 2y/x = x/y 即 x = √2 y 时取等号，所以最小值为 3 + 2√2。" },
    { t: "圆锥曲线", q: "已知双曲线的离心率为 2，则它的两条渐近线所夹锐角为（　）",
      o: ["30°", "60°", "90°", "120°"], a: 1,
      e: "e = c/a = 2，所以 c = 2a，b² = c² − a² = 3a²，b/a = √3。渐近线 y = ±√3 x 的倾斜角分别是 60° 和 120°，所以两条直线的夹角为 60°。" },
    { t: "直线与圆", q: "过点 P(2, 1) 作圆 x² + y² = 4 的两条切线，切点分别为 A、B，则直线 AB 的方程为（　）",
      o: ["2x + y − 4 = 0", "x + 2y − 4 = 0", "2x + y + 4 = 0", "x + 2y + 4 = 0"], a: 0,
      e: "过圆 x²+y²=r² 外一点 (x₀, y₀) 作两条切线，两切点连线（切点弦）的方程是 x₀x + y₀y = r²。代入 (2,1) 和 r²=4 得 2x + y = 4，即 2x + y − 4 = 0。" },
    { t: "立体几何", q: "正四棱锥的底面边长为 2，高为 √2，则它的侧面积为（　）",
      o: ["4√3", "8", "4", "2√3"], a: 0,
      e: "斜高 = √(h² + (a/2)²) = √(2 + 1) = √3。四个侧面都是底为 2、高为 √3 的三角形，侧面积 = 4 × (1/2 × 2 × √3) = 4√3。" },
    { t: "平面向量", q: "已知单位向量 e₁、e₂ 的夹角为 60°，a = e₁ + 2e₂，b = 2e₁ − e₂，则 a·b =（　）",
      o: ["3/2", "1", "2", "3"], a: 0,
      e: "e₁·e₁ = 1，e₂·e₂ = 1，e₁·e₂ = 1 × 1 × cos60° = 1/2。展开 a·b = (e₁ + 2e₂)·(2e₁ − e₂) = 2 − 1/2 + 4×1/2 − 2 = 3/2。" },
    { t: "圆锥曲线", q: "已知抛物线 y² = 4x 的焦点为 F，点 A(3, 2)，P 为抛物线上一动点，则 |PA| + |PF| 的最小值为（　）",
      o: ["4", "3", "5", "2√5"], a: 0,
      e: "焦点 F(1,0)，准线 x = −1，抛物线上的点到焦点的距离等于到准线的距离，所以 |PF| = x_P + 1。于是 |PA| + |PF| 就是 |PA| 加上 P 到准线的距离，当 A、P 在同一条水平线（y = 2）上时最小，最小值为 A 到准线的距离 3 − (−1) = 4。" },
    { t: "导数", q: "曲线 y = x·ln x 在点 (1, 0) 处的切线方程为（　）",
      o: ["y = x − 1", "y = x + 1", "y = 2x − 2", "y = −x + 1"], a: 0,
      e: "y′ = ln x + 1，在 x = 1 处 y′ = 1，即切线斜率为 1。用点斜式：y − 0 = 1·(x − 1)，得 y = x − 1。" },
    { t: "圆锥曲线", q: "已知双曲线与椭圆 x²/9 + y²/4 = 1 有相同的焦点，且离心率为 2，则该双曲线的虚轴长为（　）",
      o: ["√15", "2√15", "√5", "2√5"], a: 0,
      e: "椭圆的 c² = 9 − 4 = 5，焦点在 x 轴上，所以双曲线 c = √5。由 e = c/a = 2 得 a = √5/2，a² = 5/4。b² = c² − a² = 5 − 5/4 = 15/4，b = √15/2，虚轴长 2b = √15。" },
    { t: "计数原理", q: "从 5 名男生和 4 名女生中选 3 人参加活动，要求至少有 1 名女生，则不同的选法有（　）",
      o: ["74 种", "84 种", "44 种", "30 种"], a: 0,
      e: "用间接法：总选法 C(9,3) = 84，全选男生的选法 C(5,3) = 10，所以至少有 1 名女生的选法为 84 − 10 = 74 种。" },
    { t: "立体几何", q: "正方体 ABCD−A₁B₁C₁D₁ 中，直线 A₁C 与平面 ABCD 所成角的正切值为（　）",
      o: ["√2/2", "√2", "1/2", "√3/2"], a: 0,
      e: "A₁ 在平面 ABCD 上的射影是 A，所以 ∠A₁CA 就是 A₁C 与平面 ABCD 所成的角。设棱长为 1，则 AA₁ = 1，AC = √2，所以 tan∠A₁CA = 1/√2 = √2/2。" },
    { t: "解三角形", q: "在 △ABC 中，角 A、B、C 的对边分别为 a、b、c，若 a² + b² − c² = ab，则 C =（　）",
      o: ["π/6", "π/4", "π/3", "2π/3"], a: 2,
      e: "由余弦定理 cosC = (a² + b² − c²)/(2ab) = ab/(2ab) = 1/2，又 C ∈ (0, π)，所以 C = π/3。" },
    { t: "圆锥曲线", q: "已知椭圆 x²/a² + y²/b² = 1（a>b>0）过点 (2, 1)，且离心率为 √3/2，则椭圆的焦距为（　）",
      o: ["2√6", "√6", "2√2", "4"], a: 0,
      e: "e² = c²/a² = 1 − b²/a² = 3/4，所以 b²/a² = 1/4，a² = 4b²。把 (2,1) 代入：4/a² + 1/b² = 1，即 4/(4b²) + 1/b² = 2/b² = 1，得 b² = 2，a² = 8。c² = a² − b² = 6，c = √6，焦距 2c = 2√6。" },
    { t: "统计", q: "若一组数据 x₁, x₂, …, xₙ 的平均数为 2，方差为 1，则数据 2x₁ + 3, 2x₂ + 3, …, 2xₙ + 3 的平均数和方差分别为（　）",
      o: ["7，4", "7，2", "4，1", "7，1"], a: 0,
      e: "平均数满足乘以 2 再加 3：2×2 + 3 = 7；方差只受乘 2 的影响（加常数不变），变为 2² × 1 = 4。" },
    { t: "导数", q: "函数 f(x) = x³ − 3x + 1 在区间 (0, 2) 内的零点个数为（　）",
      o: ["0", "1", "2", "3"], a: 2,
      e: "f′(x) = 3x² − 3 = 3(x+1)(x−1)，在 (0,1) 上小于 0，函数递减；在 (1,2) 上大于 0，函数递增。又 f(0) = 1、f(1) = −1、f(2) = 3，所以 (0,1) 和 (1,2) 内各有一个零点，共 2 个。" },
    { t: "圆锥曲线", q: "已知抛物线 C：y² = 8x 的焦点为 F，准线为 l，P 为 C 上一点，过 P 作 l 的垂线，垂足为 Q。若 |PF| = 4，则点 Q 的横坐标为（　）",
      o: ["−2", "2", "−4", "4"], a: 0,
      e: "y² = 8x 中 2p = 8，p = 4，焦点 F(2,0)，准线 l 为 x = −2。由抛物线的定义，|PF| 等于 P 到准线的距离，也就是 |PQ| = 4，而 Q 的横坐标就是准线上的 −2。" },
    { t: "解三角形", q: "在 △ABC 中，若 sin 2A = sin 2B，则 △ABC 一定是（　）",
      o: ["等腰三角形", "直角三角形", "等腰三角形或直角三角形", "等腰直角三角形"], a: 2,
      e: "sin2A = sin2B 有两种情况：2A = 2B，即 A = B；或者 2A + 2B = π，即 A + B = π/2（此时 C = π/2）。所以三角形是等腰三角形或直角三角形。" },
  ];

  let list = [], idx = 0, cur = null, answered = false, busy = false, opts = {}, correctCount = 0;

  function loadLevel() { try { const v = localStorage.getItem("box_study_level"); return v === "hard" ? "hard" : "easy"; } catch (e) { return "easy"; } }
  let level = loadLevel();
  function bank() { return level === "hard" ? HARD_QUESTIONS : EASY_QUESTIONS; }
  function updateLevelUI() {
    document.querySelectorAll("#study .st-lv").forEach((b) => b.classList.toggle("on", b.dataset.lv === level));
  }
  function setLevel(lv) {
    if (lv !== "easy" && lv !== "hard") return;
    if (busy) return;
    level = lv;
    try { localStorage.setItem("box_study_level", level); } catch (e) {}
    list = shuffle(bank().slice());
    idx = 0; correctCount = 0;
    answered = false;
    renderQuestion();
    updateLevelUI();
  }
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
    if (p) p.textContent = "第 " + (idx + 1) + " 题 / 共 " + bank().length + " 题 · 已答对 " + correctCount;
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
    list = shuffle(bank().slice());
    idx = 0; correctCount = 0;
    updateLevelUI();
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
    document.querySelectorAll("#study .st-lv").forEach((b) => b.addEventListener("click", () => setLevel(b.dataset.lv)));
    const nx = $("#study-next");
    if (nx) nx.addEventListener("click", next);
  }

  window.BOX_STUDY = { open, close, bind, questions: EASY_QUESTIONS, hard: HARD_QUESTIONS, setLevel };
})();
