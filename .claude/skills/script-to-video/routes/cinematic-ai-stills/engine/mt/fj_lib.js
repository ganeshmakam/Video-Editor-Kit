// GGM · Same Fruit. Different Effect. — 58.5 s vertical, kinetic type where the type becomes the object.
// One orange followed all the way: split → fiber net → juicer strips the net → several fruits in one glass → sugar
// reaches a muscle cell slowly vs in a rush → reassurance checklist → a hand picks the whole fruit → GGM end card.
// Film time t; VO starts at 0.3 s (word times listed in the brief / audio/words_raw.json). Deterministic.
(() => {
const W = 1080, H = 1920;
const { clamp, lerp, rng } = U;
const seg = MO.seg;
const glow = TOON.glow, circ = TOON.circle, ell = TOON.ellipse;
const F = window.FJ = {};

// ---------- palette (client: clean teal, white, soft coral) ----------
const C = {
  teal: '#0F8B8D', tealD: '#0A6668', tealL: '#5FC2C0', tealXL: '#D5EFEE',
  white: '#FFFFFF', paper: '#F4FAF9', coral: '#F28C7A', coralD: '#D86A57', coralL: '#F9C3B8',
  orange: '#F6A13A', orangeD: '#DE7B1E', orangeL: '#FFD08A', ink: '#24343A', inkL: '#5D7176',
  skin: '#B97A4E', skinD: '#98603A', leaf: '#2E9E7B', sugar: '#F6A13A',
};
const FONT = (s, w = 800) => `${s}px "Poppins-${w}"`;

// ---------- 2.5D type ----------
// extruded word: side layers offset down-right, face on top
const extrude = (c, str, x, y, size, face, side, depth = Math.round(size * 0.06)) => {
  c.font = FONT(size); c.textBaseline = 'alphabetic';
  c.fillStyle = side; for (let i = depth; i >= 1; i--) c.fillText(str, x + i * 0.55, y + i * 0.8);
  c.fillStyle = face; c.fillText(str, x, y);
};
// fit a size so the string is at most maxW wide
const fit = (c, str, size, maxW = 860) => { c.font = FONT(size); const w = c.measureText(str).width; return w > maxW ? size * maxW / w : size; };
// letters slam in one by one (scale 1.7→1, spring), centred on cx; opts.dx(i) offsets per letter, opts.k(i) extra scale
F.slam = (c, str, cx, y, size, t, t0, { face = C.ink, side = 'rgba(36,52,58,.22)', stagger = 0.045, maxW = 860, dx = null, dy = null, alpha = 1, out = 1e9, af = null } = {}) => {
  size = fit(c, str, size, maxW); c.font = FONT(size);
  const ws = [...str].map(ch => c.measureText(ch).width), tw = ws.reduce((a, b) => a + b, 0);
  let x = cx - tw / 2; const fo = 1 - seg(t, out, out + 0.25);
  [...str].forEach((ch, i) => { const k = t - t0 - i * stagger; const w = ws[i]; if (k > 0 && ch !== ' ') {
      const sp = MO.springHz(k, 2.2, 10), s = 1 + 0.7 * (1 - Math.min(1, sp)) * (sp < 1 ? 1 : 0) + (sp > 1 ? -(sp - 1) * 0.6 : 0);
      c.save(); c.globalAlpha = alpha * fo * clamp(k / 0.06) * (af ? af(i) : 1); c.translate(x + w / 2 + (dx ? dx(i) : 0), y - size * 0.35 + (dy ? dy(i) : 0)); c.scale(s, s);
      extrude(c, ch, -w / 2, size * 0.35, size, face, side); c.restore(); }
    x += w; });
  return { size, tw };
};
// a line rises out of a slot (mask), centred
F.rise = (c, str, cx, y, size, t, t0, { face = C.ink, side = null, w = 800, maxW = 860, alpha = 1, out = 1e9 } = {}) => {
  const k = MO.expoOut(seg(t, t0, t0 + 0.35)); if (k <= 0) return;
  c.font = FONT(size, w); let tw = c.measureText(str).width; if (tw > maxW) { size *= maxW / tw; c.font = FONT(size, w); tw = maxW; }
  c.save(); c.globalAlpha = alpha * (1 - seg(t, out, out + 0.25)); c.beginPath(); c.rect(cx - tw / 2 - 30, y - size * 1.05, tw + 60, size * 1.4); c.clip();
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; const yy = y + (1 - k) * size * 1.3;
  if (side) { c.fillStyle = side; for (let i = 4; i >= 1; i--) c.fillText(str, cx - tw / 2 + i * 0.6, yy + i * 0.8); }
  c.fillStyle = face; c.fillText(str, cx - tw / 2, yy); c.restore();
};
// small Hindi / English label in a pill (text always fits: the pill is sized from the measured text)
F.pill = (c, str, x, y, t, t0, { size = 48, bg = C.white, fg = C.teal, w = 700, out = 1e9 } = {}) => {
  const q = seg(t, t0, t0 + 0.32); if (q <= 0) return; const e = MO.backOut(q, 2.2), fo = 1 - seg(t, out, out + 0.2);
  c.save(); c.font = FONT(size, w); const tw = c.measureText(str).width, pw = tw + size * 1.3, ph = size * 1.75;
  c.globalAlpha = fo; c.translate(x, y); c.scale(e, e);
  c.fillStyle = 'rgba(36,52,58,.16)'; c.beginPath(); c.roundRect(-pw / 2 + 5, -ph / 2 + 9, pw, ph, ph / 2); c.fill();
  c.fillStyle = bg; c.beginPath(); c.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); c.fill();
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, 0, size * 0.08); c.restore();
};

// ---------- backgrounds: each chapter is a colour; entering a chapter floods it from the focal object ----------
const dots = (c, col, a) => { c.fillStyle = col; c.globalAlpha = a; for (let y = 32; y < H; y += 64) for (let x = 32; x < W; x += 64) { c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1; };
const BG = { paper: [C.paper, C.teal, 0.09], teal: [C.teal, C.white, 0.08], coral: [C.coral, C.white, 0.1] };
const bg = (c, name) => { const [b, d, a] = BG[name]; c.fillStyle = b; c.fillRect(0, 0, W, H); dots(c, d, a); };
const flood = (c, from, to, t, t0, cx, cy) => { const q = MO.cubicInOut(seg(t, t0, t0 + 0.55)); if (q >= 1) { bg(c, to); return; } bg(c, from); if (q <= 0) return;
  c.save(); c.beginPath(); c.arc(cx, cy, 2300 * q, 0, Math.PI * 2); c.clip(); bg(c, to); c.restore(); };

// ---------- 2.5D objects ----------
const shadow = (c, x, y, rx, ry, a = 0.18) => { const g = c.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, `rgba(36,52,58,${a})`); g.addColorStop(1, 'rgba(36,52,58,0)'); c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y); c.fillStyle = g; c.beginPath(); c.arc(x, y, rx, 0, Math.PI * 2); c.fill(); c.restore(); };
const PORES = (() => { const r = rng(3), o = []; for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.9; o.push([Math.cos(a) * d, Math.sin(a) * d]); } return o; })();
F.orange = (c, x, y, r, { rot = 0, sq = 0, sh = true, alpha = 1 } = {}) => {
  if (r <= 1 || alpha <= 0) return;
  c.save(); c.globalAlpha *= alpha;
  if (sh) shadow(c, x + r * 0.12, y + r * 0.98, r * 1.0, r * 0.22);
  c.translate(x, y); c.rotate(rot); c.scale(1 + sq, 1 - sq);
  const g = c.createRadialGradient(-r * 0.35, -r * 0.42, r * 0.05, 0, 0, r * 1.05);
  g.addColorStop(0, C.orangeL); g.addColorStop(0.45, C.orange); g.addColorStop(1, C.orangeD);
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(160,80,10,.13)'; for (const [a, b] of PORES) { c.beginPath(); c.arc(a * r, b * r, r * 0.018, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-r * 0.38, -r * 0.45, r * 0.26, r * 0.12, -0.6, 0, Math.PI * 2); c.fill();
  // stem + leaf
  c.fillStyle = '#7A5230'; c.beginPath(); c.ellipse(0, -r * 0.97, r * 0.07, r * 0.05, 0, 0, Math.PI * 2); c.fill();
  c.save(); c.translate(r * 0.05, -r * 0.98); c.rotate(-0.5); const lg = c.createLinearGradient(0, 0, r * 0.5, 0); lg.addColorStop(0, C.leaf); lg.addColorStop(1, '#5CC29B');
  c.fillStyle = lg; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.25, -r * 0.22, r * 0.5, 0); c.quadraticCurveTo(r * 0.25, r * 0.16, 0, 0); c.fill(); c.restore();
  c.restore();
};
// cut face of an orange: rind, pith, segments whose white membranes are the fiber
const SACS = (() => { const r = rng(4), o = []; for (let i = 0; i < 160; i++) o.push({ a: r() * Math.PI * 2, d: 0.2 + r() * 0.72, l: 0.05 + r() * 0.05, w: r() }); return o; })();
F.orangeHalf = (c, x, y, r, { sq = 0, tilt = 0.3 } = {}) => {
  c.save(); c.translate(x, y);
  c.save(); c.scale(1, tilt); F.orangeCut(c, 0, 0, r, { sh: false }); c.restore();          // the cut face
  const h = r * 0.88 * (1 - sq), w = r * (1 + sq * 0.25);
  const g = c.createRadialGradient(-w * 0.35, -h * 0.6, r * 0.05, 0, -h * 0.2, r * 1.1); g.addColorStop(0, C.orangeL); g.addColorStop(0.45, C.orange); g.addColorStop(1, C.orangeD);
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, w, h, 0, Math.PI, 0); c.ellipse(0, 0, w, r * tilt, 0, 0, Math.PI, true); c.closePath(); c.fill();
  c.fillStyle = 'rgba(160,80,10,.13)'; for (const [a, b] of PORES) { if (b > 0) continue; c.beginPath(); c.arc(a * w, b * h, r * 0.018, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-w * 0.4, -h * 0.55, w * 0.22, h * 0.1, -0.5, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#FFF4E2'; c.lineWidth = r * 0.06; c.beginPath(); c.ellipse(0, 0, w * 0.97, r * tilt * 0.95, 0, 0, Math.PI); c.stroke();   // white pith rim
  c.restore();
};
F.orangeCut = (c, x, y, r, { fiberGlow = 0, sh = true } = {}) => {
  if (sh) shadow(c, x + r * 0.1, y + r * 0.95, r, r * 0.2);
  c.save(); c.translate(x, y);
  const rg = c.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r); rg.addColorStop(0, C.orangeL); rg.addColorStop(1, C.orangeD);
  c.fillStyle = rg; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#FFF4E2'; c.beginPath(); c.arc(0, 0, r * 0.9, 0, Math.PI * 2); c.fill();
  const N = 10;
  for (let i = 0; i < N; i++) { const a0 = i * Math.PI * 2 / N + 0.03, a1 = (i + 1) * Math.PI * 2 / N - 0.03;
    const g = c.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 0.84); g.addColorStop(0, '#FFD79A'); g.addColorStop(1, '#F7A947');
    c.fillStyle = g; c.beginPath(); c.moveTo(Math.cos((a0 + a1) / 2) * r * 0.1, Math.sin((a0 + a1) / 2) * r * 0.1); c.arc(0, 0, r * 0.83, a0, a1); c.closePath(); c.fill(); }
  c.fillStyle = 'rgba(255,240,200,.55)'; for (const s of SACS) { c.save(); c.rotate(s.a); c.beginPath(); c.ellipse(s.d * r * 0.83, 0, s.l * r, s.l * r * 0.32, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
  // membranes (fiber) — glow teal when we point at them
  c.strokeStyle = fiberGlow > 0 ? lerpHex('#FFF4E2', C.tealL, fiberGlow) : '#FFF4E2'; c.lineWidth = r * 0.03; c.lineCap = 'round';
  for (let i = 0; i < N; i++) { const a = i * Math.PI * 2 / N; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.08, Math.sin(a) * r * 0.08); c.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); c.stroke(); }
  if (fiberGlow > 0) { c.globalAlpha = fiberGlow * 0.5; glow(c, 0, 0, r * 1.1, C.tealL, 0.35); c.globalAlpha = 1; }
  c.fillStyle = '#FFF4E2'; c.beginPath(); c.arc(0, 0, r * 0.1, 0, Math.PI * 2); c.fill();
  c.restore();
};
const lerpHex = (a, b, k) => { const A = PAINT.hex(a), B = PAINT.hex(b); return PAINT.rgb([0, 1, 2].map(i => A[i] + (B[i] - A[i]) * k), 1); };
// juice glass: level 0..1
F.glass = (c, x, y, w, h, level, { alpha = 1 } = {}) => {
  c.save(); c.globalAlpha *= alpha; shadow(c, x + 10, y + h / 2 + 8, w * 0.7, w * 0.12);
  const top = y - h / 2, bot = y + h / 2, bw = w * 0.8;
  const body = new Path2D(); body.moveTo(x - w / 2, top); body.lineTo(x + w / 2, top); body.lineTo(x + bw / 2, bot - 18); body.quadraticCurveTo(x + bw / 2, bot, x + bw / 2 - 18, bot); body.lineTo(x - bw / 2 + 18, bot); body.quadraticCurveTo(x - bw / 2, bot, x - bw / 2, bot - 18); body.closePath();
  c.fillStyle = 'rgba(255,255,255,.62)'; c.fill(body);
  if (level > 0) { c.save(); c.clip(body); const ly = bot - level * (h - 26);
    const g = c.createLinearGradient(0, ly, 0, bot); g.addColorStop(0, '#FFC06A'); g.addColorStop(1, '#F08A1C'); c.fillStyle = g; c.fillRect(x - w, ly, w * 2, bot - ly);
    const lw = lerp(bw, w, (ly - bot) / (top - bot)); c.fillStyle = '#FFD596'; c.beginPath(); c.ellipse(x, ly, lw / 2, lw * 0.07, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
  c.strokeStyle = 'rgba(15,139,141,.35)'; c.lineWidth = 5; c.stroke(body);
  c.strokeStyle = 'rgba(15,139,141,.45)'; c.beginPath(); c.ellipse(x, top, w / 2, w * 0.07, 0, 0, Math.PI * 2); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.roundRect(x - w * 0.36, top + 30, w * 0.07, h * 0.62, w * 0.035); c.fill();
  c.restore();
};
// sugar dot (glucose, illustrative)
F.sugar = (c, x, y, r, a = 1) => { if (a <= 0 || r <= 0) return; c.save(); c.globalAlpha *= a; const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); g.addColorStop(0, '#FFE2A8'); g.addColorStop(1, C.orangeD); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.restore(); };
// fiber net: strands between nodes on a sphere outline (k = how much is woven)
const NET = (() => { const r = rng(8), n = [], S = 0.3; for (let row = -4; row <= 4; row++) for (let col = -4; col <= 4; col++) { const x = (col + (row % 2 ? 0.5 : 0)) * S, y = row * S * 0.87; if (Math.hypot(x, y) > 0.98) continue; n.push([x + (r() - 0.5) * 0.08, y + (r() - 0.5) * 0.08]); }
  const e = []; for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) { const d = Math.hypot(n[i][0] - n[j][0], n[i][1] - n[j][1]); if (d < S * 1.25) e.push([i, j, r()]); } return { n, e }; })();
F.net = (c, x, y, R, k, { col = C.white, lw = 7, wob = 0, t = 0 } = {}) => {
  c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
  for (const [i, j, ph] of NET.e) { const q = clamp(k * 1.6 - ph * 0.6); if (q <= 0) continue; const a = NET.n[i], b = NET.n[j];
    const ax = x + a[0] * R, ay = y + a[1] * R, bx = x + b[0] * R, by = y + b[1] * R, mx = (ax + bx) / 2 + Math.sin(t * 2 + ph * 6) * wob, my = (ay + by) / 2 + Math.cos(t * 2 + ph * 6) * wob;
    c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx, my, lerp(ax, bx, q), lerp(ay, by, q)); c.stroke(); }
  c.restore(); };

// points sampled inside a word's letterforms (offsets from the word centre), sorted left to right
const TPC = {};
F.textPoints = (str, size) => { const key = str + size; if (TPC[key]) return TPC[key];
  const cv = document.createElement('canvas'); cv.width = 1100; cv.height = Math.ceil(size * 1.4); const g = cv.getContext('2d');
  g.font = FONT(size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(str, 550, cv.height / 2);
  const d = g.getImageData(0, 0, cv.width, cv.height).data, o = [];
  for (let y = 0; y < cv.height; y += 9) for (let x = 0; x < cv.width; x += 9) if (d[(y * cv.width + x) * 4 + 3] > 140) o.push([x - 550, y - cv.height / 2]);
  o.sort((a, b) => a[0] - b[0]); return (TPC[key] = o); };
// the net grows out of a word: node i starts at a point inside the letters and travels to its place in the mesh
const NODE_ORDER = () => NET.n.map((p, i) => i).sort((a, b) => NET.n[a][0] - NET.n[b][0]);
F.netFromWord = (c, str, size, wx, wy, cx, cy, R, k, { col = C.white, lw = 8, t = 0 } = {}) => {
  const pts = F.textPoints(str, size), ord = NODE_ORDER(), P = [];
  ord.forEach((ni, r) => { const sp = pts[Math.floor(r * (pts.length - 1) / Math.max(1, ord.length - 1))], e = MO.cubicInOut(clamp(k * 1.25 - (r / ord.length) * 0.25));
    P[ni] = [lerp(wx + sp[0], cx + NET.n[ni][0] * R, e), lerp(wy + sp[1], cy + NET.n[ni][1] * R, e)]; });
  c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
  for (const [i, j, ph] of NET.e) { const a = P[i], b = P[j]; const mx = (a[0] + b[0]) / 2 + Math.sin(t * 2 + ph * 6) * 10 * k, my = (a[1] + b[1]) / 2 + Math.cos(t * 2 + ph * 6) * 10 * k;
    c.globalAlpha = clamp(k * 3); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(mx, my, b[0], b[1]); c.stroke(); }
  c.restore(); };

// ---------- SHOT 1 · 0–4.4 · FRUIT VS JUICE: the orange lands, the glass slides in beside it ----------
const OR = { x: 270, y: 1210, r: 175 }, GL = { x: 815, y: 1230, w: 230, h: 390 };
const vsBadge = (c, x, y, q) => { if (q <= 0) return; const e = MO.backOut(q, 2.2); c.save(); c.translate(x, y); c.scale(e, e);
  c.fillStyle = 'rgba(36,52,58,.18)'; c.beginPath(); c.arc(5, 8, 74, 0, Math.PI * 2); c.fill();
  c.fillStyle = C.coral; c.beginPath(); c.arc(0, 0, 74, 0, Math.PI * 2); c.fill();
  c.fillStyle = C.white; c.font = FONT(70); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VS', 0, 5); c.restore(); };
const fruitAndGlass = (c, t, tIn = -1) => {
  const q = tIn < 0 ? 1 : seg(t, 0, 0.55), y = lerp(560, OR.y, MO.cubicIn(q)), sq = tIn >= 0 && t > 0.55 ? MO.settle(t - 0.55, 0.16, 2.4, 6) : 0;
  F.orange(c, OR.x, y, OR.r, { sq, rot: Math.sin(t * 0.8) * 0.04 });
  const g = tIn < 0 ? 1 : MO.cubicOut(seg(t, 1.6, 2.15));
  F.glass(c, lerp(1300, GL.x, g), GL.y, GL.w, GL.h, 0.85);
};
SCENES['f1'] = { draw: (c, lt, t) => {
  bg(c, 'paper');
  fruitAndGlass(c, t, 0);
  F.slam(c, 'FRUIT', 540, 520, 200, t, 0.55, { face: C.teal, side: C.tealD, stagger: 0.04 });
  vsBadge(c, 540, 655, seg(t, 1.2, 1.5));
  F.slam(c, 'JUICE', 540, 880, 200, t, 1.74, { face: C.coral, side: C.coralD, stagger: 0.04 });
  F.pill(c, 'संतरा या जूस?', 540, 1560, t, 2.9, { size: 50 });
} };

// ---------- SHOT 2 · 4.4–9.8 · the same fruit and glass; "=" (looks the same) cracks into "≠" on "लेकिन" ----------
SCENES['f2'] = { draw: (c, lt, t) => {
  bg(c, 'paper');
  const cam = CAM.track({ x: 540, y: 1000, z: 1.06 }, [{ at: 6.6, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.4 }], t);
  CAM.with(c, cam, g => {
    fruitAndGlass(g, t);
    // equals sign between them on "देखने में शायद हां", then a coral slash turns it into "not equal"
    const eq = MO.backOut(seg(t, 4.82, 5.15), 2); if (eq > 0) { g.save(); g.translate(540, 1215); g.scale(eq, eq);
      const col = lerpHex(C.teal, C.coral, seg(t, 6.7, 6.95)); g.fillStyle = col;
      g.beginPath(); g.roundRect(-62, -34, 124, 24, 12); g.fill(); g.beginPath(); g.roundRect(-62, 10, 124, 24, 12); g.fill();
      const sl = MO.cubicOut(seg(t, 6.68, 6.95)); if (sl > 0) { g.strokeStyle = C.coral; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(34, -78); g.lineTo(lerp(34, -34, sl), lerp(-78, 78, sl)); g.stroke(); }
      g.restore(); }
  });
  F.slam(c, 'FRUIT VS JUICE', 540, 380, 96, t, -10, { face: C.inkL, side: 'rgba(36,52,58,.18)' });
  // DIFFERENT slams, then cracks apart down the middle like the fruit
  const cr = MO.backOut(seg(t, 7.1, 7.6), 1.4) * 8;
  F.slam(c, 'DIFFERENT', 540, 600, 180, t, 6.68, { face: C.coral, side: C.coralD, stagger: 0, maxW: 820, dx: i => (i < 4 ? -cr : cr), dy: i => (i < 4 ? -cr * 0.3 : cr * 0.3) });
  F.rise(c, 'EFFECT.', 540, 800, 180, t, 8.6, { face: C.teal, side: C.tealD });
  F.pill(c, 'WHOLE FRUIT', 300, 1520, t, 6.0, { size: 40 });
  F.pill(c, 'JUICE', 790, 1520, t, 6.3, { size: 40, fg: C.coralD });
} };

// ---------- SHOT 3 · 9.8–15.6 · teal: dive into the cut face; water, vitamins and fiber come out ----------
const DROPS = (() => { const r = rng(12), o = []; for (let i = 0; i < 9; i++) o.push({ a: r() * Math.PI * 2, d: 0.3 + r() * 0.5, ph: r() }); return o; })();
SCENES['f3'] = { draw: (c, lt, t) => {
  flood(c, 'paper', 'teal', t, 9.85, 300, 1180);
  const cam = CAM.track({ x: 540, y: 1060, z: 0.9 }, [{ at: 10.5, kind: 'punch', k: 0.3, x: 540, y: 1060 }], t);
  CAM.with(c, cam, g => {
    const flip = MO.cubicOut(seg(t, 10.0, 10.5));
    g.save(); g.translate(540, 1060); g.scale(lerp(0.2, 1, flip), 1); g.translate(-540, -1060);
    F.orangeCut(g, 540, 1060, 380, { fiberGlow: MO.sineInOut(seg(t, 13.6, 14.2)) }); g.restore();
    // water droplets rise on पानी
    for (const d of DROPS) { const q = seg(t, 12.3 + d.ph * 0.3, 13.3 + d.ph * 0.3); if (q <= 0) continue; const x = 540 + Math.cos(d.a) * d.d * 380, y0 = 1060 + Math.sin(d.a) * d.d * 380;
      const y = y0 - MO.cubicOut(q) * 120 - Math.sin(t * 2 + d.ph * 6) * 6; g.save(); g.globalAlpha = 0.9; g.fillStyle = '#E8FBFF'; g.beginPath(); g.moveTo(x, y - 30); g.bezierCurveTo(x + 20, y - 5, x + 18, y + 16, x, y + 16); g.bezierCurveTo(x - 18, y + 16, x - 20, y - 5, x, y - 30); g.fill(); g.restore(); }
    // vitamin C badges rise out of the segments on विटामिन
    for (let i = 0; i < 4; i++) { const q = MO.backOut(seg(t, 13.1 + i * 0.07, 13.45 + i * 0.07), 2); if (q <= 0) continue; const a = -2.4 + i * 1.25, x = 540 + Math.cos(a) * 250, y = 1060 + Math.sin(a) * 250 - MO.cubicOut(seg(t, 13.1, 14.0)) * 30;
      g.save(); g.translate(x, y); g.scale(q, q); g.fillStyle = 'rgba(36,52,58,.18)'; g.beginPath(); g.arc(4, 6, 40, 0, Math.PI * 2); g.fill(); g.fillStyle = C.coral; g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill();
      g.fillStyle = C.white; g.font = FONT(46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('C', 0, 3); g.restore(); }
  });
  F.rise(c, 'जब आप पूरा फल खाते हैं', 540, 330, 60, t, 10.0, { face: C.white, w: 700, out: 15.3 });
  F.pill(c, 'पानी', 235, 1590, t, 12.36, { size: 46, out: 15.3 });
  F.pill(c, 'विटामिन', 520, 1590, t, 13.12, { size: 46, fg: C.coralD, out: 15.3 });
  F.pill(c, 'फाइबर', 800, 1590, t, 13.68, { size: 46, bg: C.tealXL, fg: C.tealD, out: 15.3 });
} };

// ---------- SHOT 4 · 15.6–18.5 · FIBER letters stretch into a net that holds the sugar ----------
const HELD = (() => { const r = rng(15), o = []; for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.8; o.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, t: 16.8 + i * 0.12 + r() * 0.1 }); } return o; })();
SCENES['f4'] = { draw: (c, lt, t) => {
  bg(c, 'teal');
  F.rise(c, 'WHOLE FRUIT CONTAINS', 540, 330, 74, t, 15.62, { face: C.white, side: C.tealD });
  const morph = seg(t, 16.15, 17.25);
  // the giant word FIBER slams in whole, then its letters stretch into the strands of the net
  F.slam(c, 'FIBER', 540, 760, 300, t, 15.66, { face: C.white, side: C.tealD, stagger: 0, alpha: 1 - seg(t, 16.2, 16.6) });
  if (morph > 0) F.netFromWord(c, 'FIBER', 300, 540, 760 - 300 * 0.36, 540, 1060, 400, morph, { col: C.white, lw: 9, t });
  // sugar dots held in the net, leaking out one at a time, slowly
  for (const s of HELD) { const x = 540 + s.x * 360, y = 1060 + s.y * 360; const q = seg(t, s.t, s.t + 1.6);
    F.sugar(c, x + q * 40 * Math.sin(s.t * 7), y + MO.cubicIn(q) * 520, 15, seg(t, 16.9, 17.3)); }
  F.pill(c, 'धीमा पाचन', 540, 1590, t, 16.3, { size: 54 });
} };

// ---------- SHOT 5 · 18.5–22.2 · the fiber ball settles into a stomach that fills up ----------
const stomach = (() => { const p = new Path2D();
  p.moveTo(420, 640); p.bezierCurveTo(420, 760, 300, 820, 300, 1000); p.bezierCurveTo(300, 1260, 520, 1380, 700, 1330);
  p.bezierCurveTo(860, 1290, 900, 1150, 840, 1060); p.bezierCurveTo(790, 990, 690, 1030, 640, 980); p.bezierCurveTo(580, 920, 560, 800, 560, 640); p.closePath(); return p; })();
SCENES['f5'] = { draw: (c, lt, t) => {
  bg(c, 'teal');
  const cam = CAM.track({ x: 560, y: 1040, z: 1.12 }, [{ at: 18.6, kind: 'pull', z: 0.98, x: 580, y: 1000, dur: 1.5 }], t);
  F.rise(c, 'WHOLE FRUIT CONTAINS FIBER', 540, 300, 64, t, 18.5 - 1, { face: C.white, side: C.tealD });
  CAM.with(c, cam, g => {
    shadow(g, 600, 1370, 330, 40, 0.22);
    g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(stomach);
    const lvl = MO.cubicInOut(seg(t, 18.9, 20.3));
    g.save(); g.clip(stomach); const ly = lerp(1400, 700, lvl);
    const gr = g.createLinearGradient(0, ly, 0, 1400); gr.addColorStop(0, C.coralL); gr.addColorStop(1, C.coral); g.fillStyle = gr; g.fillRect(200, ly, 800, 1400 - ly);
    F.net(g, 600, lerp(700, 1140, MO.cubicOut(seg(t, 18.5, 19.3))), 210, 1, { col: C.white, lw: 6, wob: 6, t });
    g.restore();
    g.strokeStyle = C.white; g.lineWidth = 14; g.lineJoin = 'round'; g.stroke(stomach);
    const full = Math.sin(Math.PI * seg(t, 20.2, 21.4)); if (full > 0) { g.globalAlpha = full * 0.9; glow(g, 600, 1050, 520, C.white, 0.35); g.globalAlpha = 1; }
  });
  F.pill(c, 'पेट भरा ✓', 540, 1590, t, 19.26, { size: 56, fg: C.tealD });
} };

// ---------- juicer ----------
F.juicer = (c, x, y, s, t, { shake = 0, tray = 0, pulp = 0, pour = 0, fy = null, squeeze = 0 } = {}) => {
  c.save(); c.translate(x + Math.sin(t * 60) * shake * 4, y); c.scale(s, s);
  shadow(c, 0, 330, 300, 44, 0.22);
  // body
  const bg = c.createLinearGradient(-220, 0, 220, 0); bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(1, '#DDEDEC');
  c.fillStyle = bg; c.beginPath(); c.roundRect(-220, -40, 440, 360, 60); c.fill();
  c.fillStyle = C.teal; c.beginPath(); c.roundRect(-220, 200, 440, 46, 0); c.fill();
  // pulp tray (slides out to the right) holding the fiber
  const tx = 170 + tray * 150; c.fillStyle = '#E9F4F3'; c.beginPath(); c.roundRect(tx - 120, 40, 240, 130, 26); c.fill();
  c.strokeStyle = C.tealD; c.lineWidth = 6; c.stroke();
  if (pulp > 0) { c.save(); c.beginPath(); c.roundRect(tx - 112, 48, 224, 114, 20); c.clip(); F.net(c, tx, 110, 120 * pulp, pulp, { col: C.teal, lw: 6, wob: 4, t }); c.fillStyle = 'rgba(246,161,58,.5)'; c.fillRect(tx - 112, 150 - 60 * pulp, 224, 60 * pulp); c.restore(); }
  // reamer cone inside the dome
  c.fillStyle = '#F3F8F7'; c.beginPath(); c.moveTo(-95, -40); c.quadraticCurveTo(0, -210, 95, -40); c.closePath(); c.fill(); c.strokeStyle = C.tealL; c.lineWidth = 4; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * 26, -40); c.lineTo(k * 6, -150); c.stroke(); }
  // the orange on the reamer: flattens as it is squeezed, a few drops spray
  if (fy != null) { const r = 112, sq = 0.45 * squeeze + Math.sin(t * 40) * 0.03 * (squeeze > 0 && squeeze < 1 ? 1 : 0);
    F.orangeHalf(c, 0, fy + squeeze * 18, r, { sq, tilt: 0.3 });
    if (squeeze > 0 && squeeze < 1) for (let k = 0; k < 6; k++) { const ph = (t * 3 + k / 6) % 1, a = -Math.PI / 2 + (k - 2.5) * 0.45;
      c.fillStyle = C.orange; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(Math.cos(a) * (70 + ph * 90), fy - 20 + Math.sin(a) * (40 + ph * 60) + ph * ph * 90, 9 * (1 - ph * 0.5), 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1; }
  // hopper dome (transparent)
  c.fillStyle = 'rgba(255,255,255,.42)'; c.beginPath(); c.ellipse(0, -40, 200, 290, 0, Math.PI, 0); c.fill();
  c.strokeStyle = 'rgba(15,139,141,.5)'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, -40, 200, 290, 0, Math.PI, 0); c.stroke();
  // spout + stream
  c.fillStyle = C.tealD; c.beginPath(); c.roundRect(-150, 300, 80, 70, 18); c.fill();
  if (pour > 0) { c.fillStyle = C.orange; c.beginPath(); c.roundRect(-126, 366, 32, 240 * pour, 16); c.fill(); }
  c.restore();
};

// ---------- SHOT 6 · 22.2–26.6 · coral: JUICE drops into the juicer; the fiber stays in the pulp tray ----------
SCENES['f6'] = { draw: (c, lt, t) => {
  bg(c, 'coral');
  F.rise(c, 'JUICE OFTEN CONTAINS', 540, 320, 72, t, 22.36, { face: C.white, side: C.coralD });
  const lose = i => (i >= 5 ? MO.cubicInOut(seg(t, 25.75 + (i - 5) * 0.08, 26.35 + (i - 5) * 0.08)) : 0);
  F.slam(c, 'LESS FIBER', 540, 470, 132, t, 25.22, { face: C.ink, side: 'rgba(36,52,58,.25)', stagger: 0, dy: i => lose(i) * 26, af: i => 1 - lose(i) * 0.6 });
  // shreds fall from the FIBER letters toward the pulp tray
  for (let i = 0; i < 10; i++) { const q = seg(t, 25.8 + i * 0.05, 26.5 + i * 0.05); if (q <= 0 || q >= 1) continue; const x0 = 560 + i * 34, x = lerp(x0, 770, q), y = lerp(500, 1090, q * q);
    c.save(); c.strokeStyle = C.white; c.lineWidth = 6; c.lineCap = 'round'; c.globalAlpha = 1 - q * 0.3; c.beginPath(); c.moveTo(x - 14, y - 6); c.quadraticCurveTo(x, y + 8, x + 14, y - 4); c.stroke(); c.restore(); }
  // a real orange drops into the juicer on "जूस निकालने", lands on the cone and is squeezed flat
  const dq = seg(t, 22.5, 23.1), fy = lerp(-440, -128, MO.cubicIn(dq)) - (t > 23.1 ? MO.settle(t - 23.1, 22, 3, 9) : 0);
  const run = seg(t, 23.3, 26.0);
  F.juicer(c, 440, 1000, 1.0, t, { shake: run > 0 && run < 1 ? 1 : 0, tray: MO.backOut(seg(t, 24.86, 25.3), 1.4), pulp: seg(t, 23.6, 25.0), pour: seg(t, 23.6, 24.0) * (1 - seg(t, 25.9, 26.2)), fy, squeeze: MO.sineInOut(seg(t, 23.35, 25.4)) });
  F.pill(c, 'आधा संतरा', 820, 760, t, 22.7, { size: 42, fg: C.orangeD, out: 24.4 });
  F.glass(c, 330, 1500, 200, 300, 0.75 * seg(t, 23.8, 26.0));
  F.pill(c, 'फाइबर अलग', 770, 1270, t, 25.0, { size: 46, fg: C.tealD });
} };

// ---------- SHOT 7 · 26.6–30.0 · several oranges go into one glass (hero) ----------
SCENES['f7'] = { draw: (c, lt, t) => {
  bg(c, 'coral');
  F.rise(c, 'JUICE OFTEN CONTAINS LESS FIBER', 540, 300, 52, t, 26.0, { face: C.white, side: C.coralD });
  const drops = [26.75, 27.3, 28.0, 28.6];
  let level = 0;
  drops.forEach((d, i) => { const q = seg(t, d, d + 0.45), x = [380, 700, 460, 640][i];
    level += 0.22 * MO.cubicOut(seg(t, d + 0.35, d + 0.75));
    if (q < 1) F.orange(c, lerp(x, 540, q), lerp(-260, 820, MO.cubicIn(q)), lerp(150, 70, q), { alpha: 1 - seg(q, 0.85, 1), sh: false, rot: q * 2 });
    const sp = seg(t, d + 0.4, d + 0.8); if (sp > 0 && sp < 1) for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.4; F.sugar(c, 540 + Math.cos(a) * sp * 140, 860 + Math.sin(a) * sp * 120 + sp * sp * 160, 12 * (1 - sp), 1); } });
  F.glass(c, 540, 1200, 330, 560, Math.min(0.9, level));
  // the count on screen follows the drops (illustrative; the VO says "several")
  for (let i = 0; i < 4; i++) { const q = MO.backOut(seg(t, drops[i] + 0.3, drops[i] + 0.6), 2.4); if (q <= 0) continue; c.save(); c.translate(200 + i * 0, 520 + i * 0); c.restore();
    F.orange(c, 180 + i * 115 + 175, 440, 44 * q, { sh: false }); }
  F.pill(c, 'कई फल  →  एक गिलास', 540, 1630, t, 28.4, { size: 54, fg: C.coralD });
} };

// ---------- lanes: whole fruit vs juice (illustrative) ----------
const LANE = (() => { const r = rng(21), slow = [], fast = []; for (let i = 0; i < 9; i++) slow.push({ t0: 30.3 + i * 0.5 + r() * 0.15, dy: (r() - 0.5) * 40 }); for (let i = 0; i < 40; i++) fast.push({ t0: 30.4 + r() * 1.2, dy: (r() - 0.5) * 60, v: 0.8 + r() * 0.5 }); return { slow, fast }; })();
const laneBody = (c, y, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(-200, y - 80, 2600, 160, 80); c.fill(); };
// ---------- SHOT 8 · 30.0–32.7 · paper: two lanes; sugar trickles vs rushes ----------
SCENES['f8'] = { draw: (c, lt, t) => {
  flood(c, 'coral', 'paper', t, 30.0, 540, 1200);
  const cam = CAM.track({ x: 540, y: 960, z: 1 }, [{ at: 30.5, kind: 'glide', x: 900, y: 960, dur: 2.0 }], t);
  F.rise(c, 'FIBER CHANGES HOW', 540, 320, 84, t, 30.14, { face: C.teal, side: C.tealD });
  F.slam(c, 'FOOD IS DIGESTED', 540, 470, 110, t, 30.7, { face: C.ink, side: 'rgba(36,52,58,.22)', stagger: 0 });
  CAM.with(c, cam, g => {
    laneBody(g, 820, C.tealXL); laneBody(g, 1240, '#FCE1DB');
    F.orange(g, 170, 820, 90, { sh: false }); F.net(g, 170, 820, 100, 1, { col: C.teal, lw: 5 });
    F.glass(g, 170, 1240, 110, 170, 0.8);
    for (const s of LANE.slow) { const q = (t - s.t0) / 3.2; if (q < 0) continue; F.sugar(g, 290 + q * 1300, 820 + s.dy, 16); }
    for (const s of LANE.fast) { const q = (t - s.t0) * s.v / 1.4; if (q < 0) continue; F.sugar(g, 290 + q * 1300, 1240 + s.dy, 16); }
  });
  c.font = FONT(30, 600); c.fillStyle = C.inkL; c.textAlign = 'right'; c.fillText('illustrative', 1000, 1560);
  F.pill(c, 'धीरे', 860, 650, t, 30.6, { size: 50 });
  F.pill(c, 'तेज़', 860, 1440, t, 31.0, { size: 50, fg: C.coralD });
} };

// ---------- SHOT 9 · 32.7–35.5 · into the bloodstream: a muscle cell gets a trickle vs a crowd ----------
const RBC = (() => { const r = rng(31), o = []; for (let i = 0; i < 12; i++) o.push({ x: r() * 1400, y: r(), ph: r() * 6 }); return o; })();
const muscleCell = (c, x, y, glowK) => { shadow(c, x, y + 120, 380, 40, 0.15);
  const g = c.createLinearGradient(0, y - 110, 0, y + 110); g.addColorStop(0, C.tealL); g.addColorStop(1, C.teal);
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 380, 110, 0, 0, Math.PI * 2); c.fill();
  c.save(); c.beginPath(); c.ellipse(x, y, 380, 110, 0, 0, Math.PI * 2); c.clip(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 6; for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(x + i * 38, y - 120); c.lineTo(x + i * 38 + 20, y + 120); c.stroke(); } c.restore();
  c.fillStyle = C.tealD; for (const dx of [-180, 40, 220]) { c.beginPath(); c.ellipse(x + dx, y + 10, 34, 20, 0, 0, Math.PI * 2); c.fill(); }
  if (glowK > 0) glow(c, x, y, 460, C.white, 0.25 * glowK); };
const CROWD = (() => { const r = rng(33), o = []; for (let i = 0; i < 70; i++) o.push({ x: r() * 900 - 450, y: r() * 200 - 100, t0: 32.9 + r() * 2.2, ph: r() * 6 }); return o; })();
SCENES['f9'] = { draw: (c, lt, t) => {
  bg(c, 'paper');
  const cam = CAM.track({ x: 540, y: 1040, z: 0.95 }, [{ at: 32.8, kind: 'push', k: 0.14, x: 540, y: 1060, dur: 1.4 }], t);
  CAM.with(c, cam, g => {
    // two vessels with a muscle cell each
    for (const [y, fast] of [[930, false], [1400, true]]) {
      g.fillStyle = '#FBE3DD'; g.beginPath(); g.roundRect(-300, y - 230, 1700, 120, 60); g.fill();
      for (const b of RBC) { const x = ((b.x + t * 120) % 1500) - 200; g.fillStyle = C.coral; g.beginPath(); g.ellipse(x, y - 170 + Math.sin(t + b.ph) * 14, 26, 15, 0, 0, Math.PI * 2); g.fill(); }
      muscleCell(g, 540, y + 20, fast ? 0 : 0.6 + 0.4 * Math.sin(t * 3));
      F.pill(g, 'रक्त', 120, y - 170, t, 32.75, { size: 36, fg: C.coralD }); F.pill(g, 'कोशिका', 540, y + 20, t, 32.9, { size: 38, fg: C.tealD });
      if (!fast) { for (let i = 0; i < 6; i++) { const q = ((t - 32.7) * 0.45 + i / 6) % 1; F.sugar(g, 540 - 300 + i * 120, lerp(y - 170, y - 70, q), 14, 1 - q * 0.6); } }
      else for (const s of CROWD) { const q = MO.backOut(seg(t, s.t0, s.t0 + 0.3), 1.6); if (q <= 0) continue; F.sugar(g, 540 + s.x + Math.sin(t * 2 + s.ph) * 8, y - 140 + s.y * 0.6 + Math.cos(t * 2 + s.ph) * 6, 14 * q); }
    }
  });
  F.rise(c, 'FIBER CHANGES HOW', 540, 320, 84, t, 30.14 - 1, { face: C.teal, side: C.tealD });
  F.slam(c, 'FOOD IS DIGESTED', 540, 470, 110, t, 29.0, { face: C.ink, side: 'rgba(36,52,58,.22)', stagger: 0 });
  F.pill(c, 'पूरा फल · धीरे', 540, 640, t, 33.3, { size: 44 });
  F.pill(c, 'जूस · कम समय में ज़्यादा शुगर', 540, 1640, t, 33.5, { size: 44, fg: C.coralD });
} };

// ---------- SHOT 10 · 35.5–39.4 · teal: fruit is still welcome — a bowl fills, a tick draws over it ----------
const apple = (c, x, y, r) => { shadow(c, x, y + r * 0.95, r, r * 0.2); const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r * 1.1); g.addColorStop(0, C.coralL); g.addColorStop(1, C.coralD); c.fillStyle = g;
  c.beginPath(); c.moveTo(x, y - r * 0.7); c.bezierCurveTo(x + r * 1.1, y - r * 1.2, x + r * 1.2, y + r * 0.6, x, y + r * 0.95); c.bezierCurveTo(x - r * 1.2, y + r * 0.6, x - r * 1.1, y - r * 1.2, x, y - r * 0.7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x - r * 0.4, y - r * 0.25, r * 0.2, r * 0.1, -0.7, 0, Math.PI * 2); c.fill(); c.fillStyle = '#7A5230'; c.fillRect(x - 4, y - r * 0.95, 8, r * 0.3); };
const guava = (c, x, y, r) => { shadow(c, x, y + r * 0.9, r, r * 0.2); const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); g.addColorStop(0, '#CFEFDF'); g.addColorStop(1, C.leaf); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, r * 0.86, 0.3, 0, Math.PI * 2); c.fill(); };
const bowl = (c, x, y, w) => { shadow(c, x, y + 120, w * 0.6, 34, 0.25); const g = c.createLinearGradient(0, y - 40, 0, y + 130); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#D8ECEB');
  c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w / 2 + 20, y + 150, x, y + 150); c.quadraticCurveTo(x + w / 2 - 20, y + 150, x + w / 2, y); c.closePath(); c.fill();
  c.fillStyle = '#C6E3E1'; c.beginPath(); c.ellipse(x, y, w / 2, 34, 0, 0, Math.PI * 2); c.fill(); };
SCENES['f10'] = { draw: (c, lt, t) => {
  flood(c, 'paper', 'teal', t, 35.5, 540, 1200);
  const cam = CAM.track({ x: 540, y: 1100, z: 1.12 }, [{ at: 37.6, kind: 'pull', z: 1.0, x: 540, y: 1060, dur: 1.4 }], t);
  F.rise(c, 'डायबिटीज़ में भी', 540, 330, 76, t, 36.94, { face: C.white, w: 800 });
  CAM.with(c, cam, g => {
    const items = [[(g2, x, y) => guava(g2, x, y, 100), 400, 1040, 36.1], [(g2, x, y) => apple(g2, x, y, 100), 680, 1030, 36.5], [(g2, x, y) => F.orange(g2, x, y, 110, { sh: false }), 540, 1000, 37.0]];
    for (const [fn, x, y, t0] of items) { const q = seg(t, t0, t0 + 0.45); if (q <= 0) continue; fn(g, x, lerp(400, y, MO.cubicIn(q)) - (q >= 1 ? MO.settle(t - t0 - 0.45, 20, 3, 8) : 0)); }
    bowl(g, 540, 1090, 560);
  });
  // the tick draws over the bowl
  const tq = MO.cubicOut(seg(t, 38.5, 39.0)); if (tq > 0) { c.save(); c.strokeStyle = C.white; c.lineWidth = 34; c.lineCap = 'round'; c.lineJoin = 'round';
    const P = [[380, 560], [500, 680], [740, 450]], L1 = Math.hypot(120, 120), L2 = Math.hypot(240, 230), Lt = (L1 + L2) * tq;
    c.beginPath(); c.moveTo(...P[0]); if (Lt <= L1) c.lineTo(lerp(P[0][0], P[1][0], Lt / L1), lerp(P[0][1], P[1][1], Lt / L1)); else { c.lineTo(...P[1]); const k = (Lt - L1) / L2; c.lineTo(lerp(P[1][0], P[2][0], k), lerp(P[1][1], P[2][1], k)); } c.stroke(); c.restore(); }
  F.pill(c, 'फल खा सकते हैं', 540, 1600, t, 38.4, { size: 54, fg: C.tealD });
} };

// ---------- SHOT 11 · 39.4–44.9 · checklist, one item per row, each ticks on its word ----------
const ROWS = [{ t: 39.46, s: 'सही फल', icon: 'fruit' }, { t: 40.58, s: 'उचित मात्रा', icon: 'bowl' }, { t: 41.82, s: 'आपकी ज़रूरतें', icon: 'heart' }];
const rowIcon = (c, kind, x, y) => { if (kind === 'fruit') F.orange(c, x, y, 40, { sh: false });
  else if (kind === 'bowl') { c.fillStyle = C.teal; c.beginPath(); c.moveTo(x - 46, y - 8); c.quadraticCurveTo(x - 40, y + 40, x, y + 40); c.quadraticCurveTo(x + 40, y + 40, x + 46, y - 8); c.closePath(); c.fill(); F.orange(c, x - 6, y - 22, 20, { sh: false }); }
  else { c.fillStyle = C.coral; c.beginPath(); c.moveTo(x, y + 36); c.bezierCurveTo(x - 60, y - 6, x - 30, y - 52, x, y - 22); c.bezierCurveTo(x + 30, y - 52, x + 60, y - 6, x, y + 36); c.fill(); } };
SCENES['f11'] = { draw: (c, lt, t) => {
  bg(c, 'teal');
  F.rise(c, 'जो मायने रखता है', 540, 330, 76, t, 39.4, { face: C.white });
  const n = ROWS.filter(r => t >= r.t - 0.1).length; const RH = 190, cardH = 60 + RH * Math.max(1, n) ;
  const grow = MO.cubicOut(seg(t, 39.35, 39.7));
  const cw = 820, cx = 540, cy0 = 520; const hh = lerp(80, cardH, grow) + (n > 1 ? 0 : 0);
  c.fillStyle = 'rgba(10,60,62,.3)'; c.beginPath(); c.roundRect(cx - cw / 2 + 10, cy0 + 16, cw, hh, 44); c.fill();
  c.fillStyle = C.white; c.beginPath(); c.roundRect(cx - cw / 2, cy0, cw, hh, 44); c.fill();
  ROWS.forEach((r, i) => { const q = MO.expoOut(seg(t, r.t - 0.1, r.t + 0.3)); if (q <= 0) return; const y = cy0 + 30 + RH * i + RH / 2;
    c.save(); c.globalAlpha = q; c.translate(0, (1 - q) * 30);
    rowIcon(c, r.icon, cx - cw / 2 + 110, y);
    c.font = FONT(64, 800); c.fillStyle = C.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(r.s, cx - cw / 2 + 200, y + 6);
    // tick box
    const bx = cx + cw / 2 - 110; c.strokeStyle = C.teal; c.lineWidth = 8; c.beginPath(); c.roundRect(bx - 40, y - 40, 80, 80, 20); c.stroke();
    const k = MO.cubicOut(seg(t, r.t + 0.25, r.t + 0.55)); if (k > 0) { c.fillStyle = C.teal; c.beginPath(); c.roundRect(bx - 40, y - 40, 80, 80, 20); c.fill(); c.strokeStyle = C.white; c.lineWidth = 12; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(bx - 20, y); c.lineTo(bx - 4, y + 18 * Math.min(1, k * 2)); if (k > 0.5) c.lineTo(lerp(bx - 4, bx + 24, (k - 0.5) * 2), lerp(y + 18, y - 18, (k - 0.5) * 2)); c.stroke(); }
    if (i < ROWS.length - 1 && n > i + 1) { c.strokeStyle = '#E3EFEE'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - cw / 2 + 50, y + RH / 2); c.lineTo(cx + cw / 2 - 50, y + RH / 2); c.stroke(); }
    c.restore(); });
  // the fruit itself waits under the card — this checklist is about the orange we followed
  F.orange(c, 540, lerp(1700, 1380, MO.cubicOut(seg(t, 42.6, 43.2))), 130);
} };

// ---------- hand (only a hand; teal sleeve) ----------
const hand = (c, x, y, rot, s, grip) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = C.teal; c.beginPath(); c.roundRect(120, -80, 1100, 160, 70); c.fill(); c.fillStyle = C.tealD; c.fillRect(120, -80, 26, 160);
  const g = c.createLinearGradient(0, -70, 0, 70); g.addColorStop(0, '#D29A6E'); g.addColorStop(1, C.skinD);
  c.fillStyle = g; c.beginPath(); c.roundRect(-10, -70, 150, 140, 60); c.fill();
  for (let k = 0; k < 4; k++) { c.beginPath(); c.roundRect(-70 + grip * 40, -64 + k * 34, 110 - grip * 40, 30, 15); c.fill(); }
  c.beginPath(); c.roundRect(10, -100 + grip * 20, 90, 34, 17); c.fill(); c.restore(); };
// ---------- SHOT 12 · 44.9–47.9 · paper: a hand reaches past the glass and picks up the whole orange ----------
SCENES['f12'] = { draw: (c, lt, t) => {
  flood(c, 'teal', 'paper', t, 44.9, 540, 1380);
  const cam = CAM.track({ x: 540, y: 1080, z: 1.0 }, [{ at: 45.0, kind: 'push', k: 0.1, x: 560, y: 1060, dur: 1.6 }], t);
  F.slam(c, 'CHOOSE WHOLE FRUIT', 540, 420, 112, t, 45.94, { face: C.teal, side: C.tealD, stagger: 0 });
  F.rise(c, 'MORE OFTEN', 540, 560, 90, t, 46.6, { face: C.ink, side: 'rgba(36,52,58,.2)' });
  CAM.with(c, cam, g => {
    F.glass(g, 800, 1200, 200, 330, 0.8);
    const reach = MO.cubicInOut(seg(t, 45.1, 46.2)), lift = MO.cubicInOut(seg(t, 46.3, 47.2));
    const ox = 380, oy = 1220 - lift * 260;
    F.orange(g, ox, oy, 150, { sh: lift < 0.2 });
    hand(g, lerp(1300, ox + 120, reach), lerp(700, oy - 10, reach), -0.35, 0.95, seg(t, 46.0, 46.35));
  });
} };

// ---------- SHOT 13 · 47.9–52.4 · SMALL CHOICES MATTER; the logo lands; Hindi tagline rises ----------
const logoCard = (c, cx, cy, q, w = 760) => { const im = IMG['ggm_logo.png']; if (q <= 0) return; const e = MO.backOut(q, 1.4), lh = w * im.height / im.width;
  c.save(); c.translate(cx, cy); c.scale(e, e); c.fillStyle = 'rgba(36,52,58,.12)'; c.beginPath(); c.roundRect(-w / 2 - 40 + 8, -lh / 2 - 40 + 12, w + 80, lh + 80, 44); c.fill();
  c.fillStyle = C.white; c.beginPath(); c.roundRect(-w / 2 - 40, -lh / 2 - 40, w + 80, lh + 80, 44); c.fill(); c.drawImage(im, -w / 2, -lh / 2, w, lh); c.restore(); };
SCENES['f13'] = { draw: (c, lt, t) => {
  bg(c, 'paper');
  logoCard(c, 540, 470, seg(t, 48.0, 48.5), 700);
  F.slam(c, 'SMALL', 540, 860, 100, t, 49.32, { face: C.teal, side: C.tealD, stagger: 0 });
  F.slam(c, 'CHOICES', 540, 1040, 160, t, 49.7, { face: C.ink, side: 'rgba(36,52,58,.22)', stagger: 0 });
  F.slam(c, 'MATTER', 540, 1290, 230, t, 50.1, { face: C.coral, side: C.coralD, stagger: 0 });
  F.rise(c, 'छोटी आदतें, बेहतर स्वास्थ्य', 540, 1500, 62, t, 50.4, { face: C.teal, w: 700 });
} };

// ---------- SHOT 14 · 52.4–58.5 · end card: follow line, YouTube and Instagram links, disclaimer ----------
const ytIcon = (c, x, y, s) => { c.fillStyle = C.coral; c.beginPath(); c.roundRect(x - s, y - s * 0.7, s * 2, s * 1.4, s * 0.4); c.fill(); c.fillStyle = C.white; c.beginPath(); c.moveTo(x - s * 0.3, y - s * 0.4); c.lineTo(x + s * 0.45, y); c.lineTo(x - s * 0.3, y + s * 0.4); c.closePath(); c.fill(); };
const igIcon = (c, x, y, s) => { c.strokeStyle = C.coral; c.lineWidth = s * 0.22; c.beginPath(); c.roundRect(x - s * 0.9, y - s * 0.9, s * 1.8, s * 1.8, s * 0.5); c.stroke(); c.beginPath(); c.arc(x, y, s * 0.42, 0, Math.PI * 2); c.stroke(); c.fillStyle = C.coral; c.beginPath(); c.arc(x + s * 0.5, y - s * 0.5, s * 0.12, 0, Math.PI * 2); c.fill(); };
const linkRow = (c, icon, host, handle, y, t, t0) => { const q = MO.expoOut(seg(t, t0, t0 + 0.4)); if (q <= 0) return; c.save(); c.globalAlpha = q; c.translate(0, (1 - q) * 30);
  c.fillStyle = 'rgba(36,52,58,.08)'; c.beginPath(); c.roundRect(76, y - 76 + 8, 880, 152, 40); c.fill();
  c.fillStyle = C.white; c.beginPath(); c.roundRect(70, y - 76, 880, 152, 40); c.fill();
  icon(c, 150, y, 38);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = FONT(32, 600); c.fillStyle = C.inkL; c.fillText(host, 225, y - 18);
  let size = 48; c.font = FONT(size, 800); const w = c.measureText(handle).width; if (w > 690) { size *= 690 / w; c.font = FONT(size, 800); }
  c.fillStyle = C.ink; c.fillText(handle, 225, y + 36); c.restore(); };
SCENES['f14'] = { draw: (c, lt, t) => {
  bg(c, 'paper');
  logoCard(c, 540, 400, 1, 600);
  F.rise(c, 'छोटी आदतें, बेहतर स्वास्थ्य', 540, 640, 56, t, 52.0, { face: C.teal, w: 700 });
  F.rise(c, 'Follow GGM for more', 540, 820, 74, t, 52.4, { face: C.ink, side: 'rgba(36,52,58,.18)' });
  F.rise(c, 'such useful tips', 540, 910, 74, t, 52.7, { face: C.coral, side: C.coralD });
  linkRow(c, ytIcon, 'youtube.com/', '@globalgoodhealthmissionggm', 1090, t, 53.3);
  linkRow(c, igIcon, 'instagram.com/', 'global.goodhealth.mission', 1265, t, 54.0);
  const rq = seg(t, 52.5, 53.4); F.orange(c, lerp(-200, 860, MO.cubicOut(rq)), 1530 - (rq >= 1 ? Math.abs(Math.sin((t - 53.4) * 2.6)) * 18 : 0), 80, { rot: lerp(-6, 0, MO.cubicOut(rq)) });
  c.save(); c.globalAlpha = seg(t, 55.0, 55.4) * 0.85; c.font = FONT(32, 600); c.fillStyle = C.inkL; c.textAlign = 'center'; c.fillText('Educational content, not medical advice.', 540, 1418); c.restore();
} };

// ---------- camera moves for the shots drawn in screen space (zoom never below 1, x stays centred: no bare edges, no cropped headlines) ----------
const MOVES = {
  f1: [{ at: 1.5, kind: 'push', k: 0.12, x: 540, y: 1020, dur: 0.9 }, { at: 3.4, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.9 }],
  f4: [{ at: 15.66, kind: 'punch', k: 0.14, x: 540, y: 760 }, { at: 16.1, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.0 }, { at: 17.4, kind: 'push', k: 0.1, x: 540, y: 1040, dur: 0.9 }],
  f6: [{ at: 23.3, kind: 'push', k: 0.1, x: 540, y: 1040, dur: 0.9 }, { at: 25.2, kind: 'punch', k: 0.1, x: 540, y: 900 }, { at: 25.8, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.8 }],
  f7: [{ at: 26.7, kind: 'push', k: 0.04, x: 540, y: 1000, dur: 1.0 }, { at: 28.6, kind: 'punch', k: 0.08, x: 540, y: 1000 }, { at: 29.15, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.75 }],
  f11: [{ at: 39.45, kind: 'push', k: 0.1, x: 540, y: 640, dur: 0.8 }, { at: 40.6, kind: 'glide', x: 540, y: 760, dur: 0.6 }, { at: 41.85, kind: 'glide', x: 540, y: 860, dur: 0.6 }, { at: 42.6, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.1 }],
  f13: [{ at: 47.9, kind: 'cut', x: 540, y: 520, z: 1.15 }, { at: 48.4, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.2 }, { at: 50.1, kind: 'punch', k: 0.1, x: 540, y: 1200 }, { at: 50.7, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.8 }],
  f14: [{ at: 52.4, kind: 'cut', x: 540, y: 1040, z: 1.08 }, { at: 52.5, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.4 }, { at: 54.0, kind: 'push', k: 0.06, x: 540, y: 1150, dur: 1.2 }, { at: 55.6, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.2 }],
};
for (const [id, ev] of Object.entries(MOVES)) { const d0 = SCENES[id].draw;
  SCENES[id] = { draw: (c, lt, t) => { const k = CAM.track({ x: 540, y: 960, z: 1 }, ev, t), z = Math.max(1, k.z), hh = 960 / z, cam = { x: 540, y: clamp(k.y, hh, 1920 - hh), z }; c.save(); CAM.apply(c, cam); d0(c, lt, t); c.restore(); } }; }
})();
