// Pledg · How Bitcoin-Backed Loans Work — scene library. Film time t; VO starts at 0.3 s (V(x) = word time + 0.3).
// One world: lavender-white stage, drifting hex grid, the glossy ₿ coin, white cards, periwinkle ink. Amber/red only in the risk beat.
(() => {
const W = 1080, H = 1920;
const { clamp, lerp } = U;
const seg = MO.seg;
const V = x => x + 0.3;
const C = {
  bg: '#FBF9FF', ink: '#000807', inkM: 'rgba(0,8,7,.66)', inkL: 'rgba(0,8,7,.45)',
  peri: '#9395D3', deep: '#5B5EA6', light: '#B3B7EE', xl: '#E7E8FA', logoP: '#9296E1', logoG: '#C2C1D1', grey: '#A2A3BB',
  white: '#FFFFFF', amber: '#E39A2D', amberL: '#FCE9C8', red: '#C23B27', redD: '#8F2A1C', redL: '#F7D9D3',
  orange: '#F7931A',
};
const F = (w, s, fam = 'SG') => `${w} ${s}px "${fam}"`;
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

// ---------- loan maths (₹1,00,000 · 12 months · 16% p.a. reducing balance) ----------
const P0 = 100000, r = 0.16 / 12, EMI = P0 * r / (1 - Math.pow(1 + r, -12));
const BAL = [], INT = [];
{ let b = P0; for (let k = 0; k < 12; k++) { BAL.push(b); const i = b * r; INT.push(i); b = b - (EMI - i); } BAL.push(Math.max(0, b)); }
const ISUM = INT.reduce((a, b) => a + b, 0);

// ---------- text ----------
const txt = (c, s, x, y, { f = 'SG', w = 700, size = 60, col = C.ink, align = 'center', base = 'middle', ls = 0, maxW = 0, alpha = 1 } = {}) => {
  if (alpha <= 0) return size;
  c.save(); c.globalAlpha *= alpha; c.font = F(w, size, f); c.letterSpacing = ls + 'px';
  if (maxW) { const m = c.measureText(s).width; if (m > maxW) { size *= maxW / m; c.font = F(w, size, f); } }
  c.fillStyle = col; c.textAlign = align; c.textBaseline = base; c.fillText(s, x, y); c.restore(); return size;
};
const mw = (c, s, size, w = 700, f = 'SG', ls = 0) => { c.save(); c.font = F(w, size, f); c.letterSpacing = ls + 'px'; const m = c.measureText(s).width; c.restore(); return m; };
const pop = (t, t0, d = 0.45, s = 1.7) => { const q = seg(t, t0, t0 + d); return q <= 0 ? 0 : MO.backOut(q, s); };
const ein = (t, t0, d = 0.45) => MO.expoOut(seg(t, t0, t0 + d));
const fo = (t, t0, d = 0.3) => 1 - seg(t, t0, t0 + d);
// mono eyebrow: rises 14 px and fades in
const eyebrow = (c, s, y, t, t0, { col = C.deep, size = 30, out = 1e9, x = 540 } = {}) => {
  const q = ein(t, t0, 0.5) * fo(t, out); if (q <= 0) return;
  txt(c, s, x, y + (1 - q) * 14, { f: 'PM', w: 600, size, col, ls: size * 0.2, alpha: q, maxW: 940 });
};
// pill sized from its text (text always fits)
const pill = (c, s, x, y, { size = 34, f = 'PM', w = 600, fg = C.deep, bg = C.white, stroke = 'rgba(147,149,211,.55)', ls = 4, padX = 0.9, alpha = 1, scale = 1 } = {}) => {
  if (alpha <= 0 || scale <= 0) return;
  const tw = mw(c, s, size, w, f, ls), pw = tw + size * padX * 2, ph = size * 1.9;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(scale, scale);
  c.shadowColor = 'rgba(91,94,166,.18)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
  c.beginPath(); c.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); c.fillStyle = bg; c.fill(); c.shadowColor = 'transparent';
  if (stroke) { c.lineWidth = 2.5; c.strokeStyle = stroke; c.stroke(); }
  c.font = F(w, size, f); c.letterSpacing = ls + 'px'; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, ls / 2, size * 0.04);
  c.restore(); return pw;
};
// ---------- cards & shapes ----------
const card = (c, cx, cy, w, h, { r = 40, fill = C.white, stroke = 'rgba(147,149,211,.45)', lw = 3, sh = 1, alpha = 1 } = {}) => {
  if (alpha <= 0) return;
  c.save(); c.globalAlpha *= alpha;
  if (sh) { c.shadowColor = `rgba(91,94,166,${0.16 * sh})`; c.shadowBlur = 50; c.shadowOffsetY = 18; }
  c.beginPath(); c.roundRect(cx - w / 2, cy - h / 2, w, h, r); c.fillStyle = fill; c.fill(); c.shadowColor = 'transparent';
  if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); }
  c.restore();
};
const glow = (c, x, y, rad, col, a) => TOON.glow(c, x, y, rad, col, a);
const hexPts = (x, y, R, rot = -Math.PI / 2) => [...Array(6)].map((_, i) => [x + R * Math.cos(rot + i * Math.PI / 3), y + R * Math.sin(rot + i * Math.PI / 3)]);
const hexPath = (x, y, R, round = 0.14, rot = -Math.PI / 2) => {
  const p = new Path2D(), pts = hexPts(x, y, R, rot), rad = R * round, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[0], pts[1]); p.moveTo(m0[0], m0[1]);
  for (let i = 1; i <= 6; i++) { const a = pts[i % 6], m = mid(a, pts[(i + 1) % 6]); p.arcTo(a[0], a[1], m[0], m[1], rad); }
  p.closePath(); return p;
};
// hex outline that draws itself (k 0..1)
const hexLine = (c, x, y, R, k, { col = C.deep, lw = 8, alpha = 1, round = 0.14 } = {}) => {
  if (k <= 0 || alpha <= 0) return; c.save(); c.globalAlpha *= alpha; const L = 6 * R * 1.02;
  c.setLineDash([L * k, L * 2]); c.lineDashOffset = 0; c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(hexPath(x, y, R, round)); c.restore();
};
// the site's hero panel: faint filled hex with a light rim
const hexPanel = (c, x, y, R, k, alpha = 1) => {
  if (k <= 0) return; c.save(); c.globalAlpha *= alpha * clamp(k * 1.5);
  const g = c.createLinearGradient(x, y - R, x, y + R); g.addColorStop(0, 'rgba(231,232,250,.85)'); g.addColorStop(1, 'rgba(231,232,250,.25)');
  c.fillStyle = g; c.fill(hexPath(x, y, R * lerp(0.85, 1, MO.expoOut(k)))); c.restore();
  hexLine(c, x, y, R * lerp(0.85, 1, MO.expoOut(k)), k, { col: C.light, lw: 4, alpha });
};
// glossy bitcoin (the site's hero coin)
const coin = (c, x, y, rr, { alpha = 1, rot = 0, cut = 0 } = {}) => {
  if (rr <= 1 || alpha <= 0) return;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y);
  if (cut > 0) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, rr * 1.4, -Math.PI / 2 + cut * Math.PI * 2, Math.PI * 1.5); c.closePath(); c.clip(); }
  c.shadowColor = 'rgba(210,112,10,.32)'; c.shadowBlur = rr * 0.45; c.shadowOffsetY = rr * 0.16;
  const g = c.createRadialGradient(-rr * 0.35, -rr * 0.4, rr * 0.05, 0, 0, rr * 1.05);
  g.addColorStop(0, '#FFC56B'); g.addColorStop(0.55, C.orange); g.addColorStop(1, '#D2700A');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, rr, 0, Math.PI * 2); c.fill(); c.shadowColor = 'transparent';
  c.strokeStyle = 'rgba(255,226,170,.65)'; c.lineWidth = rr * 0.035; c.beginPath(); c.arc(0, 0, rr * 0.86, 0, Math.PI * 2); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.34)'; c.beginPath(); c.ellipse(-rr * 0.04, -rr * 0.52, rr * 0.5, rr * 0.19, 0, 0, Math.PI * 2); c.fill();
  c.rotate(rot); c.font = F(700, rr * 1.08); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(150,70,0,.33)'; c.fillText('₿', rr * 0.03, rr * 0.1); c.fillStyle = '#FFF4E0'; c.fillText('₿', 0, rr * 0.06);
  c.restore();
};
// the broken-off wedge of a coin (liquidation)
const coinWedge = (c, x, y, rr, cut, { alpha = 1 } = {}) => {
  if (alpha <= 0) return; c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, rr * 1.4, -Math.PI / 2, -Math.PI / 2 + cut * Math.PI * 2); c.closePath(); c.clip();
  coin(c, 0, 0, rr, { alpha }); c.restore();
};
const rupee = (c, x, y, rr, { alpha = 1 } = {}) => {
  if (rr <= 1 || alpha <= 0) return; c.save(); c.globalAlpha *= alpha; c.translate(x, y);
  c.shadowColor = 'rgba(91,94,166,.3)'; c.shadowBlur = rr * 0.5; c.shadowOffsetY = rr * 0.15;
  const g = c.createRadialGradient(-rr * 0.35, -rr * 0.4, rr * 0.05, 0, 0, rr * 1.05); g.addColorStop(0, '#D4D6F8'); g.addColorStop(0.55, C.peri); g.addColorStop(1, C.deep);
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, rr, 0, Math.PI * 2); c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(0, -rr * 0.52, rr * 0.48, rr * 0.18, 0, 0, Math.PI * 2); c.fill();
  c.font = F(700, rr * 1.0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText('₹', 0, rr * 0.06); c.restore();
};
// chain of links between two points (k = how much is drawn, strain = shake + colour)
const chain = (c, x1, y1, x2, y2, { k = 1, size = 30, col = C.peri, strain = 0, t = 0, gap = 0, alpha = 1 } = {}) => {
  if (k <= 0 || alpha <= 0) return;
  const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(L / (size * 1.35))), ang = Math.atan2(y2 - y1, x2 - x1);
  c.save(); c.globalAlpha *= alpha; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n; if (f > k) break;
    let x = lerp(x1, x2, f), y = lerp(y1, y2, f);
    if (gap > 0) { const side = f < 0.5 ? -1 : 1; x += Math.cos(ang) * side * gap; y += Math.sin(ang) * side * gap + gap * gap * 0.004 * 60; }
    if (strain > 0) { const j = Math.sin(t * 38 + i * 1.9) * strain * 4; x += Math.cos(ang + Math.PI / 2) * j; y += Math.sin(ang + Math.PI / 2) * j; }
    c.save(); c.translate(x, y); c.rotate(ang); c.strokeStyle = col; c.lineWidth = size * 0.24;
    if (i % 2 === 0) { c.beginPath(); c.roundRect(-size * 0.72, -size * 0.42, size * 1.44, size * 0.84, size * 0.42); c.stroke(); }
    else { c.beginPath(); c.moveTo(-size * 0.62, 0); c.lineTo(size * 0.62, 0); c.stroke(); }
    c.restore();
  }
  c.restore();
};
// the Pledg mark (two interlocking hexagonal links, from pledg-mark.svg); sep pulls the links apart
const LP_G = new Path2D('M 62.500 99.853 C 58.650 101.957, 50.550 106.737, 44.500 110.475 C 38.450 114.214, 27.875 120.662, 21 124.804 C 6.308 133.657, 3.315 136.191, 1.918 140.958 C 1.262 143.197, 0.994 157.009, 1.190 178.500 C 1.495 211.943, 1.537 212.552, 3.756 215.663 C 5.263 217.776, 12.735 222.733, 26.256 230.589 C 37.390 237.059, 51.429 245.310, 57.454 248.926 C 67.729 255.093, 68.783 255.500, 74.454 255.499 L 80.500 255.499 109.500 238.114 C 125.450 228.553, 140.075 219.209, 142 217.350 L 145.500 213.969 145.790 182.463 L 146.081 150.956 130.290 160.563 C 121.606 165.847, 113.938 170.893, 113.250 171.776 C 112.435 172.823, 112 176.959, 112 183.648 L 112 193.915 108.536 196.679 C 104.796 199.663, 82.097 213.361, 78 215.105 C 73.499 217.022, 68.715 215.327, 53.295 206.351 C 42.329 199.968, 37.636 196.663, 36.464 194.500 C 35.106 191.992, 34.894 188.754, 35.170 174.770 C 35.492 158.443, 35.560 157.982, 38 155.609 C 39.375 154.272, 50.175 147.340, 62 140.204 C 105.551 113.925, 104.532 114.653, 102.432 111.323 C 101.393 109.676, 95.121 105.611, 83.765 99.225 C 75.870 94.785, 71.541 94.913, 62.500 99.853');
const LP_P = new Path2D('M 64 4.469 C 60.425 6.385, 45.817 14.826, 31.537 23.226 C 12.159 34.626, 4.994 39.362, 3.287 41.898 L 1 45.296 1 86.270 L 1 127.244 3.250 125.655 C 4.487 124.781, 8.362 122.364, 11.859 120.283 C 21.194 114.729, 20.987 114.856, 28.274 110.235 L 35 105.969 35 85.389 C 35 68.234, 35.269 64.353, 36.616 62.073 C 39.002 58.035, 69.174 40.999, 73.932 41.004 C 76.556 41.006, 80.642 42.869, 89.377 48.048 C 95.909 51.920, 102.927 55.943, 104.974 56.987 C 111.957 60.549, 112.001 60.760, 111.995 90.715 C 111.990 117.006, 111.949 117.550, 109.745 120.188 C 108.510 121.666, 97.150 129.125, 84.500 136.762 C 40.149 163.540, 44.042 160.857, 44.015 164.664 C 44.004 166.321, 46.048 168.064, 52.750 172.110 C 73.561 184.676, 73.309 184.662, 90.605 174.199 C 138.407 145.283, 141.100 143.527, 143.884 139.464 C 145.962 136.432, 146 135.560, 146 91.138 C 146 41.325, 146.130 42.438, 139.751 37.677 C 137.963 36.343, 126.150 29.277, 113.500 21.975 C 100.850 14.673, 87.800 7.136, 84.500 5.226 C 75.997 0.305, 72.045 0.159, 64 4.469');
const mark = (c, x, y, h, { sepTop = 0, sepBot = 0, aTop = 1, aBot = 1, alpha = 1 } = {}) => {
  const s = h / 257; if (alpha <= 0) return; c.save(); c.globalAlpha *= alpha;
  c.save(); c.globalAlpha *= aBot; c.translate(x, y + sepBot); c.scale(s, s); c.translate(-74, -128); c.fillStyle = C.logoG; c.fill(LP_G); c.restore();
  c.save(); c.globalAlpha *= aTop; c.translate(x, y - sepTop); c.scale(s, s); c.translate(-74, -128); c.fillStyle = C.logoP; c.fill(LP_P); c.restore();
  c.restore();
};
// hole centres inside the mark (svg units): top link (73.5, 85), bottom link (74, 182)
const holeTop = (x, y, h, sep = 0) => [x - 0.5 * h / 257, y + (85 - 128) * h / 257 - sep];
const holeBot = (x, y, h, sep = 0) => [x, y + (182 - 128) * h / 257 + sep];
// strike-through that draws left → right
const strike = (c, x1, y1, x2, y2, k, { col = C.deep, lw = 14 } = {}) => {
  if (k <= 0) return; c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(lerp(x1, x2, k), lerp(y1, y2, k)); c.stroke(); c.restore();
};
// rotated stamp (MARGIN CALL / LIQUIDATION / FULLY REPAID)
const stamp = (c, s, x, y, t, t0, { col = C.amber, size = 64, rot = -0.07, out = 1e9, fill = null } = {}) => {
  const q = seg(t, t0, t0 + 0.22); if (q <= 0) return; const a = fo(t, out, 0.3); if (a <= 0) return;
  const sc = lerp(1.6, 1, MO.cubicOut(q)), tw = mw(c, s, size, 700, 'SG', size * 0.08), pw = tw + size * 1.0, ph = size * 1.6;
  c.save(); c.globalAlpha *= a * clamp(q * 2); c.translate(x, y); c.rotate(rot); c.scale(sc, sc);
  c.beginPath(); c.roundRect(-pw / 2, -ph / 2, pw, ph, 18); c.fillStyle = fill || 'rgba(255,255,255,.92)'; c.fill(); c.lineWidth = 7; c.strokeStyle = col; c.stroke();
  c.font = F(700, size); c.letterSpacing = size * 0.08 + 'px'; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, size * 0.04, size * 0.04); c.restore();
};
const check = (c, x, y, rr, k, { col = C.deep, fill = true } = {}) => {
  if (k <= 0) return; c.save(); c.translate(x, y); const s = MO.backOut(clamp(k * 1.4), 2); c.scale(s, s);
  if (fill) { c.fillStyle = col; c.beginPath(); c.arc(0, 0, rr, 0, Math.PI * 2); c.fill(); }
  c.strokeStyle = fill ? '#fff' : col; c.lineWidth = rr * 0.22; c.lineCap = 'round'; c.lineJoin = 'round';
  const q = clamp(k * 1.6 - 0.3); c.beginPath(); c.moveTo(-rr * 0.42, 0); const mx = -rr * 0.1, my = rr * 0.32;
  if (q < 0.4) c.lineTo(lerp(-rr * 0.42, mx, q / 0.4), lerp(0, my, q / 0.4)); else { c.lineTo(mx, my); c.lineTo(lerp(mx, rr * 0.45, (q - 0.4) / 0.6), lerp(my, -rr * 0.36, (q - 0.4) / 0.6)); }
  c.stroke(); c.restore();
};

// ---------- background: lavender white, two slow glows, a drifting hex grid; tint for the risk beat ----------
const HEXG = (() => { const p = new Path2D(), R = 70, w = Math.sqrt(3) * R;
  for (let row = -12; row < H / (1.5 * R) + 14; row++) for (let col = -1; col < W / w + 2; col++) {
    const x = col * w + (row % 2 ? w / 2 : 0), y = row * 1.5 * R;
    for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2, px = x + R * Math.cos(a), py = y + R * Math.sin(a); i ? p.lineTo(px, py) : p.moveTo(px, py); } p.closePath(); }
  return p; })();
const bg = (c, t, { amber = 0, red = 0 } = {}) => {
  c.fillStyle = C.bg; c.fillRect(0, -H, W, 3 * H);
  glow(c, 540 + Math.sin(t * 0.21) * 170, 620 + Math.cos(t * 0.17) * 140, 820, C.light, 0.42);
  glow(c, 320 + Math.cos(t * 0.13) * 150, 1480 + Math.sin(t * 0.19) * 130, 720, C.peri, 0.2);
  if (amber > 0) glow(c, 540, 1050, 1150, C.amber, 0.22 * amber);
  if (red > 0) glow(c, 540, 1050, 1150, C.red, 0.2 * red);
  c.save(); c.globalAlpha = 0.14; c.strokeStyle = C.deep; c.lineWidth = 2.5; c.translate(0, -((t * 9) % 210)); c.stroke(HEXG); c.restore();
};
const SC = window.SCENES;
// camera helper: zoom never below 1 and centre clamped so the stage never shows an edge
// AMP: every push/punch/to is 2.5× the written depth and moves take ≤ 1.3 s (film gate: in-shot motion has to read, not drift)
const AMP = 2.5;
const amp = (base, ev) => [{ ...base, z: 1 + ((base.z ?? 1) - 1) * AMP }, ev.map(e => {
  const o = { ...e };
  if ((o.kind === 'push' || o.kind === 'punch' || !o.kind) && o.k != null) o.k *= AMP;
  if (o.kind === 'to' && o.z != null) o.z = 1 + (o.z - 1) * AMP;
  if (['push', 'to', 'pull', 'glide'].includes(o.kind || 'push') && o.dur) o.dur = Math.min(o.dur, 1.3);
  return o; })];
const camOf = (base0, ev0, t) => { const [base, ev] = amp(base0, ev0); const k = CAM.track(base, ev, t), z = Math.max(1, k.z), hw = 540 / z, hh = 960 / z; return { x: clamp(k.x, hw, W - hw), y: clamp(k.y, hh, H - hh), z }; };
const withCam = (c, cam, fn) => { c.save(); CAM.apply(c, cam); fn(c); c.restore(); };

// ======================= P1 · 0–14.0 · HOOK =======================
SC.p1 = { draw: (c, lt, t) => {
  bg(c, t);
  const cam = camOf({ x: 540, y: 960, z: 1.0 }, [
    { at: 0, kind: 'push', k: 0.06, x: 540, y: 900, dur: 3.6 },
    { at: V(4.0), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.0 },
    { at: V(5.0), kind: 'glide', x: 540, y: 1000, dur: 2.0 }, { at: V(7.6), kind: 'glide', x: 540, y: 1040, dur: 1.6 },
    { at: V(11.82), kind: 'to', z: 1.0, x: 540, y: 960, dur: 0.8 },
    { at: V(12.6), kind: 'punch', k: 0.05, x: 540, y: 900 }, { at: V(13.0), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.9 },
  ], t);
  withCam(c, cam, g => {
    eyebrow(g, 'BORROW WITHOUT SELLING', 300, t, 0.15, { out: V(11.6) });
    const up = MO.cubicInOut(seg(t, V(4.0), V(4.8)));
    const toMark = MO.cubicInOut(seg(t, V(11.82), V(12.5)));
    const MX = 540, MY = 820, MH = 640;
    const [htx, hty] = holeTop(MX, MY, MH), [hbx, hby] = holeBot(MX, MY, MH);
    // coin group (panel + orbit + coin)
    const cx = lerp(540, 540, up), cy = lerp(800, 560, up), sc = lerp(1, 0.62, up);
    const pq = pop(t, 0.1, 0.55);
    const panelA = 1 - toMark;
    g.save(); g.translate(cx, cy); g.scale(sc * pq, sc * pq);
    hexPanel(g, 0, 0, 290, seg(t, 0.25, 1.1), panelA);
    const oq = seg(t, V(0.58), V(1.1)) * (1 - up);
    if (oq > 0) {
      g.save(); g.globalAlpha = oq; g.setLineDash([4, 14]); g.strokeStyle = C.peri; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 400, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); g.restore();
      for (let i = 0; i < 3; i++) { const a = t * 0.55 + i * Math.PI * 2 / 3 - 0.6; rupee(g, Math.cos(a) * 400, Math.sin(a) * 400, 54 * MO.backOut(clamp((t - V(0.58) - i * 0.14) / 0.4), 2), { alpha: oq }); }
    }
    g.restore();
    // the coin itself travels into the top link of the mark
    const ccx = lerp(cx, htx, toMark), ccy = lerp(cy + Math.sin(t * 1.6) * 8 * sc, hty, toMark), crr = lerp(200 * sc, 74, toMark) * pq;
    // mark assembles around it
    if (toMark > 0) {
      const bq = MO.cubicOut(seg(t, V(12.1), V(12.9)));
      mark(g, MX, MY, MH, { sepBot: lerp(420, 0, bq), aTop: toMark, aBot: clamp(bq * 2) });
      rupee(g, hbx, hby + lerp(420, 0, bq), 62 * clamp(bq * 1.5), { alpha: clamp(bq * 2) });
      const wq = ein(t, V(12.6), 0.6); txt(g, 'pledg', 540, 1250 + (1 - wq) * 30, { size: 132, alpha: wq, ls: -2 });
    }
    coin(g, ccx, ccy, crr);
    // SELL button: appears, gets struck on "selling", greys, drops away
    const sq = pop(t, V(0.3), 0.45), drop = MO.cubicIn(seg(t, V(3.5), V(4.2)));
    if (sq > 0 && drop < 1) {
      const grey = seg(t, V(2.84), V(3.2)), by = 1240 + drop * 260;
      g.save(); g.globalAlpha = 1 - drop; g.translate(540, by); g.scale(sq, sq);
      g.shadowColor = 'rgba(0,8,7,.2)'; g.shadowBlur = 30; g.shadowOffsetY = 12;
      g.beginPath(); g.roundRect(-210, -66, 420, 132, 66); g.fillStyle = lerpHex(C.ink, '#C9CAD6', grey); g.fill(); g.shadowColor = 'transparent';
      txt(g, 'SELL', 0, 4, { size: 58, col: '#FFFFFF', ls: 6 });
      strike(g, -170, 0, 170, 0, MO.cubicOut(seg(t, V(2.84), V(3.2))), { col: C.deep, lw: 14 });
      g.restore();
    }
    // three questions, one per row
    const brk = MO.cubicIn(seg(t, V(11.82), V(12.4)));
    const rows = [['01', 'How much can you borrow?', V(4.4), 'rupee'], ['02', 'What does it cost?', V(6.64), 'pct'], ['03', 'What if the price drops?', V(8.52), 'down']];
    rows.forEach(([n, s, t0, ic], i) => {
      const q = ein(t, t0, 0.5); if (q <= 0) return;
      const y = 900 + i * 180, dx = (1 - q) * 90 + brk * (i % 2 ? 1 : -1) * 900;
      g.save(); g.globalAlpha = q * (1 - brk); g.translate(dx, 0);
      card(g, 540, y, 900, 150, { r: 36 });
      g.fillStyle = C.deep; g.beginPath(); g.arc(165, y, 44, 0, Math.PI * 2); g.fill();
      txt(g, n, 165, y + 2, { f: 'PM', w: 600, size: 34, col: '#fff' });
      txt(g, s, 232, y + 2, { size: 46, align: 'left', maxW: 600 });
      if (ic === 'rupee') rupee(g, 912, y, 36);
      if (ic === 'pct') { g.fillStyle = C.light; g.beginPath(); g.roundRect(876, y - 36, 72, 72, 18); g.fill(); txt(g, '%', 912, y + 2, { size: 46, col: C.deep }); }
      if (ic === 'down') { g.strokeStyle = C.deep; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(874, y - 26); g.lineTo(900, y); g.lineTo(916, y - 12); g.lineTo(948, y + 24); g.stroke(); g.beginPath(); g.moveTo(926, y + 26); g.lineTo(950, y + 26); g.lineTo(950, y + 2); g.stroke(); }
      g.restore();
    });
  });
} };
const lerpHex = (a, b, k) => { const A = PAINT.hex(a), B = PAINT.hex(b); return PAINT.rgb([0, 1, 2].map(i => A[i] + (B[i] - A[i]) * k), 1); };

// ======================= P2 · 14.0–36.2 · HOW MUCH CAN YOU BORROW (LTV) =======================
SC.p2 = { draw: (c, lt, t) => {
  bg(c, t);
  const cam = camOf({ x: 540, y: 960, z: 1.0 }, [
    { at: V(16.2), kind: 'punch', k: 0.05, x: 540, y: 860 }, { at: V(17.0), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.0 },
    { at: V(20.3), kind: 'push', k: 0.06, x: 540, y: 900, dur: 2.2 },
    { at: V(26.8), kind: 'to', z: 1.0, x: 540, y: 1000, dur: 1.2 },
    { at: V(31.6), kind: 'push', k: 0.04, x: 540, y: 960, dur: 1.3 },
    { at: V(34.5), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.2 },
  ], t);
  withCam(c, cam, g => {
    eyebrow(g, 'STEP 1 · HOW MUCH CAN YOU BORROW?', 300, t, V(14.16), { out: V(19.1) });
    // LTV letters → loan / to / value, then shrink into the formula line at the top
    const shrink = MO.cubicInOut(seg(t, V(19.3), V(20.0)));
    if (shrink < 1) {
      const L = [['L', 'LOAN', 300, V(18.14), C.deep], ['T', 'TO', 540, V(18.46), C.peri], ['V', 'VALUE', 780, V(18.7), C.deep]];
      L.forEach(([ch, word, x, t1, col], i) => {
        const q = seg(t, V(16.28) + i * 0.07, V(16.28) + i * 0.07 + 0.22); if (q <= 0) return;
        const s = lerp(1.7, 1, MO.cubicOut(q)), y = lerp(820, 330, shrink), xx = lerp(x, 540 + (i - 1) * 60, shrink);
        g.save(); g.globalAlpha = clamp(q * 2) * (1 - shrink); g.translate(xx, y); g.scale(s * lerp(1, 0.2, shrink), s * lerp(1, 0.2, shrink));
        txt(g, ch, 0, 0, { size: 300, col: seg(t, t1, t1 + 0.2) > 0 ? col : C.ink }); g.restore();
        const wq = ein(t, t1, 0.4); txt(g, word, x, 1030 + (1 - wq) * 24, { f: 'PM', w: 600, size: 52, col, ls: 8, alpha: wq * (1 - shrink) });
        if (i < 2) { const aq = ein(t, t1 + 0.1, 0.3) * (1 - shrink); txt(g, '·', x + 120, 1030, { f: 'PM', size: 52, col: C.grey, alpha: aq }); }
      });
    }
    // formula line: LTV = LOAN ÷ VALUE, later with the numbers
    const fq = ein(t, V(19.6), 0.5), swap = seg(t, V(28.8), V(29.2));
    if (fq > 0) {
      card(g, 540, 330, 760, 120, { r: 60, alpha: fq });
      txt(g, 'LTV = LOAN ÷ VALUE', 540, 334, { size: 50, col: C.deep, alpha: fq * (1 - swap), ls: 1 });
      txt(g, '₹1L ÷ ₹2L = 50% LTV', 540, 334, { size: 50, col: C.deep, alpha: fq * swap, ls: 1 });
    }
    // coin worth ₹2 lakh
    const cq = pop(t, V(20.64), 0.55);
    const lift = MO.cubicInOut(seg(t, V(26.9), V(27.6)));
    const ccy = lerp(720, 600, lift), crr = lerp(190, 150, lift);
    if (cq > 0) {
      hexPanel(g, 540, ccy, crr * 1.45, seg(t, V(20.6), V(21.4)), 1);
      coin(g, 540, ccy + Math.sin(t * 1.5) * 6, crr * cq);
      // 50% sweep across the coin
      const sw = MO.cubicInOut(seg(t, V(24.6), V(25.5)));
      if (sw > 0) {
        g.save(); g.translate(540, ccy + Math.sin(t * 1.5) * 6); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, crr * 1.02, -Math.PI / 2, -Math.PI / 2 + sw * Math.PI); g.closePath();
        g.fillStyle = 'rgba(91,94,166,.55)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -crr * 1.02); g.lineTo(0, crr * 1.02); g.globalAlpha = sw; g.stroke(); g.restore();
        pill(g, '50% INITIAL LTV', 800, ccy - crr * 0.95, { size: 26, scale: pop(t, V(25.3), 0.4), alpha: fo(t, V(31.7), 0.4) });
      }
      // value tag
      const vq = ein(t, V(21.3), 0.4) * fo(t, V(26.8));
      if (vq > 0) { const n = lerp(0, 200000, MO.cubicOut(seg(t, V(21.66), V(22.6))));
        card(g, 540, 990, 640, 150, { r: 75, alpha: vq });
        txt(g, 'WORTH', 272, 992, { f: 'PM', w: 600, size: 28, col: C.inkL, ls: 4, alpha: vq, align: 'left' });
        txt(g, inr(n), 812, 994, { size: 74, alpha: vq, align: 'right' }); }
      // chain from coin to the loan card, ₹1 lakh
      const chk = MO.cubicOut(seg(t, V(27.2), V(28.0)));
      chain(g, 540, ccy + crr + 10, 540, 1040, { k: chk, size: 30, col: C.peri });
      const lq = pop(t, V(27.9), 0.5, 1.4);
      if (lq > 0) { g.save(); g.translate(540, 1160); g.scale(lq, lq);
        card(g, 0, 20, 780, 270, { r: 44, stroke: C.light, lw: 4 });
        txt(g, 'YOU CAN BORROW UP TO', 0, -58, { f: 'PM', w: 600, size: 28, col: C.inkL, ls: 4 });
        txt(g, inr(lerp(0, 100000, MO.cubicOut(seg(t, V(28.1), V(29.0))))), 0, 26, { size: 104, col: C.deep });
        txt(g, 'subject to approval', 0, 108, { f: 'IN', w: 500, size: 30, col: C.inkM, alpha: ein(t, V(29.44), 0.4) });
        g.restore(); }
      // collateral: deep hex locks around the coin
      const hq = MO.cubicInOut(seg(t, V(32.0), V(32.9)));
      hexLine(g, 540, ccy, crr * 1.45, hq, { col: C.deep, lw: 12 });
      if (hq > 0.6) { const lk = pop(t, V(32.7), 0.4); lock(g, 540, ccy + crr * 1.45, 36 * lk, false); }
      pill(g, 'COLLATERAL', 540 - 300, ccy - crr * 0.4, { size: 30, fg: '#fff', bg: C.deep, stroke: null, scale: pop(t, V(32.8), 0.4) });
      // simple, right? a tick by the loan card
      check(g, 905, 1065, 40, seg(t, V(34.6), V(35.2)));
    }
  });
} };
// padlock (open = shackle lifted)
const lock = (c, x, y, s, open) => {
  if (s <= 0) return; c.save(); c.translate(x, y);
  c.fillStyle = C.deep; c.beginPath(); c.arc(0, 0, s * 1.35, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = s * 0.2; c.beginPath(); c.arc(0, -s * 0.15 - (open ? s * 0.3 : 0), s * 0.4, Math.PI, 0); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-s * 0.6, -s * 0.15, s * 1.2, s * 0.85, s * 0.15); c.fill(); c.restore();
};

// ======================= P3 · 36.2–50.0 · LOAN CARD, ₹16,000? NOT QUITE =======================
SC.p3 = { draw: (c, lt, t) => {
  bg(c, t);
  const cam = camOf({ x: 540, y: 960, z: 1.0 }, [
    { at: V(36.5), kind: 'push', k: 0.05, x: 540, y: 820, dur: 3.0 },
    { at: V(44.6), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.8 },
    { at: V(45.52), kind: 'slam' },
    { at: V(48.28), kind: 'punch', k: 0.05, x: 540, y: 1120 }, { at: V(48.9), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.0 },
  ], t);
  withCam(c, cam, g => {
    eyebrow(g, 'STEP 2 · WHAT DOES IT COST?', 300, t, V(36.44));
    const up = MO.cubicInOut(seg(t, V(44.6), V(45.3)));
    const cq = pop(t, V(36.8), 0.55, 1.3);
    if (cq > 0) {
      g.save(); g.translate(540, lerp(780, 640, up)); g.scale(cq * lerp(1, 0.82, up), cq * lerp(1, 0.82, up));
      card(g, 0, 0, 880, 520, { r: 44 });
      coin(g, -340, -190, 34); txt(g, 'YOUR LOAN', -290, -188, { f: 'PM', w: 600, size: 30, col: C.deep, ls: 5, align: 'left' });
      const rows = [['Amount', inr(100000), V(39.4)], ['Tenure', '12 months', V(40.74)], ['Interest', '16% p.a.', V(41.98)]];
      rows.forEach(([a, b, t0], i) => { const q = ein(t, t0, 0.45); const y = -80 + i * 120;
        g.strokeStyle = 'rgba(147,149,211,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-380, y - 60); g.lineTo(380, y - 60); g.stroke();
        txt(g, a, -380, y, { f: 'IN', w: 500, size: 40, col: C.inkM, align: 'left', alpha: q });
        txt(g, b, 380 + (1 - q) * 40, y, { size: 60, align: 'right', alpha: q }); });
      g.restore();
    }
    // the naive maths
    const nq = ein(t, V(44.9), 0.4);
    txt(g, '₹1,00,000 × 16% =', 540, 1000, { f: 'PM', w: 600, size: 40, col: C.inkM, alpha: nq * lerp(1, 0.45, seg(t, V(48.3), V(48.7))) });
    const bq = seg(t, V(45.52), V(45.72));
    if (bq > 0) {
      const grey = seg(t, V(48.6), V(49.1));
      txt(g, '₹16,000?', 540, 1160, { size: 190, col: lerpHex(C.ink, '#B9BACB', grey), ls: -3 });
      const w = mw(g, '₹16,000?', 190, 700, 'SG', -3);
      strike(g, 540 - w / 2 - 20, 1180, 540 + w / 2 + 20, 1140, MO.cubicOut(seg(t, V(48.28), V(48.6))), { col: C.deep, lw: 18 });
      stamp(g, 'NOT QUITE', 540, 1330, t, V(48.6), { col: C.deep, size: 54, rot: -0.05 });
    }
  });
} };

// ======================= P4 · 50.0–72.3 · REDUCING BALANCE · HERO ≈ ₹8,877 =======================
const BX = 150, BW = 54, BG = 13, BASE = 1200, BMAX = 480, ICAP = 0.06;  // bars: x, width, gap, baseline, max height; interest cap px per ₹
const barX = i => BX + i * (BW + BG) + BW / 2;
const barH = i => BAL[i] / P0 * BMAX;
SC.p4 = { draw: (c, lt, t) => {
  bg(c, t);
  const cam = camOf({ x: 540, y: 960, z: 1.0 }, [
    { at: V(50.5), kind: 'push', k: 0.04, x: 540, y: 1000, dur: 2.0 },
    { at: V(57.9), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.0 },
    { at: V(61.3), kind: 'push', k: 0.07, x: 540, y: 900, dur: 1.3 },
    { at: V(65.3), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.0 },
    { at: V(67.4), kind: 'push', k: 0.05, x: 420, y: 900, dur: 1.2 },
    { at: V(69.5), kind: 'glide', x: 760, y: 1100, dur: 1.6 },
    { at: V(71.4), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.8 },
  ], t);
  withCam(c, cam, g => {
    eyebrow(g, 'REDUCING-BALANCE INTEREST', 300, t, V(50.4), { out: V(57.8) });
    // axis + bars (loan left at the start of each month)
    const aq = ein(t, V(50.4), 0.5);
    g.save(); g.globalAlpha = aq; g.strokeStyle = 'rgba(91,94,166,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(BX - 20, BASE); g.lineTo(BX + 12 * (BW + BG) + 6, BASE); g.stroke(); g.restore();
    txt(g, 'MONTH 1', barX(0) - 10, BASE + 42, { f: 'PM', w: 500, size: 24, col: C.inkL, align: 'left', alpha: aq });
    txt(g, '12', barX(11), BASE + 42, { f: 'PM', w: 500, size: 24, col: C.inkL, alpha: aq });
    txt(g, 'LOAN LEFT', BX - 14, BASE - BMAX - 172, { f: 'PM', w: 600, size: 26, col: C.inkL, ls: 3, align: 'left', alpha: ein(t, V(51.0), 0.4) * fo(t, V(52.6)) });
    for (let i = 0; i < 12; i++) {
      const q = MO.cubicOut(seg(t, V(50.6) + i * 0.12, V(50.6) + i * 0.12 + 0.5)); if (q <= 0) continue;
      const h = barH(i) * q, x = barX(i) - BW / 2;
      const gr = g.createLinearGradient(0, BASE - h, 0, BASE); gr.addColorStop(0, '#C9CCF4'); gr.addColorStop(1, '#E3E4FA');
      g.fillStyle = gr; g.beginPath(); g.roundRect(x, BASE - h, BW, h, [10, 10, 0, 0]); g.fill();
      g.strokeStyle = C.light; g.lineWidth = 2; g.stroke();
      // interest cap on top of each bar; flies into the hero counter, comes back as a ghost for the explanation
      const capH = INT[i] * ICAP, ci = ein(t, V(58.4) + i * 0.08, 0.4);
      const fly = MO.cubicInOut(seg(t, V(60.7) + i * 0.05, V(60.7) + i * 0.05 + 0.45));
      const back = ein(t, V(65.4) + i * 0.05, 0.4);
      if (ci > 0 && fly < 1) {
        const tx = lerp(x, 540 - BW / 2, fly), ty = lerp(BASE - h - capH - 6, 480, fly);
        g.save(); g.globalAlpha = ci * (1 - fly * fly); g.fillStyle = C.deep; g.beginPath(); g.roundRect(tx, ty, BW, Math.max(6, capH * lerp(1, 0.3, fly)), 8); g.fill(); g.restore();
      }
      if (back > 0) { g.save(); g.globalAlpha = back; g.fillStyle = C.deep; g.beginPath(); g.roundRect(x, BASE - h - capH - 6, BW, Math.max(6, capH), 8); g.fill(); g.restore(); }
    }
    txt(g, '₹1,00,000', barX(0) - 10, BASE - BMAX - 122, { size: 40, col: C.ink, align: 'left', alpha: ein(t, V(51.2), 0.4) * fo(t, V(52.6)) });
    // EMI card → shrinks to a top pill
    const eq = pop(t, V(52.96), 0.5, 1.4), em = MO.cubicInOut(seg(t, V(57.9), V(58.6)));
    if (eq > 0 && em < 1) { g.save(); g.translate(540, 500); g.scale(eq * (1 - em * 0.4), eq * (1 - em * 0.4)); g.globalAlpha = 1 - em;
      card(g, 0, 0, 660, 190, { r: 48, stroke: C.light, lw: 4 });
      txt(g, 'MONTHLY EMI', 0, -46, { f: 'PM', w: 600, size: 28, col: C.inkL, ls: 4 });
      txt(g, '≈ ' + inr(lerp(0, 9073, MO.cubicOut(seg(t, V(54.0), V(54.95))))), 0, 30, { size: 88, col: C.deep });
      g.restore(); }
    pill(g, 'EMI ≈ ₹9,073 / MONTH', 540, 300, { size: 28, alpha: em * fo(t, V(65.2)) });
    pill(g, 'EMI ≈ ₹9,073 / MONTH', 540, 300, { size: 28, alpha: ein(t, V(65.4), 0.4) });
    // HERO: total interest counts as the caps arrive
    const hq = pop(t, V(60.75), 0.4, 1.3), hs = MO.cubicInOut(seg(t, V(65.2), V(65.9)));
    if (hq > 0 && hs < 1) {
      let got = 0; for (let i = 0; i < 12; i++) got += INT[i] * MO.cubicInOut(seg(t, V(60.7) + i * 0.05 + 0.25, V(60.7) + i * 0.05 + 0.45));
      const shown = Math.round(got / ISUM * 8877);
      g.save(); g.translate(540, lerp(480, 420, hs)); g.scale(hq * (1 - hs * 0.5), hq * (1 - hs * 0.5)); g.globalAlpha = 1 - hs;
      card(g, 0, 0, 820, 300, { r: 56, stroke: C.deep, lw: 5 });
      txt(g, 'TOTAL INTEREST · 12 MONTHS', 0, -92, { f: 'PM', w: 600, size: 28, col: C.inkL, ls: 4 });
      txt(g, '≈ ' + inr(shown), 0, 20, { size: 150, col: C.deep, ls: -2 });
      const gq = ein(t, V(62.2), 0.4);
      txt(g, 'not ₹16,000', 0, 112, { f: 'IN', w: 500, size: 34, col: C.inkL, alpha: gq });
      if (gq > 0) { const fw = mw(g, 'not ₹16,000', 34, 500, 'IN'), pw = mw(g, '₹16,000', 34, 500, 'IN'); strike(g, fw / 2 - pw - 4, 112, fw / 2 + 4, 112, MO.cubicOut(seg(t, V(62.4), V(62.7))), { col: C.deep, lw: 4 }); }
      g.restore();
    }
    // explanation: interest on what you still owe
    pill(g, 'MONTH 1 INTEREST ₹1,333', 400, BASE - BMAX - 150, { size: 26, fg: '#fff', bg: C.deep, stroke: null, scale: pop(t, V(67.62), 0.4), alpha: fo(t, V(71.6)) });
    const arr = MO.cubicInOut(seg(t, V(69.6), V(70.9)));
    if (arr > 0) { g.save(); g.strokeStyle = C.deep; g.lineWidth = 6; g.setLineDash([2, 14]); g.lineCap = 'round'; g.beginPath();
      for (let i = 0; i <= 11 * arr; i++) { const x = barX(i), y = BASE - barH(i) - INT[i] * ICAP - 40; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); }
    pill(g, 'MONTH 12 ₹119', barX(11) - 70, BASE - barH(11) - 150, { size: 26, fg: '#fff', bg: C.deep, stroke: null, scale: pop(t, V(70.84), 0.4) });
  });
} };

// ======================= P5 · 72.3–84.7 · TOTAL BORROWING COST =======================
SC.p5 = { draw: (c, lt, t) => {
  bg(c, t);
  const cam = camOf({ x: 540, y: 960, z: 1.0 }, [
    { at: V(72.4), kind: 'push', k: 0.05, x: 540, y: 820, dur: 2.4 },
    { at: V(77.7), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.0 },
    { at: V(80.4), kind: 'push', k: 0.05, x: 540, y: 1000, dur: 1.2 },
    { at: V(83.6), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.0 },
  ], t);
  withCam(c, cam, g => {
    eyebrow(g, 'TOTAL BORROWING COST', 300, t, V(72.4));
    const cq = pop(t, V(72.35), 0.5, 1.3); if (cq <= 0) return;
    g.save(); g.translate(540, 860); g.scale(cq, cq);
    card(g, 0, 0, 880, 760, { r: 48 });
    // receipt teeth at the bottom edge
    txt(g, 'ON ₹1,00,000 · 12 MONTHS', 0, -310, { f: 'PM', w: 600, size: 28, col: C.inkL, ls: 4 });
    const row = (a, sub, b, y, t0) => { const q = ein(t, t0, 0.45); txt(g, a, -380, y - (sub ? 18 : 0), { f: 'IN', w: 500, size: 42, col: C.ink, align: 'left', alpha: q });
      if (sub) txt(g, sub, -380, y + 30, { f: 'IN', w: 500, size: 30, col: C.inkL, align: 'left', alpha: q });
      txt(g, b, 380 + (1 - q) * 40, y, { size: 64, align: 'right', alpha: q }); };
    row('Interest', 'reducing balance', '≈ ₹8,877', -170, V(72.5));
    row('Processing fee', '2.36%, one time', '₹2,360', 0, V(74.22));
    pill(g, 'INCL. GST', -200, 70, { size: 24, scale: pop(t, V(76.58), 0.4) });
    // divider draws, then the total
    const dq = MO.cubicOut(seg(t, V(77.86), V(78.4)));
    g.strokeStyle = C.deep; g.lineWidth = 4; g.setLineDash([14, 12]); g.beginPath(); g.moveTo(-380, 140); g.lineTo(lerp(-380, 380, dq), 140); g.stroke(); g.setLineDash([]);
    const tq = ein(t, V(78.5), 0.5);
    if (tq > 0) {
      g.save(); g.globalAlpha = tq; g.fillStyle = C.xl; g.beginPath(); g.roundRect(-410, 180, 820, 170, 36); g.fill(); g.restore();
      txt(g, 'Total cost', -370, 265, { f: 'IN', w: 700, size: 44, col: C.deep, align: 'left', alpha: tq });
      txt(g, '≈ ' + inr(lerp(0, 11237, MO.cubicOut(seg(t, V(80.0), V(80.9))))), 375, 268, { size: 96, col: C.deep, align: 'right', alpha: tq });
    }
    g.restore();
  });
} };

// ======================= P6 · 84.7–113.9 · WHAT IF BITCOIN'S PRICE FALLS =======================
const GX = 540, GY = 1210, GR = 240, GT = 44;           // LTV gauge: 0% at the left, 100% at the right
const gaugeAng = p => Math.PI + clamp(p / 100) * Math.PI;
const gauge = (c, ltv, t, a = 1, labels = true) => {
  c.save(); c.globalAlpha *= a; c.lineCap = 'butt';
  const zone = (p0, p1, col) => { c.strokeStyle = col; c.lineWidth = GT; c.beginPath(); c.arc(GX, GY, GR, gaugeAng(p0), gaugeAng(p1)); c.stroke(); };
  zone(0, 70, '#DCDDF8'); zone(70, 80, C.amberL); zone(80, 100, C.redL);
  // filled up to the current LTV
  const col = ltv >= 80 ? C.red : ltv >= 70 ? C.amber : C.deep;
  c.strokeStyle = col; c.lineWidth = GT; c.beginPath(); c.arc(GX, GY, GR, Math.PI, gaugeAng(ltv)); c.stroke();
  // ticks
  (labels ? [[50, '50'], [70, '70'], [80, '80']] : [[50, ''], [70, ''], [80, '']]).forEach(([p, s]) => { const an = gaugeAng(p); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(GX + Math.cos(an) * (GR - GT / 2), GY + Math.sin(an) * (GR - GT / 2)); c.lineTo(GX + Math.cos(an) * (GR + GT / 2), GY + Math.sin(an) * (GR + GT / 2)); c.stroke();
    if (s) txt(c, s + '%', GX + Math.cos(an) * (GR + 62), GY + Math.sin(an) * (GR + 62), { f: 'PM', w: 600, size: 26, col: C.inkL }); });
  // needle
  const an = gaugeAng(ltv); c.strokeStyle = C.ink; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(GX, GY); c.lineTo(GX + Math.cos(an) * (GR - 50), GY + Math.sin(an) * (GR - 50)); c.stroke();
  c.fillStyle = C.ink; c.beginPath(); c.arc(GX, GY, 18, 0, Math.PI * 2); c.fill();
  txt(c, Math.round(ltv) + '%', GX, GY + 92, { size: 92, col });
  txt(c, 'LTV', GX, GY + 158, { f: 'PM', w: 600, size: 24, col: C.inkL, ls: 6 });
  c.restore();
};
// collateral value over time → LTV = 1,00,000 / value
const valAt = t => {
  let v = 200000;
  v = lerp(v, 166667, MO.cubicInOut(seg(t, V(88.6), V(92.6))));
  v = lerp(v, 142857, MO.cubicInOut(seg(t, V(94.3), V(95.4))));
  v = lerp(v, 125000, MO.cubicInOut(seg(t, V(103.4), V(104.6))));
  return v;
};
SC.p6 = { draw: (c, lt, t) => {
  const val = valAt(t), ltv = P0 / val * 100;
  const amb = seg(t, V(94.4), V(95.4)) * fo(t, V(103.4), 0.6), rd = seg(t, V(104.0), V(104.8));
  bg(c, t, { amber: amb, red: rd });
  const cam = camOf({ x: 540, y: 960, z: 1.0 }, [
    { at: V(85.0), kind: 'push', k: 0.04, x: 540, y: 900, dur: 2.0 },
    { at: V(88.4), kind: 'push', k: 0.05, x: 540, y: 960, dur: 1.2 },
    { at: V(91.6), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.0 },
    { at: V(94.46), kind: 'punch', k: 0.05, x: 540, y: 1150 }, { at: V(95.3), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.9 },
    { at: V(101.58), kind: 'punch', k: 0.03, x: 540, y: 1000 },
    { at: V(104.38), kind: 'punch', k: 0.06, x: 540, y: 1150 }, { at: V(105.1), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.9 },
    { at: V(109.3), kind: 'push', k: 0.05, x: 540, y: 1000, dur: 1.2 },
    { at: V(112.3), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.6 }, { at: V(112.68), kind: 'punch', k: 0.03, x: 540, y: 1000 },
  ], t);
  withCam(c, cam, g => {
    eyebrow(g, "WHAT IF BITCOIN'S PRICE FALLS?", 300, t, V(84.86));
    const inq = ein(t, V(85.2), 0.6);
    // collateral coin (left) shrinks with its value; loan card (right) stays the same
    const CX = 300, CY = 540, crr = 130 * Math.sqrt(val / 200000);
    const cut = 0.1 * MO.cubicInOut(seg(t, V(109.4), V(110.2)));
    const strain = clamp((ltv - 62) / 18);
    chain(g, CX + crr + 6, CY, 600, CY, { k: inq, size: 28, col: lerpHex(C.peri, ltv >= 80 ? C.red : C.amber, strain), strain, t });
    hexPanel(g, CX, CY, 190, inq, 1);
    coin(g, CX, CY + (1 - inq) * 40, crr * inq, { cut });
    if (cut > 0) { const fall = seg(t, V(110.2), V(111.8)); coinWedge(g, CX - fall * 60, CY + fall * fall * 420, crr, 0.1, { alpha: 1 - fall }); }
    // price falling arrow
    const pa = ein(t, V(88.42), 0.4) * fo(t, V(93.6));
    if (pa > 0) { g.save(); g.globalAlpha = pa; g.translate(CX - 170, CY - 120 + Math.sin(t * 5) * 6); g.strokeStyle = C.red; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(0, -40); g.lineTo(0, 40); g.moveTo(-28, 14); g.lineTo(0, 42); g.lineTo(28, 14); g.stroke(); g.restore(); }
    // value pill under the coin
    card(g, CX, 765, 330, 96, { r: 48, alpha: inq });
    txt(g, inr(val), CX, 767, { size: 46, alpha: inq, col: val < 199000 ? lerpHex(C.ink, C.red, clamp((200000 - val) / 40000)) : C.ink });
    txt(g, 'COLLATERAL', CX, 832, { f: 'PM', w: 600, size: 22, col: C.inkL, ls: 4, alpha: inq });
    // loan card
    card(g, 790, CY, 380, 240, { r: 40, alpha: inq, stroke: C.light, lw: 4 });
    txt(g, 'LOAN', 790, CY - 62, { f: 'PM', w: 600, size: 26, col: C.inkL, ls: 5, alpha: inq });
    txt(g, inr(100000), 790, CY + 14, { size: 62, col: C.deep, alpha: inq });
    txt(g, 'stays the same', 790, CY + 74, { f: 'IN', w: 500, size: 26, col: C.inkL, alpha: inq * ein(t, V(90.0), 0.4) });
    // margin call options, attached to the two objects
    const oa = fo(t, V(102.4));
    pill(g, '+ ADD BITCOIN', CX, 888, { size: 28, fg: '#fff', bg: C.amber, stroke: null, scale: pop(t, V(97.18), 0.4), alpha: oa });
    pill(g, '– REPAY PART', 790, 888, { size: 28, fg: '#fff', bg: C.amber, stroke: null, scale: pop(t, V(98.82), 0.4), alpha: oa });
    // timer ring for "within the applicable time"
    const tq = seg(t, V(107.2), V(108.6)), ta = fo(t, V(109.3));
    if (tq > 0 && ta > 0) { g.save(); g.globalAlpha = ta; g.strokeStyle = C.red; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(CX, CY, 205, -Math.PI / 2, -Math.PI / 2 + (1 - tq) * Math.PI * 2); g.stroke(); g.restore(); }
    // gauge
    gauge(g, ltv, t, inq);
    stamp(g, 'MARGIN CALL', 540, 1130, t, V(101.58), { col: C.amber, size: 66, out: V(103.3) });
    stamp(g, 'LIQUIDATION', 540, 1130, t, V(112.68), { col: C.red, size: 66, rot: 0.05 });
    pill(g, 'PART MAY BE SOLD', CX, 888, { size: 26, fg: '#fff', bg: C.red, stroke: null, scale: pop(t, V(110.6), 0.4), alpha: fo(t, V(112.5)) });
  });
} };

// ======================= P7 · 113.9–121.9 · EVERY EMI LOWERS YOUR LTV =======================
SC.p7 = { draw: (c, lt, t) => {
  bg(c, t);
  const cam = camOf({ x: 540, y: 960, z: 1.06 }, [{ at: V(114.0), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.6 }, { at: V(119.3), kind: 'push', k: 0.06, x: 540, y: 1040, dur: 1.3 }], t);
  const COLV = 200000;
  let paid = 0; for (let i = 0; i < 6; i++) paid += MO.cubicOut(seg(t, V(115.0) + i * 0.45, V(115.0) + i * 0.45 + 0.35));
  const k = Math.floor(paid), f = paid - k, bal = lerp(BAL[k], BAL[Math.min(12, k + 1)], f);
  const ltv = bal / COLV * 100;
  withCam(c, cam, g => {
    eyebrow(g, 'EVERY EMI LOWERS YOUR LTV', 300, t, V(114.14));
    txt(g, 'same ₹2,00,000 collateral as before', 540, 352, { f: 'IN', w: 500, size: 28, col: C.inkM, alpha: ein(t, V(114.4), 0.5) });
    const CX = 300, CY = 540;
    chain(g, CX + 125, CY, 600, CY, { size: 28, col: C.peri });
    hexPanel(g, CX, CY, 190, 1, 1); coin(g, CX, CY + Math.sin(t * 1.5) * 6, 130 * Math.sqrt(COLV / 200000));
    card(g, CX, 765, 330, 96, { r: 48 }); txt(g, inr(COLV), CX, 767, { size: 46 }); txt(g, 'COLLATERAL', CX, 832, { f: 'PM', w: 600, size: 22, col: C.inkL, ls: 4 });
    card(g, 790, CY, 380, 240, { r: 40, stroke: C.light, lw: 4 });
    txt(g, 'LOAN LEFT', 790, CY - 62, { f: 'PM', w: 600, size: 26, col: C.inkL, ls: 5 });
    txt(g, '≈ ' + inr(bal), 790, CY + 14, { size: 58, col: C.deep });
    // EMI ticks, one per paid month
    for (let i = 0; i < 12; i++) { const x = 175 + i * 66, y = 892; g.strokeStyle = C.light; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 24, 0, Math.PI * 2); g.stroke();
      const q = seg(t, V(115.0) + i * 0.45, V(115.0) + i * 0.45 + 0.35); if (i < 6) check(g, x, y, 24, q); }
    gauge(g, ltv, t, 1, false);
  });
} };

// ======================= P8 · 121.9–140.2 · WHERE YOUR BITCOIN GOES: 2-OF-3 VAULT · RELEASED =======================
SC.p8 = { draw: (c, lt, t) => {
  bg(c, t);
  const cam = camOf({ x: 540, y: 960, z: 1.0 }, [
    { at: V(122.0), kind: 'push', k: 0.06, x: 540, y: 760, dur: 2.0 },
    { at: V(124.5), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.2 },
    { at: V(130.2), kind: 'glide', x: 540, y: 1080, dur: 1.4 },
    { at: V(132.1), kind: 'punch', k: 0.025, x: 540, y: 960 }, { at: V(132.8), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.0 },
    { at: V(137.4), kind: 'push', k: 0.06, x: 540, y: 900, dur: 1.3 },
  ], t);
  withCam(c, cam, g => {
    eyebrow(g, 'WHERE DOES YOUR BITCOIN GO?', 300, t, V(121.84), { out: V(124.3) });
    eyebrow(g, 'MULTISIGNATURE CUSTODY', 300, t, V(124.6));
    const VX = 540, VY = 760, VR = 300;
    const vq = MO.cubicInOut(seg(t, V(124.56), V(125.6)));      // vault outline draws
    const door = MO.cubicInOut(seg(t, V(125.6), V(126.4)));     // door closes over the coin
    const open = MO.cubicInOut(seg(t, V(137.4), V(138.3)));     // door swings away
    const rel = MO.cubicInOut(seg(t, V(137.7), V(139.0)));      // coin floats up and free
    // the coin, with a question bubble first
    const cy = lerp(lerp(700, VY, seg(t, V(124.4), V(125.4))), 560, rel), crr = lerp(lerp(170, 120, seg(t, V(124.4), V(125.4))), 190, rel);
    if (rel > 0) glow(g, VX, cy, 420, '#FFD08A', 0.45 * rel);
    hexPanel(g, VX, VY, VR, vq, 1 - open);
    coin(g, VX, cy + Math.sin(t * 1.5) * 6, crr * pop(t, V(122.0), 0.5));
    const qb = pop(t, V(122.4), 0.4) * fo(t, V(124.3));
    if (qb > 0) { g.save(); g.translate(VX + 170, 520); g.scale(qb, qb); g.fillStyle = C.deep; g.beginPath(); g.arc(0, 0, 54, 0, Math.PI * 2); g.fill(); txt(g, '?', 0, 4, { size: 70, col: '#fff' }); g.restore(); }
    // vault door: deep hex with a glass porthole, dial and bolts
    if (door > 0 && open < 1) {
      g.save(); g.translate(VX + open * 640, VY); g.rotate(open * 0.5); g.globalAlpha = door * (1 - open);
      const p = hexPath(0, 0, VR * 0.94, 0.12); const gr = g.createLinearGradient(0, -VR, 0, VR); gr.addColorStop(0, '#7C7FC4'); gr.addColorStop(1, '#474A8E');
      g.fillStyle = gr; g.fill(p); g.lineWidth = 10; g.strokeStyle = C.light; g.stroke(p);
      // porthole (coin visible behind)
      g.save(); g.beginPath(); g.arc(0, 0, 138, 0, Math.PI * 2); g.clip(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-140, -140, 280, 280); g.restore();
      g.lineWidth = 14; g.strokeStyle = '#D9DAF7'; g.beginPath(); g.arc(0, 0, 138, 0, Math.PI * 2); g.stroke();
      // bolts
      const bolt = seg(t, V(126.0), V(126.5)) - seg(t, V(136.6), V(137.2)) * 1;
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3, rr = 200 + bolt * 30; g.fillStyle = '#D9DAF7'; g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, 14, 0, Math.PI * 2); g.fill(); }
      // dial spins on "digital vault"
      const sp = MO.cubicInOut(seg(t, V(128.88), V(129.8))) * Math.PI * 1.5;
      g.save(); g.translate(0, 205); g.rotate(sp); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 0.1, 0, 7); g.stroke(); g.restore();
      g.restore();
      // coin behind the porthole: redraw clipped so it reads "inside"
      g.save(); g.globalAlpha = door * (1 - open); g.beginPath(); g.arc(VX + open * 640, VY, 132, 0, Math.PI * 2); g.clip(); coin(g, VX, cy + Math.sin(t * 1.5) * 6, crr); g.restore();
    }
    pill(g, 'DIGITAL VAULT', VX, VY - VR - 40, { size: 28, fg: '#fff', bg: C.deep, stroke: null, scale: pop(t, V(128.88), 0.4), alpha: fo(t, V(130.0)) });
    // three keys, two turn
    const keys = [['YOU', V(130.6)], ['LENDER', V(131.0)], ['CUSTODIAN', V(131.38)]], ka = fo(t, V(134.2));
    keys.forEach(([s, t0], i) => {
      const q = pop(t, t0, 0.4); if (q <= 0 || ka <= 0) return; const x = 225 + i * 315, y = 1230, on = i < 2 ? seg(t, V(131.7) + i * 0.25, V(131.9) + i * 0.25) : 0;
      g.save(); g.globalAlpha = ka; g.translate(x, y); g.scale(q, q);
      card(g, 0, 0, 262, 180, { r: 36, stroke: on > 0 ? C.deep : 'rgba(147,149,211,.45)', lw: on > 0 ? 6 : 3, fill: on > 0 ? '#F1F1FD' : C.white });
      keyIcon(g, 0, -30, 34, on * Math.PI / 2, on > 0 ? C.deep : C.grey);
      txt(g, s, 0, 52, { f: 'PM', w: 600, size: 26, col: on > 0 ? C.deep : C.inkL, ls: 3 });
      g.restore();
      if (on > 0) { g.save(); g.globalAlpha = on * ka * 0.8; g.strokeStyle = C.deep; g.lineWidth = 5; g.setLineDash([3, 12]); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 100); g.lineTo(lerp(x, VX, 0.6), VY + VR * 0.75); g.stroke(); g.restore(); }
    });
    pill(g, '2 OF 3 KEYS', VX, VY + VR + 40, { size: 32, fg: '#fff', bg: C.deep, stroke: null, scale: pop(t, V(132.1), 0.4), alpha: fo(t, V(134.2)) });
    // loan repaid → the chain between vault and loan card snaps, coin is released
    const lq = ein(t, V(134.5), 0.5) * fo(t, V(138.3), 0.5);
    if (lq > 0) {
      const gap = MO.cubicIn(seg(t, V(137.4), V(138.2))) * 120;
      chain(g, VX, VY + VR - 10, VX, 1140, { k: lq, size: 28, col: C.peri, gap, alpha: 1 - seg(t, V(138.2), V(138.9)) });
      card(g, VX, 1240 + (1 - lq) * 60, 600, 200, { r: 40, alpha: lq, stroke: C.light, lw: 4 });
      txt(g, 'LOAN ₹1,00,000', VX, 1196 + (1 - lq) * 60, { size: 50, col: C.deep, alpha: lq });
      if (lq > 0.02) { g.save(); g.globalAlpha = lq; stamp(g, 'FULLY REPAID', VX, 1282, t, V(135.58), { col: C.deep, size: 40, rot: -0.04 }); g.restore(); }
    }
    pill(g, 'COLLATERAL RELEASED', VX, 830, { size: 30, fg: '#fff', bg: C.deep, stroke: null, scale: pop(t, V(138.86), 0.45) });
  });
} };
const keyIcon = (c, x, y, s, turn, col) => { c.save(); c.translate(x, y); c.rotate(turn); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = s * 0.28; c.lineCap = 'round';
  c.beginPath(); c.arc(-s * 0.7, 0, s * 0.55, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(-s * 0.15, 0); c.lineTo(s * 1.2, 0); c.moveTo(s * 0.8, 0); c.lineTo(s * 0.8, s * 0.45); c.moveTo(s * 1.15, 0); c.lineTo(s * 1.15, s * 0.35); c.stroke(); c.restore(); };

// ======================= P9 · 140.2–149.2 · RECAP, ONE PER ROW =======================
SC.p9 = { draw: (c, lt, t) => {
  bg(c, t);
  const cam = camOf({ x: 540, y: 960, z: 1.0 }, [{ at: V(140.3), kind: 'push', k: 0.04, x: 540, y: 900, dur: 1.4 }, { at: V(142.4), kind: 'glide', x: 540, y: 1000, dur: 2.0 }, { at: V(146.0), kind: 'glide', x: 540, y: 1060, dur: 1.4 }, { at: V(147.8), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.0 }], t);
  withCam(c, cam, g => {
    eyebrow(g, 'SO THERE YOU HAVE IT', 300, t, V(140.18));
    coin(g, 540, 480 + Math.sin(t * 1.5) * 6, 100 * pop(t, V(140.3), 0.5));
    const rows = [['How much you can borrow', 'Up to 50% of your Bitcoin’s value', V(143.28)], ['What it costs', '≈ ₹11,237 on ₹1 lakh over 12 months', V(144.96)], ['How collateral works', '2-of-3 multisig vault, released on repayment', V(146.9)]];
    rows.forEach(([a, b, t0], i) => { const q = ein(t, t0 - 0.5, 0.5); if (q <= 0) return; const y = 720 + i * 200;
      g.save(); g.globalAlpha = q; g.translate((1 - q) * 80, 0);
      card(g, 540, y, 900, 170, { r: 36 });
      check(g, 170, y, 42, seg(t, t0, t0 + 0.45));
      if (seg(t, t0, t0 + 0.1) <= 0) { g.strokeStyle = C.light; g.lineWidth = 4; g.beginPath(); g.arc(170, y, 42, 0, Math.PI * 2); g.stroke(); }
      txt(g, a, 240, y - 24, { size: 46, align: 'left', maxW: 640 });
      txt(g, b, 240, y + 32, { f: 'IN', w: 500, size: 30, col: C.inkM, align: 'left', maxW: 640 });
      g.restore(); });
  });
} };

// ======================= P10 · 149.2–156.7 · RISK CARD =======================
SC.p10 = { draw: (c, lt, t) => {
  bg(c, t);
  const cam = camOf({ x: 540, y: 960, z: 1.0 }, [{ at: V(149.2), kind: 'push', k: 0.05, x: 540, y: 900, dur: 4.0 }, { at: V(155.0), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.2 }], t);
  withCam(c, cam, g => {
    eyebrow(g, 'REMEMBER', 300, t, V(149.16));
    const q = pop(t, V(149.3), 0.5, 1.3); if (q <= 0) return;
    g.save(); g.translate(540, 880); g.scale(q, q);
    card(g, 0, 0, 900, 640, { r: 48, stroke: C.light, lw: 4 });
    g.fillStyle = C.deep; g.beginPath(); g.arc(0, -200, 60, 0, Math.PI * 2); g.fill(); txt(g, 'i', 0, -196, { f: 'SG', size: 80, col: '#fff' });
    txt(g, 'Borrowing involves', 0, -70, { size: 62 }); txt(g, 'costs and risks.', 0, 6, { size: 62, col: C.deep });
    const sq = ein(t, V(153.16), 0.5);
    txt(g, 'Always review the loan terms', 0, 120, { f: 'IN', w: 500, size: 38, col: C.inkM, alpha: sq });
    txt(g, '(Key Fact Statement) before proceeding.', 0, 172, { f: 'IN', w: 500, size: 38, col: C.inkM, alpha: sq });
    g.restore();
  });
} };

// ======================= P11 · 156.7–159.8 · SELLING ISN'T YOUR ONLY OPTION =======================
SC.p11 = { draw: (c, lt, t) => {
  bg(c, t);
  const cam = camOf({ x: 540, y: 960, z: 1.04 }, [{ at: V(156.8), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.2 }, { at: V(158.1), kind: 'punch', k: 0.05, x: 540, y: 1100 }], t);
  withCam(c, cam, g => {
    hexPanel(g, 540, 620, 260, seg(t, V(156.6), V(157.3)), 1);
    coin(g, 540, 620 + Math.sin(t * 1.5) * 6, 175 * pop(t, V(156.7), 0.4));
    const sq = pop(t, V(156.75), 0.4), grey = seg(t, V(157.54), V(157.9));
    if (sq > 0) { g.save(); g.translate(540, 1000); g.scale(sq, sq); g.beginPath(); g.roundRect(-230, -66, 460, 132, 66); g.fillStyle = lerpHex(C.ink, '#C9CAD6', grey); g.fill();
      txt(g, 'SELL', 0, 4, { size: 58, col: '#fff', ls: 6 }); strike(g, -190, 0, 190, 0, MO.cubicOut(seg(t, V(157.54), V(157.9))), { col: C.deep, lw: 14 }); g.restore(); }
    const bq = pop(t, V(158.08), 0.45);
    if (bq > 0) { g.save(); g.translate(540, 1180); g.scale(bq, bq); g.shadowColor = 'rgba(91,94,166,.35)'; g.shadowBlur = 40; g.shadowOffsetY = 14;
      g.beginPath(); g.roundRect(-330, -70, 660, 140, 70); g.fillStyle = C.deep; g.fill(); g.shadowColor = 'transparent';
      txt(g, 'BORROW AGAINST IT', 0, 4, { size: 50, col: '#fff', ls: 3 }); g.restore(); }
  });
} };

// ======================= P12 · 159.8–168.0 · END CARD =======================
SC.p12 = { draw: (c, lt, t) => {
  bg(c, t);
  const cam = camOf({ x: 540, y: 960, z: 1.06 }, [{ at: V(159.6), kind: 'pull', z: 1.0, x: 540, y: 960, dur: 2.2 }], t);
  withCam(c, cam, g => {
    const MX = 540, MY = 620, MH = 440, lk = MO.cubicOut(seg(t, V(159.6), V(160.5)));
    mark(g, MX, MY, MH, { sepTop: lerp(160, 0, lk), sepBot: lerp(160, 0, lk), aTop: clamp(lk * 2), aBot: clamp(lk * 2) });
    const ca = clamp(lk * 2) * fo(t, V(160.7), 0.5);
    const [hx, hy] = holeTop(MX, MY, MH, lerp(160, 0, lk)); coin(g, hx, hy, 50, { alpha: ca });
    const [bx, by] = holeBot(MX, MY, MH, lerp(160, 0, lk)); rupee(g, bx, by, 42, { alpha: ca });
    const wq = ein(t, V(160.0), 0.6); txt(g, 'pledg', 540, 970 + (1 - wq) * 24, { size: 140, alpha: wq, ls: -2 });
    const a = ein(t, V(159.88), 0.5), b = ein(t, V(161.18), 0.5);
    txt(g, 'Your Bitcoin.', 540, 1140 + (1 - a) * 20, { size: 76, alpha: a });
    txt(g, 'Your liquidity.', 540, 1235 + (1 - b) * 20, { size: 76, col: C.deep, alpha: b });
    const pq = pop(t, V(162.7), 0.45);
    if (pq > 0) { g.save(); g.translate(540, 1390); g.scale(pq, pq); g.shadowColor = 'rgba(91,94,166,.35)'; g.shadowBlur = 40; g.shadowOffsetY = 14;
      g.beginPath(); g.roundRect(-230, -62, 460, 124, 62); g.fillStyle = C.deep; g.fill(); g.shadowColor = 'transparent'; txt(g, 'pledg.in', 0, 2, { size: 58, col: '#fff' }); g.restore(); }
    const dq = ein(t, V(163.4), 0.6);
    txt(g, 'NBFC-backed loans · subject to approval · illustrative example', 540, 1490, { f: 'PM', w: 600, size: 25, col: C.inkM, alpha: dq, maxW: 1000 });
    txt(g, 'Pilot terms as of July 2026 · read the Key Fact Statement', 540, 1532, { f: 'PM', w: 600, size: 25, col: C.inkM, alpha: dq, maxW: 1000 });
  });
} };

// ======================= overlay on every scene: captions + illustrative footer =======================
const CAP_Y = 1505;
const KEY = /[₹%\d]|LTV|EMI|GST|Pledg|pledg/;
const captions = (c, t) => {
  if (t >= V(159.6)) return;                                   // the end card carries its own words
  const cap = (window.PCAP || []).find(k => t >= k.s && t < k.e); if (!cap) return;
  const words = cap.w.map(w => w.w), size = 54;
  c.save(); c.font = F(700, size, 'SG');
  const sp = c.measureText(' ').width, ws = words.map(w => c.measureText(w).width);
  let tw = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), s = 1; if (tw > 900) { s = 900 / tw; }
  const q = seg(t, cap.s, cap.s + 0.14), sc = s * lerp(0.92, 1, MO.cubicOut(q));
  const pw = tw + 64, ph = 96;
  c.translate(540, CAP_Y); c.scale(sc, sc); c.globalAlpha = clamp(q * 1.5);
  c.shadowColor = 'rgba(91,94,166,.22)'; c.shadowBlur = 30; c.shadowOffsetY = 10;
  c.beginPath(); c.roundRect(-pw / 2, -ph / 2, pw, ph, 30); c.fillStyle = 'rgba(255,255,255,.96)'; c.fill(); c.shadowColor = 'transparent';
  c.textBaseline = 'middle'; c.textAlign = 'left'; let x = -tw / 2;
  words.forEach((w, i) => { const wa = clamp((t - cap.w[i].s + 0.06) / 0.12); c.globalAlpha = clamp(q * 1.5) * wa; c.fillStyle = KEY.test(w) ? C.deep : C.ink; c.fillText(w, x, 3); x += ws[i] + sp; });
  c.restore();
};
const footer = (c, t) => {
  const a = seg(t, V(20.0), V(20.6)) * (1 - seg(t, V(49.6), V(50.0))) + seg(t, V(72.3), V(72.8)) * (1 - seg(t, V(84.3), V(84.7)));
  if (a > 0) txt(c, 'ILLUSTRATIVE EXAMPLE · PILOT TERMS · SUBJECT TO APPROVAL', 540, 1410, { f: 'PM', w: 600, size: 25, col: C.inkM, ls: 1, alpha: a, maxW: 1000 });
};
// scene changes scroll: the outgoing scene lifts away, the next rises into place (no flat hard cuts)
const BOUNDS = (() => { let a = 0; const o = {}; for (const e of window.ERAS) { o[e.id] = [a, a + e.dur]; a += e.dur; } return o; })();
const LAST = window.ERAS[window.ERAS.length - 1].id, FIRST = window.ERAS[0].id;
for (const id of Object.keys(SC).filter(k => /^p\d+$/.test(k))) {
  const d0 = SC[id].draw, [t0, t1] = BOUNDS[id];
  SC[id] = { draw: (c, lt, t) => {
    const enter = id === FIRST ? 0 : 880 * (1 - MO.cubicOut(seg(t, t0, t0 + 0.75)));
    const exit = id === LAST ? 0 : -880 * MO.cubicIn(seg(t, t1 - 0.55, t1));
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H);
    const tt = (id === FIRST || id === LAST) ? t : Math.max(t, t0 + 0.9);   // scroll in with the scene already populated
    c.save(); c.translate(0, enter + exit); d0(c, lt + (tt - t), tt); c.restore();
    footer(c, t); captions(c, t); } };
}
})();
