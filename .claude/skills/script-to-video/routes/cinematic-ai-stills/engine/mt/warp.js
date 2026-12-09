// Puppet warp for photoreal cut-outs: the image is split into a triangle mesh and each vertex is moved by a list of
// soft "bones" (rotate / shift around a pivot, weighted by a smooth falloff), so one photo can tilt its head, breathe,
// lean or tug without a cut-out rig's seams. Small angles only: this is how a still reads as a living animal.
(() => {
const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// weight helpers (image px): 1 on the "moving" side of a soft edge, 0 on the other
const W = window.PW = {};
W.above = (y0, feather) => (x, y) => sm((y0 - y) / feather + 0.5);          // everything above y0 moves
W.below = (y0, feather) => (x, y) => sm((y - y0) / feather + 0.5);
W.right = (x0, feather) => (x, y) => sm((x - x0) / feather + 0.5);
W.radial = (cx, cy, r, feather) => (x, y) => sm((r - Math.hypot(x - cx, y - cy)) / feather + 0.5);
W.mul = (...fs) => (x, y) => fs.reduce((a, f) => a * f(x, y), 1);
// a bone: { p:[px,py] pivot, a: radians, s: scale about pivot (1 = none), d:[dx,dy] shift, w:(x,y)=>0..1 }
const apply = (bones, x, y) => { let X = x, Y = y;
  for (const b of bones) { const w = b.w ? b.w(x, y) : 1; if (w <= 0) continue;
    const a = (b.a || 0) * w, s = 1 + ((b.s ?? 1) - 1) * w, c = Math.cos(a), si = Math.sin(a), px = b.p ? b.p[0] : 0, py = b.p ? b.p[1] : 0;
    const dx = X - px, dy = Y - py; X = px + (dx * c - dy * si) * s + (b.d ? b.d[0] * w : 0); Y = py + (dx * si + dy * c) * s + (b.d ? b.d[1] * w : 0); }
  return [X, Y]; };
// affine that maps triangle (s0,s1,s2) in image px onto (d0,d1,d2) on the canvas
const tri = (c, im, s0, s1, s2, d0, d1, d2) => {
  // grow the destination triangle ~0.7 px about its centroid so neighbours overlap (no hairline seams)
  const cx = (d0[0] + d1[0] + d2[0]) / 3, cy = (d0[1] + d1[1] + d2[1]) / 3, g = p => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * 0.7, p[1] + dy / l * 0.7]; };
  const D0 = g(d0), D1 = g(d1), D2 = g(d2);
  const x1 = s1[0] - s0[0], y1 = s1[1] - s0[1], x2 = s2[0] - s0[0], y2 = s2[1] - s0[1];
  const u1 = d1[0] - d0[0], v1 = d1[1] - d0[1], u2 = d2[0] - d0[0], v2 = d2[1] - d0[1];
  const det = x1 * y2 - x2 * y1; if (Math.abs(det) < 1e-9) return;
  const a = (u1 * y2 - u2 * y1) / det, b = (v1 * y2 - v2 * y1) / det, cc = (u2 * x1 - u1 * x2) / det, d = (v2 * x1 - v1 * x2) / det;
  const e = d0[0] - a * s0[0] - cc * s0[1], f = d0[1] - b * s0[0] - d * s0[1];
  c.save(); c.beginPath(); c.moveTo(D0[0], D0[1]); c.lineTo(D1[0], D1[1]); c.lineTo(D2[0], D2[1]); c.closePath(); c.clip();
  c.transform(a, b, cc, d, e, f); c.drawImage(im, 0, 0); c.restore(); };
// draw image `im` with its pixel (ax, ay) placed at canvas (x, y), scaled by `s`, deformed by `bones`.
// box = [x0,y0,x1,y1] limits the mesh to the subject's bounds (faster, no empty triangles); n = grid cells per side.
W.draw = (c, im, x, y, s, bones, { ax = 0, ay = 0, box = null, n = 22, flip = false } = {}) => {
  const [bx0, by0, bx1, by1] = box || [0, 0, im.width, im.height];
  if (!bones || !bones.length) { c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); c.drawImage(im, bx0, by0, bx1 - bx0, by1 - by0, bx0 - ax, by0 - ay, bx1 - bx0, by1 - by0); c.restore(); return; }
  const nx = n, ny = Math.max(2, Math.round(n * (by1 - by0) / (bx1 - bx0))), S = [], D = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const sx = bx0 + (bx1 - bx0) * i / nx, sy = by0 + (by1 - by0) * j / ny; S.push([sx, sy]);
    const [X, Y] = apply(bones, sx, sy); D.push([x + (flip ? -1 : 1) * (X - ax) * s, y + (Y - ay) * s]); }
  const id = (i, j) => j * (nx + 1) + i;
  // two passes so overlapping triangles never double the soft fur edge: (1) opaque colour, (2) the alpha as an opaque
  // grey mask; both are seamless because overlaps repaint identical opaque pixels; then the mask becomes the alpha.
  const pr = prep(im); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of D) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2; const bw = Math.ceil(x1 - x0) + 4, bh = Math.ceil(y1 - y0) + 4; if (bw <= 0 || bh <= 0) return;
  const A = buf(0, bw, bh), B = buf(1, bw, bh), ga = A.getContext('2d'), gb = B.getContext('2d');
  ga.setTransform(1, 0, 0, 1, 0, 0); ga.globalCompositeOperation = 'source-over'; ga.clearRect(0, 0, bw, bh); gb.setTransform(1, 0, 0, 1, 0, 0); gb.fillStyle = '#000'; gb.fillRect(0, 0, bw, bh);
  ga.translate(-x0, -y0); gb.translate(-x0, -y0);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = id(i, j), b = id(i + 1, j), cI = id(i, j + 1), d = id(i + 1, j + 1);
    tri(ga, pr.O, S[a], S[b], S[d], D[a], D[b], D[d]); tri(ga, pr.O, S[a], S[d], S[cI], D[a], D[d], D[cI]);
    tri(gb, pr.M, S[a], S[b], S[d], D[a], D[b], D[d]); tri(gb, pr.M, S[a], S[d], S[cI], D[a], D[d], D[cI]); }
  ga.setTransform(1, 0, 0, 1, 0, 0); ga.globalCompositeOperation = 'destination-in'; ga.filter = 'url(#pwL2A)'; ga.drawImage(B, 0, 0); ga.filter = 'none'; ga.globalCompositeOperation = 'source-over';
  c.drawImage(A, 0, 0, bw, bh, x0, y0, bw, bh); };
// per-image opaque colour copy and grey alpha mask (built once)
const PREP = new Map();
const prep = im => { if (PREP.has(im)) return PREP.get(im); const w = im.width, h = im.height, mk = () => { const cv = window.__mk(); cv.width = w; cv.height = h; return cv; };
  const O = mk(), M = mk(), go = O.getContext('2d'), gm = M.getContext('2d'); go.drawImage(im, 0, 0); const d = go.getImageData(0, 0, w, h), m = gm.createImageData(w, h);
  for (let i = 0; i < d.data.length; i += 4) { const al = d.data[i + 3]; m.data[i] = m.data[i + 1] = m.data[i + 2] = al; m.data[i + 3] = 255; d.data[i + 3] = 255; }
  go.putImageData(d, 0, 0); gm.putImageData(m, 0, 0); const r = { O, M }; PREP.set(im, r); return r; };
const BUFS = [];
const buf = (k, w, h) => { let b = BUFS[k]; if (!b) b = BUFS[k] = window.__mk(); if (b.width < w || b.height < h) { b.width = Math.max(b.width, w); b.height = Math.max(b.height, h); } return b; };
// SVG filter: luminance -> alpha (used to turn the grey mask into transparency)
if (!document.getElementById('pwL2A')) { const d = document.createElement('div'); d.innerHTML = '<svg width="0" height="0" style="position:absolute"><filter id="pwL2A" color-interpolation-filters="sRGB"><feColorMatrix type="luminanceToAlpha"/></filter></svg>'; document.body.appendChild(d.firstChild); }
// where does image point p land after the bones (for attaching props, e.g. the pot to the hand)
W.point = (p, x, y, s, bones, { ax = 0, ay = 0, flip = false } = {}) => { const [X, Y] = apply(bones || [], p[0], p[1]); return [x + (flip ? -1 : 1) * (X - ax) * s, y + (Y - ay) * s]; };
})();
