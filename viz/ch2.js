/* Chapter 2: topology */
(function () {
'use strict';
const { S, G, clear, txt, lin, clamp, fmt, svg, seg, dot, rect, path, nline, ival, slider, choice, check, button, drag, player, def } = V;
const R = String.raw, arrow = (...a) => V.arrow(...a), diamond = (...a) => V.diamond(...a), square = (...a) => V.square(...a);
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
let mid = 0;
function pl(s, H, u, cx, cy, grid) {
  cx = cx === undefined ? 200 : cx; cy = cy === undefined ? H / 2 : cy;
  const X = v => cx + v * u, Y = v => cy - v * u; X.inv = p => (p - cx) / u; Y.inv = p => (cy - p) / u;
  if (grid !== false) {
    const g = G(s);
    for (let i = Math.ceil(-cx / u); i <= Math.floor((400 - cx) / u); i++) seg(g, X(i), 4, X(i), H - 4, 'gr');
    for (let j = Math.ceil(-(H - cy) / u); j <= Math.floor(cy / u); j++) seg(g, 4, Y(j), 396, Y(j), 'gr');
    seg(g, 4, Y(0), 396, Y(0), 'ax'); seg(g, X(0), 4, X(0), H - 4, 'ax');
  }
  return { X, Y, u };
}
function hpt(s, P, z, cls, label, on, lim) {
  const h = dot(s, P.X(z[0]), P.Y(z[1]), 7, cls + ' ring'); h.setAttribute('aria-label', label);
  drag(s, h, () => [P.X(z[0]), P.Y(z[1])], (px, py) => { z[0] = P.X.inv(px); z[1] = P.Y.inv(py); if (lim) lim(z); on(); });
  h.place = () => { h.setAttribute('cx', P.X(z[0])); h.setAttribute('cy', P.Y(z[1])); };
  return h;
}

/* ---------- Def 2.1 image and preimage ---------- */
def({ ch: 2, id: 'img', n: 'Def 2.1', t: 'Image and inverse image',
  s: R`\(f(E)=\{f(x):x\in E\}\) is where \(E\) goes; \(f^{-1}(F)=\{x:f(x)\in F\}\) is everything that lands in \(F\). Click points to build \(E\) or \(F\).`,
  note: 'The preimage of a point nobody hits is ∅, and f<sup>−1</sup>(F) makes sense even when f has no inverse function (here f is neither 1-1 nor onto).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 200, 'Arrow diagram of a function from A to B'); const g = G(s), hg = G(s);
    const F = [1, 1, 3, 0, 3], ay = i => 32 + i * 34, AX = 95, BX = 305;
    let mode = 'img'; const selA = new Set([0, 2]), selB = new Set([2]);
    S('ellipse', { cx: AX, cy: 100, rx: 42, ry: 96, class: 'f0 ss' }, s); S('ellipse', { cx: BX, cy: 100, rx: 42, ry: 96, class: 'f0 ss' }, s);
    txt(s, AX - 60, 18, 'A', 'lbb'); txt(s, BX + 60, 18, 'B', 'lbb');
    let focusKey = null;
    function draw() {
      clear(g); clear(hg);
      const imgB = new Set([...selA].map(i => F[i])), preA = new Set([0, 1, 2, 3, 4].filter(i => selB.has(F[i])));
      F.forEach((j, i) => { const on = mode === 'img' ? selA.has(i) : selB.has(j); arrow(g, AX + 8, ay(i), BX - 10, ay(j), on ? 'sc' : 'ss', 6); });
      for (let i = 0; i < 5; i++) {
        const sel = mode === 'img' ? selA.has(i) : preA.has(i);
        const c = dot(hg, AX, ay(i), 7, sel ? (mode === 'img' ? 'fa' : 'fc') : 'hollow ss w15'); txt(hg, AX - 14, ay(i) + 4, 'a' + (i + 1), 'lb', 'end');
        if (mode === 'img') { c.classList.add('click'); c.setAttribute('tabindex', '0'); c.setAttribute('role', 'button'); const t = () => { selA.has(i) ? selA.delete(i) : selA.add(i); focusKey = 'a' + i; draw(); }; c.addEventListener('click', t); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } }); }
        c.dataset.k = 'a' + i;
        const sb = mode === 'img' ? imgB.has(i) : selB.has(i);
        const d = dot(hg, BX, ay(i), 7, sb ? (mode === 'img' ? 'fc' : 'fa') : 'hollow ss w15'); txt(hg, BX + 14, ay(i) + 4, 'b' + (i + 1), 'lb', 'start');
        if (mode === 'pre') { d.classList.add('click'); d.setAttribute('tabindex', '0'); d.setAttribute('role', 'button'); const t = () => { selB.has(i) ? selB.delete(i) : selB.add(i); focusKey = 'b' + i; draw(); }; d.addEventListener('click', t); d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } }); }
        d.dataset.k = 'b' + i;
      }
      if (focusKey) { const f = hg.querySelector(`[data-k="${focusKey}"]`); if (f) f.focus(); }
      const L = (set, p) => set.size ? '{' + [...set].sort().map(i => p + (i + 1)).join(', ') + '}' : '∅';
      out.innerHTML = mode === 'img' ? `Click points of A. E = ${L(selA, 'a')} ⟹ f(E) = ${L(imgB, 'b')}.` : `Click points of B. F = ${L(selB, 'b')} ⟹ f<sup>−1</sup>(F) = ${L(preA, 'a')}.`;
    }
    const redraw = () => { focusKey = null; draw(); };
    choice(ctl, '', [['img', 'image f(E)'], ['pre', 'preimage f<sup>−1</sup>(F)']], mode, v => { mode = v; redraw(); });
    redraw();
  } });

/* ---------- Def 2.2-2.3 one-to-one, onto, bijection ---------- */
def({ ch: 2, id: 'inj', n: 'Def 2.2–2.3', t: 'One-to-one, onto, bijection',
  s: R`One-to-one: \(x_1\ne x_2\Rightarrow f(x_1)\ne f(x_2)\) (no two arrows meet). Onto: \(f(A)=B\) (every point of \(B\) is hit). Bijection: both, so \(A\sim B\).`,
  note: 'Counting idea: a 1-1 map A → B says |A| ≤ |B|; an onto map says |A| ≥ |B|. For infinite sets this is how “size” is compared.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 170, 'Arrow diagrams for injective and surjective maps'); const g = G(s);
    const cases = { inj: [3, 4, [0, 1, 3]], surj: [4, 3, [0, 1, 1, 2]], bij: [4, 4, [1, 3, 0, 2]], none: [4, 4, [0, 0, 2, 3]] };
    let key = 'inj';
    function draw() {
      clear(g); const [na, nb, F] = cases[key], AX = 110, BX = 290, y = (i, n) => 85 + (i - (n - 1) / 2) * 34;
      S('ellipse', { cx: AX, cy: 85, rx: 34, ry: 78, class: 'f0 ss' }, g); S('ellipse', { cx: BX, cy: 85, rx: 34, ry: 78, class: 'f0 ss' }, g);
      txt(g, AX, 14, 'A', 'lbb'); txt(g, BX, 14, 'B', 'lbb');
      const cnt = Array(nb).fill(0); F.forEach(j => cnt[j]++);
      F.forEach((j, i) => arrow(g, AX + 8, y(i, na), BX - 10, y(j, nb), cnt[j] > 1 ? 'sb' : 'sa', 6));
      for (let i = 0; i < na; i++) dot(g, AX, y(i, na), 6, 'fa');
      for (let j = 0; j < nb; j++) {
        if (cnt[j] === 0) { dot(g, BX, y(j, nb), 6, 'hollow sb w2'); txt(g, BX + 14, y(j, nb) + 4, 'missed', 'lbs', 'start'); }
        else { dot(g, BX, y(j, nb), 6, cnt[j] > 1 ? 'fb' : 'fa'); if (cnt[j] > 1) txt(g, BX + 14, y(j, nb) + 4, `${cnt[j]} arrows in`, 'lbs', 'start'); }
      }
      const inj = cnt.every(c => c <= 1), sur = cnt.every(c => c >= 1);
      out.innerHTML = `one-to-one: <b>${inj ? 'yes' : 'no'}</b>; onto: <b>${sur ? 'yes' : 'no'}</b>${inj && sur ? ' ⟹ bijection, A ∼ B' : ''}.`;
    }
    choice(ctl, '', [['inj', '1-1, not onto'], ['surj', 'onto, not 1-1'], ['bij', 'bijection'], ['none', 'neither']], key, v => { key = v; draw(); });
    draw();
  } });

/* ---------- Def 2.4, Ex 6: Z is countable ---------- */
def({ ch: 2, id: 'zcount', n: 'Def 2.4 · Ex 6', t: 'Countable = can be listed: ℤ',
  s: R`\(A\) is countable if \(A\sim\mathbb N\): there is a list \(x_1,x_2,\dots\) using every element exactly once. For ℤ: \(f(n)=\frac n2\) (\(n\) even), \(f(n)=-\frac{n-1}2\) (\(n\) odd).`,
  note: 'Going “all positives first” would never reach −1. Zig-zagging reaches every integer at a finite step: z ≥ 1 at step 2z, z ≤ 0 at step 1 − 2z.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 150, 'Zig-zag listing of the integers'); const g = G(s);
    let k = 1, t = 0; const f = n => (n % 2 === 0 ? n / 2 : -(n - 1) / 2);
    function draw() {
      clear(g); const X = lin(-6.5, 6.5, 20, 380), y = 95;
      nline(g, X, y, -6.5, 6.5, [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]);
      for (let n = 1; n <= k; n++) {
        const a = f(n), on = n === k;
        if (n > 1) { const b = f(n - 1), xa = X(b), xb = X(a); path(g, `M${xa} ${y - 6}Q${(xa + xb) / 2} ${y - 22 - 2.4 * Math.abs(xb - xa) / 10} ${xb} ${y - 6}`, 'sc w15 f0'); }
        dot(g, X(a), y - 6, on ? 6 : 4.5, on ? 'fc' : 'fa'); txt(g, X(a), y + 30, String(n), on ? 'lbb' : 'lbs');
      }
      txt(g, 14, y + 30, 'n:', 'lbs', 'start');
      out.innerHTML = `f(${k}) = ${fmt(f(k))}. Listed so far: ${Array.from({ length: k }, (_, i) => fmt(f(i + 1))).join(', ')}.`;
    }
    player(ctl, dt => { t += dt; if (t > 0.6) { t = 0; if (k >= 13) return false; k++; draw(); } }, { reset: () => { k = 1; t = 0; draw(); } });
    draw();
  } });

/* ---------- Thm 2.6, 2.8, Cor 2.9: Q is countable ---------- */
def({ ch: 2, id: 'qcount', n: 'Thm 2.6 · 2.8 · Cor 2.9', t: 'Listing the rationals along diagonals',
  s: R`Put \(\frac pq\) in row \(q\), column \(p\). Walking the anti-diagonals visits every cell after finitely many steps; skipping fractions not in lowest terms lists each positive rational once.`,
  note: 'Same trick proves Thm 2.6: arrange the n-th countable set as row n and read diagonals. Then interleave negatives as for ℤ.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 230, 'Grid of fractions with a diagonal path'); const g = G(s);
    const C = 8, Rw = 6, cx = p => 40 + (p - 1) * 45, cy = q => 30 + (q - 1) * 33;
    const order = []; for (let d = 2; d <= C + Rw; d++) for (let q = 1; q < d; q++) { const p = d - q; if (p <= C && q <= Rw) order.push([p, q]); }
    let k = 0, t = 0;
    function draw() {
      clear(g); let listed = [], d = '';
      order.forEach(([p, q], i) => {
        const visited = i < k, low = gcd(p, q) === 1;
        if (visited) d += (d ? 'L' : 'M') + cx(p) + ' ' + cy(q);
        if (visited && low) listed.push(`${p}/${q}`);
      });
      path(g, d, 'sc w15 f0');
      order.forEach(([p, q], i) => {
        const visited = i < k, low = gcd(p, q) === 1, x = cx(p), y = cy(q);
        txt(g, x, y + 4, `${p}/${q}`, visited ? (low ? 'lbb' : 'lbs') : 'tk');
        if (visited && !low) seg(g, x - 10, y + 4, x + 10, y - 6, 'sb w15');
      });
      const cur = order[Math.max(0, k - 1)];
      if (k) dot(g, cx(cur[0]), cy(cur[1]) - 12, 3, 'fc');
      out.innerHTML = `Step ${k}: ${listed.length} rationals listed — ${listed.slice(-8).join(', ')}${listed.length > 8 ? ' …' : ''}`;
    }
    player(ctl, dt => { t += dt; if (t > 0.35) { t = 0; if (k >= order.length) return false; k++; draw(); } }, { reset: () => { k = 0; draw(); } });
    draw();
  } });

/* ---------- Thm 2.10 Cantor diagonal ---------- */
def({ ch: 2, id: 'cantor', n: 'Thm 2.10', t: 'Cantor’s diagonal argument',
  s: R`Given any list \(s_1,s_2,\dots\) of 0–1 sequences, flip the \(n\)-th digit of \(s_n\). The new sequence \(s\) differs from every \(s_n\) (at place \(n\)), so no list contains all 0–1 sequences.`,
  note: 'Press “new list” and replay: whatever list you start from, the diagonal sequence escapes it. Reading digits as binary expansions shows ℝ is uncountable.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 240, 'Table of binary sequences with the diagonal flipped'); const g = G(s);
    const N = 8, M = 13; let rows, k = 0, t = 0;
    const fresh = () => { rows = Array.from({ length: N }, () => Array.from({ length: M }, () => (Math.random() < 0.5 ? 0 : 1))); k = 0; };
    const X = j => 52 + j * 25, Y = i => 24 + i * 22;
    function draw() {
      clear(g);
      for (let i = 0; i < N; i++) {
        txt(g, 12, Y(i) + 4, `s${i + 1}`, 'lb', 'start');
        for (let j = 0; j < M; j++) {
          if (i === j && i < k) rect(g, X(j) - 10, Y(i) - 10, 20, 19, 'fb o3');
          txt(g, X(j), Y(i) + 4, String(rows[i][j]), i === j ? 'lbb' : 'lb');
        }
        txt(g, X(M) - 6, Y(i) + 4, '…', 'lbs');
      }
      txt(g, X(M) - 6, Y(N) + 2, '⋮', 'lbs');
      const ys = Y(N) + 26; seg(g, 10, ys - 16, 390, ys - 16, 'ss');
      txt(g, 12, ys + 4, 's', 'lbb', 'start');
      for (let j = 0; j < Math.min(k, N); j++) { rect(g, X(j) - 10, ys - 10, 20, 19, 'fc o3'); txt(g, X(j), ys + 4, String(1 - rows[j][j]), 'lbb'); }
      for (let j = k; j < N; j++) txt(g, X(j), ys + 4, '?', 'lbs');
      txt(g, X(N) + 4, ys + 4, '…', 'lbs');
      out.innerHTML = k === 0 ? 'Press Play: s is built one digit at a time.' : k < N ? `Digit ${k} of s is the flip of digit ${k} of s${k}.` : `s = ${rows.map((r, j) => 1 - r[j]).join('')}… differs from s₁ at place 1, from s₂ at place 2, …: s is not on the list.`;
    }
    player(ctl, dt => { t += dt; if (t > 0.7) { t = 0; if (k >= N) return false; k++; draw(); } }, { reset: () => { k = 0; draw(); } });
    button(ctl, 'new list', () => { fresh(); draw(); });
    fresh(); draw();
  } });

/* ---------- Def 2.11, Ex 7: metrics and their balls ---------- */
def({ ch: 2, id: 'metric', n: 'Def 2.11 · Ex 7 · Def 2.15', t: 'Metric spaces: same set, different balls',
  s: R`A metric needs \(d(p,q)>0\) for \(p\ne q\), \(d(p,p)=0\), symmetry, and the triangle inequality. The neighborhood \(N_r(p)=\{q:d(p,q)<r\}\) depends on which metric you use.`,
  note: 'Euclidean balls are discs, taxicab balls are diamonds, max-metric balls are squares. In the discrete metric N_r(p) is {p} for r ≤ 1 and everything for r > 1, so every set is open.',
  f({ fig, ctl, out }) {
    const H = 230, s = svg(fig, 400, H, 'Unit balls of four metrics'); const P = pl(s, H, 55);
    const g = G(s), hg = G(s); const q = [1.1, 0.6]; let m = 'e', r = 1.2;
    const D = { e: (a, b) => Math.hypot(a, b), t: (a, b) => Math.abs(a) + Math.abs(b), x: (a, b) => Math.max(Math.abs(a), Math.abs(b)), d: (a, b) => (a || b ? 1 : 0) };
    const names = { e: 'Euclidean', t: 'taxicab', x: 'max', d: 'discrete' };
    const hq = hpt(hg, P, q, 'fb', 'point q', () => draw(), z => { z[0] = clamp(z[0], -3.5, 3.5); z[1] = clamp(z[1], -2, 2); });
    function draw() {
      clear(g); const { X, Y, u } = P, R0 = r * u;
      if (m === 'e') S('circle', { cx: X(0), cy: Y(0), r: R0, class: 'fa o15 sa w15 dash' }, g);
      if (m === 't') S('path', { d: `M${X(r)} ${Y(0)}L${X(0)} ${Y(r)}L${X(-r)} ${Y(0)}L${X(0)} ${Y(-r)}Z`, class: 'fa o15 sa w15 dash' }, g);
      if (m === 'x') rect(g, X(-r), Y(r), 2 * R0, 2 * R0, 'fa o15 sa w15 dash');
      if (m === 'd' && r > 1) rect(g, 4, 4, 392, H - 8, 'fa o15');
      dot(g, X(0), Y(0), 4.5, 'fc'); txt(g, X(0) - 8, Y(0) - 8, 'p', 'lbb', 'end');
      hq.place();
      const dd = k => D[k](q[0], q[1]);
      const inside = dd(m) < r;
      out.innerHTML = `${names[m]}: d(p, q) = ${fmt(dd(m), 3)} ${inside ? '&lt;' : '≥'} r ⟹ q ${inside ? '∈' : '∉'} N<sub>r</sub>(p). &nbsp; (Euclid ${fmt(dd('e'), 2)}, taxicab ${fmt(dd('t'), 2)}, max ${fmt(dd('x'), 2)}, discrete ${dd('d')})`;
    }
    choice(ctl, 'd =', [['e', 'Euclid'], ['t', 'taxicab'], ['x', 'max'], ['d', 'discrete']], m, v => { m = v; draw(); });
    slider(ctl, 'r', 0.2, 2, 0.05, r, v => { r = v; draw(); });
    draw();
  } });

/* ---------- Def 2.12-2.14: k-cells, balls, convex ---------- */
def({ ch: 2, id: 'convex', n: 'Def 2.12–2.14', t: 'k-cells, balls, and convexity',
  s: R`\(E\) is convex if \(\lambda\mathbf x+(1-\lambda)\mathbf y\in E\) whenever \(\mathbf x,\mathbf y\in E\), \(0<\lambda<1\): the segment between two points of \(E\) stays in \(E\). Balls and \(k\)-cells are convex.`,
  note: 'Drag the two points. For the L-shape you can find two points whose segment leaves the set (orange): one bad pair is enough to show “not convex”.',
  f({ fig, ctl, out }) {
    const H = 220, s = svg(fig, 400, H, 'A shape with a segment between two points'); const P = pl(s, H, 50, 200, 110, false);
    const g = G(s), hg = G(s); const a = [-1.6, 0.9], b = [1.2, -0.9]; let key = 'L';
    const shapes = {
      cell: { lab: '2-cell', inE: (x, y) => Math.abs(x) <= 2 && Math.abs(y) <= 1.1, d: () => { const { X, Y } = P; return `M${X(-2)} ${Y(1.1)}H${X(2)}V${Y(-1.1)}H${X(-2)}Z`; } },
      ball: { lab: 'ball', inE: (x, y) => Math.hypot(x, y) <= 1.6, d: () => { const { X, Y } = P; return `M${X(-1.6)} ${Y(0)}A80 80 0 1 0 ${X(1.6)} ${Y(0)}A80 80 0 1 0 ${X(-1.6)} ${Y(0)}Z`; } },
      L: { lab: 'L-shape', inE: (x, y) => (x >= -2 && x <= -0.6 && y >= -1.4 && y <= 1.4) || (x >= -2 && x <= 2 && y >= -1.4 && y <= -0.2), d: () => { const { X, Y } = P; return `M${X(-2)} ${Y(1.4)}H${X(-0.6)}V${Y(-0.2)}H${X(2)}V${Y(-1.4)}H${X(-2)}Z`; } } };
    const lim = z => { z[0] = clamp(z[0], -3.7, 3.7); z[1] = clamp(z[1], -2, 2); };
    const ha = hpt(hg, P, a, 'fa', 'point x', () => draw(), lim), hb = hpt(hg, P, b, 'fa', 'point y', () => draw(), lim);
    function draw() {
      clear(g); const sh = shapes[key], { X, Y } = P;
      path(g, sh.d(), 'fs o15 si w15');
      let bad = null; const n = 80;
      for (let i = 0; i < n; i++) {
        const l0 = i / n, l1 = (i + 1) / n, lm = (l0 + l1) / 2;
        const px = v => a[0] + (b[0] - a[0]) * v, py = v => a[1] + (b[1] - a[1]) * v;
        const ok = sh.inE(px(lm), py(lm)); if (!ok && bad === null) bad = lm;
        seg(g, X(px(l0)), Y(py(l0)), X(px(l1)), Y(py(l1)), (ok ? 'sa' : 'sb') + ' w3');
      }
      ha.place(); hb.place();
      const ea = sh.inE(...a), eb = sh.inE(...b);
      if (!ea || !eb) out.innerHTML = 'Put both endpoints inside E to test convexity.';
      else out.innerHTML = bad === null ? `The whole segment stays in the ${sh.lab}.` : `<b>Leaves E</b> at λ ≈ ${fmt(1 - bad, 2)}: the point λx + (1−λ)y ∉ E, so the ${sh.lab} is not convex.`;
    }
    choice(ctl, 'E =', Object.keys(shapes).map(k => [k, shapes[k].lab]), key, v => { key = v; draw(); });
    draw();
  } });

/* ---------- Def 2.15-2.21, Thm 2.29: point classifier ---------- */
def({ ch: 2, id: 'pts', n: 'Def 2.15–2.21 · Thm 2.29', t: 'Interior, limit and isolated points; open and closed',
  s: R`Interior point: some \(N_r(p)\subset E\). Limit point: every \(N_r(p)\) has a \(q\ne p\) in \(E\). Open: every point interior. Closed: contains all its limit points. Dashed edge = boundary not in \(E\).`,
  note: 'Boundary points are limit points but never interior points. That is why the open disc is not closed, the closed disc is not open, and the half-boundary disc is neither. Toggle “complement” to see Thm 2.29: E open ⇔ Eᶜ closed.',
  f({ fig, ctl, out }) {
    const H = 250, s = svg(fig, 400, H, 'A disc with a draggable point and neighborhood'); const P = pl(s, H, 82, 190, 125, false);
    const g = G(s), hg = G(s); const p = [0.45, 0.3], iso = [1.65, 0.6]; let key = 'open', comp = false, r = 0.35;
    const lab = { open: 'open disc', closed: 'closed disc', half: 'half boundary', iso: 'open disc ∪ {point}' };
    const onB = (x, y) => Math.abs(Math.hypot(x, y) - 1) < 1e-9;
    const isIso = (x, y) => key === 'iso' && Math.hypot(x - iso[0], y - iso[1]) < 1e-9;
    const inE = (x, y) => { const d = Math.hypot(x, y); if (d < 1 - 1e-9) return true; if (onB(x, y)) return key === 'closed' || (key === 'half' && y >= 0); return isIso(x, y); };
    const lim = z => {
      z[0] = clamp(z[0], -2.2, 2.4); z[1] = clamp(z[1], -1.45, 1.45);
      const d = Math.hypot(z[0], z[1]);
      if (Math.abs(d - 1) < 0.035 && d > 0) { z[0] /= d; z[1] /= d; }
      if (key === 'iso' && Math.hypot(z[0] - iso[0], z[1] - iso[1]) < 0.07) { z[0] = iso[0]; z[1] = iso[1]; }
    };
    const hp = hpt(hg, P, p, 'fc', 'point p', () => draw(), lim);
    function draw() {
      clear(g); const { X, Y, u } = P; const cx = X(0), cy = Y(0);
      if (!comp) S('circle', { cx, cy, r: u, class: 'fa o2' }, g);
      else S('path', { d: `M4 4H396V${H - 4}H4Z M${cx + u} ${cy}A${u} ${u} 0 1 0 ${cx - u} ${cy}A${u} ${u} 0 1 0 ${cx + u} ${cy}Z`, 'fill-rule': 'evenodd', class: 'fa o2' }, g);
      const top = `M${cx + u} ${cy}A${u} ${u} 0 0 0 ${cx - u} ${cy}`, bot = `M${cx - u} ${cy}A${u} ${u} 0 0 0 ${cx + u} ${cy}`;
      const inclTop = key === 'closed' || key === 'half', inclBot = key === 'closed';
      path(g, top, 'sa w2 f0' + ((inclTop !== comp) ? '' : ' dash')); path(g, bot, 'sa w2 f0' + ((inclBot !== comp) ? '' : ' dash'));
      if (key === 'iso') dot(g, X(iso[0]), Y(iso[1]), 4.5, comp ? 'hollow sa w2' : 'fa');
      S('circle', { cx: X(p[0]), cy: Y(p[1]), r: r * u, class: 'f0 sc w15 dash' }, g);
      txt(g, X(p[0]) + r * u * 0.72 + 4, Y(p[1]) - r * u * 0.72, 'Nᵣ(p)', 'lbs', 'start');
      hp.place();
      // status of p relative to T = E or E^c
      const [x, y] = p, d = Math.hypot(x, y), pIso = isIso(x, y), dIso = Math.hypot(x - iso[0], y - iso[1]);
      const inT = comp ? !inE(x, y) : inE(x, y);
      const interior = comp ? (d > 1 + 1e-9 && !pIso) : d < 1 - 1e-9;
      const limit = comp ? d >= 1 - 1e-9 : d <= 1 + 1e-9;
      const T = comp ? 'Eᶜ' : 'E';
      const fits = comp ? (d - r >= 1 && !(key === 'iso' && dIso < r)) : (d + r <= 1);
      const meets = comp ? (d + r > 1) : (d - r < 1 || (key === 'iso' && dIso < r && !pIso));
      const verdict = [];
      verdict.push(inT ? `p ∈ ${T}` : `p ∉ ${T}`);
      verdict.push(interior ? 'interior point' : 'not interior');
      verdict.push(limit ? 'limit point' : (inT ? 'isolated point' : 'not a limit point'));
      const Eopen = key === 'open', Eclosed = key === 'closed';
      const setv = comp ? `Eᶜ is ${Eclosed ? 'open' : 'not open'} and ${Eopen ? 'closed' : 'not closed'}` : `E is ${Eopen ? 'open' : 'not open'} and ${Eclosed ? 'closed' : 'not closed'}`;
      out.innerHTML = `${verdict.join(' · ')}. For this r: N<sub>r</sub>(p) ${fits ? '⊆' : '⊄'} ${T}; ${meets ? 'contains' : 'has no'} q ≠ p in ${T}. <br><b>${setv}.</b>`;
    }
    const ech = choice(ctl, 'E =', Object.keys(lab).map(k => [k, lab[k]]), key, v => { key = v; lim(p); draw(); });
    check(ctl, 'complement', comp, v => { comp = v; draw(); });
    slider(ctl, 'r', 0.05, 1, 0.01, r, v => { r = v; draw(); });
    const put = (x, y) => { p[0] = x; p[1] = y; lim(p); draw(); };
    choice(ctl, 'put p:', [['c', 'center'], ['t', 'top edge'], ['b', 'bottom edge'], ['o', 'outside'], ['i', 'iso point']], '', v => {
      if (v === 'c') put(0, 0); if (v === 't') put(Math.cos(1.1), Math.sin(1.1)); if (v === 'b') put(Math.cos(-1.1), Math.sin(-1.1)); if (v === 'o') put(1.7, -0.9);
      if (v === 'i') { if (key !== 'iso') { key = 'iso'; ech.set('iso', false); } put(iso[0], iso[1]); }
    });
    draw();
  } });

/* ---------- Def 2.16-2.17, Thm 2.26, Cor 2.27: limit points on the line ---------- */
def({ ch: 2, id: 'limpt', n: 'Def 2.16–2.17 · Thm 2.26 · Cor 2.27', t: 'Limit points: shrink the neighborhood',
  s: R`\(p\) is a limit point of \(E\) if every \(N_r(p)\) contains some \(q\ne p\) in \(E\). The lower line magnifies \(N_r(p)\) to full width, so you can watch what is inside as \(r\to0\).`,
  note: 'For E = {1/n}: around 0 every neighborhood holds infinitely many points (Thm 2.26), so 0 is a limit point (though 0 ∉ E). Around 1/3, once r < 1/12 nothing but 1/3 is left: isolated. A finite set has no limit points at all (Cor 2.27).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 170, 'Number line with a magnified neighborhood'); const g = G(s);
    let key = 'inv', p = 0, k = 0;
    const sets = { inv: { lab: '{1/n}', ps: [['0', 0], ['1/3', 1 / 3], ['0.6', 0.6]] }, fin: { lab: '{0.2, 0.5, 0.9}', ps: [['0.5', 0.5], ['0.35', 0.35], ['0', 0]] } };
    const r = () => 0.6 * Math.pow(0.5, k);
    function pts(lo, hi) {
      if (key === 'fin') return [0.2, 0.5, 0.9].filter(v => v > lo && v < hi);
      const res = []; const n0 = Math.max(1, Math.floor(1 / hi)); const n1 = lo > 0 ? Math.ceil(1 / lo) : Infinity;
      for (let n = n0; n <= Math.min(n1, n0 + 600); n++) { const v = 1 / n; if (v > lo && v < hi) res.push(v); }
      return res;
    }
    function draw() {
      clear(g); const X = lin(-0.25, 1.1, 20, 380), y = 50, rr = r();
      rect(g, X(Math.max(-0.25, p - rr)), y - 16, X(Math.min(1.1, p + rr)) - X(Math.max(-0.25, p - rr)), 24, 'fc o15');
      nline(g, X, y, -0.25, 1.1, [0, 0.25, 0.5, 0.75, 1]);
      (key === 'fin' ? [0.2, 0.5, 0.9] : Array.from({ length: 300 }, (_, i) => 1 / (i + 1))).forEach(v => dot(g, X(v), y - 6, 2.6, 'fa'));
      diamond(g, X(p), y, 5, 'fc');
      const Z = lin(p - rr, p + rr, 20, 380), y2 = 130;
      seg(g, X(p - rr), y + 8, 20, y2 - 18, 'ss dot2'); seg(g, X(p + rr), y + 8, 380, y2 - 18, 'ss dot2');
      rect(g, 20, y2 - 18, 360, 26, 'fc o1');
      seg(g, 20, y2, 380, y2, 'ax');
      dot(g, 20, y2, 3.6, 'hollow sc w2'); dot(g, 380, y2, 3.6, 'hollow sc w2');
      txt(g, 20, y2 + 16, fmt(p - rr, 6), 'tk', 'start'); txt(g, 380, y2 + 16, fmt(p + rr, 6), 'tk', 'end');
      const inside = pts(p - rr, p + rr), others = inside.filter(v => Math.abs(v - p) > 1e-12);
      others.forEach(v => dot(g, Z(v), y2 - 6, 2.6, 'fa'));
      diamond(g, Z(p), y2, 5, 'fc'); txt(g, Z(p), y2 + 16, 'p', 'lbb');
      const infinite = key === 'inv' && p - rr <= 0 && p + rr > 0;
      const cnt = infinite ? 'infinitely many' : String(others.length);
      const inE = key === 'inv' ? (p > 0 && Math.abs(1 / p - Math.round(1 / p)) < 1e-9) : [0.2, 0.5, 0.9].includes(p);
      out.innerHTML = `r = ${fmt(rr, 6)}: N<sub>r</sub>(p) holds <b>${cnt}</b> point${cnt === '1' ? '' : 's'} of E other than p. ` +
        (others.length || infinite ? (infinite ? 'This never stops as r → 0: p is a limit point.' : 'Keep shrinking…') : (inE ? 'p ∈ E with nothing else nearby: p is an isolated point.' : 'p is not a limit point (and p ∉ E).'));
    }
    choice(ctl, 'E =', Object.keys(sets).map(k2 => [k2, sets[k2].lab]), key, v => { key = v; p = sets[v].ps[0][1]; k = 0; sel.set(sets[v].ps[0][0], false); draw(); });
    const sel = choice(ctl, 'p =', [['0', '0'], ['1/3', '1/3'], ['0.6', '0.6'], ['0.5', '0.5'], ['0.35', '0.35']], '0', v => { p = { '0': 0, '1/3': 1 / 3, '0.6': 0.6, '0.5': 0.5, '0.35': 0.35 }[v]; k = 0; draw(); });
    const sl = slider(ctl, 'shrink', 0, 18, 0.05, 0, v => { k = v; draw(); }, v => `r = ${fmt(0.6 * Math.pow(0.5, v), 5)}`);
    player(ctl, dt => { k = Math.min(18, k + dt * 2.2); sl.set(k, false); draw(); return k < 18; }, { reset: () => { k = 0; }, auto: false });
    draw();
  } });

/* ---------- Def 2.22: perfect sets, Cantor set ---------- */
def({ ch: 2, id: 'perfect', n: 'Def 2.22', t: 'Perfect sets and the Cantor set',
  s: R`Perfect: closed, and every point is a limit point. The Cantor set removes open middle thirds forever: \(C=\bigcap_k C_k\), each \(C_k\) a union of \(2^k\) closed intervals of length \(3^{-k}\).`,
  note: 'C is closed (intersection of closed sets, 2.31) and has no isolated points (every point of C is a limit of endpoints), so it is perfect — yet its total length (2/3)ᵏ → 0 and it contains no interval. Compare: [0,1] is perfect; {0} ∪ {1/n} is closed but not perfect.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 190, 'Construction of the Cantor set'); const g = G(s);
    let lev = 0, t = 0; const X = lin(0, 1, 20, 380);
    const levels = [[[0, 1]]]; for (let k = 1; k <= 7; k++) levels.push(levels[k - 1].flatMap(([a, b]) => { const d = (b - a) / 3; return [[a, a + d], [b - d, b]]; }));
    function draw() {
      clear(g);
      for (let k = 0; k <= lev; k++) { const y = 18 + k * 21; txt(g, 8, y + 4, `C${k}`, 'lbs', 'start'); levels[k].forEach(([a, b]) => S('line', { x1: X(a), x2: Math.max(X(b), X(a) + 0.6), y1: y, y2: y, class: (k === lev ? 'sa' : 'ss') + ' w6' }, g)); }
      out.innerHTML = `C${lev}: ${2 ** lev} closed intervals of length 1/${3 ** lev}; total length (2/3)<sup>${lev}</sup> = ${fmt((2 / 3) ** lev, 4)}.`;
    }
    const sl = slider(ctl, 'level', 0, 7, 1, 0, v => { lev = v; draw(); });
    player(ctl, dt => { t += dt; if (t > 0.9) { t = 0; if (lev >= 7) return false; lev++; sl.set(lev, false); draw(); } }, { reset: () => { lev = 0; sl.set(0, false); draw(); } });
    draw();
  } });

/* ---------- Def 2.23: bounded ---------- */
def({ ch: 2, id: 'bdd', n: 'Def 2.23', t: 'Bounded sets',
  s: R`\(E\) is bounded if some ball \(N_M(q)\) contains it: \(d(p,q)<M\) for all \(p\in E\). Grow \(M\) or move \(q\).`,
  note: 'For a bounded set one finite radius suffices. For the strip or the points (n, 1/n), any ball you draw leaves an escaping point (orange).',
  f({ fig, ctl, out }) {
    const H = 220, s = svg(fig, 400, H, 'A set and a ball around q'); const P = pl(s, H, 38, 200, 110);
    const g = G(s), hg = G(s); const q = [0.5, 0.2]; let key = 'blob', M = 2.2;
    const blob = [[-1.5, 0.6], [-0.4, 1.4], [1.3, 1.1], [1.9, -0.2], [0.6, -1.2], [-1.1, -0.9]];
    const hq = hpt(hg, P, q, 'fc', 'center q', () => draw(), z => { z[0] = clamp(z[0], -4.5, 4.5); z[1] = clamp(z[1], -2.6, 2.6); });
    function draw() {
      clear(g); const { X, Y, u } = P; let esc = null;
      if (key === 'blob') { path(g, 'M' + blob.map(([a, b]) => `${X(a)} ${Y(b)}`).join('L') + 'Z', 'fa o3 sa w15'); const far = blob.reduce((m, [a, b]) => Math.max(m, Math.hypot(a - q[0], b - q[1])), 0); if (far >= M) esc = blob.find(([a, b]) => Math.hypot(a - q[0], b - q[1]) === far); }
      if (key === 'strip') { rect(g, 4, Y(1), 392, u, 'fa o3'); seg(g, 4, Y(1), 396, Y(1), 'sa w15'); seg(g, 4, Y(0), 396, Y(0), 'sa w15'); const x = q[0] + M + 0.3; esc = [x, 0.5]; }
      if (key === 'seq') { for (let n = 1; n <= 12; n++) dot(g, X(n - 4.5), Y(1 / n), 3.2, 'fa'); txt(g, X(5), Y(0.8), '(n, 1/n) shifted', 'lbs'); const n = Math.ceil(q[0] + M + 4.5) + 1; esc = [n - 4.5, 1 / n]; }
      S('circle', { cx: X(q[0]), cy: Y(q[1]), r: M * u, class: 'f0 sc w2 dash' }, g);
      if (esc) { dot(g, clamp(X(esc[0]), 8, 392), Y(esc[1]), 5, 'hollow sb w2'); if (X(esc[0]) > 392) txt(g, 390, Y(esc[1]) - 9, 'escapes →', 'lbs', 'end'); }
      hq.place();
      out.innerHTML = esc ? (key === 'blob' ? `M = ${fmt(M, 2)} is too small — a vertex is at distance ≥ M. A bigger M works: the blob is bounded.` : `Every M fails: a point of E (orange) has d(p, q) ≥ M = ${fmt(M, 2)}. E is unbounded.`) : `E ⊆ N<sub>M</sub>(q) with M = ${fmt(M, 2)}: bounded.`;
    }
    choice(ctl, 'E =', [['blob', 'polygon'], ['strip', 'strip 0 ≤ y ≤ 1'], ['seq', 'points (n, 1/n)']], key, v => { key = v; draw(); });
    slider(ctl, 'M', 0.3, 6, 0.05, M, v => { M = v; draw(); });
    draw();
  } });

/* ---------- Def 2.24: dense ---------- */
def({ ch: 2, id: 'dense', n: 'Def 2.24 · Thm 1.16', t: 'Dense: zoom in anywhere',
  s: R`\(E\) is dense in \(X\) if every point of \(X\) is in \(E\) or is a limit point of \(E\). Zoom in on \(\sqrt2\): ℚ always has points in the window; ℤ does not.`,
  note: 'As the window shrinks, the fractions that appear need larger denominators — but they always appear. That is ℚ dense in ℝ (Thm 1.16); ℤ fails as soon as the window is narrower than the gap to the nearest integer.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 120, 'A shrinking window around root 2 with rational points'); const g = G(s);
    let z = 0, key = 'Q'; const c = Math.SQRT2;
    function draw() {
      clear(g); const w = 2 * Math.pow(10, -z), lo = c - w / 2, hi = c + w / 2, X = lin(lo, hi, 20, 380), y = 70;
      nline(g, X, y, lo, hi, []);
      txt(g, 20, y + 16, fmt(lo, 7), 'tk', 'start'); txt(g, 380, y + 16, fmt(hi, 7), 'tk', 'end');
      let best = null, count = 0;
      if (key === 'Q') {
        const Q = Math.ceil(Math.sqrt(45 / w)); const lbl = [];
        for (let qq = 1; qq <= Q && count < 260; qq++) for (let pp = Math.ceil(lo * qq); pp <= Math.floor(hi * qq); pp++) {
          if (gcd(pp, qq) !== 1) continue; count++; const v = pp / qq; const h = 22 - Math.min(16, 16 * qq / Q);
          seg(g, X(v), y - h, X(v), y, 'sa w15');
          if (!best || Math.abs(v - c) < Math.abs(best[0] / best[1] - c)) best = [pp, qq];
          if (qq <= Q / 3) lbl.push([v, `${pp}/${qq}`]);
        }
        lbl.slice(0, 4).forEach(([v, t]) => txt(g, X(v), y - 28, t, 'tk'));
      } else {
        for (let n = Math.ceil(lo); n <= Math.floor(hi); n++) { count++; seg(g, X(n), y - 20, X(n), y, 'sa w2'); txt(g, X(n), y - 26, String(n), 'tk'); }
      }
      diamond(g, X(c), y, 5, 'fc'); txt(g, X(c), y + 30, '√2', 'lb');
      out.innerHTML = key === 'Q' ? `Window width ${fmt(w, 8)}: ${count} rationals shown; e.g. ${best[0]}/${best[1]} is within ${fmt(Math.abs(best[0] / best[1] - c), 9)} of √2.`
        : (count ? `The window still contains an integer.` : `No integer within ${fmt(w / 2, 6)} of √2: √2 is not a limit point of ℤ (and √2 ∉ ℤ), so ℤ is not dense in ℝ.`);
    }
    choice(ctl, 'E =', [['Q', 'ℚ'], ['Z', 'ℤ']], key, v => { key = v; draw(); });
    const sl = slider(ctl, 'zoom', 0, 6, 0.02, 0, v => { z = v; draw(); }, v => `×${fmt(Math.pow(10, v), 0)}`);
    player(ctl, dt => { z = Math.min(6, z + dt * 0.8); sl.set(z, false); draw(); return z < 6; }, { reset: () => { z = 0; }, auto: false });
    draw();
  } });

/* ---------- Thm 2.25 neighborhoods are open ---------- */
def({ ch: 2, id: 'nbopen', n: 'Thm 2.25', t: 'Every neighborhood is open',
  s: R`If \(q\in N_r(p)\), put \(h=r-d(p,q)>0\). For \(s\in N_h(q)\): \(d(p,s)\le d(p,q)+d(q,s)<(r-h)+h=r\). So \(N_h(q)\subset N_r(p)\).`,
  note: 'Drag q toward the edge: h shrinks but stays positive as long as q is inside. On the edge itself h = 0 — that is exactly why the boundary is excluded from N_r(p).',
  f({ fig, ctl, out }) {
    const H = 220, s = svg(fig, 400, H, 'Neighborhood with a smaller neighborhood inside'); const P = pl(s, H, 60, 200, 110, false);
    const g = G(s), hg = G(s); const q = [0.8, 0.5]; let r = 1.6;
    const hq = hpt(hg, P, q, 'fb', 'point q', () => draw(), z => { z[0] = clamp(z[0], -3.2, 3.2); z[1] = clamp(z[1], -1.75, 1.75); });
    function draw() {
      clear(g); const { X, Y, u } = P, d = Math.hypot(q[0], q[1]), h = r - d;
      S('circle', { cx: X(0), cy: Y(0), r: r * u, class: 'fa o15 sa w15 dash' }, g);
      dot(g, X(0), Y(0), 4, 'fi'); txt(g, X(0) - 8, Y(0) + 14, 'p', 'lbb');
      if (h > 0) {
        S('circle', { cx: X(q[0]), cy: Y(q[1]), r: h * u, class: 'fc o2 sc w15 dash' }, g);
        const ux = d ? q[0] / d : 1, uy = d ? q[1] / d : 0;
        seg(g, X(0), Y(0), X(q[0]), Y(q[1]), 'si w15'); seg(g, X(q[0]), Y(q[1]), X(ux * r), Y(uy * r), 'sc w3');
        txt(g, X(q[0] / 2) - 6, Y(q[1] / 2) - 6, 'd(p,q)', 'lbs', 'end'); txt(g, X((q[0] + ux * r) / 2) + 6, Y((q[1] + uy * r) / 2) - 6, 'h', 'lbb', 'start');
      }
      hq.place();
      out.innerHTML = h > 0 ? `d(p, q) = ${fmt(d, 3)}, h = r − d(p, q) = ${fmt(h, 3)} &gt; 0, and N<sub>h</sub>(q) sits inside N<sub>r</sub>(p): q is an interior point.` : `q is not in N<sub>r</sub>(p) (d(p, q) = ${fmt(d, 3)} ≥ r), so there is nothing to check.`;
    }
    slider(ctl, 'r', 0.6, 1.8, 0.02, r, v => { r = v; draw(); });
    draw();
  } });

/* ---------- Thm 2.28 De Morgan ---------- */
def({ ch: 2, id: 'demorgan', n: 'Thm 2.28', t: 'De Morgan’s laws',
  s: R`\(\left(\bigcup E_\alpha\right)^c=\bigcap E_\alpha^c\) and \(\left(\bigcap E_\alpha\right)^c=\bigcup E_\alpha^c\): complement swaps union and intersection.`,
  note: 'Pointwise: x is outside the union ⇔ x is outside every set ⇔ x is in every complement. The same sentence works for infinitely many sets, which is why it holds for any collection.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 140, 'Venn diagrams for De Morgan laws'); let law = 1;
    const defs = S('defs', {}, s); const g = G(s);
    const W = 92, Hh = 84, top = 26;
    function panel(i, title, kind) {
      const x0 = 4 + i * (W + 7), cxA = x0 + W / 2 - 13, cxB = x0 + W / 2 + 13, cy = top + Hh / 2, r = 25, id = 'dm' + (++mid);
      const m = S('mask', { id }, defs); S('rect', { x: x0, y: top, width: W, height: Hh, fill: 'white' }, m);
      const cpB = 'dmc' + mid; const cp = S('clipPath', { id: cpB }, defs); S('circle', { cx: cxB, cy, r }, cp);
      if (kind === 'notUnion' || kind === 'Ac') S('circle', { cx: cxA, cy, r, fill: 'black' }, m);
      if (kind === 'notUnion' || kind === 'Bc') S('circle', { cx: cxB, cy, r, fill: 'black' }, m);
      if (kind === 'notInter') S('circle', { cx: cxA, cy, r, fill: 'black', 'clip-path': `url(#${cpB})` }, m);
      const cls = kind === 'Ac' ? 'fa o3' : kind === 'Bc' ? 'fb o3' : 'fc o5';
      S('rect', { x: x0, y: top, width: W, height: Hh, class: cls, mask: `url(#${id})` }, g);
      rect(g, x0, top, W, Hh, 'f0 ss');
      S('circle', { cx: cxA, cy, r, class: 'f0 si w1' }, g); S('circle', { cx: cxB, cy, r, class: 'f0 si w1' }, g);
      txt(g, cxA - 12, cy + 4, 'A', 'lbs'); txt(g, cxB + 12, cy + 4, 'B', 'lbs');
      txt(g, x0 + W / 2, top - 8, title, 'lb');
    }
    function draw() {
      clear(g); clear(defs);
      if (law === 1) { panel(0, '(A ∪ B)ᶜ', 'notUnion'); panel(1, 'Aᶜ', 'Ac'); panel(2, 'Bᶜ', 'Bc'); panel(3, 'Aᶜ ∩ Bᶜ', 'notUnion'); }
      else { panel(0, '(A ∩ B)ᶜ', 'notInter'); panel(1, 'Aᶜ', 'Ac'); panel(2, 'Bᶜ', 'Bc'); panel(3, 'Aᶜ ∪ Bᶜ', 'notInter'); }
      txt(g, 200, top + Hh + 24, law === 1 ? 'overlap of the two middle panels = first panel' : 'everything shaded in either middle panel = first panel', 'lbs');
      out.innerHTML = law === 1 ? 'Outside A ∪ B ⇔ outside A and outside B.' : 'Outside A ∩ B ⇔ outside A or outside B.';
    }
    choice(ctl, '', [[1, '(∪)ᶜ = ∩ᶜ'], [2, '(∩)ᶜ = ∪ᶜ']], law, v => { law = v; draw(); });
    draw();
  } });

/* ---------- Thm 2.31, Ex 11: infinite unions/intersections ---------- */
def({ ch: 2, id: 'infops', n: 'Thm 2.31 · Ex 11', t: 'Why “finite” matters for open and closed sets',
  s: R`Any union of open sets is open and any intersection of closed sets is closed, but \(\bigcap_n(-\frac1n,\frac1n)=\{0\}\) is not open and \(\bigcup_n[\frac1n,1]=(0,1]\) is not closed.`,
  note: 'The proof of 2.31(c) takes r = min(r₁, …, rₙ). With infinitely many sets that minimum becomes an infimum, which can be 0 — exactly what happens here.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 210, 'Shrinking open intervals and growing closed intervals'); const g = G(s); let n = 1, t = 0;
    function draw() {
      clear(g); const X1 = lin(-1.1, 1.1, 20, 190), X2 = lin(-0.1, 1.1, 215, 385);
      txt(g, 105, 14, '(−1/k, 1/k), k ≤ n', 'lbs'); txt(g, 300, 14, '[1/k, 1], k ≤ n', 'lbs');
      const rows = Math.min(n, 10);
      for (let i = 0; i < rows; i++) {
        const kk = n - rows + 1 + i, y = 28 + i * 11;
        ival(g, X1, y, -1 / kk, 1 / kk, 'ss', 'o', 'o', 'w2'); ival(g, X2, y, 1 / kk, 1, 'ss', 'c', 'c', 'w2');
      }
      const y = 160; txt(g, 20, y - 14, 'intersection so far', 'lbs', 'start'); txt(g, 215, y - 14, 'union so far', 'lbs', 'start');
      ival(g, X1, y, -1 / n, 1 / n, 'sc', 'o', 'o'); ival(g, X2, y, 1 / n, 1, 'sc', 'c', 'c');
      nline(g, X1, y + 22, -1.1, 1.1, [-1, 0, 1]); nline(g, X2, y + 22, -0.1, 1.1, [0, 0.5, 1]);
      dot(g, X1(0), y + 22, 3.5, 'fa'); dot(g, X2(0), y + 22, 3.5, 'hollow sb w2');
      out.innerHTML = `n = ${n}: ∩ = (−1/${n}, 1/${n}) → {0} (not open); ∪ = [1/${n}, 1] → (0, 1] (0 is a limit point never added, so not closed).`;
    }
    const sl = slider(ctl, 'n', 1, 60, 1, 1, v => { n = v; draw(); });
    player(ctl, dt => { t += dt; if (t > 0.25) { t = 0; if (n >= 60) return false; n++; sl.set(n, false); draw(); } }, { reset: () => { n = 1; sl.set(1, false); draw(); } });
    draw();
  } });

/* ---------- Def 2.32, Thm 2.33: closure ---------- */
def({ ch: 2, id: 'closure', n: 'Def 2.32 · Thm 2.33', t: 'Closure = set + its limit points',
  s: R`\(\overline E=E\cup E'\). Here \(E=(0,1)\cup\{1.5\}\cup\{3-\frac1n:n\ge2\}\), so \(E'=[0,1]\cup\{3\}\). Move \(p\): if \(p\notin\overline E\), some neighborhood misses \(E\) — and then misses \(\overline E\) too.`,
  note: 'That last fact is Thm 2.33(a): (Ē)ᶜ is open, so Ē is closed. Ē is the smallest closed set containing E.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 190, 'A set, its limit points, and its closure'); const g = G(s); let p = 2.2;
    const seqp = []; for (let n = 2; n <= 400; n++) seqp.push(3 - 1 / n);
    function dist() { let d = Math.min(p < 0 ? -p : p > 1 ? p - 1 : 0, Math.abs(p - 1.5)); if (p >= 3) d = Math.min(d, p - 3); seqp.forEach(v => { d = Math.min(d, Math.abs(p - v)); }); return d; }
    function draw() {
      clear(g); const X = lin(-0.3, 3.4, 40, 385);
      const rows = [[35, 'E'], [90, 'E′'], [145, 'Ē']];
      rows.forEach(([y, l]) => { txt(g, 10, y + 4, l, 'lbb', 'start'); nline(g, X, y, -0.3, 3.4, y === 145 ? [0, 1, 1.5, 2, 2.5, 3] : []); });
      ival(g, X, 29, 0, 1, 'sa', 'o', 'o'); dot(g, X(1.5), 29, 3.4, 'fa'); seqp.forEach((v, i) => { if (i < 120) dot(g, X(v), 29, 2.2, 'fa'); }); dot(g, X(3), 29, 3.4, 'hollow sb w15');
      ival(g, X, 84, 0, 1, 'sc', 'c', 'c'); dot(g, X(3), 84, 3.6, 'fc');
      ival(g, X, 139, 0, 1, 'sa', 'c', 'c'); dot(g, X(1.5), 139, 3.4, 'fa'); seqp.forEach((v, i) => { if (i < 120) dot(g, X(v), 139, 2.2, 'fa'); }); dot(g, X(3), 139, 3.6, 'fc');
      const d = dist(), inBar = d < 5e-4;
      if (!inBar) [29, 139].forEach(y => rect(g, X(p - d), y - 9, X(p + d) - X(p - d), 18, 'fb o2'));
      seg(g, X(p), 16, X(p), 160, 'sb w15 dash'); diamond(g, X(p), 168, 5, 'fb'); txt(g, X(p), 184, 'p', 'lbb');
      const inE = (p > 0 && p < 1) || Math.abs(p - 1.5) < 5e-4 || seqp.some(v => Math.abs(p - v) < 5e-4);
      const inEp = (p >= 0 && p <= 1) || Math.abs(p - 3) < 5e-4;
      out.innerHTML = inBar ? `p = ${fmt(p, 3)}: ${inE ? 'p ∈ E' : 'p ∉ E'}, ${inEp ? 'p ∈ E′' : 'p ∉ E′'} ⟹ p ∈ Ē.` : `p = ${fmt(p, 3)} ∉ Ē: N<sub>r</sub>(p) with r = ${fmt(d, 4)} misses E, hence contains no limit point of E either.`;
    }
    slider(ctl, 'p', -0.3, 3.4, 0.001, p, v => { p = v; draw(); });
    draw();
  } });

/* ---------- Thm 2.35: relatively open ---------- */
def({ ch: 2, id: 'relopen', n: 'Thm 2.35', t: 'Open relative to a subspace',
  s: R`\(E\subset Y\) is open in \(Y\) iff \(E=Y\cap G\) for some \(G\) open in \(X\). \([0,1)\) is open in \(Y=[0,\infty)\) because \([0,1)=Y\cap(-1,1)\), but it is not open in ℝ.`,
  note: 'At p = 0 the Y-neighborhood {y ∈ Y : |y − p| < r} = [0, r) stays inside E. The ℝ-neighborhood (−r, r) does not.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 140, 'Subspace neighborhoods'); const g = G(s); let p = 0, r = 0.4;
    function draw() {
      clear(g); const X = lin(-1.4, 2.4, 20, 380);
      txt(g, 20, 20, 'in ℝ', 'lbs', 'start'); nline(g, X, 40, -1.4, 2.4, [-1, 0, 1, 2]);
      ival(g, X, 34, 0, 1, 'sa', 'c', 'o'); ival(g, X, 46, p - r, p + r, 'sc', 'o', 'o', 'w2');
      txt(g, 20, 82, 'in Y = [0, ∞)', 'lbs', 'start'); S('line', { x1: X(0), x2: X(2.4), y1: 102, y2: 102, class: 'ss w6', 'stroke-opacity': 0.5 }, g);
      ival(g, X, 96, 0, 1, 'sa', 'c', 'o'); ival(g, X, 108, Math.max(0, p - r), p + r, 'sc', p - r >= 0 ? 'o' : 'c', 'o', 'w2');
      dot(g, X(p), 40, 3, 'fi'); dot(g, X(p), 102, 3, 'fi');
      const okR = p - r > 0 && p + r <= 1, okY = p + r <= 1;
      out.innerHTML = `p = ${fmt(p, 2)}, r = ${fmt(r, 2)}: in ℝ the neighborhood ${okR ? 'stays in' : 'leaves'} E; in Y it ${okY ? 'stays in' : 'leaves'} E.${!okY ? ' (Shrink r.)' : ''}`;
    }
    slider(ctl, 'p', 0, 0.99, 0.01, p, v => { p = v; draw(); });
    slider(ctl, 'r', 0.02, 1, 0.01, r, v => { r = v; draw(); });
    draw();
  } });

/* ---------- Def 2.36-2.37, Ex 12-13: open covers ---------- */
def({ ch: 2, id: 'cover', n: 'Def 2.36–2.37 · Ex 12–13', t: 'Open covers and compactness',
  s: R`\(K\) is compact if <b>every</b> open cover has a finite subcover. The cover \(U_n=(\frac1n,1)\) of \((0,1)\) has none: finitely many sets only reach down to \(\frac1N\).`,
  note: 'One bad cover proves “not compact”. For [0,1] the example cover has the finite subcover {G₁, G₃}; compactness of [0,1] itself needs an argument for every cover (Thm 2.40/2.45).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 200, 'Intervals of an open cover'); const g = G(s); let key = 'open', N = 2, t = 0;
    function draw() {
      clear(g); const X = lin(-0.6, 2.1, 20, 380), base = 178;
      if (key === 'open') {
        const rows = Math.min(N - 1, 12);
        for (let i = 0; i < rows; i++) { const n = N - rows + 1 + i; ival(g, X, 18 + i * 11, 1 / n, 1, 'sa', 'o', 'o', 'w2'); }
        txt(g, X(1) + 6, 22, 'Uₙ = (1/n, 1)', 'lbs', 'start');
        nline(g, X, base, -0.6, 2.1, [0, 0.5, 1, 1.5, 2]);
        ival(g, X, base - 10, 0, 1, 'ss', 'o', 'o', 'w2');
        S('line', { x1: X(0), x2: X(1 / N), y1: base - 20, y2: base - 20, class: 'sb w4' }, g);
        txt(g, X(1 / N) + 4, base - 24, `missed: (0, 1/${N}]`, 'lbs', 'start');
        out.innerHTML = `Using U₂, …, U<sub>${N}</sub>: their union is (1/${N}, 1), which misses (0, 1/${N}]. Adding more sets never finishes: (0,1) is not compact.`;
      } else {
        const sub = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
        const sets = [[-0.5, 2 / 3, 'G₁']].concat([2, 3, 4, 5, 6, 8, 10].map(n => [1 / n, 2, 'G' + sub(n)]));
        sets.forEach(([a, b, l], i) => { const sel = l === 'G₁' || l === 'G₃'; ival(g, X, 18 + i * 14, a, b, sel ? 'sc' : 'ss', 'o', 'o', sel ? 'w4' : 'w2'); txt(g, X(b) + 6, 22 + i * 14, l, sel ? 'lbb' : 'lbs', 'start'); });
        nline(g, X, base, -0.6, 2.1, [0, 0.5, 1, 1.5, 2]);
        ival(g, X, base - 10, 0, 1, 'sa', 'c', 'c', 'w4');
        out.innerHTML = 'Finite subcover: G₁ ∪ G₃ = (−1/2, 2/3) ∪ (1/3, 2) = (−1/2, 2) ⊇ [0, 1].';
      }
    }
    choice(ctl, 'K =', [['open', '(0, 1)'], ['closed', '[0, 1]']], key, v => { key = v; draw(); });
    player(ctl, dt => { if (key !== 'open') return; t += dt; if (t > 0.45) { t = 0; if (N >= 40) return false; N++; draw(); } }, { reset: () => { N = 2; draw(); } });
    draw();
  } });

/* ---------- Thm 2.39 compact => closed ---------- */
def({ ch: 2, id: 'cptclosed', n: 'Thm 2.39', t: 'Why compact sets are closed',
  s: R`For \(p\notin K\) and each \(q\in K\) take disjoint \(V_q\ni p\), \(W_q\ni q\) of radius \(\frac12d(p,q)\). Finitely many \(W_{q_i}\) cover \(K\); then \(V=\bigcap V_{q_i}\) is a neighborhood of \(p\) missing \(K\).`,
  note: 'Compactness is what makes the intersection finite. With infinitely many V_q the radii could shrink to 0 and no neighborhood of p would be left.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 200, 'Covering K by W sets and intersecting V sets'); const g = G(s); let p = 1.4, m = 0, t = 0;
    function qs() { const step = (p - 1) / 2; const a = []; for (let x = 0; x < 1; x += step) a.push(x); a.push(1); return a; }
    function draw() {
      clear(g); const X = lin(-0.25, 2.05, 20, 380), Q = qs(), shown = Math.min(m, Q.length), y0 = 172;
      nline(g, X, y0, -0.25, 2.05, [0, 0.5, 1, 1.5, 2]);
      ival(g, X, y0 - 8, 0, 1, 'sa', 'c', 'c', 'w4'); txt(g, X(0.5), y0 + 26, 'K = [0, 1]', 'lb');
      diamond(g, X(p), y0 - 8, 5, 'fb'); txt(g, X(p), y0 + 26, 'p', 'lbb');
      let vr = Infinity;
      for (let i = 0; i < shown; i++) {
        const q = Q[i], rr = (p - q) / 2, y = 16 + (i % 6) * 12 + (i >= 6 ? 3 : 0);
        ival(g, X, y, q - rr, q + rr, 'sa', 'o', 'o', 'w2'); dot(g, X(q), y, 2.4, 'fa');
        ival(g, X, y + 80, p - rr, p + rr, 'sb', 'o', 'o', 'w2');
        vr = Math.min(vr, rr);
      }
      txt(g, 20, 12, 'W_q (cover K)', 'lbs', 'start'); txt(g, 20, 92, 'V_q (around p)', 'lbs', 'start');
      if (shown) ival(g, X, y0 - 20, p - vr, p + vr, 'sc', 'o', 'o', 'w4');
      out.innerHTML = shown < Q.length ? `${shown} of ${Q.length} sets W_q chosen so far…` : `${Q.length} sets W_q cover K. V = ∩V_q = N<sub>r</sub>(p) with r = ${fmt(vr, 3)} = (p − 1)/2 misses every W_q, so V ⊂ Kᶜ: Kᶜ is open, K is closed.`;
    }
    slider(ctl, 'p', 1.1, 1.95, 0.01, p, v => { p = v; m = qs().length; draw(); });
    player(ctl, dt => { t += dt; if (t > 0.35) { t = 0; if (m >= qs().length) return false; m++; draw(); } }, { reset: () => { m = 0; draw(); } });
    draw();
  } });

/* ---------- Thm 2.42-2.46, Ex 14, Thm 3.11b: nested sets ---------- */
def({ ch: 2, id: 'nested', n: 'Thm 2.42–2.46 · Ex 14 · Thm 3.11', t: 'Nested sets: when is the intersection nonempty?',
  s: R`Nonempty compact \(K_1\supset K_2\supset\cdots\) have \(\bigcap K_n\ne\varnothing\) (2.43). If also \(\operatorname{diam}K_n\to0\), the intersection is exactly one point (3.11b). Drop “closed” or “bounded” and it can be empty.`,
  note: 'Open intervals (0, 1/n) shrink onto 0, but 0 was never in any of them. Closed rays [n, ∞) run off to infinity. Both failures are exactly a missing hypothesis of compactness.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 200, 'Nested intervals'); const g = G(s); let key = 'closed', n = 1, t = 0;
    const bis = [[0, 1]]; const target = Math.SQRT2 - 1; for (let i = 1; i < 30; i++) { const [a, b] = bis[i - 1], m = (a + b) / 2; bis.push(target < m ? [a, m] : [m, b]); }
    function draw() {
      clear(g); const rows = Math.min(n, 12);
      const X = key === 'unb' ? lin(0, 14, 20, 380) : lin(-1.1, 1.1, 20, 380);
      for (let i = 0; i < rows; i++) {
        const k = n - rows + 1 + i, y = 16 + i * 11;
        if (key === 'closed') ival(g, X, y, -1 / k, 1 / k, 'sa', 'c', 'c', 'w2');
        if (key === 'open') ival(g, X, y, 0, 1 / k, 'sa', 'o', 'o', 'w2');
        if (key === 'unb') { ival(g, X, y, k, 14, 'sa', 'c', '', 'w2'); }
        if (key === 'bis') ival(g, X, y, bis[k - 1][0], bis[k - 1][1], 'sa', 'c', 'c', 'w2');
      }
      const yb = 170; nline(g, X, yb, X.d0, X.d1, key === 'unb' ? [0, 2, 4, 6, 8, 10, 12, 14] : [-1, -0.5, 0, 0.5, 1]);
      let msg;
      if (key === 'closed') { dot(g, X(0), yb, 4.5, 'fc'); msg = `[−1/n, 1/n] closed and bounded: every one contains 0, and ∩ = {0}.`; }
      if (key === 'open') { dot(g, X(0), yb, 4.5, 'hollow sb w2'); msg = `(0, 1/n) bounded but not closed: any x > 0 leaves once 1/n < x, and 0 was never in. ∩ = ∅.`; }
      if (key === 'unb') { msg = `[n, ∞) closed but unbounded: any x leaves once n > x. ∩ = ∅.`; }
      if (key === 'bis') { const [a, b] = bis[n - 1]; dot(g, X(target), yb, 4.5, 'fc'); msg = `Halving closed intervals: diam = ${fmt(b - a, 8)} → 0, so ∩ is one point (here √2 − 1 ≈ ${fmt(target, 6)}).`; }
      out.innerHTML = `n = ${n}. ` + msg;
    }
    choice(ctl, '', [['closed', '[−1/n, 1/n]'], ['bis', 'bisection'], ['open', '(0, 1/n)'], ['unb', '[n, ∞)']], key, v => { key = v; n = 1; draw(); });
    player(ctl, dt => { t += dt; if (t > 0.5) { t = 0; if (n >= 20) return false; n++; draw(); } }, { reset: () => { n = 1; draw(); } });
    draw();
  } });

/* ---------- Thm 2.44/2.48, Thm 3.6: Bolzano-Weierstrass by bisection ---------- */
def({ ch: 2, id: 'bw', n: 'Thm 2.44 · 2.48 · 3.6', t: 'Bolzano–Weierstrass by repeated halving',
  s: R`A bounded sequence (here \(s_n=\sin n\)) lives in \([-1,1]\). Halve; one half holds infinitely many terms — keep it. Repeat, picking \(n_1<n_2<\cdots\) with \(s_{n_k}\) in the \(k\)-th interval. The intervals nest down to a point, and \(s_{n_k}\) converges to it.`,
  note: 'This is the picture behind “every bounded infinite set in ℝᵏ has a limit point” and “every bounded sequence has a convergent subsequence”.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 230, 'Halving intervals and a convergent subsequence'); const g = G(s); let k = 0, t = 0;
    const N = 200000, A = new Float64Array(N + 1); for (let n = 1; n <= N; n++) A[n] = Math.sin(n);
    const I = [[-1, 1]], idx = [0];
    for (let j = 1; j <= 12; j++) {
      const [a, b] = I[j - 1], m = (a + b) / 2; let cl = 0, cr = 0;
      for (let n = 1; n <= N; n++) { const v = A[n]; if (v >= a && v <= m) cl++; else if (v > m && v <= b) cr++; }
      const nx = cl >= cr ? [a, m] : [m, b]; I.push(nx);
      let nn = idx[j - 1] + 1; while (nn <= N && !(A[nn] >= nx[0] && A[nn] <= nx[1])) nn++; idx.push(nn);
    }
    function draw() {
      clear(g); const X = lin(-1.1, 1.1, 20, 380);
      nline(g, X, 30, -1.1, 1.1, [-1, -0.5, 0, 0.5, 1]);
      for (let n = 1; n <= 300; n++) seg(g, X(A[n]), 18, X(A[n]), 26, 'ss w1');
      for (let j = 0; j <= k; j++) { const y = 56 + j * 9; S('line', { x1: X(I[j][0]), x2: Math.max(X(I[j][1]), X(I[j][0]) + 1), y1: y, y2: y, class: (j === k ? 'sc' : 'sa') + ' w4' }, g); }
      const P = { L: 40, R: 385, T: 175, B: 222 }, Xk = lin(0, 12, P.L, P.R), Yv = lin(-1, 1, P.B, P.T);
      seg(g, P.L, Yv(0), P.R, Yv(0), 'ax'); txt(g, P.L - 4, P.T + 4, '1', 'tk', 'end'); txt(g, P.L - 4, P.B, '−1', 'tk', 'end'); txt(g, P.R, P.B + 2, 'k', 'lbs', 'end');
      for (let j = 1; j <= k; j++) { S('line', { x1: Xk(j), x2: Xk(j), y1: Yv(I[j][0]), y2: Yv(I[j][1]), class: 'sa w2', 'stroke-opacity': .5 }, g); dot(g, Xk(j), Yv(A[idx[j]]), 3, 'fc'); }
      txt(g, P.L, P.T - 6, 's(n_k) against k', 'lbs', 'start');
      out.innerHTML = k ? `I<sub>${k}</sub> = [${fmt(I[k][0], 5)}, ${fmt(I[k][1], 5)}] (length ${fmt(I[k][1] - I[k][0], 5)}); n<sub>${k}</sub> = ${idx[k].toLocaleString()}, s<sub>n<sub>${k}</sub></sub> = ${fmt(A[idx[k]], 5)}.` : 'I₀ = [−1, 1] contains every term. Press Play to halve.';
    }
    player(ctl, dt => { t += dt; if (t > 0.8) { t = 0; if (k >= 12) return false; k++; draw(); } }, { reset: () => { k = 0; draw(); } });
    draw();
  } });

/* ---------- Thm 2.47 Heine-Borel gallery ---------- */
def({ ch: 2, id: 'hb', n: 'Thm 2.47', t: 'Heine–Borel: compact = closed + bounded (in ℝᵏ)',
  s: R`In \(\mathbb R^k\): compact ⇔ closed and bounded ⇔ every infinite subset has a limit point in the set. Pick a set; if it fails, the orange witness shows why.`,
  note: 'Witnesses: a sequence in E converging to a point outside E (not closed), or a sequence running to infinity (not bounded). Either one gives an open cover with no finite subcover.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 120, 'Sets on the line with compactness witnesses'); const g = G(s); let key = 'c';
    const sets = { c: '[0, 1]', ho: '(0, 1]', ray: '[0, ∞)', seq0: '{0} ∪ {1/n}', seq: '{1/n}', Z: 'ℤ' };
    function draw() {
      clear(g); const X = lin(-0.4, 3.3, 20, 380), y = 70; nline(g, X, y, -0.4, 3.3, [0, 1, 2, 3]);
      let closed = true, bdd = true, wit = '';
      if (key === 'c') ival(g, X, y - 10, 0, 1, 'sa', 'c', 'c');
      if (key === 'ho') { ival(g, X, y - 10, 0, 1, 'sa', 'o', 'c'); closed = false; for (let n = 1; n <= 30; n++) dot(g, X(1 / n), y - 24, 2.4, 'fb'); wit = 'xₙ = 1/n ∈ E converges to 0 ∉ E'; }
      if (key === 'ray') { S('line', { x1: X(0), x2: X(3.3), y1: y - 10, y2: y - 10, class: 'sa w4' }, g); dot(g, X(0), y - 10, 3.6, 'fa'); bdd = false; [1, 2, 3].forEach(n => dot(g, X(n), y - 24, 3, 'fb')); txt(g, X(3.25), y - 30, '→ ∞', 'lbs', 'end'); wit = 'xₙ = n runs off; the cover (−1, n) has no finite subcover'; }
      if (key === 'seq0') { dot(g, X(0), y - 10, 3.2, 'fa'); for (let n = 1; n <= 60; n++) dot(g, X(1 / n), y - 10, 2.4, 'fa'); }
      if (key === 'seq') { for (let n = 1; n <= 60; n++) dot(g, X(1 / n), y - 10, 2.4, 'fa'); dot(g, X(0), y - 10, 3.4, 'hollow sb w2'); closed = false; wit = '0 is a limit point of E but 0 ∉ E'; }
      if (key === 'Z') { [-0, 1, 2, 3].forEach(n => dot(g, X(n), y - 10, 3.4, 'fa')); [1, 2, 3].forEach(n => dot(g, X(n), y - 24, 3, 'fb')); txt(g, X(3.25), y - 30, '→ ∞', 'lbs', 'end'); bdd = false; wit = 'n → ∞: no limit point at all, unbounded'; }
      out.innerHTML = `E = ${sets[key]}: closed <b>${closed ? 'yes' : 'no'}</b>, bounded <b>${bdd ? 'yes' : 'no'}</b> ⟹ ${closed && bdd ? '<b>compact</b>' : '<b>not compact</b> — ' + wit}.`;
    }
    choice(ctl, 'E =', Object.keys(sets).map(k => [k, sets[k]]), key, v => { key = v; draw(); });
    draw();
  } });

/* ---------- Def 2.49, Thm 2.50: separated and connected ---------- */
def({ ch: 2, id: 'conn', n: 'Def 2.49 · Thm 2.50 · Ex 15', t: 'Separated sets and connectedness',
  s: R`\(A,B\) are separated if \(A\cap\overline B=\varnothing\) and \(\overline A\cap B=\varnothing\). \(E\) is connected if it is not a union of two nonempty separated sets. In ℝ: connected ⇔ interval.`,
  note: '“Disjoint” is not enough: (0, 1] and (1, 2) are disjoint, but 1 ∈ A ∩ B̄, so they are not separated. ℚ ∩ (0, 2) splits at the irrational √2, so it is disconnected.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 200, 'Two sets with their closures'); const g = G(s); let key = 'gap'; const r2 = Math.SQRT2;
    const ex = {
      gap: { lab: '(0,1), (1,2)', A: [0, 1, 'o', 'o'], B: [1, 2, 'o', 'o'], Ab: [0, 1, 'c', 'c'], Bb: [1, 2, 'c', 'c'], i1: null, i2: null },
      touch: { lab: '(0,1], (1,2)', A: [0, 1, 'o', 'c'], B: [1, 2, 'o', 'o'], Ab: [0, 1, 'c', 'c'], Bb: [1, 2, 'c', 'c'], i1: 1, i2: null },
      far: { lab: '[0,1], [1.5,2]', A: [0, 1, 'c', 'c'], B: [1.5, 2, 'c', 'c'], Ab: [0, 1, 'c', 'c'], Bb: [1.5, 2, 'c', 'c'], i1: null, i2: null },
      Q: { lab: 'ℚ ∩ (0,√2), ℚ ∩ (√2,2)', A: [0, r2, 'o', 'o'], B: [r2, 2, 'o', 'o'], Ab: [0, r2, 'c', 'c'], Bb: [r2, 2, 'c', 'c'], i1: null, i2: null, q: true } };
    function draw() {
      clear(g); const e = ex[key], X = lin(-0.2, 2.2, 50, 385);
      const rows = [['A', e.A, 'sa'], ['Ā', e.Ab, 'ss'], ['B', e.B, 'sc'], ['B̄', e.Bb, 'ss']];
      rows.forEach(([l, [a, b, lo, hi], cls], i) => {
        const y = 24 + i * 34; txt(g, 12, y + 4, l, 'lbb', 'start'); seg(g, X(-0.2), y, X(2.2), y, 'gr');
        if (e.q && (l === 'A' || l === 'B')) { for (let k = 0; k < 70; k++) { const v = a + (b - a) * (k + 0.5) / 70; dot(g, X(v), y, 1.7, cls.replace('s', 'f')); } }
        else ival(g, X, y, a, b, cls, lo, hi);
      });
      nline(g, X, 160, -0.2, 2.2, [0, 0.5, 1, 1.5, 2]);
      if (e.q) { dot(g, X(r2), 160, 4, 'hollow sb w2'); txt(g, X(r2), 186, '√2 ∉ ℚ', 'lbs'); }
      if (e.i1 !== null) { dot(g, X(e.i1), 24, 5.5, 'hollow sb w2'); dot(g, X(e.i1), 126, 5.5, 'hollow sb w2'); seg(g, X(e.i1), 30, X(e.i1), 120, 'sb dash'); }
      const sep = e.i1 === null && e.i2 === null;
      out.innerHTML = `A ∩ B̄ = ${e.i1 === null ? '∅' : '{' + e.i1 + '}'}, Ā ∩ B = ${e.i2 === null ? '∅' : '{' + e.i2 + '}'} ⟹ ${sep ? '<b>separated</b>, so A ∪ B is disconnected' : '<b>not separated</b> (this split fails; in fact A ∪ B = (0, 2) is an interval, hence connected)'}.`;
    }
    choice(ctl, '', Object.keys(ex).map(k => [k, ex[k].lab]), key, v => { key = v; draw(); });
    draw();
  } });

})();
