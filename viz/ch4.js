/* Chapter 4: continuity (typed notes 4.1-4.11, Ex 26-27; later lectures use Rudin's numbering, marked R) */
(function () {
'use strict';
const { S, G, clear, txt, lin, clamp, fmt, svg, seg, dot, rect, path, nline, ival, axes, fpath, slider, choice, check, button, drag, player, def } = V;
const R = String.raw, diamond = (...a) => V.diamond(...a), square = (...a) => V.square(...a), arrow = (...a) => V.arrow(...a);
const nice = (span, k) => { const raw = span / (k || 6), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
function ticks(a, b, k) { const st = nice(b - a, k), out = []; for (let t = Math.ceil(a / st) * st; t <= b + 1e-9; t += st) out.push(+t.toFixed(10)); return out; }
function fframe(g, x0, x1, y0, y1, o) {
  o = o || {};
  return axes(g, { x0, x1, y0, y1, L: o.L || 34, R: o.R || 390, T: o.T || 12, B: o.B || 200, xt: o.xt || ticks(x0, x1, 6), yt: o.yt || ticks(y0, y1, 4) });
}
/* polyline whose stroke class changes with clsOf(x, y) */
function cpath(g, xs, f, X, Y, clsOf, w) {
  let prev = null, cur = null, d = '';
  const flush = () => { if (d && cur) path(g, d, cur + ' ' + (w || 'w2') + ' f0'); d = ''; };
  for (const x of xs) {
    const y = f(x); if (!isFinite(y)) { flush(); prev = null; continue; }
    const px = X(x).toFixed(1), py = Y(y).toFixed(1), cls = clsOf(x, y);
    if (prev === null) { cur = cls; d = `M${px} ${py}`; }
    else if (cls !== cur) { flush(); cur = cls; d = `M${prev[0]} ${prev[1]}L${px} ${py}`; }
    else d += `L${px} ${py}`;
    prev = [px, py];
  }
  flush();
}
const grid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
/* graph of f on [a,b]; over the strip |x - p| < d colour by whether |f - c| < e */
function graphBand(g, f, X, Y, a, b, y0, y1, p, d, c, e, skip) {
  const ff = x => { if (skip && skip(x)) return NaN; const y = f(x); return (y < y0 - 1 || y > y1 + 1) ? NaN : y; };
  cpath(g, grid(a, b, 1200), ff, X, Y, (x, y) => (d === null || Math.abs(x - p) >= d) ? 'si' : (Math.abs(y - c) < e ? 'sa' : 'sb'));
}
/* largest delta (<= cap) such that 0<|x-p|<delta => |f(x)-L|<eps, sampled */
function deltaFor(f, p, L, eps, cap, punct) {
  const n = 4000, h = cap / n; let dr = cap, dl = cap;
  for (let i = 1; i <= n; i++) { const x = p + i * h, y = f(x); if (isFinite(y) && Math.abs(y - L) >= eps) { dr = (i - 1) * h + h * 0.5; break; } }
  for (let i = 1; i <= n; i++) { const x = p - i * h, y = f(x); if (isFinite(y) && Math.abs(y - L) >= eps) { dl = (i - 1) * h + h * 0.5; break; } }
  if (!punct) { const y = f(p); if (isFinite(y) && Math.abs(y - L) >= eps) return 0; }
  return Math.min(dr, dl);
}

/* ---------- Def 4.1: limit of a function ---------- */
def({ ch: 4, id: 'flim', n: 'Def 4.1 · Ex 25', t: 'Limit of a function: the ε–δ game',
  s: R`\(\lim_{x\to p}f(x)=L\): for every \(\varepsilon>0\) there is \(\delta>0\) with \(|f(x)-L|<\varepsilon\) whenever \(x\in E\), \(0<|x-p|<\delta\). The point \(x=p\) itself is ignored (punctured window).`,
  note: 'The value f(p) plays no role: for “f(1) = 3” the limit is still 1. For the jump, every window around 0 contains values near −0.5 and near +0.5, so once ε ≤ 0.5 no δ works.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Graph with epsilon band and delta strip'); const g = G(s); let key = 'hole', e = 0.4;
    const F = {
      hole: { lab: '(x²−1)/(x−1)', f: x => (Math.abs(x - 1) < 1e-12 ? NaN : (x * x - 1) / (x - 1)), p: 1, L: 2, r: [-0.6, 2.6, -0.5, 4] },
      xsin: { lab: 'x sin(1/x)', f: x => (x === 0 ? NaN : x * Math.sin(1 / x)), p: 0, L: 0, r: [-0.6, 0.6, -0.65, 0.65] },
      val: { lab: 'x², but f(1) = 3', f: x => (Math.abs(x - 1) < 1e-12 ? 3 : x * x), p: 1, L: 1, r: [-0.3, 2.1, -0.3, 3.6] },
      jump: { lab: 'jump at 0', f: x => (x < 0 ? x - 0.5 : x + 0.5), p: 0, L: 0, r: [-1.5, 1.5, -2, 2], no: true } };
    function draw() {
      clear(g); const q = F[key], [x0, x1, y0, y1] = q.r, { X, Y } = fframe(g, x0, x1, y0, y1);
      const cap = Math.min(q.p - x0, x1 - q.p), d = deltaFor(q.f, q.p, q.L, e, cap, true), ok = d > cap / 1000;
      rect(g, X(x0), Y(q.L + e), X(x1) - X(x0), Y(q.L - e) - Y(q.L + e), 'fa o15');
      if (ok) rect(g, X(q.p - d), 12, X(q.p + d) - X(q.p - d), 188, 'fc o15');
      graphBand(g, q.f, X, Y, x0, x1, y0, y1, q.p, ok ? d : 1e-9, q.L, e, key === 'jump' ? (x => Math.abs(x) < 1e-3) : null);
      dot(g, X(q.p), Y(q.L), 4.2, 'hollow si w2');
      if (key === 'val') dot(g, X(1), Y(3), 4, 'fi');
      if (key === 'jump') { dot(g, X(0), Y(-0.5), 4, 'hollow si w2'); dot(g, X(0), Y(0.5), 4, 'fi'); }
      out.innerHTML = ok ? `ε = ${fmt(e, 3)}: δ = ${fmt(d, 4)} works — on the punctured strip the graph stays inside the band (blue).` : `ε = ${fmt(e, 3)}: <b>no δ works</b> — arbitrarily close to 0 the graph is ≥ ε away from L (orange). The limit does not exist.`;
    }
    choice(ctl, 'f =', Object.keys(F).map(k => [k, F[k].lab]), key, v => { key = v; draw(); });
    slider(ctl, 'ε', 0.02, 1, 0.01, e, v => { e = v; draw(); });
    draw();
  } });

/* ---------- Def 4.5, Thm 4.6: continuity of x^2 with the delta recipe ---------- */
def({ ch: 4, id: 'cont', n: 'Def 4.5 · Thm 4.6', t: 'Continuity of x² and the δ recipe',
  s: R`Continuous at \(p\): for every \(\varepsilon\) some \(\delta\) has \(|f(x)-f(p)|<\varepsilon\) whenever \(|x-p|<\delta\) (no puncture; \(p\in E\)). For \(x^2\): \(|x^2-p^2|=|x-p||x+p|\le|x-p|(2|p|+1)\) when \(|x-p|<1\), so \(\delta=\min\{1,\frac{\varepsilon}{2|p|+1}\}\).`,
  note: 'The recipe δ (dark purple) always fits inside the largest possible δ (light purple). Move p away from 0: δ must shrink. One δ cannot serve every p on ℝ — x² is continuous but not uniformly continuous on ℝ.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Graph of x squared with epsilon band and delta strips'); const g = G(s); let p = 1.5, e = 0.8;
    function draw() {
      clear(g); const { X, Y } = fframe(g, -3.6, 3.6, -0.8, 13), f = x => x * x, fp = p * p;
      const best = Math.sqrt(fp + e) - Math.abs(p), rec = Math.min(1, e / (2 * Math.abs(p) + 1));
      rect(g, X(-3.6), Y(fp + e), X(3.6) - X(-3.6), Y(fp - e) - Y(fp + e), 'fa o15');
      rect(g, X(p - best), 12, X(p + best) - X(p - best), 188, 'fc o1'); rect(g, X(p - rec), 12, X(p + rec) - X(p - rec), 188, 'fc o2');
      graphBand(g, f, X, Y, -3.6, 3.6, -0.8, 13, p, rec, fp, e);
      dot(g, X(p), Y(fp), 4, 'fc');
      out.innerHTML = `p = ${fmt(p, 2)}, ε = ${fmt(e, 2)}: recipe δ = min{1, ε/(2|p|+1)} = <b>${fmt(rec, 4)}</b> ≤ largest δ = √(p²+ε) − |p| = ${fmt(best, 4)}.`;
    }
    slider(ctl, 'p', -3, 3, 0.05, p, v => { p = v; draw(); });
    slider(ctl, 'ε', 0.05, 2, 0.01, e, v => { e = v; draw(); });
    draw();
  } });

/* ---------- Ex 26: continuity at an isolated point ---------- */
def({ ch: 4, id: 'isocont', n: 'Ex 26 · Thm 4.6', t: 'Every function is continuous at an isolated point',
  s: R`\(E=\{0\}\cup[1,2]\), \(f(0)\) arbitrary, \(f(x)=x\) on \([1,2]\). With \(\delta=1\) the only \(x\in E\) with \(|x-0|<\delta\) is \(x=0\), so \(|f(x)-f(0)|=0<\varepsilon\).`,
  note: '0 is not a limit point of E, so lim_{x→0} f(x) is not even defined — yet f is continuous at 0. Continuity only quantifies over points of E.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 190, 'Function on a set with an isolated point'); const g = G(s); let e = 0.3;
    function draw() {
      clear(g); const { X, Y } = fframe(g, -1.2, 2.5, -0.3, 3.6, { B: 176 });
      rect(g, X(-1.2), Y(3 + e), X(2.5) - X(-1.2), Y(3 - e) - Y(3 + e), 'fa o15');
      rect(g, X(-1), 12, X(1) - X(-1), 164, 'fc o15'); txt(g, X(-0.95), 170, 'δ-window (−1, 1)', 'lbs', 'start');
      S('line', { x1: X(1), y1: Y(1), x2: X(2), y2: Y(2), class: 'si w2' }, g); dot(g, X(1), Y(1), 3.5, 'fi'); dot(g, X(2), Y(2), 3.5, 'fi');
      dot(g, X(0), Y(3), 5, 'fa'); txt(g, X(1.05), Y(3) + 4, 'f(0) = 3 (the notes use 42; any value works)', 'lbs', 'start');
      ival(g, X, Y(0), 1, 2, 'ss', 'c', 'c', 'w4'); dot(g, X(0), Y(0), 3.5, 'fs');
      out.innerHTML = `ε = ${fmt(e, 2)}: inside the strip the only point of E is 0 itself, so the ε-condition holds for every ε with δ = 1.`;
    }
    slider(ctl, 'ε', 0.02, 1, 0.01, e, v => { e = v; draw(); });
    draw();
  } });

/* ---------- Thm 4.2, Cor 4.3: sequential criterion ---------- */
def({ ch: 4, id: 'seqcrit', n: 'Thm 4.2 · Cor 4.3', t: 'Sequential criterion: two sequences, two answers',
  s: R`\(\lim_{x\to p}f(x)=q\) iff \(f(p_n)\to q\) for <b>every</b> sequence \(p_n\to p\), \(p_n\ne p\). For \(\sin\frac1x\): \(x_n=\frac1{2\pi n+\pi/2}\) gives \(f(x_n)=1\), \(y_n=\frac1{\pi n}\) gives \(f(y_n)=0\).`,
  note: 'Two sequences tending to 0 with different limits of f(·) prove that the limit does not exist — the cleanest way to show discontinuity. Switch to x sin(1/x): both images tend to 0, consistent with the limit 0.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Graph of sin of 1 over x with two sequences'); const g = G(s); let key = 'sin', n = 1, t = 0;
    const F = { sin: x => Math.sin(1 / x), xs: x => x * Math.sin(1 / x) };
    function draw() {
      clear(g); const f = F[key], { X, Y } = fframe(g, -0.36, 0.36, -1.25, 1.25, { xt: [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3], yt: [-1, -0.5, 0, 0.5, 1] });
      let dP = '', dN = ''; for (let i = 0; i <= 3000; i++) { const tt = 1 / 0.36 + i * (260 - 1 / 0.36) / 3000, x = 1 / tt; dP += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); dN += (i ? 'L' : 'M') + X(-x).toFixed(1) + ' ' + Y(f(-x)).toFixed(1); }
      path(g, dP, 'si w1 f0'); path(g, dN, 'si w1 f0');
      if (key === 'sin') rect(g, X(-1 / 260), Y(1), X(1 / 260) - X(-1 / 260), Y(-1) - Y(1), 'fs o5');
      for (let k = 1; k <= n; k++) { const xa = 1 / (2 * Math.PI * k + Math.PI / 2), ya = 1 / (Math.PI * k); dot(g, X(xa), Y(f(xa)), 3.6, 'fa'); square(g, X(ya), Y(f(ya)), 3.2, 'fb'); }
      const xa = 1 / (2 * Math.PI * n + Math.PI / 2), ya = 1 / (Math.PI * n);
      out.innerHTML = `n = ${n}: <span class="sw a"></span>xₙ = ${fmt(xa, 4)}, f(xₙ) = ${fmt(f(xa), 4)}; <span class="sw b"></span>yₙ = ${fmt(ya, 4)}, f(yₙ) = ${fmt(f(ya), 4)}. ` + (key === 'sin' ? 'Limits 1 ≠ 0 ⟹ no limit at 0.' : 'Both → 0.');
    }
    choice(ctl, 'f =', [['sin', 'sin(1/x)'], ['xs', 'x sin(1/x)']], key, v => { key = v; draw(); });
    player(ctl, dt => { t += dt; if (t > 0.6) { t = 0; if (n >= 14) return false; n++; draw(); } }, { reset: () => { n = 1; draw(); } });
    draw();
  } });

/* ---------- Thm 4.7: composition ---------- */
def({ ch: 4, id: 'compose', n: 'Thm 4.7', t: 'Composition: ε, then η, then δ',
  s: R`\(h=g\circ f\). Given \(\varepsilon\), continuity of \(g\) at \(f(p)\) gives \(\eta\); continuity of \(f\) at \(p\) (with target \(\eta\)) gives \(\delta\). Here \(f(x)=x^2\), \(p=1\), \(g(y)=3y\): \(\eta=\varepsilon/3\), \(\delta=\min\{1,\eta/3\}\).`,
  note: 'Work backwards from the target: the ε-window in Z decides the η-window in Y, which decides the δ-window in X. The images (thin dark bars) land inside the next window.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 200, 'Three number lines with nested windows'); const g = G(s); let e = 1.2;
    function draw() {
      clear(g); const eta = e / 3, d = Math.min(1, eta / 3);
      const Xx = lin(0, 2, 60, 385), Xy = lin(0, 3, 60, 385), Xz = lin(0, 9, 60, 385);
      const rows = [[40, 'X', Xx, 1, d, [0, 0.5, 1, 1.5, 2]], [105, 'Y', Xy, 1, eta, [0, 1, 2, 3]], [170, 'Z', Xz, 3, e, [0, 3, 6, 9]]];
      rows.forEach(([y, l, F, c, r, tk], i) => {
        txt(g, 14, y + 4, l, 'lbb', 'start'); nline(g, F, y, F.d0, F.d1, tk);
        rect(g, F(Math.max(F.d0, c - r)), y - 12, F(Math.min(F.d1, c + r)) - F(Math.max(F.d0, c - r)), 12, i === 2 ? 'fa o3' : 'fc o3');
        txt(g, F(Math.min(F.d1, c + r)) + 4, y - 4, ['δ', 'η', 'ε'][i], 'lbb', 'start'); dot(g, F(c), y, 3.4, 'fi');
      });
      const fa = (1 - d) ** 2, fb = (1 + d) ** 2; S('line', { x1: Xy(fa), x2: Xy(fb), y1: 99, y2: 99, class: 'si w3' }, g);
      S('line', { x1: Xz(3 * fa), x2: Xz(3 * fb), y1: 164, y2: 164, class: 'si w3' }, g);
      arrow(g, Xx(1), 48, Xy(1), 92, 'ss', 6); arrow(g, Xy(1), 113, Xz(3), 157, 'ss', 6); txt(g, 40, 76, 'f', 'lbs'); txt(g, 40, 141, 'g', 'lbs');
      out.innerHTML = `ε = ${fmt(e, 2)} ⟹ η = ε/3 = ${fmt(eta, 3)} ⟹ δ = min{1, η/3} = ${fmt(d, 4)}. f((1−δ, 1+δ)) = (${fmt(fa, 3)}, ${fmt(fb, 3)}) ⊂ (1−η, 1+η), and g of that ⊂ (3−ε, 3+ε).`;
    }
    slider(ctl, 'ε', 0.1, 3, 0.05, e, v => { e = v; draw(); });
    draw();
  } });

/* ---------- Thm 4.8-4.9: preimages of open / closed sets ---------- */
def({ ch: 4, id: 'preimg', n: 'Thm 4.8 · Cor 4.9', t: 'Continuity = preimages of open sets are open',
  s: R`\(f\) is continuous iff \(f^{-1}(V)\) is open for every open \(V\) (equivalently \(f^{-1}(C)\) closed for every closed \(C\)). Slide the window \(V\) on the y-axis; the purple set on the x-axis is \(f^{-1}(V)\).`,
  note: 'For the step function, V = (0.5, 1.5) pulls back to [0, 2]: it contains 0 but no interval around 0, so it is not open — f is not continuous at 0. Domain here is [−2, 2], so its endpoints count as relatively interior.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 225, 'Graph, a window V, and its preimage'); const g = G(s); let key = 'q', c = 0.8, w = 0.5, closed = false;
    const F = { q: { lab: 'x² − 1', f: x => x * x - 1 }, cub: { lab: 'x³ − 2x', f: x => x * x * x - 2 * x }, step: { lab: 'step', f: x => (x < 0 ? 0 : 1) } };
    const inV = y => (closed ? Math.abs(y - c) <= w + 1e-12 : Math.abs(y - c) < w);
    function draw() {
      clear(g); const f = F[key].f, { X, Y } = fframe(g, -2.2, 2.2, -2.2, 3.4, { B: 196, xt: [-2, -1, 0, 1, 2] });
      rect(g, X(-2.2), Y(c + w), X(2.2) - X(-2.2), Y(c - w) - Y(c + w), 'fa o1');
      S('line', { x1: X(-2.2) + 3, x2: X(-2.2) + 3, y1: Y(c + w), y2: Y(c - w), class: 'sa w6' }, g);
      [c + w, c - w].forEach(v => { seg(g, X(-2.2), Y(v), X(2.2), Y(v), 'sa w1 dash'); dot(g, X(-2.2) + 3, Y(v), 3.4, closed ? 'fa' : 'hollow sa w2'); });
      txt(g, X(-2.2) + 10, Y(c + w) - 4, closed ? 'C' : 'V', 'lbb', 'start');
      if (key === 'step') { S('line', { x1: X(-2), x2: X(0), y1: Y(0), y2: Y(0), class: 'si w2' }, g); S('line', { x1: X(0), x2: X(2), y1: Y(1), y2: Y(1), class: 'si w2' }, g); dot(g, X(0), Y(0), 3.5, 'hollow si w2'); dot(g, X(0), Y(1), 3.5, 'fi'); }
      else path(g, fpath(f, X, Y, -2, 2, 600, -2.4, 3.6), 'si w2 f0');
      // preimage intervals
      const ivs = [];
      if (key === 'step') {
        const i0 = inV(0), i1 = inV(1);
        if (i0 && i1) ivs.push([-2, 2, 'e', 'e']); else if (i0) ivs.push([-2, 0, 'e', 'o']); else if (i1) ivs.push([0, 2, 'c', 'e']);
      } else {
        const n = 2000, xs = i => -2 + 4 * i / n; let st = null;
        for (let i = 0; i <= n; i++) { const inn = inV(f(xs(i))); if (inn && st === null) st = i; if ((!inn || i === n) && st !== null) { const a = xs(st), b = xs(inn ? i : i - 1); ivs.push([a, b, a <= -2 + 1e-9 ? 'e' : (closed ? 'c' : 'o'), b >= 2 - 1e-9 ? 'e' : (closed ? 'c' : 'o')]); st = null; } }
      }
      const yb = Y(-2.2) - 6, parts = [];
      ivs.forEach(([a, b, la, lb]) => {
        S('line', { x1: X(a), x2: X(b), y1: yb, y2: yb, class: 'sc w6' }, g);
        [[a, la], [b, lb]].forEach(([x, k]) => { if (k === 'o') dot(g, X(x), yb, 3.4, 'hollow sc w2'); if (k === 'c') dot(g, X(x), yb, 3.4, 'fc'); });
        parts.push(`${la === 'c' || la === 'e' ? '[' : '('}${fmt(a, 2)}, ${fmt(b, 2)}${lb === 'c' || lb === 'e' ? ']' : ')'}`);
      });
      const bad = key === 'step' && !closed && inV(1) && !inV(0);
      const badC = key === 'step' && closed && inV(0) && !inV(1);
      out.innerHTML = `f<sup>−1</sup>(${closed ? 'C' : 'V'}) = ${parts.length ? parts.join(' ∪ ') : '∅'}` + (bad ? ' — <b>not open</b> at 0: f is not continuous.' : badC ? ' — <b>not closed</b> (missing its limit point 0): f is not continuous.' : key === 'step' ? '.' : ` — ${closed ? 'closed' : 'open'} in [−2, 2], as 4.8/4.9 predict.`);
    }
    choice(ctl, 'f =', Object.keys(F).map(k => [k, F[k].lab]), key, v => { key = v; draw(); });
    check(ctl, 'closed set C', closed, v => { closed = v; draw(); });
    slider(ctl, 'center', -1.5, 2.8, 0.01, c, v => { c = v; draw(); });
    slider(ctl, 'radius', 0.05, 1.5, 0.01, w, v => { w = v; draw(); });
    draw();
  } });

/* ---------- Def 4.12, Thm 4.14, 4.19(a): bounded function ---------- */
def({ ch: 4, id: 'bddfn', n: 'Def 4.12 · Thm 4.14 · 4.19(a)', t: 'Bounded function: one M for every x',
  s: R`A map \(f\) of \(E\) into \(\mathbb R^k\) is bounded if there is one real \(M\) with \(|f(x)|\le M\) for <b>all</b> \(x\in E\). The whole graph has to fit in the band \(-M\le y\le M\).`,
  note: 'Continuous on a compact set ⇒ bounded (4.14), so x² on [0, 2] must pass. 1/x on (0, 1) is continuous, but (0, 1) is not compact, and no M works (4.19a). The order of quantifiers matters: one M first, then every x.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Graph of f with the band from minus M to M'); const g = G(s); const cp = V.clip(s, 34, 12, 356, 188);
    let key = 'inv', M = 3;
    const F = {
      sin: { lab: 'sin x on ℝ', f: Math.sin, a: -6.5, b: 6.5, y: [-4, 4], sup: 1, wit: () => Math.PI / 2, best: '1' },
      sq: { lab: 'x² on [0, 2]', f: x => x * x, a: 0, b: 2, x: [-0.5, 2.5], y: [-1, 6], sup: 4, wit: () => 2, best: '4' },
      inv: { lab: '1/x on (0, 1)', f: x => 1 / x, a: 0.002, b: 0.999, x: [-0.1, 1.1], y: [-1, 12], sup: Infinity, wit: m => 1 / (m + 1) },
      id: { lab: 'x on ℝ', f: x => x, a: -8, b: 8, y: [-8, 8], sup: Infinity, wit: m => m + 1 } };
    function draw() {
      clear(g); const q = F[key], xr = q.x || [q.a, q.b];
      const { X, Y } = fframe(g, xr[0], xr[1], q.y[0], q.y[1]);
      const top = Y(Math.min(M, q.y[1])), bot = Y(Math.max(-M, q.y[0]));
      if (bot > top) rect(g, 34, top, 356, bot - top, 'fa o15');
      [M, -M].forEach(v => { if (v > q.y[0] && v < q.y[1]) { seg(g, 34, Y(v), 390, Y(v), 'sa w1 dash'); txt(g, 388, Y(v) - 4, v > 0 ? 'y = M' : 'y = −M', 'lbs', 'end'); } });
      const gg = S('g', { 'clip-path': cp }, g);
      cpath(gg, grid(q.a, q.b, 900), q.f, X, Y, (x, y) => (Math.abs(y) <= M ? 'sa' : 'sb'), 'w2');
      if (key === 'sq') { dot(g, X(0), Y(0), 3.4, 'fa'); dot(g, X(2), Y(4), 3.4, Math.abs(4) <= M ? 'fa' : 'fb'); }
      if (key === 'inv') { seg(g, X(1), Y(0) - 4, X(1), Y(0) + 4, 'ax'); txt(g, X(0.02), 22, '↑ 1/x → ∞ as x → 0⁺', 'lbs', 'start'); }
      if (M >= q.sup) {
        out.innerHTML = `M = ${fmt(M, 1)}: |f(x)| ≤ M for every x in E (the whole graph is blue), so ${q.lab.split(' on ')[0]} is bounded on ${q.lab.split(' on ')[1]}. The smallest M that works is sup|f| = ${q.best}.`;
      } else {
        const w = q.wit(M), fw = q.f(w), vis = w >= xr[0] && w <= xr[1] && fw >= q.y[0] && fw <= q.y[1];
        if (vis) square(g, X(w), Y(fw), 4.2, 'fb');
        const why = isFinite(q.sup) ? `x = ${key === 'sin' ? 'π/2' : '2'} gives |f(x)| = ${q.best} > M. Any M ≥ ${q.best} works, so f is still bounded; this M is just too small.`
          : (key === 'inv' ? `x = 1/(M+1) = ${fmt(w, 3)} is in (0, 1) and 1/x = M + 1 > M. That works for <b>every</b> M, so 1/x is unbounded on (0, 1).`
            : `x = M + 1 = ${fmt(w, 1)} gives |f(x)| = M + 1 > M${vis ? '' : ' (off the window)'}. That works for every M, so f(x) = x is unbounded on ℝ.`);
        out.innerHTML = `M = ${fmt(M, 1)}: the graph leaves the band (orange). ` + why;
      }
    }
    choice(ctl, 'f =', Object.keys(F).map(k => [k, F[k].lab]), key, v => { key = v; draw(); });
    slider(ctl, 'M', 0.2, 10, 0.1, M, v => { M = v; draw(); });
    draw();
  } });

/* ---------- R 4.18-4.19, HW9 #3-4: uniform continuity ---------- */
def({ ch: 4, id: 'unif', n: 'Def 4.17 · Thm 4.18–4.19 · HW9 #3–4', t: 'Uniform continuity: one δ for every point',
  s: R`Continuity lets \(\delta\) depend on the point. Uniform continuity asks for one \(\delta\) that works at every \(p\). Bottom panel: the largest workable \(\delta(p)\) for the chosen ε. Uniform ⇔ \(\inf_p\delta(p)>0\).`,
  note: 'On a compact domain continuous ⇒ uniformly continuous (Thm 4.18): δ(p) stays above a positive floor. 1/x on (0, 2] and x² on [0, ∞) fail — δ(p) → 0 at the edge you cannot include. Uniformly continuous maps send Cauchy sequences to Cauchy sequences (HW9 #4).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 265, 'Graph and the delta function'); const g = G(s); let key = 'inv', e = 0.3;
    const F = {
      sq: { lab: 'x² on [0, 2]', f: x => x * x, a: 0, b: 2, y: [0, 4.2], u: true },
      sqR: { lab: 'x² on [0, ∞)', f: x => x * x, a: 0, b: 8, y: [0, 66], u: false },
      inv: { lab: '1/x on (0, 2]', f: x => 1 / x, a: 0.02, b: 2, y: [0, 12], u: false },
      rt: { lab: '√x on [0, 4]', f: x => Math.sqrt(x), a: 0, b: 4, y: [0, 2.1], u: true },
      sin: { lab: 'sin x on [0, 4π]', f: x => Math.sin(x), a: 0, b: 4 * Math.PI, y: [-1.1, 1.1], u: true } };
    function deltas(q) {
      const n = 1500, xs = Array.from({ length: n + 1 }, (_, i) => q.a + (q.b - q.a) * i / n), ys = xs.map(q.f), res = [];
      for (let k = 0; k <= 120; k++) {
        const i = Math.round(k * n / 120), p = xs[i], fp = ys[i]; let dr = Infinity, dl = Infinity;
        for (let j = i + 1; j <= n; j++) if (Math.abs(ys[j] - fp) >= e) { dr = xs[j] - p; break; }
        for (let j = i - 1; j >= 0; j--) if (Math.abs(ys[j] - fp) >= e) { dl = p - xs[j]; break; }
        res.push([p, Math.min(dr, dl, q.b - q.a)]);
      }
      return res;
    }
    function draw() {
      clear(g); const q = F[key];
      const A = fframe(g, q.a < 0.1 ? 0 : q.a, q.b, q.y[0], q.y[1], { T: 10, B: 112 });
      path(g, fpath(q.f, A.X, A.Y, q.a, q.b, 600, q.y[0], q.y[1]), 'si w2 f0');
      const D = deltas(q), dmax = Math.max(...D.map(v => v[1])) * 1.1, mn = D.reduce((m, v) => (v[1] < m[1] ? v : m), D[0]);
      const B = fframe(g, q.a < 0.1 ? 0 : q.a, q.b, 0, dmax, { T: 138, B: 250, yt: ticks(0, dmax, 3) });
      path(g, D.map(([p, d], i) => (i ? 'L' : 'M') + B.X(p).toFixed(1) + ' ' + B.Y(d).toFixed(1)).join(''), 'sc w2 f0');
      seg(g, B.X(q.a), B.Y(mn[1]), B.X(q.b), B.Y(mn[1]), 'sb w1 dash'); dot(g, B.X(mn[0]), B.Y(mn[1]), 3.6, 'fb');
      txt(g, 40, 146, 'δ(p) for this ε', 'lbs', 'start');
      out.innerHTML = `${q.lab}, ε = ${fmt(e, 2)}: smallest δ(p) on the grid = ${fmt(mn[1], 4)} at p = ${fmt(mn[0], 3)}. ` + (q.u ? '<b>Uniformly continuous</b>: that one δ works everywhere.' : '<b>Not uniformly continuous</b>: δ(p) → 0 toward the edge of the domain, so no single δ works.');
    }
    choice(ctl, 'f =', Object.keys(F).map(k => [k, F[k].lab]), key, v => { key = v; draw(); });
    slider(ctl, 'ε', 0.05, 1, 0.01, e, v => { e = v; draw(); });
    draw();
  } });

/* ---------- R 4.14-4.16: extreme value theorem ---------- */
def({ ch: 4, id: 'evt', n: 'Thm 4.13–4.15', t: 'Compact image and the extreme value theorem',
  s: R`A continuous image of a compact set is compact, hence closed and bounded; a continuous real \(f\) on a compact set attains its max and min. Each failing example breaks one hypothesis.`,
  note: 'Purple bar = f(domain) on the y-axis. Not compact domain ((0,1), (0,1]) or not continuous: the image can be open or unbounded and the sup is never reached.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Function graphs and their image intervals'); const g = G(s); let key = 'c';
    function draw() {
      clear(g);
      if (key === 'c') {
        const f = x => x * x * x - 3 * x + 1, { X, Y } = fframe(g, -2.2, 2.2, -2.5, 3.5, { L: 50 });
        path(g, fpath(f, X, Y, -2, 2, 400), 'si w2 f0'); let mx = -2, mn = -2; for (let i = 0; i <= 4000; i++) { const x = -2 + i / 1000; if (f(x) > f(mx)) mx = x; if (f(x) < f(mn)) mn = x; }
        [-1, 2, -2, 1].forEach(x => dot(g, X(x), Y(f(x)), 4.5, 'fc')); ival(g, X, Y(0), -2, 2, 'ss', 'c', 'c', 'w3');
        S('line', { x1: 44, x2: 44, y1: Y(f(mx)), y2: Y(f(mn)), class: 'sc w6' }, g);
        out.innerHTML = 'f(x) = x³ − 3x + 1 on [−2, 2] (compact): max 3 attained at x = −1 and x = 2, min −1 at x = −2 and x = 1. Image = [−1, 3], closed and bounded.';
      } else if (key === 'o') {
        const { X, Y } = fframe(g, -0.2, 1.2, -0.2, 1.3, { L: 50 }); S('line', { x1: X(0), y1: Y(0), x2: X(1), y2: Y(1), class: 'si w2' }, g);
        dot(g, X(0), Y(0), 4, 'hollow si w2'); dot(g, X(1), Y(1), 4, 'hollow si w2'); S('line', { x1: 44, x2: 44, y1: Y(1), y2: Y(0), class: 'sc w6' }, g); dot(g, 44, Y(1), 3.5, 'hollow sb w2');
        out.innerHTML = 'f(x) = x on (0, 1): continuous, bounded, but sup f = 1 is never attained — (0, 1) is not compact.';
      } else if (key === 'u') {
        const { X, Y } = fframe(g, -0.1, 1.2, 0, 12, { L: 50 }); path(g, fpath(x => 1 / x, X, Y, 0.08, 1, 300), 'si w2 f0'); dot(g, X(1), Y(1), 3.5, 'fi');
        S('line', { x1: 44, x2: 44, y1: Y(12), y2: Y(1), class: 'sc w6' }, g); txt(g, 52, 20, '↑ unbounded', 'lbs', 'start');
        out.innerHTML = 'f(x) = 1/x on (0, 1]: continuous, but the image [1, ∞) is unbounded — (0, 1] is not compact.';
      } else {
        const { X, Y } = fframe(g, -0.2, 1.2, -0.2, 1.3, { L: 50 }); S('line', { x1: X(0), y1: Y(0), x2: X(1), y2: Y(1), class: 'si w2' }, g);
        dot(g, X(1), Y(1), 4, 'hollow si w2'); dot(g, X(1), Y(0), 4, 'fb'); S('line', { x1: 44, x2: 44, y1: Y(1), y2: Y(0), class: 'sc w6' }, g); dot(g, 44, Y(1), 3.5, 'hollow sb w2');
        out.innerHTML = 'f(x) = x for x < 1, f(1) = 0 on [0, 1] (compact) but discontinuous at 1: sup f = 1 is not attained.';
      }
    }
    choice(ctl, '', [['c', 'continuous on [−2, 2]'], ['o', 'x on (0,1)'], ['u', '1/x on (0,1]'], ['d', 'jump on [0,1]']], key, v => { key = v; draw(); });
    draw();
  } });

/* ---------- R 4.22-4.23, HW9 #5: IVT and fixed points ---------- */
def({ ch: 4, id: 'ivt', n: 'Thm 4.20–4.21 · HW9 #5', t: 'Intermediate value theorem and fixed points',
  s: R`If \(f\) is continuous on \([a,b]\) and \(c\) lies between \(f(a)\) and \(f(b)\), then \(f(x)=c\) for some \(x\in(a,b)\). Fixed points: for \(f:[0,1]\to[0,1]\) apply IVT to \(g(x)=f(x)-x\), which has \(g(0)\ge0\ge g(1)\).`,
  note: 'With a jump, values in the gap are skipped — continuity is essential. In fixed-point mode, every crossing of the diagonal y = x is a solution of f(x) = x.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Graph crossing a horizontal line'); const g = G(s); let key = 'ivt', c = 0.3;
    const F = { ivt: { f: x => x * x * x - 2 * x + 0.5, a: -1.6, b: 1.8, y: [-1.6, 2.8] }, fix: { f: x => 0.5 + 0.35 * Math.sin(6 * x), a: 0, b: 1, y: [0, 1] }, jump: { f: x => (x < 0.5 ? x : x + 0.6), a: 0, b: 1, y: [0, 1.7] } };
    function roots(h, a, b) { const r = []; const n = 2000; let pv = h(a); for (let i = 1; i <= n; i++) { const x = a + (b - a) * i / n, v = h(x); if (pv === 0) r.push(x - (b - a) / n); else if (pv * v < 0) { let lo = x - (b - a) / n, hi = x; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; (h(lo) * h(m) <= 0) ? (hi = m) : (lo = m); } r.push((lo + hi) / 2); } pv = v; } return r; }
    function draw() {
      clear(g); const q = F[key], { X, Y } = fframe(g, q.a - 0.05 * (q.b - q.a), q.b + 0.05 * (q.b - q.a), q.y[0] - 0.05, q.y[1] + 0.05);
      if (key === 'jump') { S('line', { x1: X(0), y1: Y(0), x2: X(0.5), y2: Y(0.5), class: 'si w2' }, g); S('line', { x1: X(0.5), y1: Y(1.1), x2: X(1), y2: Y(1.6), class: 'si w2' }, g); dot(g, X(0.5), Y(0.5), 3.5, 'hollow si w2'); dot(g, X(0.5), Y(1.1), 3.5, 'fi'); }
      else path(g, fpath(q.f, X, Y, q.a, q.b, 600), 'si w2 f0');
      if (key === 'fix') {
        S('line', { x1: X(0), y1: Y(0), x2: X(1), y2: Y(1), class: 'sa w15 dash' }, g); txt(g, X(1) - 4, Y(1) + 14, 'y = x', 'lbs', 'end');
        const r = roots(x => q.f(x) - x, 0, 1); r.forEach(x => dot(g, X(x), Y(x), 4.5, 'fc'));
        out.innerHTML = `g(0) = f(0) − 0 = ${fmt(q.f(0), 3)} ≥ 0, g(1) = f(1) − 1 = ${fmt(q.f(1) - 1, 3)} ≤ 0 ⟹ fixed points at x ≈ ${r.map(x => fmt(x, 3)).join(', ')}.`;
        return;
      }
      seg(g, X(q.a), Y(c), X(q.b), Y(c), 'sa w15'); txt(g, X(q.b), Y(c) - 5, 'y = c', 'lbs', 'end');
      dot(g, X(q.a), Y(q.f(q.a)), 3.5, 'fi'); dot(g, X(q.b), Y(q.f(q.b)), 3.5, 'fi');
      const r = key === 'jump' ? roots(x => q.f(x) - c, q.a, q.b).filter(x => Math.abs(x - 0.5) > 0.002) : roots(x => q.f(x) - c, q.a, q.b);
      r.forEach(x => dot(g, X(x), Y(c), 4.5, 'fc'));
      const lo = Math.min(q.f(q.a), q.f(q.b)), hi = Math.max(q.f(q.a), q.f(q.b)), between = c > lo && c < hi;
      out.innerHTML = between ? (r.length ? `c = ${fmt(c, 2)} lies between f(a) and f(b): f(x) = c at x ≈ ${r.map(x => fmt(x, 3)).join(', ')}.` : `c = ${fmt(c, 2)} is between f(a) and f(b), but <b>no x has f(x) = c</b> — the jump skips it (f not continuous).`) : `c = ${fmt(c, 2)} is not between f(a) = ${fmt(q.f(q.a), 2)} and f(b) = ${fmt(q.f(q.b), 2)}; IVT promises nothing${r.length ? ' (there happen to be solutions anyway)' : ''}.`;
    }
    choice(ctl, '', [['ivt', 'IVT'], ['jump', 'jump (fails)'], ['fix', 'fixed point']], key, v => { key = v; draw(); });
    slider(ctl, 'c', -1.5, 2.7, 0.01, c, v => { c = v; draw(); });
    draw();
  } });

/* ---------- Ex 27: Thomae's function ---------- */
def({ ch: 4, id: 'thomae', n: 'Ex 27', t: 'Thomae’s popcorn function',
  s: R`\(f(\frac pq)=\frac1q\) in lowest terms, \(f(x)=0\) for irrational \(x\). Points with height \(\ge\varepsilon\) have \(q\le\frac1\varepsilon\): only finitely many. Around an irrational \(c\), choose \(\delta\) smaller than the distance to all of them.`,
  note: 'Continuous at every irrational (inside the strip everything is below ε), discontinuous at every rational (irrationals arbitrarily close have value 0 ≠ 1/q).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Thomae function with an epsilon line'); const g = G(s); let e = 0.12, key = 'r2';
    const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
    const C = { r2: ['√2 − 1', Math.SQRT2 - 1], pi: ['π − 3', Math.PI - 3], e: ['e − 2', Math.E - 2], half: ['1/2 (rational)', 0.5] };
    function draw() {
      clear(g); const { X, Y } = fframe(g, 0, 1, 0, 0.55, { xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 0.1, 0.2, 0.3, 0.4, 0.5] });
      const c = C[key][1], rational = key === 'half', N = Math.floor(1 / e) + (Number.isInteger(1 / e) ? 1 : 1);
      let dmin = Infinity;
      for (let q = 2; q <= 60; q++) for (let p = 1; p < q; p++) { if (gcd(p, q) !== 1) continue; const x = p / q, big = 1 / q >= e; if (q <= N && !(rational && Math.abs(x - c) < 1e-12)) dmin = Math.min(dmin, Math.abs(x - c)); dot(g, X(x), Y(1 / q), big ? 3 : 1.6, big ? 'fb' : 'fs'); }
      seg(g, X(0), Y(e), X(1), Y(e), 'sa w15 dash'); txt(g, X(1), Y(e) - 4, 'ε', 'lbb', 'end');
      seg(g, X(c), 12, X(c), 200, 'sc w1 dot2'); dot(g, X(c), Y(rational ? 0.5 : 0), 4.5, 'fc');
      if (!rational) { rect(g, X(c - dmin), 12, X(c + dmin) - X(c - dmin), 188, 'fa o15'); out.innerHTML = `c = ${C[key][0]} ≈ ${fmt(c, 4)}: N = ${N} &gt; 1/ε; δ = distance to the nearest p/q with q ≤ N = ${fmt(dmin, 4)}. Inside the strip f &lt; 1/N &lt; ε. Continuous at c.`; }
      else { rect(g, X(c - 0.02), 12, X(c + 0.02) - X(c - 0.02), 188, 'fb o15'); out.innerHTML = 'c = 1/2: f(c) = 1/2, but irrationals x with |x − c| as small as you like have f(x) = 0, so |f(x) − f(c)| = 1/2 ≥ ε. Discontinuous at c.'; }
    }
    choice(ctl, 'c =', Object.keys(C).map(k => [k, C[k][0]]), key, v => { key = v; draw(); });
    slider(ctl, 'ε', 0.03, 0.5, 0.005, e, v => { e = v; draw(); });
    draw();
  } });

/* ---------- HW9 #7: Lipschitz ---------- */
def({ ch: 4, id: 'lip', n: 'HW9 #7', t: 'Lipschitz functions and their cones',
  s: R`\(|f(x)-f(y)|\le K|x-y|\): at every point the graph stays inside the double wedge of slopes \(\pm K\). Then \(\delta=\varepsilon/K\) works everywhere, so Lipschitz ⇒ uniformly continuous.`,
  note: 'sin x is 1-Lipschitz (|sin x − sin y| ≤ |x − y|). √x is uniformly continuous on [0, 4] but not Lipschitz: at p = 0 its slope is unbounded, so for every K the graph escapes the wedge (orange).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Graph with a Lipschitz wedge at a point'); const g = G(s); let key = 'sin', K = 1, p = 0.5;
    const F = { sin: { lab: 'sin x', f: Math.sin, a: -2 * Math.PI, b: 2 * Math.PI, y: [-1.6, 1.6] }, rt: { lab: '√x', f: x => Math.sqrt(Math.max(0, x)), a: 0, b: 4, y: [-0.4, 2.4] } };
    function draw() {
      clear(g); const q = F[key], { X, Y } = fframe(g, q.a, q.b, q.y[0], q.y[1]), pp = key === 'rt' ? Math.max(0, p) : p, fp = q.f(pp);
      S('path', { d: `M${X(q.a)} ${Y(fp + K * (pp - q.a))}L${X(pp)} ${Y(fp)}L${X(q.b)} ${Y(fp + K * (q.b - pp))}L${X(q.b)} ${Y(fp - K * (q.b - pp))}L${X(pp)} ${Y(fp)}L${X(q.a)} ${Y(fp - K * (pp - q.a))}Z`, class: 'fa o15', 'clip-path': V.clip(s, 34, 12, 356, 188) }, g);
      let bad = 0;
      cpath(g, grid(q.a, q.b, 800), q.f, X, Y, (x, y) => { const ok = Math.abs(y - fp) <= K * Math.abs(x - pp) + 1e-9; if (!ok) bad++; return ok ? 'si' : 'sb'; });
      dot(g, X(pp), Y(fp), 4.5, 'fc');
      out.innerHTML = bad ? `K = ${fmt(K, 2)}: the graph leaves the wedge at p = ${fmt(pp, 2)} (orange) — K is too small here.` : `K = ${fmt(K, 2)}: the graph stays in the wedge at p = ${fmt(pp, 2)}. With δ = ε/K: |x − y| &lt; δ ⟹ |f(x) − f(y)| ≤ K|x − y| &lt; ε.`;
    }
    choice(ctl, 'f =', Object.keys(F).map(k => [k, F[k].lab]), key, v => { key = v; if (v === 'rt') { p = 0; ps.set(0, false); } draw(); });
    slider(ctl, 'K', 0.2, 3, 0.05, K, v => { K = v; draw(); });
    const ps = slider(ctl, 'p', -6, 6, 0.05, p, v => { p = v; draw(); });
    draw();
  } });

/* ---------- HW9 #1: continuous extension ---------- */
def({ ch: 4, id: 'extend', n: 'HW9 #1 · R 4.5', t: 'Extending a continuous function from a closed set',
  s: R`If \(E\subset\mathbb R\) is closed, \(E^c\) is a union of disjoint open intervals whose endpoints lie in \(E\). Define \(g=f\) on \(E\), linear across each gap, constant on the unbounded gaps: \(g\) is continuous on ℝ.`,
  note: 'Without “closed” it can fail: f(x) = 1/x on (0, 1) has no continuous extension, because any continuous g on ℝ is bounded on [0, 1].',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Function on a closed set and its extension'); const g = G(s); let key = 'closed', show = true;
    const E = [[-2, -1.2], [-0.5, -0.5], [0, 0.8], [1.3, 1.3], [1.8, 2.5]], f = x => Math.sin(2 * x) + 0.35 * x + 1;
    function gfun(x) {
      if (x <= E[0][0]) return f(E[0][0]); if (x >= E[E.length - 1][1]) return f(E[E.length - 1][1]);
      for (let i = 0; i < E.length; i++) { if (x >= E[i][0] && x <= E[i][1]) return f(x); if (i + 1 < E.length && x > E[i][1] && x < E[i + 1][0]) { const a = E[i][1], b = E[i + 1][0]; return f(a) + (f(b) - f(a)) * (x - a) / (b - a); } }
      return NaN;
    }
    function draw() {
      clear(g);
      if (key === 'closed') {
        const { X, Y } = fframe(g, -3, 3.3, -0.2, 3.2);
        if (show) path(g, fpath(gfun, X, Y, -3, 3.3, 800), 'sc w2 f0 dash');
        E.forEach(([a, b]) => { if (a === b) dot(g, X(a), Y(f(a)), 4, 'fa'); else path(g, fpath(f, X, Y, a, b, 120), 'sa w3 f0'); ival(g, X, Y(0), a, b, 'sa', 'c', 'c', 'w4'); });
        out.innerHTML = 'Blue: f on E = [−2, −1.2] ∪ {−0.5} ∪ [0, 0.8] ∪ {1.3} ∪ [1.8, 2.5]. Purple dashed: g — straight segments across the gaps, constant beyond the ends.';
      } else {
        const { X, Y } = fframe(g, -0.3, 1.3, 0, 10);
        path(g, fpath(x => 1 / x, X, Y, 0.1, 1, 300), 'sa w3 f0'); ival(g, X, Y(0), 0, 1, 'sa', 'o', 'o', 'w4'); txt(g, X(0.12), 20, '↑ ∞ as x → 0', 'lbs', 'start');
        out.innerHTML = 'E = (0, 1) is not closed. f(x) = 1/x is continuous on E but unbounded near 0, while every continuous g on ℝ is bounded on [0, 1]: no extension.';
      }
    }
    choice(ctl, 'E', [['closed', 'closed E'], ['open', 'E = (0,1)']], key, v => { key = v; draw(); });
    check(ctl, 'show extension g', show, v => { show = v; draw(); });
    draw();
  } });

/* ---------- R 4.26-4.30: kinds of discontinuity ---------- */
def({ ch: 4, id: 'disc', n: 'Def 4.22–4.25 · Thm 4.26–4.28', t: 'Kinds of discontinuity',
  s: R`Look at the one-sided limits \(f(p-)\), \(f(p+)\). Removable: both exist and are equal but \(\ne f(p)\). Jump (first kind): both exist, unequal. Second kind: one of them does not exist. Monotone functions only have jumps.`,
  note: 'A monotone function on (a, b) has one-sided limits everywhere (Thm 4.26), so all its discontinuities are jumps (Cor 4.27), and there are at most countably many (Thm 4.28) — each jump contains its own rational. Mike (12/3): §4.3 is not explicitly on the final.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Function with a discontinuity'); const g = G(s); let key = 'rem';
    function draw() {
      clear(g); const { X, Y } = fframe(g, -1.6, 1.6, -1.6, 2.4);
      if (key === 'rem') { path(g, fpath(x => x * x, X, Y, -1.5, 1.5), 'si w2 f0'); dot(g, X(0), Y(0), 4, 'hollow si w2'); dot(g, X(0), Y(1.2), 4, 'fc'); out.innerHTML = 'f(x) = x² for x ≠ 0, f(0) = 1.2: f(0−) = f(0+) = 0 ≠ f(0). <b>Removable</b> (redefine f(0) = 0).'; }
      if (key === 'jump') { path(g, fpath(x => x * 0.5 - 0.6, X, Y, -1.5, 0), 'si w2 f0'); path(g, fpath(x => x * 0.5 + 0.8, X, Y, 0, 1.5), 'si w2 f0'); dot(g, X(0), Y(-0.6), 4, 'hollow si w2'); dot(g, X(0), Y(0.8), 4, 'fc'); out.innerHTML = 'f(0−) = −0.6, f(0+) = 0.8: both exist, unequal. <b>Jump</b> (first kind).'; }
      if (key === 'osc') { let d = ''; for (let i = 0; i <= 2500; i++) { const t = 1 / 1.5 + i * (200 - 1 / 1.5) / 2500, x = 1 / t; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(Math.sin(1 / x)).toFixed(1); } path(g, d, 'si w1 f0'); path(g, fpath(x => 0.3 * x, X, Y, -1.5, 0), 'si w2 f0'); dot(g, X(0), Y(0), 4, 'fc'); rect(g, X(0), Y(1), X(1 / 200) - X(0), Y(-1) - Y(1), 'fs o5'); out.innerHTML = 'f(0−) = 0 exists, but f(0+) does not (sin(1/x) oscillates). <b>Second kind</b>.'; }
      if (key === 'mono') { const fl = x => Math.floor(2 * x) / 2 + 0.25 * x; for (let k = -3; k < 3; k++) { const a = k / 2, b = (k + 1) / 2; path(g, fpath(fl, X, Y, Math.max(-1.5, a), Math.min(1.5, b - 1e-6), 40), 'si w2 f0'); if (a > -1.5) { dot(g, X(a), Y(fl(a)), 3.5, 'fi'); dot(g, X(a), Y(fl(a - 1e-9)), 3.5, 'hollow si w2'); } } out.innerHTML = 'A monotone step-like function: at each jump f(p−) and f(p+) both exist. <b>Only jumps</b>, and countably many.'; }
    }
    choice(ctl, '', [['rem', 'removable'], ['jump', 'jump'], ['osc', 'second kind'], ['mono', 'monotone']], key, v => { key = v; draw(); });
    draw();
  } });

})();
