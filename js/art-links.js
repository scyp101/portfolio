/* AI page connectors (D181). Every arrow on the 3 charts is one solid SVG path measured from the real boxes, so a line
   always runs edge to edge, its head sits on the box it points at, and the moving data (a comet: a short bright head with
   a fading tail) travels exactly on the line. Comets run in the order the work flows, then pause; the arrowhead ticks as
   one lands. Rebuilt on resize. No motion under prefers-reduced-motion (lines and heads stay). */
(() => {
  const NS = 'http://www.w3.org/2000/svg', GAP = 3, HEAD = 9;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = (el, o) => { const r = el.getBoundingClientRect(), k = o.k || 1; return { l: (r.left - o.left) / k, t: (r.top - o.top) / k, r: (r.right - o.left) / k, b: (r.bottom - o.top) / k, w: r.width / k, h: r.height / k, cx: (r.left - o.left + r.width / 2) / k, cy: (r.top - o.top + r.height / 2) / k }; };   /* D229: o.k = scale of a chart drawn smaller (the home card) */
  const shown = (el) => el && el.getClientRects().length && getComputedStyle(el).display !== 'none';
  // polyline with rounded corners
  function pathD(p, rad = 10) {
    p = p.filter((q, i) => !i || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > .5);   // no zero-length segments
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 1; i < p.length; i++) {
      if (i < p.length - 1) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], [x2, y2] = p[i + 1];
        const l1 = Math.hypot(x1 - x0, y1 - y0), l2 = Math.hypot(x2 - x1, y2 - y1), r = Math.min(rad, l1 / 2, l2 / 2);
        const a = [x1 - (x1 - x0) / l1 * r, y1 - (y1 - y0) / l1 * r], b = [x1 + (x2 - x1) / l2 * r, y1 + (y2 - y1) / l2 * r];
        d += ` L${a[0]} ${a[1]} Q${x1} ${y1} ${b[0]} ${b[1]}`;
      } else d += ` L${p[i][0]} ${p[i][1]}`;
    }
    return d;
  }
  function make(svg, tag, attrs) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.append(e); return e; }
  // one connector: line ending at the arrow's base, a filled head, and a comet on the same path
  function link(svg, pts, slot, T, head = true) {
    const n = pts.length, [x1, y1] = pts[n - 1], [x0, y0] = pts[n - 2], L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    const line = head ? [...pts.slice(0, -1), [x1 - ux * (HEAD - 1), y1 - uy * (HEAD - 1)]] : pts;
    const d = pathD(line);
    make(svg, 'path', { d, class: 'ln' });
    let hd = null;
    if (head) { const px = -uy, py = ux, bx = x1 - ux * HEAD, by = y1 - uy * HEAD; hd = make(svg, 'path', { d: `M${x1} ${y1} L${bx + px * 4.5} ${by + py * 4.5} L${bx - px * 4.5} ${by - py * 4.5} Z`, class: 'hd' }); }
    if (REDUCE || slot == null) return;
    const full = pathD(pts), probe = make(svg, 'path', { d: full, class: 'probe' }), len = probe.getTotalLength(); probe.remove();
    const a = slot * T.step / T.cyc, b = (slot * T.step + T.travel) / T.cyc, c = Math.min(.999, b + .07);
    // tail first, head last; all fronts arrive together
    [[54, .16, 2.5], [28, .4, 2.5], [11, 1, 3]].forEach(([dl, op, w]) => {
      const cm = make(svg, 'path', { d: full, class: 'cm', 'stroke-width': w, 'stroke-dasharray': `${dl} ${len + 200}`, 'stroke-dashoffset': dl, opacity: 0 });
      cm.style.opacity = op;
      cm.animate([
        { offset: 0, strokeDashoffset: dl, opacity: 0 },
        { offset: a, strokeDashoffset: dl, opacity: 0, easing: 'cubic-bezier(.5,0,.25,1)' },
        { offset: Math.min(b, a + .001), strokeDashoffset: dl, opacity: op },
        { offset: b, strokeDashoffset: dl - len, opacity: op },
        { offset: c, strokeDashoffset: dl - len, opacity: 0 },
        { offset: 1, strokeDashoffset: dl - len, opacity: 0 },
      ], { duration: T.cyc * 1000, iterations: Infinity, delay: 0 });
    });
    if (hd) hd.animate([{ offset: 0, transform: 'scale(1)' }, { offset: b, transform: 'scale(1)' }, { offset: Math.min(.999, b + .025), transform: 'scale(1.45)' }, { offset: Math.min(.999, b + .08), transform: 'scale(1)' }, { offset: 1, transform: 'scale(1)' }], { duration: T.cyc * 1000, iterations: Infinity });
  }
  function overlay(fig) {
    const fr = fig.querySelector('.fr'); let svg = fr.querySelector(':scope > svg.links');
    if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'links'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false'); fr.append(svg); }
    svg.replaceChildren(); const R = fr.getBoundingClientRect(), k = (fr.offsetWidth && R.width / fr.offsetWidth) || 1, o = { left: R.left, top: R.top, width: R.width / k, height: R.height / k, k }; svg.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`); svg.setAttribute('width', o.width); svg.setAttribute('height', o.height);
    fig.classList.add('linked'); return [svg, o];
  }
  // between two boxes along a line through a track element (labels stay in the HTML)
  function along(tr, cand, o) {
    const t = box(tr, o), hz = t.w >= t.h, bs = cand.map((e) => box(e, o));
    if (hz) {
      const y = t.cy, on = bs.filter((q) => q.t < y && q.b > y);
      const L = on.filter((q) => q.r <= t.l + 8).sort((p, q) => q.r - p.r)[0], R = on.filter((q) => q.l >= t.r - 8).sort((p, q) => p.l - q.l)[0];
      return [[(L ? L.r : t.l) + GAP, y], [(R ? R.l : t.r) - GAP, y]];
    }
    const x = t.cx, on = bs.filter((q) => q.l < x && q.r > x);
    const U = on.filter((q) => q.b <= t.t + 8).sort((p, q) => q.b - p.b)[0], D = on.filter((q) => q.t >= t.b - 8).sort((p, q) => p.t - q.t)[0];
    return [[x, (U ? U.b : t.t) + GAP], [x, (D ? D.t : t.b) - GAP]];
  }

  function workflow(fig) {   // chart 1
    const [svg, o] = overlay(fig), g = fig.querySelector('.g'), T = { step: .9, travel: .8, cyc: 5.4 };
    const vault = g.querySelector('.vault'), nodes = [vault, ...g.querySelectorAll('.n')];
    const cin = g.querySelector('.cin');
    if (shown(cin)) {   // two inputs merge into one arrow into the vault
      const v = box(vault, o), mx = box(cin, o).cx;
      ['.s1', '.s2'].forEach((s, i) => { const n = box(g.querySelector(s), o); link(svg, [[n.r + GAP, n.cy], [mx, n.cy], [mx, v.cy], [v.l - GAP, v.cy]], 0, T, i === 0); });
    }
    const order = [['.m1', 0], ['.rw .ar:nth-child(1)', 1], ['.rw .ar:nth-child(2)', 2], ['.ao2', 3], ['.m2', 3], ['.lp .ar', 4]];
    for (const [sel, slot] of order) g.querySelectorAll(sel).forEach((ar) => {
      if (!shown(ar)) return; const tr = ar.querySelector('.tr'); if (!tr) return;
      const tb = box(tr, o);
      if (sel === '.lp .ar' && tb.h > tb.w) {   // stacked layout: a real loop from Outputs, up the right edge, back into the vault
        const ou = box(g.querySelector('.ou'), o), v = box(vault, o), xr = Math.min(o.width - 8, Math.max(ou.r, v.r) + 16);
        link(svg, [[ou.cx, ou.b + GAP], [ou.cx, tb.cy], [xr, tb.cy], [xr, v.cy], [v.r + GAP, v.cy]], slot, T); return;
      }
      let [p, q] = along(tr, nodes, o); if (ar.classList.contains('rev')) [p, q] = [q, p];
      link(svg, [p, q], slot, T);
    });
  }
  function rail(fig) {   // chart 2: capture -> work -> ship -> distill
    const st = [...fig.querySelectorAll('.rail .st')]; if (st.length < 2) return;
    const [svg, o] = overlay(fig), T = { step: 1, travel: .85, cyc: 4.4 };
    const m = st.map((s) => { const b = box(s, o); return [b.l + 7, b.t + 7]; }), hz = Math.abs(m[1][1] - m[0][1]) < 4;
    st.forEach((s, i) => { make(svg, 'circle', { cx: m[i][0], cy: m[i][1], r: 6, class: 'mk' }); make(svg, 'circle', { cx: m[i][0], cy: m[i][1], r: 2.2, class: 'mkd' }); });
    for (let i = 0; i < m.length - 1; i++) {
      const p = hz ? [m[i][0] + 6 + GAP + 2, m[i][1]] : [m[i][0], m[i][1] + 6 + GAP + 2], q = hz ? [m[i + 1][0] - 6 - GAP, m[i + 1][1]] : [m[i + 1][0], m[i + 1][1] - 6 - GAP];
      link(svg, [p, q], i, T);
    }
  }
  function agents(fig) {   // chart 3: one coordinator fans out to the specialist workers
    const co = fig.querySelector('.ma .coord'), ws = [...fig.querySelectorAll('.ma .w')]; if (!co || !ws.length) return;
    const [svg, o] = overlay(fig), T = { step: 0, travel: 1.1, cyc: 3.4 }, c = box(co, o), wb = ws.map((w) => box(w, o));
    const oneRow = wb.every((w) => Math.abs(w.t - wb[0].t) < 4);
    if (oneRow) {
      const bus = c.b + (wb[0].t - c.b) / 2;
      wb.forEach((w, i) => link(svg, Math.abs(w.cx - c.cx) < 2 ? [[c.cx, c.b + GAP], [w.cx, w.t - GAP]] : [[c.cx, c.b + GAP], [c.cx, bus], [w.cx, bus], [w.cx, w.t - GAP]], 0, T));
    } else {   // two columns: a trunk down the gap, short branches into each worker's inner side
      const xs = [...new Set(wb.map((w) => Math.round(w.l)))].sort((p, q) => p - q), colL = wb.filter((w) => Math.round(w.l) === xs[0]);
      const tx = (colL[0].r + wb.find((w) => Math.round(w.l) !== xs[0]).l) / 2;
      wb.forEach((w) => { const left = Math.round(w.l) === xs[0]; link(svg, [[c.cx, c.b + GAP], [c.cx, c.b + (wb[0].t - c.b) / 2], [tx, c.b + (wb[0].t - c.b) / 2], [tx, w.cy], [left ? w.r + GAP : w.l - GAP, w.cy]], 0, T); });
    }
  }
  function build() {
    document.querySelectorAll('figure.art').forEach((fig) => {
      if (fig.querySelector('.g .vault')) workflow(fig); else if (fig.querySelector('.rail')) rail(fig); else if (fig.querySelector('.ma')) agents(fig);
    });
  }
  let t = 0; const later = () => { clearTimeout(t); t = setTimeout(build, 120); };
  window.ArtLinks = { build: later };   /* D229: the home card redraws the chart on hover, then asks for the lines again */
  const start = () => { build(); addEventListener('resize', later); document.fonts && document.fonts.ready.then(later); setTimeout(later, 900); };
  if (document.readyState === 'complete') setTimeout(start, 50); else addEventListener('load', () => setTimeout(start, 50));
})();
