/* Chapter 3: sequences and series */
(function () {
'use strict';
const { S, G, clear, txt, lin, clamp, fmt, svg, seg, dot, rect, path, nline, ival, axes, slider, choice, check, button, drag, player, def } = V;
const R = String.raw, diamond = (...a) => V.diamond(...a), square = (...a) => V.square(...a);
const nice = (span, k) => { const raw = span / (k || 6), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
function ticks(a, b, k) { const st = nice(b - a, k), out = []; for (let t = Math.ceil(a / st) * st; t <= b + 1e-9; t += st) out.push(+t.toFixed(10)); return out; }
/* sequence plot frame: n from 1..n1, values y0..y1 */
function sframe(g, n1, y0, y1, o) {
  o = o || {};
  const L = o.L || 40, Rr = o.R || 390, T = o.T || 12, B = o.B || 196;
  const xt = ticks(0, n1, 6).filter(t => t >= 1 || t === 0).map(t => (t === 0 ? 1 : t));
  return axes(g, { x0: 0.5, x1: n1 + 0.5, y0, y1, L, R: Rr, T, B, xAt: y0, yAt: 0.5, xt: Array.from(new Set(xt)), yt: o.yt || ticks(y0, y1, 4), xl: 'n' });
}
const pathOf = (pts, X, Y) => pts.map(([n, v], i) => (i ? 'L' : 'M') + X(n).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');

/* ---------- Def 3.1: epsilon-N ---------- */
def({ ch: 3, id: 'epsN', n: 'Def 3.1 · Thm 3.2(c) · Ex 16–17', t: 'Convergence: the ε–N game',
  s: R`\(s_n\to L\) means: for every \(\varepsilon>0\) there is \(N\) with \(|s_n-L|<\varepsilon\) for all \(n\ge N\). You choose ε (the band); the sequence must supply \(N\) (the purple line) after which every term stays in the band.`,
  note: 'Smaller ε forces a larger N, but some N always exists for a convergent sequence. For (−1)ⁿ no N works once ε ≤ 1: the tail keeps leaving every band (orange). “Show bound” draws the radius r from the proof that convergent sequences are bounded.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Sequence plot with an epsilon band'); const g = G(s);
    const SQ = {
      inv: { lab: '1/n', f: n => 1 / n, L: 0, y: [-0.35, 1.1] },
      alt: { lab: '1 + (−1)ⁿ/n', f: n => 1 + (n % 2 ? -1 : 1) / n, L: 1, y: [-0.1, 1.65] },
      frac: { lab: '(3n+7)/n', f: n => (3 * n + 7) / n, L: 3, y: [2.4, 10.4] },
      sin: { lab: 'sin(n)/√n', f: n => Math.sin(n) / Math.sqrt(n), L: 0, y: [-0.7, 0.9] },
      div: { lab: '(−1)ⁿ', f: n => (n % 2 ? -1 : 1), L: 0, y: [-1.4, 1.4], div: true } };
    let key = 'inv', e = 0.15, showB = false;
    const Nof = (q, eps) => { if (q.div && eps <= 1) return Infinity; let last = 0; for (let n = 1; n <= 20000; n++) if (Math.abs(q.f(n) - q.L) >= eps) last = n; return last + 1; };
    function draw() {
      clear(g); const q = SQ[key], N = Nof(q, e), n1 = isFinite(N) ? clamp(Math.ceil(N * 1.3) + 2, 30, 400) : 40;
      const { X, Y } = sframe(g, n1, q.y[0], q.y[1]);
      rect(g, X(0.5), Y(Math.min(q.y[1], q.L + e)), X(n1 + 0.5) - X(0.5), Y(Math.max(q.y[0], q.L - e)) - Y(Math.min(q.y[1], q.L + e)), 'fa o15');
      seg(g, X(0.5), Y(q.L), X(n1 + 0.5), Y(q.L), 'si w1 dash'); txt(g, X(n1 + 0.5), Y(q.L) - 4, 'L', 'lbs', 'end');
      if (showB) { const N1 = Nof(q, 1); let r = 1; for (let n = 1; n < Math.min(N1, 20000); n++) r = Math.max(r, Math.abs(q.f(n) - q.L)); [q.L + r, q.L - r].forEach(v => { if (v >= q.y[0] && v <= q.y[1]) seg(g, X(0.5), Y(v), X(n1 + 0.5), Y(v), 'sb w15 dash'); }); txt(g, X(n1 + 0.5), Y(Math.min(q.y[1], q.L + r)) + 11, `bound r = ${fmt(r, 2)}`, 'lbs', 'end'); }
      const rr = n1 > 120 ? 1.8 : n1 > 60 ? 2.4 : 3.2;
      for (let n = 1; n <= n1; n++) { const v = q.f(n), inside = Math.abs(v - q.L) < e; if (v < q.y[0] || v > q.y[1]) continue; if (inside) dot(g, X(n), Y(v), rr, n >= N ? 'fa' : 'fs'); else dot(g, X(n), Y(v), rr + 0.6, 'hollow sb w15'); }
      if (isFinite(N) && N <= n1) { seg(g, X(N), 12, X(N), 196, 'sc w2'); txt(g, X(N) + 4, 22, `N = ${N}`, 'lbb', 'start'); }
      else if (isFinite(N)) txt(g, X(n1), 22, `N = ${N.toLocaleString()} (off the chart)`, 'lbb', 'end');
      out.innerHTML = isFinite(N) ? `ε = ${fmt(e, 3)}: from n = <b>${N}</b> on, every term satisfies |s<sub>n</sub> − ${fmt(q.L)}| &lt; ε.` : `ε = ${fmt(e, 3)}: <b>no N works</b> — infinitely many terms are at distance 1 from 0 (and from any other L, the other half fails). (−1)ⁿ diverges.`;
    }
    choice(ctl, 's =', Object.keys(SQ).map(k => [k, SQ[k].lab]), key, v => { key = v; draw(); });
    slider(ctl, 'ε', 0.01, 1, 0.005, e, v => { e = v; draw(); });
    check(ctl, 'show bound (3.2c)', showB, v => { showB = v; draw(); });
    draw();
  } });

/* ---------- Thm 3.2(b): uniqueness of limits ---------- */
def({ ch: 3, id: 'uniq', n: 'Thm 3.2(b)', t: 'A sequence cannot have two limits',
  s: R`If \(p_n\to p\) and \(p_n\to p'\) with \(p\ne p'\), take \(\varepsilon=d(p,p')\). Bands of radius \(\varepsilon/2\) around \(p\) and \(p'\) are disjoint, and the tail cannot sit in both.`,
  note: 'Written as inequalities: d(p, p′) ≤ d(p, pₙ) + d(pₙ, p′) < ε/2 + ε/2 for large n. Since ε was arbitrary, d(p, p′) = 0.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 200, 'Two disjoint bands around two candidate limits'); const g = G(s); let pp = 0.3;
    function draw() {
      clear(g); const n1 = 50, { X, Y } = sframe(g, n1, -0.2, 1.05, { B: 186 }), h = pp / 2;
      rect(g, X(0.5), Y(h), X(n1 + 0.5) - X(0.5), Y(-h) - Y(h), 'fa o15'); rect(g, X(0.5), Y(pp + h), X(n1 + 0.5) - X(0.5), Y(pp - h) - Y(pp + h), 'fb o15');
      txt(g, X(n1 + 0.5), Y(0) - 3, 'p = 0', 'lbs', 'end'); txt(g, X(n1 + 0.5), Y(pp) - 3, 'p′', 'lbs', 'end');
      let N = Math.floor(1 / h) + 1;
      for (let n = 1; n <= n1; n++) { const v = 1 / n; dot(g, X(n), Y(v), 2.8, Math.abs(v) < h ? 'fa' : Math.abs(v - pp) < h ? 'fb' : 'fs'); }
      if (N <= n1) { seg(g, X(N), 12, X(N), 186, 'sc w2'); txt(g, X(N) + 4, 22, `N = ${N}`, 'lbb', 'start'); }
      out.innerHTML = `sₙ = 1/n. With ε = d(0, p′) = ${fmt(pp, 2)}, every term from n = ${N} on lies within ε/2 of 0, so none of them is within ε/2 of p′: p′ is not a limit.`;
    }
    slider(ctl, 'p′', 0.06, 0.9, 0.01, pp, v => { pp = v; draw(); });
    draw();
  } });

/* ---------- Thm 3.3(c): product law as rectangle areas ---------- */
def({ ch: 3, id: 'prodlaw', n: 'Thm 3.3(c)', t: 'Why sₙtₙ → st: area of two thin strips',
  s: R`\(s_nt_n-st=s_n(t_n-t)+t(s_n-s)\). So \(|s_nt_n-st|\le|s_n||t_n-t|+|t||s_n-s|\le M|t_n-t|+|t||s_n-s|\), and both strips shrink to zero.`,
  note: 'This is the add-and-subtract step of the proof, as a picture: the blue rectangle (sₙtₙ) differs from the dashed one (st) by two strips. The proof bounds the strip widths by ε/(2M) and ε/(2(|t|+1)).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Rectangles s_n by t_n and s by t'); const g = G(s); let n = 2, tt = 0;
    const S0 = 2.5, T0 = 1.6, sn = k => S0 + (k % 2 ? -1 : 1) * 1.0 / k, tn = k => T0 + 0.8 / k;
    function draw() {
      clear(g); const u = 62, ox = 40, oy = 200, X = v => ox + v * u, Y = v => oy - v * u;
      const a = sn(n), b = tn(n);
      rect(g, X(0), Y(b), a * u, b * u, 'fa o15 sa w15');
      rect(g, X(0), Y(b), a * u, (b - T0) * u, 'fb o3');
      rect(g, X(Math.min(a, S0)), Y(T0), Math.abs(a - S0) * u, T0 * u, a >= S0 ? 'fc o3' : 'fc o15');
      rect(g, X(0), Y(T0), S0 * u, T0 * u, 'f0 si w15 dash');
      seg(g, X(0), oy, X(5.5), oy, 'ax'); seg(g, X(0), oy, X(0), 8, 'ax');
      txt(g, X(S0), oy + 12, 's', 'lb'); txt(g, X(a), oy + 12, 'sₙ', 'lb'); txt(g, X(0) - 6, Y(T0) + 4, 't', 'lb', 'end'); txt(g, X(0) - 6, Y(b) + 4, 'tₙ', 'lb', 'end');
      txt(g, X(a / 2), Y(b) - 5, `sₙ(tₙ − t)`, 'lbs'); txt(g, X(Math.max(a, S0)) + 6, Y(T0 / 2), `t(sₙ − s)${a < S0 ? ' < 0' : ''}`, 'lbs', 'start');
      const d1 = a * (b - T0), d2 = T0 * (a - S0);
      out.innerHTML = `n = ${n}: sₙtₙ − st = ${fmt(a * b - S0 * T0, 4)} = ${fmt(d1, 4)} + (${fmt(d2, 4)}); |sₙtₙ − st| ≤ ${fmt(Math.abs(d1) + Math.abs(d2), 4)}.`;
    }
    const sl = slider(ctl, 'n', 1, 40, 1, n, v => { n = v; draw(); });
    player(ctl, dt => { tt += dt; if (tt > 0.5) { tt = 0; if (n >= 40) return false; n++; sl.set(n, false); draw(); } }, { reset: () => { n = 1; sl.set(1, false); draw(); } });
    draw();
  } });

/* ---------- Def 3.5, Ex 18: subsequences ---------- */
def({ ch: 3, id: 'subseq', n: 'Def 3.5 · Ex 18 · Thm 3.6', t: 'Subsequences and subsequential limits',
  s: R`A subsequence keeps the terms with indices \(n_1<n_2<\cdots\). Here \(s_n=(-1)^n(1+\frac1n)\) diverges, but its even terms converge to 1 and its odd terms to −1.`,
  note: 'The set of subsequential limits is {−1, 1}. A subsequence that keeps switching parity (like n_k = k²) does not converge. Bolzano–Weierstrass (3.6) guarantees some convergent subsequence for every bounded sequence.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'A sequence with a highlighted subsequence'); const g = G(s); let key = 'even';
    const f = n => (n % 2 ? -1 : 1) * (1 + 1 / n);
    const SUB = { even: ['2k', k => 2 * k, 'sₙₖ = 1 + 1/(2k) → 1'], odd: ['2k − 1', k => 2 * k - 1, 'sₙₖ = −(1 + 1/(2k−1)) → −1'], four: ['4k', k => 4 * k, '→ 1 as well (a subsequence of a convergent subsequence)'], sq: ['k²', k => k * k, 'parity of k² alternates: terms jump between ≈1 and ≈−1, no limit'] };
    function draw() {
      clear(g); const n1 = 60, { X, Y } = sframe(g, n1, -2.1, 2.1, { yt: [-2, -1, 0, 1, 2] });
      [-1, 1].forEach(v => seg(g, X(0.5), Y(v), X(n1 + 0.5), Y(v), 'sc w1 dash'));
      for (let n = 1; n <= n1; n++) dot(g, X(n), Y(f(n)), 2.4, 'fs');
      const [, nk, msg] = SUB[key], pts = []; for (let k = 1; nk(k) <= n1; k++) pts.push([nk(k), f(nk(k))]);
      path(g, pathOf(pts, X, Y), 'sa w15 f0'); pts.forEach(([n, v]) => dot(g, X(n), Y(v), 3.6, 'fa'));
      out.innerHTML = `nₖ = ${SUB[key][0]}: ${msg}.`;
    }
    choice(ctl, 'nₖ =', Object.keys(SUB).map(k => [k, SUB[k][0]]), key, v => { key = v; draw(); });
    draw();
  } });

/* ---------- Def 3.8-3.10: Cauchy via tail diameter ---------- */
def({ ch: 3, id: 'cauchy', n: 'Def 3.8–3.10 · Thm 3.13', t: 'Cauchy sequences: the tail’s diameter',
  s: R`Cauchy: for every \(\varepsilon\) there is \(N\) with \(d(p_n,p_m)<\varepsilon\) for all \(n,m\ge N\). Equivalently (Lemma 3.10) the tail \(E_N=\{p_N,p_{N+1},\dots\}\) has \(\operatorname{diam}E_N\to0\). The purple band is the tail’s spread.`,
  note: 'For ln n consecutive steps shrink to 0, yet every tail is unbounded: “terms get close to the next term” is NOT Cauchy. Convergent ⇒ Cauchy in any metric space; Cauchy ⇒ convergent in ℝᵏ (3.13).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Sequence with the spread of its tail'); const g = G(s); let key = 'alt', N = 5;
    const altS = [0]; for (let k = 1; k <= 6000; k++) altS.push(altS[k - 1] + (k % 2 ? 1 : -1) / k);
    const SQ = { alt: { lab: 'Σ (−1)^{k+1}/k', f: n => altS[n], y: [0.4, 1.05] }, inv: { lab: '1/n', f: n => 1 / n, y: [-0.05, 1.05] }, osc: { lab: '(−1)ⁿ', f: n => (n % 2 ? -1 : 1), y: [-1.3, 1.3] }, log: { lab: 'ln n', f: n => Math.log(n), y: [-0.2, 5] } };
    function draw() {
      clear(g); const q = SQ[key], n1 = 60, { X, Y } = sframe(g, n1, q.y[0], q.y[1]);
      let hi = -Infinity, lo = Infinity; for (let n = N; n <= 6000; n++) { const v = q.f(n); hi = Math.max(hi, v); lo = Math.min(lo, v); }
      const inf = key === 'log';
      const top = inf ? q.y[1] : Math.min(q.y[1], hi), bot = Math.max(q.y[0], lo);
      rect(g, X(N - 0.5), Y(top), X(n1 + 0.5) - X(N - 0.5), Math.max(1, Y(bot) - Y(top)), 'fc o15');
      if (inf) txt(g, X(n1), Y(q.y[1]) + 12, '↑ ∞', 'lbb', 'end');
      seg(g, X(N - 0.5), 12, X(N - 0.5), 196, 'sc w2'); txt(g, X(N - 0.5) + 4, 22, `N = ${N}`, 'lbb', 'start');
      for (let n = 1; n <= n1; n++) dot(g, X(n), Y(q.f(n)), 2.8, n >= N ? 'fa' : 'fs');
      out.innerHTML = inf ? `diam E<sub>${N}</sub> = ∞ for every N (ln n → ∞), even though ln(n+1) − ln n → 0. Not Cauchy.` : `diam E<sub>${N}</sub> = sup − inf of the tail = <b>${fmt(hi - lo, 4)}</b>${key === 'osc' ? ' = 2 for every N: not Cauchy.' : ' → 0 as N grows: Cauchy.'}`;
    }
    choice(ctl, 'pₙ =', Object.keys(SQ).map(k => [k, SQ[k].lab]), key, v => { key = v; draw(); });
    slider(ctl, 'N', 1, 55, 1, N, v => { N = v; draw(); });
    draw();
  } });

/* ---------- Def 3.12, Ex 16, Ex 19: complete ---------- */
def({ ch: 3, id: 'complete', n: 'Def 3.12 · Ex 16 · Ex 19', t: 'Complete spaces: no missing limits',
  s: R`\(X\) is complete if every Cauchy sequence converges <b>in \(X\)</b>. In \(X=(0,\infty)\), \(\frac1n\) is Cauchy but its limit 0 is missing; in ℚ, the decimals of \(\sqrt2\) are Cauchy but \(\sqrt2\notin\mathbb Q\).`,
  note: 'The terms crowd together exactly as in a convergent sequence — the space just has a hole where the limit should be. ℝ, ℝᵏ and every compact metric space are complete (3.13); ℝ can even be built as Cauchy sequences of rationals (Ex 19).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 150, 'Two Cauchy sequences approaching holes'); const g = G(s); let k = 1, t = 0;
    const dec = j => Math.floor(Math.SQRT2 * Math.pow(10, j - 1)) / Math.pow(10, j - 1);
    function draw() {
      clear(g); const X1 = lin(-0.08, 1.05, 20, 380), X2 = lin(0.98, 1.52, 20, 380);
      txt(g, 20, 16, 'X = (0, ∞), xₙ = 1/n', 'lbs', 'start'); nline(g, X1, 48, -0.08, 1.05, [0, 0.25, 0.5, 0.75, 1]);
      S('line', { x1: X1(-0.08), x2: X1(0), y1: 48, y2: 48, class: 'gr w4' }, g);
      for (let n = 1; n <= Math.min(k * 3, 400); n++) dot(g, X1(1 / n), 40, 2.6, 'fa');
      dot(g, X1(0), 48, 4.5, 'hollow sb w2'); txt(g, X1(0), 76, '0 ∉ X', 'lbs');
      txt(g, 20, 96, 'X = ℚ, decimals of √2', 'lbs', 'start'); nline(g, X2, 126, 0.98, 1.52, [1, 1.1, 1.2, 1.3, 1.4, 1.5]);
      for (let j = 1; j <= Math.min(k, 9); j++) dot(g, X2(dec(j)), 118, 2.8, 'fa');
      dot(g, X2(Math.SQRT2), 126, 4.5, 'hollow sb w2'); txt(g, X2(Math.SQRT2) + 8, 146, '√2 ∉ ℚ', 'lbs', 'start');
      out.innerHTML = `xₙ = 1/n with n ≤ ${Math.min(k * 3, 400)}; decimals: ${Array.from({ length: Math.min(k, 9) }, (_, j) => fmt(dec(j + 1), 8)).join(', ')}.`;
    }
    player(ctl, dt => { t += dt; if (t > 0.6) { t = 0; if (k >= 12) return false; k++; draw(); } }, { reset: () => { k = 1; draw(); } });
    draw();
  } });

/* ---------- Def 3.14, Thm 3.15: monotone convergence ---------- */
def({ ch: 3, id: 'monotone', n: 'Def 3.14 · Thm 3.15', t: 'Monotone + bounded ⇒ converges',
  s: R`If \(s_n\) increases and is bounded, let \(s=\sup s_n\). For any \(\varepsilon\), some \(s_N>s-\varepsilon\) (else \(s-\varepsilon\) is an upper bound); monotonicity then traps every later term in \((s-\varepsilon,s]\).`,
  note: 'The limit is the supremum: the proof never computes it, it only uses the LUB property. Try HW6’s recursion sₙ₊₁ = √(2 + √sₙ).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Increasing sequence approaching its supremum'); const g = G(s); let key = 'hw6', e = 0.05;
    const hw = [0, Math.SQRT2]; for (let n = 2; n <= 200; n++) hw.push(Math.sqrt(2 + Math.sqrt(hw[n - 1])));
    const bz = [0]; for (let n = 1; n <= 200000; n++) bz.push(bz[n - 1] + 1 / (n * n));
    const SQ = { hw6: { lab: 'sₙ₊₁ = √(2+√sₙ)', f: n => hw[n], L: hw[200], y: [1.35, 1.9] }, e: { lab: '(1 + 1/n)ⁿ', f: n => Math.pow(1 + 1 / n, n), L: Math.E, y: [1.9, 2.8] }, basel: { lab: 'Σ 1/k²', f: n => bz[n], L: Math.PI * Math.PI / 6, y: [0.95, 1.7] } };
    function draw() {
      clear(g); const q = SQ[key], n1 = 40, { X, Y } = sframe(g, n1, q.y[0], q.y[1]);
      rect(g, X(0.5), Y(q.L), X(n1 + 0.5) - X(0.5), Y(Math.max(q.y[0], q.L - e)) - Y(q.L), 'fa o15');
      seg(g, X(0.5), Y(q.L), X(n1 + 0.5), Y(q.L), 'sc w15 dash'); txt(g, X(n1 + 0.5), Y(q.L) - 4, 's = sup', 'lbs', 'end');
      let N = 1; while (N < 200000 && !(q.f(N) > q.L - e)) N++;
      for (let n = 1; n <= n1; n++) dot(g, X(n), Y(q.f(n)), 3, n >= N ? 'fa' : 'fs');
      if (N <= n1) { seg(g, X(N), 12, X(N), 196, 'sc w2'); txt(g, X(N) + 4, 24, `N = ${N}`, 'lbb', 'start'); } else txt(g, X(n1), 24, `N = ${N.toLocaleString()} (off the chart)`, 'lbb', 'end');
      out.innerHTML = `s = ${fmt(q.L, 6)}. s<sub>N</sub> = ${fmt(q.f(N), 6)} &gt; s − ε = ${fmt(q.L - e, 6)} at N = ${N.toLocaleString()}; every later term is in (s − ε, s].`;
    }
    choice(ctl, '', Object.keys(SQ).map(k => [k, SQ[k].lab]), key, v => { key = v; draw(); });
    slider(ctl, 'ε', 0.002, 0.3, 0.001, e, v => { e = v; draw(); });
    draw();
  } });

/* ---------- Def 3.16: diverging to infinity ---------- */
def({ ch: 3, id: 'toinf', n: 'Def 3.16', t: 'Diverging to +∞',
  s: R`\(s_n\to+\infty\) if for every real \(M\) there is \(N\) with \(s_n\ge M\) for all \(n\ge N\). Raise the bar \(M\); the sequence must eventually stay above it.`,
  note: 'Unbounded is not enough: n·(1 + (−1)ⁿ)/2 = 0, 2, 0, 4, 0, 6, … is unbounded but keeps returning to 0, so it does not diverge to +∞ (its liminf is 0).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Sequence and a horizontal bar M'); const g = G(s); let key = 'sqrt', M = 4;
    const SQ = { lin: { lab: 'n', f: n => n, y: 65 }, sqrt: { lab: '√n', f: n => Math.sqrt(n), y: 8.5 }, log: { lab: 'ln n', f: n => Math.log(n), y: 4.6 }, osc: { lab: 'n(1+(−1)ⁿ)/2', f: n => (n % 2 ? 0 : n), y: 65 } };
    function draw() {
      clear(g); const q = SQ[key], n1 = 60, { X, Y } = sframe(g, n1, 0, q.y); const m = Math.min(M, q.y * 0.95);
      seg(g, X(0.5), Y(m), X(n1 + 0.5), Y(m), 'sc w2'); txt(g, X(0.5) + 4, Y(m) - 5, 'M', 'lbb', 'start');
      let N = null; if (key !== 'osc') { N = 1; while (q.f(N) < m) N++; }
      for (let n = 1; n <= n1; n++) { const v = q.f(n); if (v >= m) dot(g, X(n), Y(v), 2.8, 'fa'); else dot(g, X(n), Y(v), 3.2, (N !== null && n < N) ? 'fs' : 'hollow sb w15'); }
      if (N !== null && N <= n1) { seg(g, X(N), 12, X(N), 196, 'sc w1 dash'); txt(g, X(N) + 4, 26, `N = ${N}`, 'lbb', 'start'); }
      out.innerHTML = N !== null ? `M = ${fmt(m, 2)}: sₙ ≥ M for all n ≥ ${N.toLocaleString()}${N > n1 ? ' (off the chart)' : ''}. Any M works.` : `M = ${fmt(m, 2)}: the odd terms are 0 &lt; M forever, so no N works. Not → +∞.`;
    }
    choice(ctl, 'sₙ =', Object.keys(SQ).map(k => [k, SQ[k].lab]), key, v => { key = v; draw(); });
    slider(ctl, 'M', 0.5, 60, 0.1, M, v => { M = v; draw(); });
    draw();
  } });

/* ---------- Def 3.17, Thm 3.18-3.19: limsup/liminf ---------- */
def({ ch: 3, id: 'limsup', n: 'Def 3.17 · Thm 3.18–3.19 · Ex 20', t: 'limsup and liminf as tail envelopes',
  s: R`\(\limsup s_n=\sup E\) and \(\liminf s_n=\inf E\), where \(E\) is the set of subsequential limits. Equivalently the tail sup \(\sup_{k\ge n}s_k\) (orange) decreases to limsup and the tail inf (blue) increases to liminf.`,
  note: 'Thm 3.18(b): for any x > limsup, eventually every term is below x — move the x line above the purple dashed limsup and an N appears. Thm 3.19: sₙ converges exactly when the two envelopes meet.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Sequence with upper and lower tail envelopes'); const g = G(s); let key = 'a', x = 1.2;
    const SQ = {
      a: { lab: '(−1)ⁿ(1+1/n)', f: n => (n % 2 ? -1 : 1) * (1 + 1 / n), su: 1, li: -1, y: [-2.1, 1.7] },
      b: { lab: 'sin(nπ/2)', f: n => Math.round(Math.sin(n * Math.PI / 2)), su: 1, li: -1, y: [-1.4, 1.4] },
      c: { lab: '(1+(−1)ⁿ)/2 + 1/n', f: n => (n % 2 ? 0 : 1) + 1 / n, su: 1, li: 0, y: [-0.2, 2.1] },
      d: { lab: '1/n', f: n => 1 / n, su: 0, li: 0, y: [-0.3, 1.1] },
      e: { lab: 'sin n', f: n => Math.sin(n), su: 1, li: -1, y: [-1.3, 1.3] } };
    function draw() {
      clear(g); const q = SQ[key], n1 = 60, K = 20000, { X, Y } = sframe(g, n1, q.y[0], q.y[1]);
      const up = Array(n1 + 2), dn = Array(n1 + 2); let u = -Infinity, d = Infinity;
      for (let k = K; k >= 1; k--) { const v = q.f(k); u = Math.max(u, v); d = Math.min(d, v); if (k <= n1) { up[k] = u; dn[k] = d; } }
      const step = arr => { let p = ''; for (let n = 1; n <= n1; n++) { const yv = Y(clamp(arr[n], q.y[0], q.y[1])); p += (n === 1 ? 'M' : 'L') + X(n - 0.5) + ' ' + yv + 'L' + X(n + 0.5) + ' ' + yv; } return p; };
      [q.su, q.li].forEach(v => seg(g, X(0.5), Y(v), X(n1 + 0.5), Y(v), 'sc w15 dash'));
      path(g, step(up), 'sb w2 f0'); path(g, step(dn), 'sa w2 f0');
      for (let n = 1; n <= n1; n++) dot(g, X(n), Y(q.f(n)), 2.4, 'fi');
      const xv = clamp(x, q.y[0], q.y[1]); seg(g, X(0.5), Y(xv), X(n1 + 0.5), Y(xv), 'si w1 dot2'); txt(g, X(0.5) + 3, Y(xv) - 4, 'x', 'lbb', 'start');
      let N = null; if (x > q.su) { let last = 0; for (let k = 1; k <= K; k++) if (q.f(k) >= x) last = k; N = last + 1; if (N <= n1) { seg(g, X(N), 12, X(N), 196, 'sc w1'); txt(g, X(N) + 3, 24, `N = ${N}`, 'lbb', 'start'); } }
      out.innerHTML = `limsup = <b>${fmt(q.su)}</b>, liminf = <b>${fmt(q.li)}</b>${q.su === q.li ? ' (equal: the sequence converges, 3.19)' : ''}. ` + (N !== null ? `x = ${fmt(x, 2)} &gt; limsup: sₙ &lt; x for all n ≥ ${N}.` : `x = ${fmt(x, 2)} ≤ limsup: infinitely many sₙ are ≥ x… unless x is strictly above limsup.`);
    }
    choice(ctl, 'sₙ =', Object.keys(SQ).map(k => [k, SQ[k].lab]), key, v => { key = v; draw(); });
    slider(ctl, 'x', -1.5, 2, 0.01, x, v => { x = v; draw(); });
    draw();
  } });

/* ---------- Thm 3.21 common limits ---------- */
def({ ch: 3, id: 'common', n: 'Thm 3.21', t: 'The standard limits',
  s: R`\(\frac1{n^p}\to0\ (p>0)\), \(\sqrt[n]p\to1\ (p>0)\), \(\sqrt[n]n\to1\), \(\frac{n^\alpha}{(1+p)^n}\to0\), and \(x^n\to0\) for \(|x|<1\).`,
  note: 'n²/1.2ⁿ climbs for a while before the exponential wins — “eventually” can mean after a long time. ⁿ√n peaks at n = 3 and then creeps down to 1.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Standard sequences'); const g = G(s); let key = 'poly';
    const SQ = { pw: { lab: '1/√n', f: n => 1 / Math.sqrt(n), L: 0, y: [0, 1.05] }, root: { lab: 'ⁿ√5', f: n => Math.pow(5, 1 / n), L: 1, y: [0.9, 5.1] }, nn: { lab: 'ⁿ√n', f: n => Math.pow(n, 1 / n), L: 1, y: [0.95, 1.5] }, poly: { lab: 'n²/1.2ⁿ', f: n => n * n / Math.pow(1.2, n), L: 0, y: [0, 18] }, geo: { lab: '(−0.9)ⁿ', f: n => Math.pow(-0.9, n), L: 0, y: [-1, 1] } };
    function draw() {
      clear(g); const q = SQ[key], n1 = 60, { X, Y } = sframe(g, n1, q.y[0], q.y[1]);
      seg(g, X(0.5), Y(q.L), X(n1 + 0.5), Y(q.L), 'sc w15 dash');
      for (let n = 1; n <= n1; n++) dot(g, X(n), Y(q.f(n)), 2.8, 'fa');
      let mx = 1; for (let n = 1; n <= 200; n++) if (Math.abs(q.f(n) - q.L) > Math.abs(q.f(mx) - q.L)) mx = n;
      out.innerHTML = `${q.lab} → ${q.L}. Farthest from the limit at n = ${mx} (value ${fmt(q.f(mx), 4)}); at n = 60 the value is ${fmt(q.f(60), 5)}.`;
    }
    choice(ctl, '', Object.keys(SQ).map(k => [k, SQ[k].lab]), key, v => { key = v; draw(); });
    draw();
  } });

/* ---------- Def 3.22, Thm 3.23-3.24: series and partial sums ---------- */
def({ ch: 3, id: 'series', n: 'Def 3.22 · Thm 3.23–3.24 · Ex 21', t: 'Series = limit of partial sums',
  s: R`\(\sum a_n=s\) means the partial sums \(s_n=a_1+\dots+a_n\) converge to \(s\). Cauchy criterion: \(\left|\sum_{k=n}^m a_k\right|=|s_m-s_{n-1}|\) must be small for all late blocks. Top: terms. Bottom: partial sums.`,
  note: 'nth-term test (3.24): if Σaₙ converges then aₙ → 0. The harmonic series shows the converse fails: terms → 0, partial sums → ∞ (slowly, like ln n). Purple = the block aₙ + … + aₘ and the jump it causes.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 265, 'Bar chart of terms and dot plot of partial sums'); const g = G(s); let key = 'harm', a = 10, b = 20;
    const SR = {
      geo: { lab: 'Σ 1/2ⁿ', f: n => Math.pow(0.5, n), t: [0, 0.55], p: [0, 1.1], sum: 1, v: 'terms → 0 and sₙ → 1: converges.' },
      harm: { lab: 'Σ 1/n', f: n => 1 / n, t: [0, 1.05], p: [0, 4.6], sum: null, v: 'terms → 0 but sₙ → ∞: diverges.' },
      alt: { lab: 'Σ (−1)ⁿ⁺¹/n', f: n => (n % 2 ? 1 : -1) / n, t: [-0.55, 1.05], p: [0.4, 1.05], sum: Math.LN2, v: 'converges to ln 2 (alternating series test).' },
      basel: { lab: 'Σ 1/n²', f: n => 1 / (n * n), t: [0, 1.05], p: [0.95, 1.7], sum: Math.PI * Math.PI / 6, v: 'converges to π²/6.' },
      ones: { lab: 'Σ (−1)ⁿ⁺¹', f: n => (n % 2 ? 1 : -1), t: [-1.1, 1.1], p: [-0.3, 1.3], sum: null, v: 'terms do not → 0: diverges by the nth-term test.' } };
    function draw() {
      clear(g); const q = SR[key], n1 = 40;
      const A = sframe(g, n1, q.t[0], q.t[1], { T: 10, B: 92, yt: ticks(q.t[0], q.t[1], 3) });
      for (let n = 1; n <= n1; n++) { const v = q.f(n), blk = n >= a && n <= b; rect(g, A.X(n) - 3, A.Y(Math.max(0, v)), 6, Math.abs(A.Y(v) - A.Y(0)), blk ? 'fc' : 'fa o5'); }
      txt(g, 44, 18, 'aₙ', 'lbs', 'start');
      const P = sframe(g, n1, q.p[0], q.p[1], { T: 120, B: 248, yt: ticks(q.p[0], q.p[1], 4) });
      txt(g, 44, 128, 'sₙ', 'lbs', 'start');
      if (q.sum !== null) { seg(g, P.X(0.5), P.Y(q.sum), P.X(n1 + 0.5), P.Y(q.sum), 'si w1 dash'); }
      let sum = 0; const ps = [0]; for (let n = 1; n <= n1; n++) { sum += q.f(n); ps.push(sum); dot(g, P.X(n), P.Y(clamp(sum, q.p[0], q.p[1])), 2.8, 'fa'); }
      const ya = P.Y(clamp(ps[a - 1], q.p[0], q.p[1])), yb = P.Y(clamp(ps[b], q.p[0], q.p[1]));
      seg(g, P.X(b) + 6, ya, P.X(b) + 6, yb, 'sc w3'); seg(g, P.X(a - 1), ya, P.X(b) + 6, ya, 'sc w1 dot2');
      out.innerHTML = `|a<sub>${a}</sub> + … + a<sub>${b}</sub>| = |s<sub>${b}</sub> − s<sub>${a - 1}</sub>| = <b>${fmt(Math.abs(ps[b] - ps[a - 1]), 4)}</b>. ${q.lab}: ${q.v}`;
    }
    choice(ctl, '', Object.keys(SR).map(k => [k, SR[k].lab]), key, v => { key = v; draw(); });
    const sa = slider(ctl, 'n', 1, 40, 1, a, v => { a = v; if (b < a) { b = a; sb.set(b, false); } draw(); });
    const sb = slider(ctl, 'm', 1, 40, 1, b, v => { b = v; if (b < a) { a = b; sa.set(a, false); } draw(); });
    draw();
  } });

/* ---------- Thm 3.27 geometric series ---------- */
def({ ch: 3, id: 'geom', n: 'Thm 3.27', t: 'Geometric series',
  s: R`\(\sum_{n=0}^\infty x^n=\frac1{1-x}\) for \(0\le x<1\) (also for complex \(|x|<1\)); diverges for \(x\ge1\). Each new piece \(x^n\) covers the fraction \(1-x\) of the remaining gap.`,
  note: 'From (1 − x)sₙ = 1 − xⁿ⁺¹: the gap left after n pieces is exactly xⁿ⁺¹/(1 − x), which → 0. At x ≥ 1 the pieces never shrink, so the bar grows without bound.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 110, 'Pieces of a geometric series laid end to end'); const g = G(s); let x = 0.6, n = 0, t = 0;
    function draw() {
      clear(g); const conv = x < 1, total = conv ? 1 / (1 - x) : (Math.pow(x, 25) - 1) / (x - 1 || 1) + (x === 1 ? 25 : 0), Xs = lin(0, conv ? total * 1.04 : Math.max(total, 26) * 1.04, 20, 380), y = 50;
      let a = 0;
      for (let k = 0; k <= n; k++) { const p = Math.pow(x, k); rect(g, Xs(a), y - 14, Math.max(0.6, Xs(a + p) - Xs(a) - 0.8), 28, k % 2 ? 'fa o5' : 'fa'); a += p; }
      if (conv) { rect(g, Xs(a), y - 14, Xs(total) - Xs(a), 28, 'fb o2'); seg(g, Xs(total), y - 22, Xs(total), y + 22, 'sc w2'); txt(g, Xs(total), y + 36, `1/(1−x) = ${fmt(total, 3)}`, 'lb', 'end'); }
      nline(g, Xs, y + 22, 0, Xs.d1, []); txt(g, 20, y + 36, '0', 'tk');
      out.innerHTML = conv ? `x = ${fmt(x, 2)}: s<sub>${n}</sub> = (1 − x<sup>${n + 1}</sup>)/(1 − x) = ${fmt(a, 5)}; gap left = ${fmt(total - a, 5)}.` : `x = ${fmt(x, 2)} ≥ 1: every piece is ≥ 1, terms do not → 0, s<sub>${n}</sub> = ${fmt(a, 3)} → ∞.`;
    }
    slider(ctl, 'x', 0.1, 1.15, 0.01, x, v => { x = v; draw(); });
    player(ctl, dt => { t += dt; if (t > 0.45) { t = 0; if (n >= 24) return false; n++; draw(); } }, { reset: () => { n = 0; draw(); } });
    draw();
  } });

/* ---------- Thm 3.28-3.30, Ex 22: Cauchy condensation, p-series ---------- */
def({ ch: 3, id: 'condense', n: 'Thm 3.28–3.30 · Ex 22', t: 'Cauchy condensation and p-series',
  s: R`For decreasing \(a_n\ge0\): group terms into blocks \(n\in[2^k,2^{k+1})\). Each block has \(2^k\) terms between \(a_{2^{k+1}}\) and \(a_{2^k}\), so \(\sum a_n\) converges iff \(\sum2^ka_{2^k}\) does. For \(a_n=n^{-p}\) that is the geometric series with ratio \(2^{1-p}\).`,
  note: 'At p = 1 every block is at least 1/2 (dashed lower boxes), so the harmonic series diverges. For p > 1 the upper boxes 2ᵏ·a₂ₖ = (2^{1−p})ᵏ shrink geometrically.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 200, 'Terms grouped into dyadic blocks'); const g = G(s); let p = 1;
    function draw() {
      clear(g); const n1 = 63, X = lin(0.5, n1 + 0.5, 30, 390), Y = lin(0, 1.02, 170, 12), a = n => Math.pow(n, -p);
      seg(g, 30, 170, 390, 170, 'ax'); seg(g, 30, 12, 30, 170, 'ax'); txt(g, 26, Y(1) + 4, '1', 'tk', 'end');
      for (let k = 0; k < 6; k++) {
        const lo = 2 ** k, hi = 2 ** (k + 1) - 1;
        for (let n = lo; n <= hi; n++) rect(g, X(n) - 2.4, Y(a(n)), 4.8, Y(0) - Y(a(n)), k % 2 ? 'fc o5' : 'fa o5');
        rect(g, X(lo - 0.5), Y(a(lo)), X(hi + 0.5) - X(lo - 0.5), Y(0) - Y(a(lo)), 'f0 si w1');
        rect(g, X(lo - 0.5), Y(a(hi + 1)), X(hi + 0.5) - X(lo - 0.5), Y(0) - Y(a(hi + 1)), 'f0 sb w15 dash');
        if (X(hi + 0.5) - X(lo - 0.5) > 28) txt(g, X((lo + hi) / 2), 186, `k = ${k}`, 'tk'); else if (k === 0) txt(g, X(1), 186, 'k = 0, 1, 2 →', 'tk', 'start');
      }
      const r = Math.pow(2, 1 - p); let blocks = []; for (let k = 0; k < 5; k++) { let sm = 0; for (let n = 2 ** k; n < 2 ** (k + 1); n++) sm += a(n); blocks.push(fmt(sm, 3)); }
      out.innerHTML = `p = ${fmt(p, 2)}: block sums ${blocks.join(', ')}, … Condensed series Σ(2<sup>1−p</sup>)<sup>k</sup> has ratio ${fmt(r, 3)} ⟹ Σ 1/n<sup>p</sup> <b>${r < 1 ? 'converges' : 'diverges'}</b>.`;
    }
    slider(ctl, 'p', 0.5, 2.5, 0.05, p, v => { p = v; draw(); });
    draw();
  } });

/* ---------- Thm 3.31-3.32: root and ratio tests ---------- */
def({ ch: 3, id: 'rootratio', n: 'Thm 3.31–3.32', t: 'Root and ratio tests',
  s: R`Root: \(\alpha=\limsup\sqrt[n]{|a_n|}\); \(\alpha<1\) converges, \(\alpha>1\) diverges, \(\alpha=1\) says nothing. Ratio: \(\limsup|a_{n+1}/a_n|<1\) converges. Blue dots: \(\sqrt[n]{|a_n|}\). Orange squares: \(|a_{n+1}/a_n|\).`,
  note: 'Both 1/n and 1/n² give α = 1, yet one diverges and one converges: that is why α = 1 is inconclusive. The last series has ratios that jump around (ratio test silent) while the root test still gives α = 1/2.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Root and ratio sequences against the line 1'); const g = G(s); let key = 'a';
    const lf = [0]; for (let n = 1; n <= 200; n++) lf.push(lf[n - 1] + Math.log(n));
    const SR = {
      a: { lab: 'n²/2ⁿ', la: n => 2 * Math.log(n) - n * Math.LN2, al: 0.5, rt: 0.5, v: 'α = 1/2 &lt; 1: converges.' },
      b: { lab: '2ⁿ/n!', la: n => n * Math.LN2 - lf[n], al: 0, rt: 0, v: 'α = 0: converges (fast).' },
      c: { lab: '1/n', la: n => -Math.log(n), al: 1, rt: 1, v: 'α = 1: inconclusive (this one diverges).' },
      d: { lab: '1/n²', la: n => -2 * Math.log(n), al: 1, rt: 1, v: 'α = 1: inconclusive (this one converges).' },
      e: { lab: '2⁻ⁿ / 3⁻ⁿ mix', la: n => (n % 2 ? -n * Math.log(3) : -n * Math.LN2), al: 0.5, rt: Infinity, v: 'root: α = 1/2 &lt; 1 converges; ratio: limsup = ∞ and ratios are not all ≥ 1 — the ratio test says nothing.' } };
    function draw() {
      clear(g); const q = SR[key], n1 = 40, { X, Y } = sframe(g, n1, 0, 2, { yt: [0, 0.5, 1, 1.5, 2] });
      seg(g, X(0.5), Y(1), X(n1 + 0.5), Y(1), 'si w15 dash'); txt(g, X(n1 + 0.5), Y(1) - 4, '1', 'lbb', 'end');
      if (q.al <= 2) seg(g, X(0.5), Y(q.al), X(n1 + 0.5), Y(q.al), 'sc w1 dot2');
      for (let n = 1; n <= n1; n++) {
        const rt = Math.exp(q.la(n) / n), ra = Math.exp(q.la(n + 1) - q.la(n));
        if (rt <= 2) dot(g, X(n), Y(rt), 2.8, 'fa');
        if (ra <= 2) square(g, X(n), Y(ra), 2.6, 'fb'); else square(g, X(n), Y(2), 2.6, 'hollow sb w1');
      }
      out.innerHTML = `${q.lab}: ${q.v}`;
    }
    choice(ctl, 'aₙ =', Object.keys(SR).map(k => [k, SR[k].lab]), key, v => { key = v; draw(); });
    draw();
  } });

/* ---------- Def 3.33, Thm 3.34: e ---------- */
def({ ch: 3, id: 'e', n: 'Def 3.33 · Thm 3.34', t: 'Two roads to e',
  s: R`\(e=\sum_{n=0}^\infty\frac1{n!}\), and also \(e=\lim(1+\frac1n)^n\). Both increase to \(e\), but the series gets there far faster.`,
  note: 'The series is bounded by 1 + 1 + 1/2 + 1/4 + … < 3 (compare with a geometric series), so it converges by 3.25. After 10 terms it is correct to 7 digits; (1 + 1/n)ⁿ needs n in the millions for that.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Two sequences converging to e'); const g = G(s); let n = 10;
    function draw() {
      clear(g); const n1 = 30, { X, Y } = sframe(g, n1, 1.9, 2.8, { yt: [2, 2.2, 2.4, 2.6, 2.8] });
      seg(g, X(0.5), Y(Math.E), X(n1 + 0.5), Y(Math.E), 'sc w15 dash'); txt(g, X(n1 + 0.5), Y(Math.E) - 4, 'e', 'lbb', 'end');
      let sm = 1, f = 1; for (let k = 1; k <= n1; k++) { f *= k; sm += 1 / f; dot(g, X(k), Y(Math.pow(1 + 1 / k, k)), 2.8, 'fa'); square(g, X(k), Y(Math.min(2.8, sm)), 2.6, 'fb'); }
      seg(g, X(n), 12, X(n), 196, 'si w1 dot2');
      let s2 = 1, f2 = 1; for (let k = 1; k <= n; k++) { f2 *= k; s2 += 1 / f2; }
      out.innerHTML = `n = ${n}: <span class="sw a"></span>(1 + 1/n)ⁿ = ${fmt(Math.pow(1 + 1 / n, n), 7)} (error ${fmt(Math.E - Math.pow(1 + 1 / n, n), 7)}); <span class="sw b"></span>Σ<sub>k≤n</sub> 1/k! = ${fmt(s2, 9)} (error ${(Math.E - s2).toExponential(1)}).`;
    }
    slider(ctl, 'n', 1, 30, 1, n, v => { n = v; draw(); });
    draw();
  } });

/* ---------- Cor 3.37, Def 3.38, Ex 23: alternating, absolute vs conditional ---------- */
def({ ch: 3, id: 'altser', n: 'Cor 3.37 · Def 3.38 · Ex 23', t: 'Alternating series; absolute vs conditional',
  s: R`If \(|c_n|\) decreases to 0 and signs alternate, \(\sum c_n\) converges: the partial sums zig-zag inside shrinking intervals \([s_{2m},s_{2m-1}]\). Taking absolute values may destroy convergence.`,
  note: 'Σ(−1)ⁿ⁺¹/n converges (to ln 2) but Σ1/n diverges: the alternating harmonic series converges conditionally, not absolutely. Absolute convergence always implies convergence (3.39).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Zig-zag partial sums'); const g = G(s); let n = 6, absM = false, t = 0;
    function draw() {
      clear(g); const n1 = 40;
      if (!absM) {
        const { X, Y } = sframe(g, n1, 0.4, 1.05, { yt: [0.4, 0.6, 0.8, 1] });
        seg(g, X(0.5), Y(Math.LN2), X(n1 + 0.5), Y(Math.LN2), 'sc w15 dash'); txt(g, X(n1 + 0.5), Y(Math.LN2) - 4, 'ln 2', 'lbb', 'end');
        let sm = 0; const pts = []; for (let k = 1; k <= n; k++) { sm += (k % 2 ? 1 : -1) / k; pts.push([k, sm]); }
        path(g, pathOf(pts, X, Y), 'sa w1 f0'); pts.forEach(([k, v]) => dot(g, X(k), Y(v), 2.8, k % 2 ? 'fb' : 'fa'));
        if (n >= 2) { const hi = pts[n % 2 ? n - 1 : n - 2][1], lo = pts[n % 2 ? n - 2 : n - 1][1]; rect(g, X(n) + 6, Y(hi), 6, Y(lo) - Y(hi), 'fc o5'); }
        out.innerHTML = `s<sub>${n}</sub> = ${fmt(sm, 5)}; |ln 2 − s<sub>${n}</sub>| = ${fmt(Math.abs(Math.LN2 - sm), 5)} ≤ next term 1/${n + 1} = ${fmt(1 / (n + 1), 5)}. <span class="sw b"></span>odd sums above, <span class="sw a"></span>even sums below.`;
      } else {
        const { X, Y } = sframe(g, n1, 0, 4.6);
        let sm = 0; for (let k = 1; k <= n; k++) { sm += 1 / k; dot(g, X(k), Y(sm), 2.8, 'fa'); }
        path(g, (() => { let p = ''; for (let k = 1; k <= n1; k++) p += (k === 1 ? 'M' : 'L') + X(k) + ' ' + Y(Math.log(k) + 0.5772); return p; })(), 'ss w1 dash f0');
        txt(g, X(n1), Y(Math.log(n1) + 0.5772) - 6, 'ln n + γ', 'lbs', 'end');
        out.innerHTML = `Σ|cₙ| = 1 + 1/2 + … + 1/${n} = ${fmt(sm, 4)} → ∞. So Σ(−1)ⁿ⁺¹/n is <b>conditionally</b> convergent.`;
      }
    }
    check(ctl, 'take absolute values', absM, v => { absM = v; draw(); });
    const sl = slider(ctl, 'n', 1, 40, 1, n, v => { n = v; draw(); });
    player(ctl, dt => { t += dt; if (t > 0.3) { t = 0; if (n >= 40) return false; n++; sl.set(n, false); draw(); } }, { reset: () => { n = 1; sl.set(1, false); draw(); } });
    draw();
  } });

/* ---------- Thm 3.35-3.36: Dirichlet's test ---------- */
def({ ch: 3, id: 'dirichlet', n: 'Thm 3.35–3.36', t: 'Dirichlet’s test',
  s: R`If the partial sums \(A_n\) of \(\sum a_n\) stay bounded and \(b_n\) decreases to 0, then \(\sum a_nb_n\) converges. Top: \(A_n=\sum_{k\le n}\cos k\) never escapes a band. Bottom: partial sums of \(\sum b_n\cos n\) settle down.`,
  note: 'Summation by parts rewrites Σaₙbₙ as Σ Aₙ(bₙ − bₙ₊₁) + boundary terms; bounded Aₙ times a telescoping Σ(bₙ − bₙ₊₁) gives the Cauchy bound 2M·b_N. Note Σcos n itself diverges (terms do not → 0).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 265, 'Bounded partial sums and a converging series'); const g = G(s); let key = 'inv';
    const B = { inv: ['1/n', n => 1 / n], sqrt: ['1/√n', n => 1 / Math.sqrt(n)], log: ['1/ln(n+1)', n => 1 / Math.log(n + 1)] };
    function draw() {
      clear(g); const n1 = 200, b = B[key][1];
      const A = sframe(g, n1, -1.8, 0.9, { T: 10, B: 100, yt: [-1.5, -1, -0.5, 0, 0.5] });
      const s5 = Math.sin(0.5), up = (1 - s5) / (2 * s5), lo2 = (-1 - s5) / (2 * s5); rect(g, A.X(0.5), A.Y(up), A.X(n1 + 0.5) - A.X(0.5), A.Y(lo2) - A.Y(up), 'fa o1');
      let An = 0, sm = 0; const p1 = [], p2 = [];
      for (let n = 1; n <= n1; n++) { An += Math.cos(n); sm += Math.cos(n) * b(n); p1.push([n, An]); p2.push([n, sm]); }
      path(g, pathOf(p1, A.X, A.Y), 'sa w15 f0'); txt(g, 44, 18, 'Aₙ = Σ cos k (bounded)', 'lbs', 'start');
      const lo = Math.min(...p2.map(v => v[1])) - 0.05, hi = Math.max(...p2.map(v => v[1])) + 0.05;
      const P = sframe(g, n1, lo, hi, { T: 128, B: 248, yt: ticks(lo, hi, 3) });
      path(g, pathOf(p2, P.X, P.Y), 'sc w15 f0'); txt(g, 44, 136, `Σ cos(k)·${B[key][0].replace('n', 'k')}`, 'lbs', 'start');
      out.innerHTML = `Aₙ = (sin(n+½) − sin ½)/(2 sin ½) stays in [${fmt(lo2, 2)}, ${fmt(up, 2)}]; bₙ = ${B[key][0]} ↓ 0. Partial sum at n = 200: ${fmt(sm, 4)}${key === 'inv' ? ' (limit −ln(2 sin ½) ≈ 0.0420)' : ''}.`;
    }
    choice(ctl, 'bₙ =', Object.keys(B).map(k => [k, B[k][0]]), key, v => { key = v; draw(); });
    draw();
  } });

/* ---------- Def 3.41, Thm 3.42-3.43, Ex 24: rearrangements ---------- */
def({ ch: 3, id: 'rearr', n: 'Def 3.41 · Thm 3.42–3.43 · Ex 24', t: 'Riemann rearrangement',
  s: R`A conditionally convergent real series can be rearranged to converge to any target \(\alpha\): add positive terms \(1,\frac13,\frac15,\dots\) until you pass \(\alpha\), then negative terms \(-\frac12,-\frac14,\dots\) until you drop below, and repeat.`,
  note: 'It works because the positive terms alone sum to +∞ and the negative terms to −∞, yet the terms → 0, so the overshoots shrink. For an absolutely convergent series every rearrangement has the same sum (Thm 3.43).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Partial sums of a rearranged series'); const g = G(s); let key = 'tgt', al = 1.5, n = 400, t = 0;
    function seqOf() {
      const res = []; let sm = 0, ip = 0, iq = 0;
      if (key === 'tgt') { for (let k = 0; k < 400; k++) { if (sm <= al) { ip++; sm += 1 / (2 * ip - 1); } else { iq++; sm -= 1 / (2 * iq); } res.push(sm); } return { res, ip, iq, L: al }; }
      if (key === 'ex24') { for (let k = 0; k < 400; k++) { if (k % 3 < 2) { ip++; sm += 1 / (2 * ip - 1); } else { iq++; sm -= 1 / (2 * iq); } res.push(sm); } return { res, ip, iq, L: 1.5 * Math.LN2 }; }
      if (key === 'orig') { for (let k = 1; k <= 400; k++) { sm += (k % 2 ? 1 : -1) / k; res.push(sm); } return { res, ip: 200, iq: 200, L: Math.LN2 }; }
      const res2 = []; let s2 = 0, i = 0, j = 0; for (let k = 0; k < 400; k++) { if (k % 3 < 2) { i++; s2 += 1 / Math.pow(2 * i - 1, 2); } else { j++; s2 -= 1 / Math.pow(2 * j, 2); } res2.push(s2); }
      return { res: res2, ip: i, iq: j, L: Math.PI * Math.PI / 12 };
    }
    function draw() {
      clear(g); const { res, L } = seqOf(), y0 = Math.min(L - 0.8, 0), y1 = Math.max(L + 0.6, 1.2);
      const { X, Y } = sframe(g, 400, y0, y1, { yt: ticks(y0, y1, 4) });
      seg(g, X(0.5), Y(L), X(400.5), Y(L), 'sc w15 dash');
      path(g, pathOf(res.slice(0, n).map((v, i) => [i + 1, v]), X, Y), 'sa w15 f0');
      const lab = { tgt: `target α = ${fmt(al, 2)}`, ex24: 'two +, one − : (3/2) ln 2', orig: 'original order: ln 2', abs: 'Σ(−1)ⁿ⁺¹/n², two +, one −: still π²/12' }[key];
      txt(g, X(400), Y(L) - 5, lab, 'lbs', 'end');
      out.innerHTML = `After ${n} terms: s′ = ${fmt(res[n - 1], 5)} (limit ${fmt(L, 5)}).` + (key === 'abs' ? ' Absolute convergence: the order does not matter.' : '');
    }
    choice(ctl, '', [['tgt', 'any target'], ['ex24', 'Ex 24'], ['orig', 'original'], ['abs', 'absolutely conv.']], key, v => { key = v; draw(); });
    slider(ctl, 'α', -1, 2.5, 0.01, al, v => { al = v; draw(); });
    player(ctl, dt => { t += dt; n = Math.min(400, Math.floor(t * 160) + 1); draw(); return n < 400; }, { reset: () => { t = 0; n = 1; } });
    draw();
  } });

})();
