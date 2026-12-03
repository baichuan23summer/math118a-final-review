/* Chapter 1: real and complex numbers */
(function () {
'use strict';
const { S, G, clear, txt, lin, clamp, fmt, svg, seg, dot, rect, path, nline, ival, slider, choice, check, button, drag, player, def } = V;
const R = String.raw;

/* arrow helper shared by later chapters */
V.arrow = function (p, x1, y1, x2, y2, cls, head) {
  const g = G(p); head = head || 7;
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
  if (L < 1) return g;
  const hx = x2 - Math.cos(a) * Math.min(head, L), hy = y2 - Math.sin(a) * Math.min(head, L);
  seg(g, x1, y1, hx, hy, (cls || 'sa') + ' w2');
  const s = head * 0.55, px = -Math.sin(a) * s, py = Math.cos(a) * s;
  S('path', { d: `M${x2.toFixed(1)} ${y2.toFixed(1)}L${(hx + px).toFixed(1)} ${(hy + py).toFixed(1)}L${(hx - px).toFixed(1)} ${(hy - py).toFixed(1)}Z`, class: (cls || 'sa').replace(/\bs(\w)/, 'f$1') }, g);
  return g;
};
V.diamond = function (p, x, y, r, cls) { return S('path', { d: `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`, class: cls }, p); };
V.square = function (p, x, y, r, cls) { return S('rect', { x: x - r, y: y - r, width: 2 * r, height: 2 * r, class: cls }, p); };
const arrow = V.arrow, diamond = V.diamond, square = V.square;
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

/* ---------- Ex 1 / Def 1.6: gap in Q ---------- */
def({ ch: 1, id: 'gap', n: 'Ex 1 · Def 1.6 · Ex 3', t: 'The gap in ℚ and the LUB property',
  s: R`\(A=\{p\in\mathbb Q:p>0,\ p^2<2\}\), \(B=\{p\in\mathbb Q:p>0,\ p^2>2\}\). The step \(p\mapsto q=\frac{2p+2}{p+2}\) keeps \(A\) in \(A\) and \(B\) in \(B\) while moving toward \(\sqrt2\), so \(A\) has no largest element and \(B\) no smallest.`,
  note: 'Every element of B is an upper bound of A, but B has no least element: in ℚ, A has no supremum. Switch to ℝ and the gap is filled by √2 = sup A (least-upper-bound property).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 190, 'Rational points of A and B approaching the square root of 2');
    const g = G(s); let A, B, k, t = 0, field = 'Q';
    const reset = () => { A = [[1, 1]]; B = [[2, 1]]; k = 0; t = 0; };
    const nxt = ([a, b]) => { let p = 2 * a + 2 * b, q = a + 2 * b; const d = gcd(p, q); return [p / d, q / d]; };
    const step = () => { if (k >= 11) return false; A.push(nxt(A[A.length - 1])); B.push(nxt(B[B.length - 1])); k++; return true; };
    function draw() {
      clear(g); const r2 = Math.SQRT2;
      const X = lin(0.9, 2.1, 20, 380);
      txt(g, 20, 16, 'whole view', 'lbs', 'start');
      nline(g, X, 60, 0.9, 2.1, [1, 1.2, 1.4, 1.6, 1.8, 2]);
      const la = A[A.length - 1], lb = B[B.length - 1];
      const w = Math.max(2.6 * Math.max(Math.abs(la[0] / la[1] - r2), Math.abs(lb[0] / lb[1] - r2)), 1e-9);
      const Z = lin(r2 - w, r2 + w, 20, 380);
      { const l = Math.max(0.9, r2 - w), r = Math.min(2.1, r2 + w); rect(g, X(l), 52, Math.max(1.5, X(r) - X(l)), 16, 'fs o2'); }
      txt(g, 20, 108, `zoom: window of width ${fmt(2 * w, 6)} around √2`, 'lbs', 'start');
      nline(g, Z, 150, r2 - w, r2 + w, []);
      txt(g, Z(r2 - w), 166, fmt(r2 - w, 7), 'tk', 'start'); txt(g, Z(r2 + w), 166, fmt(r2 + w, 7), 'tk', 'end');
      A.forEach(([a, b], i) => { const v = a / b, on = i === A.length - 1; dot(g, X(v), 48, on ? 4.5 : 3, 'fa'); if (v >= r2 - w) dot(g, Z(v), 138, on ? 5 : 3.5, 'fa'); });
      B.forEach(([a, b], i) => { const v = a / b, on = i === B.length - 1; square(g, X(v), 48, on ? 4 : 2.8, 'fb'); if (v <= r2 + w) square(g, Z(v), 138, on ? 4.5 : 3, 'fb'); });
      [[X, 60], [Z, 150]].forEach(([F, y]) => {
        if (field === 'Q') dot(g, F(r2), y, 5, 'hollow sc w2'); else diamond(g, F(r2), y, 6, 'fc');
      });
      txt(g, X(r2), 84, field === 'Q' ? '√2 ∉ ℚ: no sup' : 'sup A = √2', 'lb');
      txt(g, Z(la[0] / la[1]), 126, `${la[0]}/${la[1]}`, 'lbs');
      txt(g, Z(lb[0] / lb[1]), 126, `${lb[0]}/${lb[1]}`, 'lbs');
      out.innerHTML = `<span class="sw a"></span>A: ${la[0]}/${la[1]}, square ${la[0] * la[0]}/${la[1] * la[1]} &lt; 2 &nbsp; <span class="sw b"></span>B: ${lb[0]}/${lb[1]}, square ${lb[0] * lb[0]}/${lb[1] * lb[1]} &gt; 2 &nbsp; (step ${k})`;
    }
    choice(ctl, 'Ordered set:', [['Q', 'ℚ'], ['R', 'ℝ']], 'Q', v => { field = v; draw(); });
    button(ctl, 'Next step', () => { step(); draw(); });
    player(ctl, dt => { t += dt; if (t > 0.9) { t = 0; const ok = step(); draw(); return ok; } }, { reset: () => { reset(); draw(); } });
    reset(); draw();
  } });

/* ---------- Def 1.8, Thm 1.9-1.11: field axioms ---------- */
def({ ch: 1, id: 'field', n: 'Def 1.8 · Thm 1.9–1.11', t: 'Field axioms: which number systems pass?',
  s: R`A field needs all 11 axioms: closure, commutativity, associativity, an identity and inverses for \(+\) (A1–A5) and for \(\cdot\) (M1–M5), plus the distributive law (D). The usual failure is M5: some \(x\ne0\) has no \(1/x\) in the set.`,
  note: 'ℤ₅ passes because 5 is prime: every nonzero row of its multiplication table contains a 1. In ℤ₆, 2·3 = 0, which a field never allows (Thm 1.11b: x ≠ 0 and y ≠ 0 ⇒ xy ≠ 0).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 215, 'Checklist of field axioms beside a multiplication table or number line'); const g = G(s);
    let key = 'Z6', x = 2;
    const AX = [['A1', 'x+y ∈ F'], ['A2', 'x+y = y+x'], ['A3', '(x+y)+z = x+(y+z)'], ['A4', 'has 0'], ['A5', 'has −x'],
      ['M1', 'xy ∈ F'], ['M2', 'xy = yx'], ['M3', '(xy)z = x(yz)'], ['M4', 'has 1 ≠ 0'], ['M5', 'has 1/x (x ≠ 0)'], ['D', 'x(y+z) = xy+xz']];
    const SYS = { Q: { lab: 'ℚ', fail: {} }, Z: { lab: 'ℤ', fail: { M5: 1 } }, N: { lab: 'ℕ', fail: { A4: 1, A5: 1, M5: 1 } },
      Z5: { lab: 'ℤ₅', n: 5, fail: {} }, Z6: { lab: 'ℤ₆', n: 6, fail: { M5: 1 } } };
    function draw() {
      clear(g); const q = SYS[key];
      AX.forEach(([k, d], i) => {
        const y = 20 + i * 17.6, bad = !!q.fail[k];
        if (bad) square(g, 14, y - 4, 4.2, 'fb'); else dot(g, 14, y - 4, 4.5, 'fa');
        txt(g, 26, y, k, 'lbb', 'start'); txt(g, 52, y, d, 'lbs', 'start');
      });
      txt(g, 14, 212, 'circle = holds, square = fails', 'tk', 'start');
      if (q.n) {
        const n = q.n, c = n === 5 ? 30 : 26, x0 = 205, y0 = 12;
        txt(g, x0 + c / 2, y0 + c / 2 + 4, '·', 'lbb');
        for (let b = 0; b < n; b++) { rect(g, x0 + (b + 1) * c, y0, c, c, 'fh o3'); txt(g, x0 + (b + 1.5) * c, y0 + c / 2 + 4, String(b), 'lbb'); }
        for (let a = 0; a < n; a++) {
          const yy = y0 + (a + 1) * c, hasInv = a > 0 && [...Array(n).keys()].some(b => (a * b) % n === 1);
          rect(g, x0, yy, c, c, 'fh o3'); txt(g, x0 + c / 2, yy + c / 2 + 4, String(a), 'lbb');
          for (let b = 0; b < n; b++) {
            const v = (a * b) % n, cx = x0 + (b + 1) * c;
            if (v === 1) rect(g, cx + 1, yy + 1, c - 2, c - 2, 'fa o3');
            else if (v === 0 && a && b) rect(g, cx + 1, yy + 1, c - 2, c - 2, 'fb o3');
            rect(g, cx, yy, c, c, 'f0 ss w1');
            txt(g, cx + c / 2, yy + c / 2 + 4, String(v), v === 1 ? 'lbb' : 'lb');
          }
          if (a > 0 && !hasInv) square(g, x0 + (n + 1) * c + 7, yy + c / 2, 3.6, 'fb');
          if (a === x % n && a > 0) rect(g, x0, yy, (n + 1) * c, c, 'f0 sc w2');
        }
        const inv = [...Array(n).keys()].find(b => (x * b) % n === 1);
        const bad = [...Array(n).keys()].filter(a => a > 0 && ![...Array(n).keys()].some(b => (a * b) % n === 1));
        out.innerHTML = n === 5
          ? `ℤ₅ (arithmetic mod 5): every nonzero row has a 1 (blue), e.g. row ${x}: ${x}·${inv} ≡ 1. All 11 axioms hold, so ℤ₅ is a field. It is not an ordered field: 1+1+1+1+1 = 0.`
          : `ℤ₆ (arithmetic mod 6): rows ${bad.join(', ')} have no 1 (square at the right), so M5 fails. ` + (inv === undefined ? `Row ${x}: no y gives ${x}·y ≡ 1.` : `Row ${x} is fine: ${x}·${inv} ≡ 1.`) + ' Orange cells are zero divisors: 2·3 ≡ 3·4 ≡ 0.';
      } else {
        const X = lin(-4.5, 4.5, 210, 392), yl = 120, inS = v => key === 'Q' || (Number.isInteger(v) && (key === 'Z' || v >= 1));
        nline(g, X, yl, -4.5, 4.5, [-4, -2, 0, 2, 4]);
        if (key === 'Q') { for (let d = 1; d <= 8; d++) for (let m = -4 * d; m <= 4 * d; m++) dot(g, X(m / d), yl, 1.1, 'fs'); }
        else for (let k = key === 'Z' ? -4 : 1; k <= 4; k++) dot(g, X(k), yl, 2.6, 'fi');
        txt(g, 300, 30, q.lab + (key === 'N' ? ' = {1, 2, 3, …}' : ''), 'lbb');
        const mark = (v, lab, yy, below) => { const ok = inS(v), ym = below ? yl + 16 : yl - 14; if (ok) dot(g, X(v), ym, 4.5, 'fa'); else square(g, X(v), ym, 4, 'fb'); txt(g, X(v), below ? ym + yy : ym - yy, lab + (ok ? '' : ' ∉'), 'lbs'); return ok; };
        const okNeg = mark(-x, '−x', 10), okRec = mark(1 / x, x === 1 ? '1/x = x' : '1/x', 22), okZero = mark(0, '0', 16, true);
        dot(g, X(x), yl + 16, 4.5, 'fc'); txt(g, X(x), yl + 46, 'x = ' + x, 'lbs');
        const fails = Object.keys(q.fail);
        out.innerHTML = !fails.length
          ? `ℚ passes all 11: x = ${x} has −x = −${x} and 1/x = 1/${x} in ℚ. ℚ is even an ordered field, but it lacks the LUB property (Ex 1).`
          : `${q.lab} fails ${fails.join(', ')}. ` + (key === 'N' ? `0 ∉ ℕ (A4), −${x} ∉ ℕ (A5)` : '') + (okRec ? (key === 'N' ? `; x = 1 has 1/x = 1, but x = 2 has 1/2 ∉ ℕ (M5).` : `x = 1 has 1/x = 1 ∈ ℤ, but x = 2 has 1/2 ∉ ℤ, and one bad x is enough to break M5.`) : (key === 'N' ? `, 1/${x} ∉ ℕ (M5).` : `1/${x} ∉ ℤ, so M5 fails.`));
        void okNeg; void okZero;
      }
    }
    choice(ctl, 'F =', Object.keys(SYS).map(k => [k, SYS[k].lab]), key, v => { key = v; draw(); });
    slider(ctl, 'x', 1, 4, 1, x, v => { x = v; draw(); });
    draw();
  } });

/* ---------- Def 1.1, 1.12, Thm 1.13: order and ordered field ---------- */
def({ ch: 1, id: 'order', n: 'Def 1.1 · Def 1.12 · Thm 1.13', t: 'Order and ordered fields',
  s: R`Trichotomy: exactly one of \(x<y,\ x=y,\ y<x\). Ordered field: \(y<z\Rightarrow x+y<x+z\), and \(x,y>0\Rightarrow xy>0\). Consequence (1.13): multiplying by \(c>0\) keeps the order, by \(c<0\) reverses it.`,
  note: 'Adding z slides both points the same way, so the order never changes. Multiplying by a negative c reflects the line through 0, which is why the inequality flips.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 200, 'Points x and y under translation and scaling'); const g = G(s);
    let x = -1, y = 1.5, z = 1, c = -1.5;
    function draw() {
      clear(g); const X = lin(-6.5, 6.5, 70, 385);
      const rows = [[40, 'x, y', x, y], [100, 'x+z, y+z', x + z, y + z], [160, 'cx, cy', c * x, c * y]];
      rows.forEach(([yy, lab, a, b], i) => {
        txt(g, 8, yy + 4, lab, 'lb', 'start');
        nline(g, X, yy, -6, 6, i === 2 ? [-6, -3, 0, 3, 6] : [-6, -3, 0, 3, 6]);
        dot(g, X(a), yy - 9, 5, 'fa'); txt(g, X(a), yy - 17, i ? (i === 1 ? 'x+z' : 'cx') : 'x', 'lbs');
        square(g, X(b), yy - 9, 4.5, 'fb'); txt(g, X(b), yy - 17, i ? (i === 1 ? 'y+z' : 'cy') : 'y', 'lbs');
      });
      const rel = (a, b) => (Math.abs(a - b) < 1e-9 ? '=' : (a < b ? '<' : '>'));
      const r0 = rel(x, y), r2 = rel(c * x, c * y);
      const why = Math.abs(c) < 1e-9 ? 'c = 0 collapses both to 0' : (c > 0 ? 'c > 0 keeps the order (1.13b)' : 'c < 0 reverses it (1.13c)');
      out.innerHTML = `Exactly one holds: <b>x ${r0} y</b>. Then x+z ${rel(x + z, y + z)} y+z (1.12a, same as before) and cx ${r2} cy: ${why}.`;
    }
    slider(ctl, 'x', -3, 3, 0.1, x, v => { x = v; draw(); });
    slider(ctl, 'y', -3, 3, 0.1, y, v => { y = v; draw(); });
    slider(ctl, 'z', -2, 2, 0.1, z, v => { z = v; draw(); });
    slider(ctl, 'c', -2, 2, 0.1, c, v => { c = v; draw(); });
    draw();
  } });

/* ---------- Def 1.2-1.5, Thm 1.7: bounds, sup, inf ---------- */
def({ ch: 1, id: 'sup', n: 'Def 1.2–1.5 · Thm 1.7 · Ex 2, 4, 5', t: 'Upper bounds, sup and inf',
  s: R`\(\alpha=\sup E\) means (i) \(\alpha\) is an upper bound and (ii) any \(\gamma<\alpha\) is not. Slide the candidate \(\beta\): points of \(E\) above \(\beta\) are the witnesses that \(\beta\) is not an upper bound.`,
  note: 'sup and inf need not belong to E (hollow marker = not in E). The lower bounds L form (−∞, inf E], and sup L = inf E: that is Theorem 1.7.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 170, 'A set on the number line with a candidate bound'); const g = G(s);
    const sets = {
      M: { lab: '1 − 1/n', pts: n => 1 - 1 / n, sup: 1, supIn: false, inf: 0, infIn: true },
      R: { lab: '1/n', pts: n => 1 / n, sup: 1, supIn: true, inf: 0, infIn: false },
      A: { lab: '(−1)ⁿ/n', pts: n => (n % 2 ? -1 : 1) / n, sup: 0.5, supIn: true, inf: -1, infIn: true } };
    let key = 'M', b = 0.8, showU = true, showL = false;
    function draw() {
      clear(g); const E = sets[key], X = lin(-1.4, 1.6, 20, 380), y = 95;
      if (showU) { rect(g, X(E.sup), y - 32, X(1.6) - X(E.sup), 30, 'fa o15'); txt(g, X(1.6), y - 36, 'upper bounds = [sup E, ∞)', 'lbs', 'end'); }
      if (showL) { rect(g, X(-1.4), y + 2, X(E.inf) - X(-1.4), 30, 'fc o15'); txt(g, X(E.inf) - 4, y + 44, 'L = lower bounds; sup L = inf E', 'lbs', 'end'); }
      nline(g, X, y, -1.4, 1.6, [-1, -0.5, 0, 0.5, 1, 1.5]);
      let wit = null;
      for (let n = 1; n <= 120; n++) {
        const v = E.pts(n); const above = v > b + 1e-12;
        if (above && (wit === null || v > wit.v)) wit = { v, n };
        if (above) dot(g, X(v), y - 8, 3.4, 'hollow sb w15'); else dot(g, X(v), y - 8, 2.6, 'fa');
      }
      [[E.sup, E.supIn, 'sup E'], [E.inf, E.infIn, 'inf E']].forEach(([v, inn, lab]) => {
        seg(g, X(v), y - 4, X(v), y + 4, 'si w2');
        txt(g, X(v), y + 28, lab + (inn ? ' ∈ E' : ' ∉ E'), 'lb');
      });
      seg(g, X(b), 22, X(b), y + 36, 'sc w2'); txt(g, X(b), 16, 'β', 'lbb');
      let msg = wit ? `β = ${fmt(b, 2)} is <b>not</b> an upper bound: x = ${fmt(wit.v, 4)} (n = ${wit.n}) is in E and x &gt; β.`
        : (Math.abs(b - E.sup) < 0.006 ? `β = ${fmt(b, 2)} is an upper bound, and nothing smaller is: <b>β = sup E</b>.` : `β = ${fmt(b, 2)} is an upper bound (every x ∈ E has x ≤ β), but not the least one.`);
      if (b <= E.inf + 1e-12) msg += ' It is also a lower bound.';
      out.innerHTML = msg;
    }
    choice(ctl, 'E =', Object.keys(sets).map(k => [k, sets[k].lab]), key, v => { key = v; draw(); });
    slider(ctl, 'β', -1.4, 1.6, 0.005, b, v => { b = v; draw(); });
    check(ctl, 'upper bounds', showU, v => { showU = v; draw(); });
    check(ctl, 'lower bounds L', showL, v => { showL = v; draw(); });
    draw();
  } });

/* ---------- sup via epsilon (HW1 #8, Thm 2.34) ---------- */
def({ ch: 1, id: 'supeps', n: 'HW1 #8 · Thm 2.34', t: 'The ε-test for a supremum',
  s: R`\(\alpha=\sup E\) iff \(\alpha\) is an upper bound and for every \(\varepsilon>0\) some \(x\in E\) has \(x>\alpha-\varepsilon\). Here \(E=\{1-\frac1n\}\), \(\alpha=1\).`,
  note: 'However small ε is, a point of E lands in (α − ε, α]. So α is a limit point of E even though α ∉ E: the sup lies in the closure Ē (Thm 2.34).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 170, 'Points 1 minus 1 over n and a band below 1'); const g = G(s);
    let e = 0.15;
    function draw() {
      clear(g); const X = lin(0.45, 1.06, 20, 380), y = 55;
      rect(g, X(1 - e), y - 28, X(1) - X(1 - e), 40, 'fa o15'); txt(g, X(1 - e / 2), y - 32, '(α−ε, α]', 'lbs');
      nline(g, X, y, 0.45, 1.06, [0.5, 0.6, 0.7, 0.8, 0.9, 1]);
      const N = Math.floor(1 / e) + 1;
      for (let n = 2; n <= 400; n++) { const v = 1 - 1 / n; if (v < 0.45) continue; dot(g, X(v), y - 8, n === N ? 4.5 : 2.4, n >= N ? 'fa' : 'fs'); }
      dot(g, X(1), y, 4.5, 'hollow sc w2'); txt(g, X(1), y + 26, 'α = 1 ∉ E', 'lb');
      // zoom
      const Z = lin(1 - 2 * e, 1 + 0.3 * e, 20, 380), y2 = 135;
      txt(g, 20, y2 - 30, `zoom on [1 − 2ε, 1]`, 'lbs', 'start');
      rect(g, Z(1 - e), y2 - 20, Z(1) - Z(1 - e), 26, 'fa o15');
      nline(g, Z, y2, 1 - 2 * e, 1 + 0.3 * e, []);
      let cnt = 0;
      for (let n = 2; n <= 4000; n++) { const v = 1 - 1 / n; if (v < 1 - 2 * e) continue; if (v > 1 - e) cnt++; if (n < 600 || n % 10 === 0) dot(g, Z(v), y2 - 7, 2.1, v > 1 - e ? 'fa' : 'fs'); }
      dot(g, Z(1), y2, 4.5, 'hollow sc w2');
      txt(g, Z(1 - e), y2 + 15, 'α−ε', 'tk'); txt(g, Z(1), y2 + 15, 'α', 'tk');
      out.innerHTML = `ε = ${fmt(e, 3)}: x = 1 − 1/${N} = ${fmt(1 - 1 / N, 4)} &gt; α − ε = ${fmt(1 - e, 4)}, and so is every later point (infinitely many in the band).`;
    }
    slider(ctl, 'ε', 0.01, 0.5, 0.005, e, v => { e = v; draw(); });
    draw();
  } });

/* ---------- Thm 1.15: Archimedean ---------- */
def({ ch: 1, id: 'arch', n: 'Thm 1.15', t: 'Archimedean property',
  s: R`If \(x>0\) and \(y\in\mathbb R\), some \(n\in\mathbb N\) has \(nx>y\): a small spoon empties a large bathtub.`,
  note: 'Proof idea: if every nx ≤ y, then α = sup{nx} exists; α − x is not an upper bound, so some mx > α − x and (m+1)x > α — impossible.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 130, 'Multiples of x marching past y'); const g = G(s);
    let x = 0.35, y = 6, k = 0, t = 0;
    const N = () => Math.floor(y / x) + 1;
    function draw() {
      clear(g); const X = lin(0, Math.max(y + 2 * x, 1), 20, 380), yy = 85;
      nline(g, X, yy, 0, Math.max(y + 2 * x, 1), []);
      txt(g, X(0), yy + 14, '0', 'tk');
      seg(g, X(y), 20, X(y), yy + 4, 'sb w2'); txt(g, X(y), 15, `y = ${fmt(y, 2)}`, 'lb');
      for (let j = 1; j <= k; j++) {
        const a = X((j - 1) * x), b = X(j * x), h = Math.min(26, (b - a) * 0.8 + 3);
        path(g, `M${a} ${yy}Q${(a + b) / 2} ${yy - h} ${b} ${yy}`, 'sa w15 f0');
      }
      if (k) dot(g, X(k * x), yy, 4.5, k * x > y ? 'fc' : 'fa');
      const done = k * x > y;
      out.innerHTML = done ? `n = ${k}: ${k} × ${fmt(x, 2)} = ${fmt(k * x, 3)} &gt; y. Smaller x only means more steps — never infinitely many.` : `n = ${k}: nx = ${fmt(k * x, 3)} ≤ y, keep going…`;
    }
    const p = player(ctl, dt => { t += dt; const rate = Math.max(4, N() / 2.5); while (t > 1 / rate && k < N()) { t -= 1 / rate; k++; } draw(); return k < N(); }, { reset: () => { k = 0; t = 0; } });
    const restart = () => { k = 0; t = 0; draw(); if (!p.on) p.play(); };
    slider(ctl, 'x', 0.05, 1, 0.01, x, v => { x = v; restart(); });
    slider(ctl, 'y', 1, 12, 0.1, y, v => { y = v; restart(); });
    draw();
  } });

/* ---------- Thm 1.16: Q dense in R ---------- */
def({ ch: 1, id: 'qdense', n: 'Thm 1.16', t: 'Why a rational fits between any x < y',
  s: R`Pick \(n\) with \(n(y-x)>1\) (Archimedean). The grid \(\frac kn\) has spacing \(\frac1n<y-x\), so it cannot jump over \((x,y)\): with \(m-1\le nx<m\), \(x<\frac mn<y\).`,
  note: 'Shrink the gap y − x: n grows, the grid gets finer, and a grid point still lands inside.',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 130, 'Grid of fractions k over n with an interval'); const g = G(s);
    let x = 0.31, gap = 0.12;
    function draw() {
      clear(g); const y = x + gap, n = Math.floor(1 / gap) + 1, m = Math.floor(n * x) + 1;
      const lo = x - Math.max(gap, 1.5 / n), hi = y + Math.max(gap, 1.5 / n), X = lin(lo, hi, 20, 380), yy = 75;
      nline(g, X, yy, lo, hi, []);
      ival(g, X, yy, x, y, 'sa', 'o', 'o', 'w6');
      txt(g, X(x), yy + 26, 'x', 'lb'); txt(g, X(y), yy + 26, 'y', 'lb');
      const spacing = X(1 / n) - X(0);
      for (let k = Math.ceil(lo * n); k <= Math.floor(hi * n); k++) {
        const v = k / n; seg(g, X(v), yy - 14, X(v), yy, 'ss w1');
        if (spacing > 26 || k === m) txt(g, X(v), yy - 18, `${k}/${n}`, k === m ? 'lbb' : 'tk');
      }
      diamond(g, X(m / n), yy, 6, 'fc');
      out.innerHTML = `n = ${n} since ${n}·(y − x) = ${fmt(n * gap, 3)} &gt; 1; m = ${m} since ${m - 1} ≤ nx = ${fmt(n * x, 3)} &lt; ${m}. So m/n = ${m}/${n} = ${fmt(m / n, 4)} ∈ (${fmt(x, 3)}, ${fmt(y, 3)}).`;
    }
    slider(ctl, 'x', 0, 1, 0.001, x, v => { x = v; draw(); });
    slider(ctl, 'y − x', 0.01, 0.6, 0.002, gap, v => { gap = v; draw(); });
    draw();
  } });

/* ---------- Def 1.17: extended reals ---------- */
def({ ch: 1, id: 'ext', n: 'Def 1.17', t: 'The extended reals',
  s: R`Squeeze ℝ into an open segment with \(x\mapsto\frac{x}{1+|x|}\) and add the endpoints \(\pm\infty\). Then every nonempty set has a sup and an inf in \(\overline{\mathbb R}\).`,
  note: 'An unbounded-above set now has sup E = +∞. The extended reals are ordered but not a field (∞ − ∞ is undefined).',
  f({ fig, ctl, out }) {
    const s = svg(fig, 400, 120, 'Compressed real line with plus and minus infinity'); const g = G(s);
    const sets = { a: ['[−2, 1)', 'sup E = 1 (∉ E), inf E = −2'], b: ['ℕ', 'sup E = +∞ (ℕ is unbounded above), inf E = 1'], c: ['(−∞, 0)', 'sup E = 0, inf E = −∞'] };
    let key = 'b';
    function draw() {
      clear(g); const P = u => u / (1 + Math.abs(u)), X = lin(-1, 1, 30, 370), yy = 70, F = u => X(P(u));
      seg(g, X(-1), yy, X(1), yy, 'ax');
      [-3, -1, 0, 1, 3].forEach(t => { seg(g, F(t), yy - 3, F(t), yy + 3, 'ax'); txt(g, F(t), yy + 14, fmt(t), 'tk'); });
      dot(g, X(-1), yy, 4, 'fi'); dot(g, X(1), yy, 4, 'fi'); txt(g, X(-1), yy + 16, '−∞', 'lb'); txt(g, X(1), yy + 16, '+∞', 'lb');
      if (key === 'a') ival(g, F, yy - 10, -2, 1, 'sa', 'c', 'o');
      if (key === 'c') { S('line', { x1: X(-1) + 2, x2: F(0), y1: yy - 10, y2: yy - 10, class: 'sa w4' }, g); dot(g, F(0), yy - 10, 3.6, 'hollow sa w2'); }
      if (key === 'b') for (let n = 1; n <= 300; n++) dot(g, F(n), yy - 10, n < 20 ? 2.8 : 1.6, 'fa');
      const sup = key === 'a' ? 1 : key === 'b' ? Infinity : 0;
      const sx = isFinite(sup) ? F(sup) : X(1);
      diamond(g, sx, yy - 26, 5, 'fc'); txt(g, sx, yy - 35, 'sup E', 'lb');
      out.textContent = 'E = ' + sets[key][0] + ': ' + sets[key][1] + '.';
    }
    choice(ctl, 'E =', Object.keys(sets).map(k => [k, sets[k][0]]), key, v => { key = v; draw(); });
    draw();
  } });

/* ---------- complex plane helpers ---------- */
function plane(s, H) {
  const u = 52, cx = 200, cy = H / 2, X = v => cx + v * u, Y = v => cy - v * u;
  X.inv = p => (p - cx) / u; Y.inv = p => (cy - p) / u;
  const g = G(s);
  for (let i = -3; i <= 3; i++) { seg(g, X(i), 6, X(i), H - 6, 'gr'); }
  for (let j = -2; j <= 2; j++) { seg(g, 8, Y(j), 392, Y(j), 'gr'); }
  seg(g, 8, Y(0), 392, Y(0), 'ax'); seg(g, X(0), 6, X(0), H - 6, 'ax');
  S('circle', { cx: X(0), cy: Y(0), r: u, class: 'ss f0 dot2' }, g);
  txt(g, X(1) + 3, Y(0) + 12, '1', 'tk', 'start'); txt(g, X(0) + 4, Y(1) - 3, 'i', 'tk', 'start'); txt(g, 390, Y(0) - 4, 'Re', 'lbs', 'end'); txt(g, X(0) + 4, 16, 'Im', 'lbs', 'start');
  return { X, Y, u };
}
const cfmt = (a, b) => `${fmt(a, 2)} ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b), 2)}i`;
/* ---------- Def 1.19-1.27: complex numbers ---------- */
def({ ch: 1, id: 'cplx', n: 'Def 1.19–1.27 · Thm 1.23', t: 'Complex numbers as points',
  s: R`\(z=a+bi=(a,b)\), \(\bar z=a-bi\) (reflection), \(|z|=\sqrt{a^2+b^2}=\sqrt{z\bar z}\). Multiplying multiplies lengths and adds angles; \(i\) is a quarter turn, so \(i^2=-1\).`,
  note: 'Drag the points. In “product” mode watch the angles add and the lengths multiply; press “× i” twice to see z ↦ −z.',
  f({ fig, ctl, out }) {
    const H = 250, s = svg(fig, 400, H, 'Complex plane with draggable points z and w'); const P = plane(s, H);
    const g = G(s), hg = G(s); const z = [1.6, 0.9], w = [0.6, 1.2]; let mode = 'basic';
    const hz = dot(hg, 0, 0, 7, 'fa ring'), hw = dot(hg, 0, 0, 7, 'fb ring');
    const lz = txt(hg, 0, 0, 'z', 'lbb'), lw = txt(hg, 0, 0, 'w', 'lbb');
    const deg = t => fmt(t * 180 / Math.PI, 0) + '°';
    function arc(r, th, cls) {
      const { X, Y } = P, t = Math.atan2(Math.sin(th), Math.cos(th));
      S('path', { d: `M${X(r)} ${Y(0)}A${r * P.u} ${r * P.u} 0 0 ${t > 0 ? 0 : 1} ${X(r * Math.cos(t))} ${Y(r * Math.sin(t))}`, class: cls + ' f0 w15' }, g);
    }
    function draw() {
      clear(g); const { X, Y } = P, [a, b] = z, [c, d] = w;
      if (mode === 'basic') {
        seg(g, X(a), Y(b), X(a), Y(0), 'ss dash'); seg(g, X(a), Y(b), X(0), Y(b), 'ss dash');
        V.arrow(g, X(0), Y(0), X(a), Y(b), 'sa');
        seg(g, X(a), Y(b), X(a), Y(-b), 'ss dot2'); dot(g, X(a), Y(-b), 5, 'hollow sa w2'); txt(g, X(a) + 9, Y(-b) + 4, 'z', 'lb', 'start').style.textDecoration = 'overline';
        txt(g, X(a / 2) - 8, Y(b / 2) - 6, '|z|', 'lb', 'end');
        out.innerHTML = `z = ${cfmt(a, b)}, z̄ = ${cfmt(a, -b)}; Re z = ${fmt(a, 2)}, Im z = ${fmt(b, 2)}; |z| = √(a²+b²) = ${fmt(Math.hypot(a, b), 3)}; z z̄ = ${fmt(a * a + b * b, 3)} = |z|².`;
      } else if (mode === 'sum') {
        const sa = a + c, sb = b + d;
        S('path', { d: `M${X(0)} ${Y(0)}L${X(a)} ${Y(b)}L${X(sa)} ${Y(sb)}L${X(c)} ${Y(d)}Z`, class: 'fs o1 ss dot2' }, g);
        V.arrow(g, X(0), Y(0), X(a), Y(b), 'sa'); V.arrow(g, X(0), Y(0), X(c), Y(d), 'sb'); V.arrow(g, X(0), Y(0), X(sa), Y(sb), 'sc');
        txt(g, X(sa) + 9, Y(sb) - 6, 'z + w', 'lb', 'start');
        out.innerHTML = `(a, b) + (c, d) = (a + c, b + d): z + w = ${cfmt(sa, sb)}, the parallelogram rule.`;
      } else {
        const pa = a * c - b * d, pb = a * d + b * c, ta = Math.atan2(b, a), tb = Math.atan2(d, c);
        arc(0.35, ta, 'sa'); arc(0.5, tb, 'sb'); arc(0.65, ta + tb, 'sc');
        V.arrow(g, X(0), Y(0), X(a), Y(b), 'sa'); V.arrow(g, X(0), Y(0), X(c), Y(d), 'sb');
        if (Math.abs(pa) < 3.8 && Math.abs(pb) < 2.3) { V.arrow(g, X(0), Y(0), X(pa), Y(pb), 'sc'); txt(g, X(pa) + 9, Y(pb) - 6, 'zw', 'lb', 'start'); }
        else txt(g, 392, 18, 'zw is off the picture — shorten z or w', 'lbs', 'end');
        out.innerHTML = `zw = (ac − bd, ad + bc) = ${cfmt(pa, pb)}. |zw| = ${fmt(Math.hypot(pa, pb), 3)} = |z|·|w| = ${fmt(Math.hypot(a, b), 2)}·${fmt(Math.hypot(c, d), 2)}; angles ${deg(ta)} + ${deg(tb)} ≡ ${deg(Math.atan2(pb, pa))}.`;
      }
      hz.setAttribute('cx', X(a)); hz.setAttribute('cy', Y(b)); hw.setAttribute('cx', X(c)); hw.setAttribute('cy', Y(d));
      lz.setAttribute('x', X(a) + 11); lz.setAttribute('y', Y(b) - 8); lw.setAttribute('x', X(c) + 11); lw.setAttribute('y', Y(d) - 8);
      hw.style.display = lw.style.display = mode === 'basic' ? 'none' : '';
    }
    const mv = arr => (px, py) => { arr[0] = clamp(P.X.inv(px), -3.6, 3.6); arr[1] = clamp(P.Y.inv(py), -2.3, 2.3); draw(); };
    drag(s, hz, () => [P.X(z[0]), P.Y(z[1])], mv(z)); drag(s, hw, () => [P.X(w[0]), P.Y(w[1])], mv(w));
    hz.setAttribute('aria-label', 'point z'); hw.setAttribute('aria-label', 'point w');
    choice(ctl, '', [['basic', 'z, z̄, |z|'], ['sum', 'z + w'], ['prod', 'z · w']], mode, v => { mode = v; draw(); });
    button(ctl, '× i', () => {
      const a0 = z[0], b0 = z[1]; let t0 = null;
      if (V.RM) { z[0] = -b0; z[1] = a0; draw(); return; }
      const anim = ts => { if (t0 === null) t0 = ts; const q = Math.min(1, (ts - t0) / 500), th = q * Math.PI / 2; z[0] = a0 * Math.cos(th) - b0 * Math.sin(th); z[1] = a0 * Math.sin(th) + b0 * Math.cos(th); draw(); if (q < 1) requestAnimationFrame(anim); };
      requestAnimationFrame(anim);
    });
    draw();
  } });

/* ---------- Thm 1.28(e): triangle inequality ---------- */
def({ ch: 1, id: 'tri', n: 'Thm 1.28 · HW2 #5', t: 'Triangle and reverse triangle inequality',
  s: R`\(|z+w|\le|z|+|w|\) and \(\big||z|-|w|\big|\le|z-w|\). A side of a triangle is never longer than the other two together.`,
  note: 'Equality |z + w| = |z| + |w| happens exactly when w is a nonnegative multiple of z — drag w onto the ray through z.',
  f({ fig, ctl, out }) {
    const H = 250, s = svg(fig, 400, H, 'Vectors z, w and z plus w'); const P = plane(s, H);
    const g = G(s), hg = G(s); const z = [1.5, 0.4], w = [0.3, 1.3];
    const hz = dot(hg, 0, 0, 7, 'fa ring'), hw = dot(hg, 0, 0, 7, 'fb ring');
    const lz = txt(hg, 0, 0, 'z', 'lbb'), lw = txt(hg, 0, 0, 'w', 'lbb');
    function draw() {
      clear(g); const { X, Y } = P, [a, b] = z, [c, d] = w;
      V.arrow(g, X(0), Y(0), X(a), Y(b), 'sa'); V.arrow(g, X(a), Y(b), X(a + c), Y(b + d), 'sb'); V.arrow(g, X(0), Y(0), X(a + c), Y(b + d), 'sc');
      seg(g, X(0), Y(0), X(c), Y(d), 'sb w1 dot2');
      txt(g, X(a + c) + 8, Y(b + d) - 6, 'z + w', 'lb', 'start');
      hz.setAttribute('cx', X(a)); hz.setAttribute('cy', Y(b)); hw.setAttribute('cx', X(c)); hw.setAttribute('cy', Y(d));
      lz.setAttribute('x', X(a) + 10); lz.setAttribute('y', Y(b) + 16); lw.setAttribute('x', X(c) - 12); lw.setAttribute('y', Y(d) - 6);
      const nz = Math.hypot(a, b), nw = Math.hypot(c, d), ns = Math.hypot(a + c, b + d), nd = Math.hypot(a - c, b - d);
      out.innerHTML = `<span class="sw c"></span>|z + w| = ${fmt(ns, 3)} ≤ <span class="sw a"></span>|z| + <span class="sw b"></span>|w| = ${fmt(nz + nw, 3)}. Reverse: ||z| − |w|| = ${fmt(Math.abs(nz - nw), 3)} ≤ |z − w| = ${fmt(nd, 3)}.`;
    }
    const mv = arr => (px, py) => { arr[0] = clamp(P.X.inv(px), -3.6, 3.6); arr[1] = clamp(P.Y.inv(py), -2.3, 2.3); draw(); };
    drag(s, hz, () => [P.X(z[0]), P.Y(z[1])], mv(z)); drag(s, hw, () => [P.X(w[0]), P.Y(w[1])], mv(w));
    hz.setAttribute('aria-label', 'point z'); hw.setAttribute('aria-label', 'point w');
    draw();
  } });

/* ---------- Def 1.30-1.31, Thm 1.29/1.32: inner product, Cauchy-Schwarz ---------- */
def({ ch: 1, id: 'cs', n: 'Def 1.30–1.31 · Thm 1.29, 1.32', t: 'Inner product, norm, Cauchy–Schwarz',
  s: R`\(\mathbf x\cdot\mathbf y=\sum x_iy_i=\|\mathbf x\|\|\mathbf y\|\cos\theta\) and \(\|\mathbf x\|=\sqrt{\mathbf x\cdot\mathbf x}\). Since \(|\cos\theta|\le1\): \(|\mathbf x\cdot\mathbf y|\le\|\mathbf x\|\|\mathbf y\|\).`,
  note: 'x·y is the signed length of the shadow of y on x, times ‖x‖. The two bars are equal only when x and y are parallel (θ = 0° or 180°).',
  f({ fig, ctl, out }) {
    const H = 250, s = svg(fig, 400, H + 46, 'Two vectors, the projection, and a bar comparison'); const P = plane(s, H);
    const cp = V.clip(s, 8, 6, 384, H - 12);
    const g = G(s), hg = G(s); const x = [1.8, 0.5], y = [0.8, 1.4];
    const hx = dot(hg, 0, 0, 7, 'fa ring'), hy = dot(hg, 0, 0, 7, 'fb ring');
    const lx = txt(hg, 0, 0, 'x', 'lbb'), ly = txt(hg, 0, 0, 'y', 'lbb');
    function draw() {
      clear(g); const { X, Y } = P, [a, b] = x, [c, d] = y;
      const dotp = a * c + b * d, nx = Math.hypot(a, b), ny = Math.hypot(c, d), k = nx ? dotp / (nx * nx) : 0;
      seg(g, X(-a * 3), Y(-b * 3), X(a * 3), Y(b * 3), 'gr').setAttribute('clip-path', cp);
      seg(g, X(c), Y(d), X(k * a), Y(k * b), 'ss dash');
      S('line', { x1: X(0), y1: Y(0), x2: X(k * a), y2: Y(k * b), class: 'sc w6', 'stroke-opacity': 0.55 }, g);
      V.arrow(g, X(0), Y(0), X(a), Y(b), 'sa'); V.arrow(g, X(0), Y(0), X(c), Y(d), 'sb');
      hx.setAttribute('cx', X(a)); hx.setAttribute('cy', Y(b)); hy.setAttribute('cx', X(c)); hy.setAttribute('cy', Y(d));
      lx.setAttribute('x', X(a) + 10); lx.setAttribute('y', Y(b) + 15); ly.setAttribute('x', X(c) + 10); ly.setAttribute('y', Y(d) - 6);
      const B = lin(0, 9, 70, 380), by = H + 14;
      txt(g, 8, by + 4, '|x·y|', 'lb', 'start'); rect(g, B(0), by - 5, B(Math.min(9, Math.abs(dotp))) - B(0), 10, 'fc');
      txt(g, 8, by + 24, '‖x‖‖y‖', 'lb', 'start'); rect(g, B(0), by + 15, B(Math.min(9, nx * ny)) - B(0), 10, 'f0 si w15');
      const th = Math.acos(clamp(nx && ny ? dotp / (nx * ny) : 1, -1, 1)) * 180 / Math.PI;
      out.innerHTML = `x·y = ${fmt(a, 2)}·${fmt(c, 2)} + ${fmt(b, 2)}·${fmt(d, 2)} = ${fmt(dotp, 3)}; ‖x‖‖y‖ = ${fmt(nx * ny, 3)}; θ = ${fmt(th, 1)}°. Cauchy–Schwarz: ${fmt(Math.abs(dotp), 3)} ≤ ${fmt(nx * ny, 3)}.`;
    }
    const mv = arr => (px, py) => { arr[0] = clamp(P.X.inv(px), -3.6, 3.6); arr[1] = clamp(P.Y.inv(py), -2.3, 2.3); draw(); };
    drag(s, hx, () => [P.X(x[0]), P.Y(x[1])], mv(x)); drag(s, hy, () => [P.X(y[0]), P.Y(y[1])], mv(y));
    hx.setAttribute('aria-label', 'vector x'); hy.setAttribute('aria-label', 'vector y');
    draw();
  } });

})();
