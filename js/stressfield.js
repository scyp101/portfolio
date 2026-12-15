// Stress-field background (D175 sample M, chosen by Kamil 2026-12-07; D176 refinements). Loaded by looks.js for ?look=m.
// One fixed canvas behind the content: isolines of a stress-like field. Fixed stress risers sit in the page (they scroll
// with it); the globe is one of them, so lines wrap round it; the pointer is a load point that turns lines red.
// Variants (?mv=, kept for the sample round, folded to one at merge):
//   a  as first shown (pointer snaps, every line the same)
//   b  refined: load point follows the pointer on a spring and loads harder when moved fast; a click sends an impact wave;
//      lines wrap the globe; every 5th line is a major line; idle drift on touch screens
//   c  b + banded FEA colour: near the load point the bands between lines fill with stepped tints, pale to signal red
//   b1 settle, b2 heading points, b3 project outline: tried in rounds 16 and 17 (D178, D179), removed in D181
// All colours come from CSS tokens (--sf-*), so dark mode changes colours and contrast only, never the motion.
// prefers-reduced-motion: one still frame, redrawn on scroll and resize only. Paused while the tab is hidden.
(() => {
  const root = document.documentElement;
  const A = false;   /* D221: variant b, the chosen field; the sample variants a, b0 and c are gone */
  // D179: random stress points move clear of text, images and the globe (b0 = round 15 placement, kept to compare)
  const CLEAR = true;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas'); cv.className = 'bgfx'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const g = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1, px = 0, py = 0, has = false, dirty = true;
  const size = () => { DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; dirty = true; };
  size(); addEventListener('resize', size);

  // ---- colour tokens (read again on theme change) ----
  let C = {};
  const rgb = (v, d) => (v || d).trim();
  function tokens() {
    const s = getComputedStyle(document.body);   // body, so a page (e.g. the red contact page) can override the tokens
    C = { line: rgb(s.getPropertyValue('--sf-line'), '12,13,16'), lineA: +s.getPropertyValue('--sf-line-a') || .085, majorA: +s.getPropertyValue('--sf-major-a') || .15,
      hot: rgb(s.getPropertyValue('--sf-hot'), '210,35,26'), hotA: +s.getPropertyValue('--sf-hot-a') || .5, mistA: +s.getPropertyValue('--sf-mist-a') || .075,
      bands: (s.getPropertyValue('--sf-bands') || '250,236,234 | 246,210,205 | 240,170,160 | 229,112,98 | 210,35,26').split('|').map((x) => x.trim()),
      bandA: +s.getPropertyValue('--sf-band-a') || .22 };
    /* D231 review only: ?sfboost=1 draws the lines 3x stronger so the variants are easy to compare; no effect without it */
    if (new URLSearchParams(location.search).get('sfboost')) { C.lineA = Math.min(1, C.lineA * 3); C.majorA = Math.min(1, C.majorA * 3); }
    dirty = true;
  }
  tokens(); addEventListener('themechange', () => requestAnimationFrame(tokens));

  // ---- pointer, spring-loaded load point, impacts ----
  let lx = 0, ly = 0, vx = 0, vy = 0, load = 0, loadT = 0, lastMove = 0, mvx = 0, mvy = 0;
  const hits = [];
  addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (!has) { lx = e.clientX; ly = e.clientY; }
    mvx = e.clientX - px; mvy = e.clientY - py; px = e.clientX; py = e.clientY; has = true; lastMove = now; dirty = true;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { has = false; dirty = true; });
  addEventListener('pointerdown', (e) => { if (!A && !REDUCE) { hits.push({ x: e.clientX, y: e.clientY + scrollY, t: performance.now() }); if (hits.length > 4) hits.shift(); } }, { passive: true });
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  // the globe (variant b) reports the hovered country; the load point moves onto it so the field bends to that country
  let pin = null; addEventListener('globe-hover', (e) => { pin = e.detail; dirty = true; });

  // ---- fixed stress risers in page coordinates, two per screen height, alternating sides ----
  const rnd = (s) => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
  // D179: page blocks the fixed stress points must not sit on (text, images, the globe), in page coordinates
  let blocks = [], media = [], placed = new Map();
  function measureBlocks() {
    if (!CLEAR) return;
    const sy = scrollY; blocks = [];
    document.querySelectorAll('h1, h2, h3, p, li, img, svg, video, canvas:not(.bgfx), figure, blockquote, table, dl, form, label, input, textarea, select, .big, .h7-word, .h7-globe, .panel6, .plist a, .art, .pill, .dot, .cover7, .img, .tl-item, .rv, .cut, .stamp')   /* D220: + big words (PORTFOLIO), figures, form parts */.forEach((e) => {
      if (e.closest('.look-sw')) return; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
      blocks.push([r.left, r.top + sy, r.right, r.bottom + sy]);
    });
    media = [];   /* D232: picture boxes (covers, figures, videos, vector figures) where no line is drawn */
    document.querySelectorAll('.img, video, .h7-globe').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && r.height) media.push([r.left, r.top + sy, r.right, r.bottom + sy]); });
    placed = new Map(); dirty = true;
  }
  const clearAt = (x, y, m) => { for (const b of blocks) if (x > b[0] - m && x < b[2] + m && y > b[1] - m && y < b[3] + m) return false; return x > m * .5 && x < W - m * .5; };
  if (CLEAR) { [200, 900, 2000, 4000].forEach((ms) => setTimeout(measureBlocks, ms)); addEventListener('resize', () => setTimeout(measureBlocks, 80)); document.fonts && document.fonts.ready.then(measureBlocks); }
  // D221: two points never sit close together (Kamil: "on the left side there are two of them very close to each other")
  const apart = (x, y, r) => { for (const h of placed.values()) if (h && Math.hypot(x - h[0], y - h[1]) < (r + h[2]) * 1.8 + 60) return false; return true; };
  function risers(sy) {
    const out = [], span = Math.max(H, 700), j0 = Math.floor((sy - span) / span), j1 = Math.ceil((sy + 2 * H) / span);
    for (let j = j0; j <= j1; j++) for (let k = 0; k < 2; k++) {
      const s = j * 2 + k, side = (s & 1) ? .82 : .12, r = 60 + 70 * rnd(s + 3);
      let x = W * (side + (rnd(s) - .5) * .16), y = j * span + span * (.25 + .5 * rnd(s + 9));
      if (CLEAR) {   // try the first spot, then up to 10 other random spots in the same screen band; drop it if none is clear
        if (!placed.has(s)) {
          let hit = null;
          for (let t = 0; t < 11 && !hit; t++) {
            const cx = t ? W * (.04 + .92 * rnd(s * 31 + t * 7.3)) : x, cy = t ? j * span + span * (.08 + .84 * rnd(s * 17 + t * 3.1)) : y;
            if (clearAt(cx, cy, r * .9) && apart(cx, cy, r)) hit = [cx, cy, r];   /* D220: wider clearance; D221: and well apart from the other points */
          }
          placed.set(s, hit);
        }
        const h = placed.get(s); if (!h) continue; x = h[0]; y = h[1];
      }
      out.push({ x, y: y - sy, r2: r * r, k: 1 });
    }
    if (!A) {   // the globe is a riser too: lines wrap round it
      const gl = document.querySelector('.h7-globe');
      if (gl) { const b = gl.getBoundingClientRect(); if (b.bottom > -200 && b.top < H + 200 && b.width) { const r = b.width * .46; out.push({ x: b.left + b.width / 2, y: b.top + b.height / 2, r2: r * r, k: .9 }); } }
    }
    return out;
  }

  // ---- marching squares; minor and major lines into separate paths ----
  function contours(f, step, cell, majorEvery) {
    const cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1, v = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) v[j * cols + i] = f(i * cell, j * cell);
    const minor = new Path2D(), major = new Path2D();
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const x = i * cell, y = j * cell;
      const a = v[j * cols + i], b = v[j * cols + i + 1], c = v[(j + 1) * cols + i + 1], d = v[(j + 1) * cols + i];
      const lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
      for (let k = Math.ceil(lo / step); k * step <= hi; k++) {
        const L = k * step, P = [], path = majorEvery && k % majorEvery === 0 ? major : minor;
        const e = (p, q, x1, y1, x2, y2) => { if ((p < L) !== (q < L)) { const s = (L - p) / (q - p); P.push(x1 + (x2 - x1) * s, y1 + (y2 - y1) * s); } };
        e(a, b, x, y, x + cell, y); e(b, c, x + cell, y, x + cell, y + cell); e(c, d, x + cell, y + cell, x, y + cell); e(d, a, x, y + cell, x, y);
        for (let n = 0; n + 3 < P.length; n += 4) { path.moveTo(P[n], P[n + 1]); path.lineTo(P[n + 2], P[n + 3]); }
      }
    }
    return { minor, major };
  }
  // stroke: base ink far away, hot red near the load point
  function inkNear(x, y, a, rad) {
    if (!has && A) return `rgba(${C.line},${a})`;
    const r = g.createRadialGradient(x, y, 0, x, y, rad);
    r.addColorStop(0, `rgba(${C.hot},${C.hotA * (a / C.lineA) * .9})`); r.addColorStop(.5, `rgba(${C.hot},${C.hotA * .4})`); r.addColorStop(1, `rgba(${C.line},${a})`);
    return r;
  }

  const STEP = .14, LOADR2 = 14000;
  /* D229 samples (Kamil: "is it possible to add more randomness to the lines themselves so not all of them are going from top
     right to bottom left"). ?sf=1..4 picks a base field; no ?sf = the current straight slope. Variants use page coordinates,
     so their lines travel with the page as it scrolls. Risers, the globe and the pointer load work the same in all of them. */
  /* D232 (Kamil, review-d231): topographic chosen ("make sure the topographic is random and totally different for all pages").
     Default is now 4. Each page seeds its own wave directions, wavelengths and phases from its address, so no two pages share a
     map but a page looks the same on every visit. ?sf=0..3 still shows the earlier samples for comparison. */
  const SFQ = new URLSearchParams(location.search).get('sf'), SF = SFQ == null ? 4 : +SFQ;
  let seed = 7; for (const ch of location.pathname.replace(/index\.html$/, '')) seed = (seed * 31 + ch.charCodeAt(0)) % 1000003;
  const sr = (n) => rnd(seed * .013 + n * 1.618);
  const TOPO = [[.3, .0042], [.26, .0039], [.2, .005], [.12, .0094]].map(([a, k], i) => { const th = sr(i * 3 + 1) * Math.PI * 2, kk = k * (.8 + .4 * sr(i * 3 + 2));
    return [a * (.85 + .3 * sr(i * 3 + 3)), kk * Math.cos(th), kk * Math.sin(th), sr(i + 20) * Math.PI * 2]; });
  const wv = (x, y, a, kx, ky, ph) => a * Math.sin(kx * x + ky * y + ph);
  function base(x, y, sy) {
    const Y = y + sy;
    if (SF === 1) return .002 * x + .0011 * y + wv(x, Y, .22, .0052, .0021, .7) + wv(x, Y, .16, -.0019, .0047, 2.1);   // gentle meander
    if (SF === 2) return .0012 * x + .0007 * Y + wv(x, Y, .24, .0046, .0024, .4) + wv(x, Y, .18, -.0031, .0041, 1.9) + wv(x, Y, .12, .0016, -.0058, 4);   // strong meander
    if (SF === 3) {   // far loads off the page edges, alternating sides: lines arc round them, a different direction each screen
      const span = Math.max(H, 700) * 1.6, j0 = Math.floor(Y / span); let v = 0;
      for (let j = j0 - 1; j <= j0 + 2; j++) { const left = j & 1, cx = left ? -.45 * W : 1.45 * W, cy = (j + .5) * span, dx = x - cx, dy = Y - cy; v += (left ? 1 : -1) * 1.15 * Math.log(dx * dx + dy * dy); }
      return v;
    }
    if (SF === 4) { let v = 0; for (const [a, kx, ky, ph] of TOPO) v += wv(x, Y, a, kx, ky, ph); return v; }   // topographic, seeded per page
    return .002 * x + .0011 * y;
  }
  function frame(now) {
    // spring the load point toward the pointer (variant a snaps); idle drift with no pointer
    let tx = pin ? pin.x : px, ty = pin ? pin.y : py;
    if (!has) { tx = W * (.55 + .3 * Math.sin(now / 9000)); ty = H * (.45 + .15 * Math.sin(now / 6300)); }
    if (A || REDUCE) { lx = tx; ly = ty; }
    else { vx = (vx + (tx - lx) * .06) * .8; vy = (vy + (ty - ly) * .06) * .8; lx += vx; ly += vy; }
    const sp = Math.hypot(vx, vy);
    loadT = A ? 1 : 1 + Math.min(.8, sp * .03);
    load += (loadT - load) * .08;
    const moving = sp > .05 || Math.abs(loadT - load) > .01 || hits.length;
    if (!document.hidden && (dirty || (!REDUCE && (moving || !has)))) { dirty = false; draw(now); }
    for (let i = hits.length - 1; i >= 0; i--) if (now - hits[i].t > 2400) hits.splice(i, 1);
    if (!REDUCE) requestAnimationFrame(frame);
  }
  if (REDUCE) ['scroll', 'resize', 'pointermove', 'themechange'].forEach((e) => addEventListener(e, () => requestAnimationFrame(frame), { passive: true }));

  function draw(now) {
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
    const sy = scrollY, rs = risers(sy), showLoad = has || !A;
    const br = REDUCE ? 1 : 1 + .04 * Math.sin(now / 2600);
    const hs = hits.map((h) => ({ x: h.x, y: h.y - sy, age: now - h.t }));
    const f = (x, y) => {
      let s = base(x, y, sy);
      for (const r of rs) { const dx = x - r.x, dy = y - r.y; s += br * r.k * r.r2 / (dx * dx + dy * dy + r.r2); }
      if (showLoad) { const dx = x - lx, dy = y - ly; s += 1.3 * load * LOADR2 / (dx * dx + dy * dy + LOADR2); }
      for (const h of hs) { const d = Math.hypot(x - h.x, y - h.y), front = h.age * .45; s += 1.1 * Math.exp(-((d - front) ** 2) / 2600) * Math.exp(-h.age / 900); }
      return s;
    };
    // mist follows the pointer itself, not the lagging load point
    if (has) { const m = g.createRadialGradient(px, py, 0, px, py, 560); m.addColorStop(0, `rgba(${C.hot},${C.mistA})`); m.addColorStop(.65, `rgba(${C.hot},0)`); g.fillStyle = m; g.fillRect(0, 0, W, H); }
    const cell = 12;
    const P = contours(f, STEP, cell, A ? 0 : 5);
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.lineWidth = 1; g.strokeStyle = inkNear(lx, ly, C.lineA, 280); g.stroke(P.minor);
    if (!A) { g.lineWidth = 1.35; g.strokeStyle = inkNear(lx, ly, C.majorA, 300); g.stroke(P.major); }
    g.globalAlpha = 1;
    // D232 (Kamil: "make sure the ripples or the animation is not creating a hindrance for any images or text"): erase the lines
    // under every picture box, soft edged; text already keeps the stress points and load rings clear (measureBlocks)
    if (media.length) {
      g.save(); g.globalCompositeOperation = 'destination-out'; g.shadowColor = '#000'; g.shadowBlur = 28;
      for (const m of media) { const y0 = m[1] - sy, y1 = m[3] - sy; if (y1 < -40 || y0 > H + 40) continue; g.fillRect(m[0] + 6, y0 + 6, m[2] - m[0] - 12, y1 - y0 - 12); }
      g.restore();
    }
  }

  requestAnimationFrame(frame);
})();
