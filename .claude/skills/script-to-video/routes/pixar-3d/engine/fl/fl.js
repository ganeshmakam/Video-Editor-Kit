// GGM · Fatty Liver — Pixar-style 3D stills (gpt_image_2_5, one character sheet) animated in code. Vertical 1080×1920.
// Film time t; the voice-over starts at 0.3 s (audio/words.json + 0.3). People appear only in held moments; all motion is
// carried by things that move like objects: fat droplets filling and draining the liver, food flying in, the insulin key
// failing in the lock, glucose streaming, the sugar gauge, the scale needle. Organs and cells have no faces.
(() => {
const W = 1080, H = 1920;
const { clamp, lerp, rng } = U;
const seg = MO.seg, co = MO.cubicOut, sm = MO.sineInOut;
const F = window.FJ;
const P = 'fl/img/';
const IM = k => { const im = IMG[P + k]; if (!im) throw new Error('missing image ' + k); return im; };
const GOLD = '#FFC56B', GREEN = '#8CD150', GGMG = '#72B831', BLUE = '#016195', RED = '#E5533D', INK = '#1E2A2E', CREAM = '#FFF6E6';

// ---------- helpers ----------
const plate = (c, k, a = 1) => { c.save(); c.globalAlpha *= a; c.drawImage(IM(k), 0, 0, W, H); c.restore(); };
const spr = (c, k, x, y, h, { ax = 0.5, ay = 0.5, rot = 0, alpha = 1, sx = 1 } = {}) => { if (alpha <= 0 || h <= 0) return; const im = IM(k), s = h / im.height;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); if (rot) c.rotate(rot); c.scale(sx, 1); c.drawImage(im, -im.width * s * ax, -im.height * s * ay, im.width * s, im.height * s); c.restore(); };
const cam = (c, t, base, ev, fn) => { const k = CAM.track(base, ev, t), z = Math.max(1, k.z), hw = 540 / z, hh = 960 / z;
  c.save(); CAM.apply(c, { x: clamp(k.x, hw, W - hw), y: clamp(k.y, hh, H - hh), z }); fn(c); c.restore(); };
const scrim = (c, a = 0.55, h = 620) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(10,8,14,${a})`); g.addColorStop(1, 'rgba(10,8,14,0)'); c.fillStyle = g; c.fillRect(0, 0, W, h); };
const scrimB = (c, a = 0.5, h = 700) => { const g = c.createLinearGradient(0, H - h, 0, H); g.addColorStop(0, 'rgba(10,8,14,0)'); g.addColorStop(1, `rgba(10,8,14,${a})`); c.fillStyle = g; c.fillRect(0, H - h, W, h); };
const vignette = (c, a = 0.35) => { const g = c.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const tint = (c, col, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); };
const T = {
  rise: (c, s, y, size, t, t0, o = {}) => { c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 18; c.shadowOffsetY = 4; F.rise(c, s, 540, y, size, t, t0, { face: o.face || '#FFFFFF', w: o.w || 800, out: o.out, maxW: 960 }); c.restore(); },
  slam: (c, s, y, size, t, t0, o = {}) => { c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 20; c.shadowOffsetY = 5; F.slam(c, s, 540, y, size, t, t0, { face: o.face || '#FFFFFF', side: o.side || 'rgba(0,0,0,.3)', stagger: o.stagger ?? 0, out: o.out, alpha: o.alpha ?? 1, maxW: 960 }); c.restore(); },
};
const pill = (c, s, x, y, t, t0, o = {}) => F.pill(c, s, x, y, t, t0, { size: o.size || 44, bg: o.bg || 'rgba(255,255,255,.95)', fg: o.fg || INK, out: o.out });
const FONT = (s, w = 700) => `${s}px "Poppins-${w}"`;
const glow = (c, x, y, r, col, a) => TOON.glow(c, x, y, r, col, a);
// glossy droplet / sphere drawn in code (fat = gold, glucose = amber)
const drop = (c, x, y, r, { col0 = '#FFE7A0', col1 = '#E7A43A', a = 0.92 } = {}) => { if (r <= 0.5 || a <= 0) return; c.save(); c.globalAlpha *= a;
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, col0); g.addColorStop(1, col1); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.globalAlpha *= 0.8; c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.42, r * 0.28, r * 0.17, -0.5, 0, Math.PI * 2); c.fill(); c.restore(); };

// ---------- the liver: healthy ↔ fatty crossfade, fat droplets that stay inside its shape ----------
// droplet spots measured inside liver_healthy.png (1200×1200), away from the vessels
const SPOTS = [[247, 586], [768, 509], [872, 467], [461, 309], [434, 424], [808, 446], [216, 653], [278, 700], [393, 483], [446, 585], [626, 310], [475, 461], [361, 552], [192, 820], [374, 667], [919, 403], [302, 547], [893, 352], [329, 631], [532, 363], [471, 371], [179, 752], [190, 569], [236, 754], [187, 509], [355, 419], [518, 303], [457, 513], [270, 495], [829, 516], [197, 889], [613, 368], [170, 684], [323, 480], [968, 340], [162, 619], [856, 408], [393, 609], [510, 418], [332, 718], [197, 448], [1046, 364], [392, 315], [270, 641], [414, 367], [572, 322]];
const SR = (() => { const r = rng(11); return SPOTS.map(() => 0.7 + r() * 0.6); })();
const LB = (() => { let b = null; return () => b || (b = (() => { const cv = window.__mk(); cv.width = 1200; cv.height = 1200; return cv; })()); })();
// fat 0..1 = how far the liver looks fatty (image crossfade); drops 0..1 = how many droplets show; w = drawn width
const liver = (c, cx, cy, w, { fat = 0, drops = 0, glowCol = null, glowA = 0, t = 0, swell = 0 } = {}) => {
  const b = LB(), g = b.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, 1200, 1200);
  g.drawImage(IM('liver_healthy.png'), 0, 0, 1200, 1200); if (fat > 0) { g.globalAlpha = fat; g.drawImage(IM('liver_fatty.png'), 0, 0, 1200, 1200); g.globalAlpha = 1; }
  const n = drops * SPOTS.length; if (n > 0) { g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < SPOTS.length; i++) { const q = clamp(n - i); if (q <= 0) break; const [x, y] = SPOTS[i], wob = Math.sin(t * 1.3 + i) * 3;
      drop(g, x, y + wob, 30 * SR[i] * co(q), { a: 0.85 }); } g.globalCompositeOperation = 'source-over'; }
  const s = w / 1200 * (1 + swell);
  if (glowCol && glowA > 0) glow(c, cx, cy, w * 0.75, glowCol, glowA);
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 40; c.shadowOffsetY = 24; c.drawImage(b, cx - 600 * s, cy - 600 * s, 1200 * s, 1200 * s); c.restore(); };

// floating particles inside the body world
const MOTES = (() => { const r = rng(3), o = []; for (let i = 0; i < 50; i++) o.push({ x: r() * W, y: r() * H, s: 2 + r() * 5, v: 8 + r() * 18, ph: r() * 6.28 }); return o; })();
const motes = (c, t, col = '#FFE2B0', a = 0.5) => { c.save(); for (const m of MOTES) { const y = ((m.y - t * m.v) % H + H) % H, x = m.x + Math.sin(t * 0.6 + m.ph) * 24;
  c.globalAlpha = a * (0.4 + 0.6 * Math.abs(Math.sin(t + m.ph))); c.fillStyle = col; c.beginPath(); c.arc(x, y, m.s, 0, Math.PI * 2); c.fill(); } c.restore(); };
const inside = (c, t, dark = 0.25) => { plate(c, 'p_inside.jpg'); tint(c, '#1A0A08', dark); motes(c, t); };

// a white rounded row card with an icon and a label (one item per row)
const row = (c, k, label, y, t, t0, { col = INK, iconH = 96, w = 860, done = false } = {}) => { const q = co(seg(t, t0, t0 + 0.4)); if (q <= 0) return;
  const x0 = 540 - w / 2 + (1 - q) * 80; c.save(); c.globalAlpha = q;
  c.fillStyle = 'rgba(255,255,255,.95)'; c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.beginPath(); c.roundRect(x0, y - 64, w, 128, 40); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0;
  if (k) spr(c, k, x0 + 80, y, iconH);
  c.font = FONT(46, 700); c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(label, x0 + 150, y + 2);
  if (done) { const d = co(seg(t, t0 + 0.25, t0 + 0.55)); c.strokeStyle = GGMG; c.lineWidth = 10; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    const cx = x0 + w - 70; c.moveTo(cx - 22, y); c.lineTo(cx - 22 + 16 * Math.min(1, d * 2), y + 16 * Math.min(1, d * 2)); if (d > 0.5) c.lineTo(cx - 6 + 30 * (d - 0.5) * 2, y + 16 - 34 * (d - 0.5) * 2); c.stroke(); }
  c.restore(); };

// ---------- 0–5.6 · hook: he relaxes with cola and snacks; an x-ray lens shows fat building up in his liver ----------
SCENES['l1'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 960, z: 1.0 }, [{ at: 0, kind: 'push', k: 0.1, x: 520, y: 1180, dur: 5.4 }], g => {
    plate(g, 'p_sofa.jpg');
    // x-ray lens over the right side of his belly (the liver sits on the body's right = screen left)
    const o = co(seg(t, 1.5, 2.1)), R = 205 * o, lx = 500, ly = 1150;
    if (o > 0) { g.save(); g.beginPath(); g.arc(lx, ly, R, 0, Math.PI * 2); g.clip();
      const bg = g.createRadialGradient(lx, ly, 10, lx, ly, R); bg.addColorStop(0, 'rgba(22,48,70,.92)'); bg.addColorStop(1, 'rgba(8,20,34,.96)'); g.fillStyle = bg; g.fillRect(lx - R, ly - R, 2 * R, 2 * R);
      liver(g, lx, ly + 10, 360, { drops: sm(seg(t, 2.2, 5.2)) * 0.75, t }); g.restore();
      g.save(); g.globalAlpha = o; g.strokeStyle = '#9FE7FF'; g.lineWidth = 6; g.shadowColor = '#9FE7FF'; g.shadowBlur = 24; g.beginPath(); g.arc(lx, ly, R, 0, Math.PI * 2); g.stroke(); g.restore(); }
  });
  scrim(c, 0.62, 720); vignette(c, 0.3);
  T.rise(c, 'Is Your Liver', 300, 92, t, 0.2);
  T.rise(c, 'Storing Fat?', 420, 120, t, 0.75, { face: GOLD });
} };

// ---------- 5.6–15.0 · the liver works hard: nutrients, blood sugar, fats (one row each) ----------
const ROWS2 = [{ k: 'good1.png', s: 'Processes nutrients', t: 10.26, y: 1330 }, { k: 'cellp2.png', s: 'Regulates blood sugar', t: 11.94, y: 1490 }, { k: 'cellp3.png', s: 'Helps manage fats', t: 13.92, y: 1650 }];
SCENES['l2'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 960, z: 1.0 }, [{ at: 5.6, kind: 'push', k: 0.06, x: 540, y: 900, dur: 4.0 }, { at: 10.0, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.2 }], g => {
    inside(g, t, 0.3);
    const y = lerp(980, 820, sm(seg(t, 9.6, 10.4))), w = lerp(800, 700, sm(seg(t, 9.6, 10.4)));
    liver(g, 540, y + Math.sin(t * 1.4) * 10, w, { glowCol: '#FFB27A', glowA: 0.35 + 0.1 * Math.sin(t * 2), t });
    // each job sends a little stream of particles into the liver
    ROWS2.forEach((r, i) => { const q = seg(t, r.t + 0.2, r.t + 1.4); if (q <= 0 || q >= 1) return; for (let j = 0; j < 6; j++) { const u = clamp(q * 1.4 - j * 0.07); if (u <= 0 || u >= 1) continue;
      const x0 = 160, y0 = r.y, x1 = 540 + (j - 2.5) * 40, y1 = y + 40, cx = lerp(x0, x1, u), cy = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 160; drop(g, cx, cy, 12, i === 2 ? {} : { col0: '#FFF0C8', col1: i === 1 ? '#F08A2A' : '#9BD35A' }); } });
  });
  scrim(c, 0.5, 520); vignette(c, 0.3);
  T.rise(c, 'Your Liver Works Hard', 300, 80, t, 5.9);
  ROWS2.forEach(r => row(c, r.k, r.s, r.y, t, r.t, { done: true }));
} };

// ---------- 15.0–18.2 · when things go wrong: the light dims, a warning pulse ----------
SCENES['l3'] = { draw: (c, lt, t) => {
  const d = sm(seg(t, 15.2, 16.4)), shake = t > 16.9 && t < 17.6 ? Math.sin(t * 60) * 6 * (1 - seg(t, 16.9, 17.6)) : 0;
  cam(c, t, { x: 540, y: 900, z: 1.0 }, [{ at: 15.0, kind: 'push', k: 0.1, x: 540, y: 900, dur: 3.0 }], g => {
    inside(g, t, 0.3 + 0.3 * d);
    for (let i = 0; i < 2; i++) { const ph = ((t - 15.6) * 0.9 + i * 0.5) % 1; if (t < 15.6) break; g.save(); g.globalAlpha = (1 - ph) * 0.5 * d; g.strokeStyle = RED; g.lineWidth = 8; g.beginPath(); g.arc(540, 900, 300 + ph * 260, 0, Math.PI * 2); g.stroke(); g.restore(); }
    liver(g, 540 + shake, 900, 700, { glowCol: '#FF6A50', glowA: 0.25 * d, t });
  });
  tint(c, '#2A0606', 0.15 * d); scrim(c, 0.5, 520); vignette(c, 0.4);
  T.rise(c, 'When Things Go Wrong…', 300, 80, t, 15.7);
} };

// ---------- 18.2–28.4 · more energy than the body needs; sugary drinks and extra calories pour in and turn into fat ----------
const FOODS = [{ k: 'junk0.png', t: 23.24, h: 300, x: 180 }, { k: 'junk1.png', t: 24.26, h: 200, x: 880 }, { k: 'junk2.png', t: 24.62, h: 200, x: 220 }, { k: 'junk3.png', t: 25.0, h: 230, x: 860 }, { k: 'junk4.png', t: 25.4, h: 220, x: 540 }];
const LIV4 = { x: 540, y: 1400, w: 640 };
const fatFromFood = t => FOODS.reduce((a, f) => a + seg(t, f.t + 0.9, f.t + 1.6) * 0.09, 0);
SCENES['l4'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 960, z: 1.0 }, [{ at: 18.2, kind: 'push', k: 0.05, x: 540, y: 1000, dur: 4.0 }, { at: 23.0, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.8 }, { at: 26.6, kind: 'push', k: 0.1, x: 540, y: 1350, dur: 1.6 }], g => {
    inside(g, t, 0.35);
    const store = sm(seg(t, 26.6, 28.2));
    liver(g, LIV4.x, LIV4.y + Math.sin(t * 1.4) * 8, LIV4.w, { drops: fatFromFood(t) + 0.3 * store, t, glowCol: '#FFC56B', glowA: 0.15 + 0.2 * store });
    // energy in vs body needs (18.4–22.6)
    const eb = seg(t, 18.6, 19.0) * (1 - seg(t, 22.6, 23.0));
    if (eb > 0) { g.save(); g.globalAlpha = eb; const x0 = 170, wN = 600, grow = co(seg(t, 19.2, 21.7)), wI = wN * lerp(0.35, 1.32, grow);
      g.font = FONT(40, 700); g.textBaseline = 'middle'; g.textAlign = 'left';
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.roundRect(x0, 700, 740, 74, 37); g.fill(); g.beginPath(); g.roundRect(x0, 860, 740, 74, 37); g.fill();
      g.fillStyle = GGMG; g.beginPath(); g.roundRect(x0, 860, wN, 74, 37); g.fill();
      const over = wI > wN; g.fillStyle = over ? '#F2A33A' : '#F6C35B'; g.shadowColor = over ? '#FFB347' : 'transparent'; g.shadowBlur = over ? 30 : 0; g.beginPath(); g.roundRect(x0, 700, Math.min(wI, 740), 74, 37); g.fill(); g.shadowBlur = 0;
      g.fillStyle = '#fff'; g.fillText('Energy in', x0 + 30, 737); g.fillText('Body needs', x0 + 30, 897);
      if (over) { g.strokeStyle = '#fff'; g.setLineDash([12, 10]); g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + wN, 680); g.lineTo(x0 + wN, 954); g.stroke(); g.setLineDash([]); }
      g.restore(); }
    // foods arc in from the edges and fall into the liver, each turning into golden fat droplets
    for (const f of FOODS) { const q = seg(t, f.t - 0.15, f.t + 0.9); if (q <= 0) continue;
      if (q < 1) { const u = MO.cubicIn(q), x = lerp(f.x, LIV4.x + (f.x - 540) * 0.15, u), y = lerp(560, LIV4.y - 60, u) - Math.sin(q * Math.PI) * 120; spr(g, f.k, x, y, f.h * (1 - 0.55 * u), { rot: (f.x < 540 ? 1 : -1) * 0.5 * u }); }
      else { const p = seg(t, f.t + 0.9, f.t + 1.6); for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2 + f.t, r = 30 + p * 90; drop(g, LIV4.x + Math.cos(a) * r * (1 - p), LIV4.y - 60 + Math.sin(a) * r * 0.5 * (1 - p) + p * 60, 16 * (1 - p * 0.6), { a: 1 - p }); } } }
  });
  scrim(c, 0.55, 560); vignette(c, 0.3);
  T.rise(c, 'More Energy Than', 280, 76, t, 18.5, { out: 22.8 });
  T.rise(c, 'Your Body Needs', 375, 76, t, 18.9, { face: GOLD, out: 22.8 });
  pill(c, 'Sugary drinks', 300, 300, t, 23.24, { size: 42, fg: '#B4553F', out: 26.4 });
  pill(c, 'Excess calories', 780, 300, t, 24.26, { size: 42, fg: '#B4553F', out: 26.4 });
  T.rise(c, 'Extra Is Stored', 280, 80, t, 26.6);
  T.rise(c, 'As Fat', 380, 92, t, 26.95, { face: GOLD });
} };

// ---------- 28.4–33.6 · over time: the liver turns pale and swollen: Fatty Liver ----------
SCENES['l5'] = { draw: (c, lt, t) => {
  const f = sm(seg(t, 29.0, 31.6));
  cam(c, t, { x: 540, y: 960, z: 1.0 }, [{ at: 28.4, kind: 'push', k: 0.06, x: 540, y: 1000, dur: 3.0 }, { at: 31.82, kind: 'punch', k: 0.08, x: 540, y: 1000 }], g => {
    inside(g, t, 0.35);
    liver(g, 540, 1000 + Math.sin(t * 1.3) * 8, 860, { fat: f, drops: lerp(0.4, 1, f), swell: 0.05 * f, t, glowCol: '#FFD27A', glowA: 0.2 * f });
  });
  scrim(c, 0.5, 520); vignette(c, 0.32);
  T.rise(c, 'Over Time…', 300, 76, t, 28.6, { out: 31.5 });
  T.slam(c, 'Fatty Liver', 330, 150, t, 31.82, { face: GOLD, side: 'rgba(120,70,10,.5)' });
} };

// ---------- 33.6–35.8 · here's where it gets interesting: dive into the liver ----------
SCENES['l6'] = { draw: (c, lt, t) => {
  const d = MO.cubicIn(seg(t, 33.7, 35.6));
  inside(c, t, 0.3);
  if (d < 1) { c.save(); c.globalAlpha = 1 - seg(t, 35.0, 35.6); const s = lerp(1, 7, d); c.translate(540, 1000); c.scale(s, s); c.translate(-540 - 140 * d, -1000 + 40 * d);
    tint(c, '#140805', 0.2); liver(c, 540, 1000, 860, { fat: 1, drops: 1, swell: 0.05, t }); c.restore(); }
  scrim(c, 0.5, 520); vignette(c, 0.35);
  T.rise(c, "Here's Where It Gets", 290, 70, t, 33.8);
  T.rise(c, 'Interesting', 380, 92, t, 34.1, { face: GOLD });
} };

// ---------- 35.8–46.8 · a liver cell crowded with fat; insulin (the key) tries the lock and it won't turn ----------
const CELL = { x: 540, y: 1120, h: 620 };
const FATS = (() => { const r = rng(21), o = []; for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 340 + r() * 200; o.push({ x: CELL.x + Math.cos(a) * d * 0.9, y: CELL.y + Math.sin(a) * d * 0.75, r: 26 + r() * 30, t: 36.0 + i * 0.09, ph: r() * 6 }); } return o; })();
const cellWorld = (c, t, crowd = 1, lockRed = 0) => {
  inside(c, t, 0.4);
  for (const f of FATS) { const q = co(seg(t, f.t, f.t + 0.5)) * crowd; if (q > 0) drop(c, f.x + Math.sin(t + f.ph) * 6, f.y + Math.cos(t * 0.8 + f.ph) * 6, f.r * q); }
  glow(c, CELL.x, CELL.y, 420, '#FF9FB8', 0.25);
  spr(c, 'cellp1.png', CELL.x, CELL.y + Math.sin(t * 1.2) * 6, CELL.h * (1 + 0.012 * Math.sin(t * 2)));
  if (lockRed > 0) glow(c, CELL.x + 4, CELL.y, 120, '#FF3B2F', 0.7 * lockRed);
};
SCENES['l7'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 1060, z: 1.08 }, [{ at: 35.8, kind: 'pull', z: 1.0, x: 540, y: 1000, dur: 3.6 }], g => cellWorld(g, t));
  scrim(c, 0.55, 560); vignette(c, 0.32);
  T.rise(c, 'Fat In The Liver Is Linked To', 290, 58, t, 36.1);
  T.slam(c, 'Insulin Resistance', 400, 104, t, 38.42, { face: GOLD, side: 'rgba(120,70,10,.5)' });
} };
// key path: floats in from the left (40.4), hovers, slides into the lock (44.6), jiggles but won't turn (45.1–46.4)
const keyPose = t => { const inQ = co(seg(t, 40.3, 41.6)), slide = MO.cubicInOut(seg(t, 44.3, 44.9)), hover = Math.sin(t * 2.2) * 14 * (1 - slide);
  const x = lerp(lerp(-120, 300, inQ), CELL.x - 8, slide), y = lerp(860, CELL.y - 70, slide) + hover;
  const j = t > 45.1 && t < 46.5 ? Math.sin((t - 45.1) * 18) * 0.22 * (1 - seg(t, 45.1, 46.5) * 0.5) : 0;
  return { x, y, rot: lerp(-0.4, -Math.PI / 2, slide) + j, a: inQ }; };
const keyDraw = (c, t) => { const k = keyPose(t); if (k.a <= 0) return; glow(c, k.x, k.y, 160, '#FFE28A', 0.5 * k.a); spr(c, 'cellp0.png', k.x, k.y, 300, { rot: k.rot, alpha: k.a, ay: 0.82 }); };
SCENES['l8'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 1000, z: 1.0 }, [{ at: 40.0, kind: 'push', k: 0.05, x: 520, y: 1000, dur: 4.2 }], g => { cellWorld(g, t); keyDraw(g, t); });
  scrim(c, 0.5, 520); vignette(c, 0.32);
  T.rise(c, 'Insulin Is The Key', 300, 84, t, 40.4);
  pill(c, 'It helps regulate blood sugar', 540, 430, t, 41.3, { size: 40, fg: '#1F6E6C' });
} };
SCENES['l9'] = { draw: (c, lt, t) => {
  const red = t > 45.14 ? 0.5 + 0.5 * Math.abs(Math.sin((t - 45.14) * 7)) : 0;
  cam(c, t, { x: 520, y: 1000, z: 1.05 }, [{ at: 45.14, kind: 'punch', k: 0.12, x: CELL.x, y: CELL.y - 40 }, { at: 45.2, kind: 'shake', amp: 8 }], g => { cellWorld(g, t, 1, red); keyDraw(g, t); });
  scrim(c, 0.55, 560); vignette(c, 0.35);
  T.slam(c, "The Lock Won't Open", 330, 92, t, 45.14, { face: '#FF8A75', side: 'rgba(120,20,10,.5)' });
} };

// ---------- 46.8–57.6 · the liver keeps releasing glucose into the blood; blood sugar climbs; the risk ----------
const GLU = (() => { const r = rng(31), o = []; for (let i = 0; i < 70; i++) o.push({ lane: r(), sp: 0.22 + r() * 0.2, ph: r(), r: 22 + r() * 22, t0: 46.9 + r() * 4.5 }); return o; })();
const glucoseStream = (c, t, dens = 1) => { for (const g of GLU) { if (t < g.t0) continue; const u = ((t - g.t0) * g.sp + g.ph) % 1, z = u, x = lerp(-80, 1160, u), y = lerp(1500, 900, u) + (g.lane - 0.5) * 520 * (1 - 0.5 * u);
  drop(c, x, y, g.r * (1.3 - 0.6 * z), { col0: '#FFE0A0', col1: '#F07E1E', a: 0.95 * dens }); } };
const gauge = (c, x, y, R, v, t, { a = 1 } = {}) => { if (a <= 0) return; c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(255,255,255,.95)'; c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 30; c.beginPath(); c.arc(x, y, R + 40, Math.PI, 0); c.lineTo(x + R + 40, y + 70); c.lineTo(x - R - 40, y + 70); c.closePath(); c.fill(); c.shadowBlur = 0;
  const segs = [[GGMG, 0, 0.45], ['#F2B33A', 0.45, 0.72], [RED, 0.72, 1]]; c.lineWidth = 38;
  for (const [col, a0, a1] of segs) { c.strokeStyle = col; c.beginPath(); c.arc(x, y, R, Math.PI + a0 * Math.PI + 0.02, Math.PI + a1 * Math.PI - 0.02); c.stroke(); }
  const ang = Math.PI + clamp(v) * Math.PI; c.strokeStyle = INK; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * (R - 30), y + Math.sin(ang) * (R - 30)); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2); c.fill();
  c.font = FONT(34, 700); c.textAlign = 'center'; c.fillStyle = INK; c.fillText('Blood sugar', x, y + 52); c.restore(); };
const sugarV = t => lerp(0.3, 0.88, sm(seg(t, 47.5, 51.4))) + (t > 51.4 ? 0.02 * Math.sin(t * 9) : 0);
SCENES['l10'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 960, z: 1.06 }, [{ at: 46.8, kind: 'glide', x: 560, y: 980, dur: 5.2 }], g => { plate(g, 'p_blood.jpg'); tint(g, '#1A0404', 0.15); glucoseStream(g, t); });
  scrim(c, 0.55, 560); vignette(c, 0.3);
  T.rise(c, 'The Liver Keeps', 290, 74, t, 47.0);
  T.rise(c, 'Releasing Glucose', 380, 84, t, 47.5, { face: GOLD });
  gauge(c, 540, 1560, 230, sugarV(t), t, { a: co(seg(t, 47.4, 47.9)) });
  pill(c, 'Even when blood sugar is already high', 540, 1730, t, 51.0, { size: 36, fg: '#B4553F' });
} };
SCENES['l11'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 960, z: 1.0 }, [{ at: 52.2, kind: 'push', k: 0.06, x: 540, y: 1100, dur: 5.2 }], g => { plate(g, 'p_blood.jpg'); tint(g, '#1A0404', 0.35); glucoseStream(g, t, 0.6);
    const pulse = 0.5 + 0.5 * Math.sin(t * 5); glow(g, 540, 1150, 520, '#FF3B2F', 0.25 * pulse); gauge(g, 540, 1180, 300, 0.9 + 0.02 * Math.sin(t * 9), t); });
  scrim(c, 0.55, 600); vignette(c, 0.35);
  T.rise(c, 'Higher Risk Of', 300, 72, t, 52.6);
  T.slam(c, 'Type 2 Diabetes', 410, 108, t, 54.02, { face: '#FF8A75', side: 'rgba(120,20,10,.5)' });
  pill(c, '& other metabolic problems', 540, 1460, t, 55.62, { size: 40, fg: '#B4553F' });
} };

// ---------- 57.6–64.6 · the good news: the light turns warm-green and the liver starts to clear ----------
SCENES['l12'] = { draw: (c, lt, t) => {
  const g0 = sm(seg(t, 57.8, 59.0)), heal = sm(seg(t, 59.4, 63.8));
  cam(c, t, { x: 540, y: 960, z: 1.0 }, [{ at: 57.6, kind: 'push', k: 0.06, x: 540, y: 1000, dur: 6.8 }], g => {
    inside(g, t, 0.35 - 0.15 * g0); tint(g, '#3E8A1E', 0.12 * g0);
    liver(g, 540, 1040 + Math.sin(t * 1.3) * 8, 820, { fat: 1 - 0.55 * heal, drops: 1 - 0.55 * heal, swell: 0.05 * (1 - heal), t, glowCol: '#9BE36A', glowA: 0.35 * g0 });
  });
  scrim(c, 0.5, 560); vignette(c, 0.28);
  T.slam(c, 'Good News!', 300, 120, t, 58.02, { face: GREEN, side: 'rgba(30,70,10,.5)' });
  T.rise(c, 'Fatty Liver Can Often Improve', 430, 62, t, 59.6);
  pill(c, 'Your daily habits make a real difference', 540, 1720, t, 62.16, { size: 36, fg: '#2F6B1E' });
} };

// ---------- 64.6–68.8 · swap sugary drinks and ultra-processed food ----------
SCENES['l13'] = { draw: (c, lt, t) => {
  const out = co(seg(t, 65.7, 66.4)), inQ = co(seg(t, 66.2, 66.9)), junkOut = co(seg(t, 67.0, 67.6));
  cam(c, t, { x: 540, y: 960, z: 1.0 }, [{ at: 64.6, kind: 'push', k: 0.05, x: 540, y: 1000, dur: 4.2 }], g => {
    plate(g, 'p_meal.jpg'); g.save(); g.filter = 'blur(14px)'; g.drawImage(IM('p_meal.jpg'), -20, -20, W + 40, H + 40); g.restore(); tint(g, '#FFF4E0', 0.35);
    // cola slides away with a red cross; nimbu pani slides in
    spr(g, 'junk0.png', lerp(330, -220, out), 1100, 520, { rot: -0.2 * out });
    if (t > 65.68 && out < 1) { const q = co(seg(t, 65.68, 65.9)); g.save(); g.globalAlpha = 1 - out; g.strokeStyle = RED; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(330 - 120 * q, 980 - 120 * q); g.lineTo(330 + 120 * q, 1220 + 0 * q); g.moveTo(330 + 120 * q, 980 - 120 * q); g.lineTo(330 - 120 * q, 1220); g.stroke(); g.restore(); }
    spr(g, 'good0.png', lerp(1300, 760, inQ), 1100, 540, { alpha: inQ });
    // ultra-processed snacks drop out
    [['junk1.png', 260, 1560], ['junk3.png', 560, 1600], ['junk4.png', 840, 1560]].forEach(([k, x, y], i) => spr(g, k, x, y + 500 * MO.cubicIn(clamp(junkOut * 1.3 - i * 0.12)), 230, { alpha: 1 - clamp(junkOut * 1.3 - i * 0.12) }));
  });
  scrim(c, 0.5, 600);
  T.rise(c, 'Cut Sugary Drinks &', 290, 70, t, 64.9);
  T.rise(c, 'Ultra-Processed Food', 380, 76, t, 65.3, { face: GOLD });
} };

// ---------- 68.8–73.6 · choose whole foods (one item per row) ----------
const ROWS14 = [{ k: 'good1.png', s: 'More vegetables', t: 69.42 }, { k: 'good1b.png', s: 'Whole fruits', t: 70.28 }, { k: 'good1.png', s: 'Legumes (dal, chana)', t: 71.1 }, { k: 'good1b.png', s: 'Fibre-rich foods', t: 71.9 }];
SCENES['l14'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 900, z: 1.1 }, [{ at: 68.8, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.2 }, { at: 70.2, kind: 'glide', x: 540, y: 980, dur: 3.2 }], g => plate(g, 'p_meal.jpg'));
  const panel = co(seg(t, 69.1, 69.5)); c.save(); c.globalAlpha = panel; const gr = c.createLinearGradient(0, 1080, 0, H); gr.addColorStop(0, 'rgba(30,40,20,0)'); gr.addColorStop(0.25, 'rgba(30,40,20,.6)'); gr.addColorStop(1, 'rgba(30,40,20,.82)'); c.fillStyle = gr; c.fillRect(0, 1080, W, H - 1080); c.restore();
  scrim(c, 0.45, 420);
  T.rise(c, 'Choose Whole Foods', 280, 80, t, 68.95);
  ROWS14.forEach((r, i) => row(c, r.k, r.s, 1290 + i * 150, t, r.t, { done: true }));
} };

// ---------- 73.6–79.6 · move every day: a brisk walk (step ring fills on his watch) ----------
SCENES['l15'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 1000, z: 1.0 }, [{ at: 73.6, kind: 'push', k: 0.08, x: 600, y: 900, dur: 5.8 }], g => plate(g, 'p_park.jpg'));
  scrim(c, 0.5, 520);
  // watch callout with an activity ring that fills
  const a = co(seg(t, 75.2, 75.7)), ring = sm(seg(t, 75.6, 79.0)), x = 880, y = 1230;
  if (a > 0) { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(lerp(0.6, 1, a), lerp(0.6, 1, a));
    spr(c, 'good3.png', 0, 0, 420); c.lineWidth = 22; c.lineCap = 'round'; c.strokeStyle = 'rgba(140,209,80,.25)'; c.beginPath(); c.arc(0, -8, 82, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = GREEN; c.beginPath(); c.arc(0, -8, 82, -Math.PI / 2, -Math.PI / 2 + ring * Math.PI * 2); c.stroke();
    c.fillStyle = '#fff'; c.font = FONT(30, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Brisk', 0, -22); c.fillText('walk', 0, 14); c.restore(); }
  T.rise(c, 'Move Every Day', 300, 88, t, 74.0);
  pill(c, 'Brisk walking helps insulin', 540, 430, t, 76.68, { size: 40, fg: '#2F6B1E' });
  pill(c, 'work better', 540, 515, t, 77.96, { size: 40, fg: '#2F6B1E' });
} };

// ---------- 79.6–85.8 · gradual weight loss reduces liver fat (scale needle eases down, droplets shrink) ----------
SCENES['l16'] = { draw: (c, lt, t) => {
  const dn = sm(seg(t, 82.4, 85.4));
  cam(c, t, { x: 540, y: 960, z: 1.0 }, [{ at: 79.6, kind: 'push', k: 0.05, x: 540, y: 1000, dur: 6.0 }], g => {
    g.save(); g.filter = 'blur(16px)'; g.drawImage(IM('p_balcony.jpg'), -30, -30, W + 60, H + 60); g.restore(); tint(g, '#FFF2DC', 0.4);
    // the scale with a code needle
    const sx = 540, sy = 1360, sh = 700; spr(g, 'scale.png', sx, sy, sh);
    const dial = { x: sx, y: sy - sh * 0.29 }, ang = -Math.PI / 2 + lerp(0.75, 0.25, dn) + Math.sin(t * 6) * 0.01 * (1 - dn);
    g.strokeStyle = RED; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(dial.x, dial.y); g.lineTo(dial.x + Math.cos(ang) * 92, dial.y + Math.sin(ang) * 92); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(dial.x, dial.y, 10, 0, Math.PI * 2); g.fill();
    // liver inset: fat droplets shrink as the weight comes down
    const ia = co(seg(t, 83.6, 84.1)); if (ia > 0) { g.save(); g.globalAlpha = ia; g.fillStyle = 'rgba(255,255,255,.92)'; g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 24; g.beginPath(); g.arc(840, 760, 175, 0, Math.PI * 2); g.fill(); g.restore();
      g.save(); g.globalAlpha = ia; liver(g, 840, 770, 300, { fat: lerp(0.6, 0.2, seg(t, 84.0, 85.6)), drops: lerp(0.6, 0.15, seg(t, 84.0, 85.6)), t }); g.restore(); }
  });
  scrim(c, 0.45, 520);
  T.rise(c, 'Gradual Weight Loss', 300, 80, t, 82.42);
  pill(c, 'Can significantly reduce liver fat', 540, 430, t, 84.2, { size: 40, fg: '#2F6B1E' });
} };

// ---------- 85.8–94.0 · the liver recovers: fat droplets float away, healthy colour returns ----------
const AWAY = (() => { const r = rng(41), o = []; for (let i = 0; i < 24; i++) o.push({ a: r() * Math.PI * 2, d: 300 + r() * 400, r: 16 + r() * 22, t: 86.6 + r() * 2.6 }); return o; })();
SCENES['l17'] = { draw: (c, lt, t) => {
  const h = sm(seg(t, 86.4, 90.0));
  cam(c, t, { x: 540, y: 960, z: 1.0 }, [{ at: 85.8, kind: 'push', k: 0.06, x: 540, y: 1000, dur: 4.0 }, { at: 90.6, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.6 }], g => {
    inside(g, t, 0.25 - 0.1 * h); tint(g, '#3E8A1E', 0.1 * h);
    liver(g, 540, 1000 + Math.sin(t * 1.3) * 8, 820, { fat: 0.45 * (1 - h), drops: 0.45 * (1 - h), t, glowCol: '#9BE36A', glowA: 0.2 + 0.3 * h });
    for (const d of AWAY) { const q = seg(t, d.t, d.t + 1.6); if (q <= 0 || q >= 1) continue; drop(g, 540 + Math.cos(d.a) * d.d * q * 0.8, 1000 + Math.sin(d.a) * d.d * q * 0.6 - q * 120, d.r * (1 - q * 0.5), { a: 1 - q }); }
    if (h > 0.5) for (let i = 0; i < 8; i++) { const ph = (t * 0.8 + i / 8) % 1; glow(g, 540 + Math.cos(i * 0.8 + t) * 380, 1000 + Math.sin(i * 1.3 + t) * 300, 30, '#E8FFC8', 0.6 * Math.sin(ph * Math.PI) * (h - 0.5) * 2); }
  });
  scrim(c, 0.5, 560); vignette(c, 0.28);
  T.slam(c, 'Your Liver Can Recover', 320, 90, t, 87.98, { face: GREEN, side: 'rgba(30,70,10,.5)' });
  const rq = co(seg(t, 91.0, 91.4)); if (rq > 0) { c.save(); c.globalAlpha = rq; c.fillStyle = 'rgba(255,255,255,.94)'; c.beginPath(); c.roundRect(110, 1560, 860, 200, 50); c.fill(); c.restore();
    [['good0.png', 260], ['good1.png', 440], ['good2.png', 640], ['scale.png', 830]].forEach(([k, x], i) => spr(c, k, x, 1660, 150, { alpha: co(seg(t, 91.1 + i * 0.25, 91.4 + i * 0.25)) })); }
  pill(c, 'Consistent, healthy habits', 540, 1470, t, 92.24, { size: 42, fg: '#2F6B1E' });
} };

// ---------- 94.0–98.2 · closing: better health begins with daily choices ----------
SCENES['l18'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 1000, z: 1.08 }, [{ at: 94.0, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 4.0 }], g => plate(g, 'p_balcony.jpg'));
  scrim(c, 0.55, 620);
  T.rise(c, 'Better Health Begins', 300, 82, t, 94.9);
  T.rise(c, 'With Your Daily Choices', 405, 74, t, 96.18, { face: GOLD });
} };

// ---------- 98.2–103.2 · the same GGM end card as the earlier reels ----------
const END0 = 98.2, F14_0 = 52.4;
SCENES['l19'] = { draw: (c, lt, t) => SCENES['f14'].draw(c, lt, t - END0 + F14_0) };
})();
