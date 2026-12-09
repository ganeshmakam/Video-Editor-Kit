// GGM Monkey Trap · monkey section (0–32 s) on real motion: seven Kling 3.0 pro image-to-video clips of one photoreal
// rhesus macaque play as era clips (eras_mt.js); this file draws only what sits on top: titles, Hindi labels, the
// x-ray of the fist in the pot, the dissolve to the man. The clips decide the motion; code never moves the monkey.
(() => {
const W = 1080, H = 1920;
const { clamp, lerp } = U;
const seg = MO.seg, co = MO.cubicOut;
const F = window.FJ;
const P = 'mt/img/';
const IM = k => { const im = IMG[P + k]; if (!im) throw new Error('missing image ' + k); return im; };
const GOLD = '#FFC56B', CORAL = '#F28C7A', TEAL = '#5FC2C0', INK = '#1E2A2E';
const scrim = (c, a = 0.55, h = 620) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(8,12,10,${a})`); g.addColorStop(1, 'rgba(8,12,10,0)'); c.fillStyle = g; c.fillRect(0, 0, W, h); };
const vignette = (c, a = 0.3) => { const g = c.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const T = {
  rise: (c, s, y, size, t, t0, o = {}) => { c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 4; F.rise(c, s, 540, y, size, t, t0, { face: o.face || '#FFFFFF', w: o.w || 800, out: o.out }); c.restore(); },
  slam: (c, s, y, size, t, t0, o = {}) => { c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 20; c.shadowOffsetY = 5; F.slam(c, s, 540, y, size, t, t0, { face: o.face || '#FFFFFF', side: o.side || 'rgba(0,0,0,.28)', stagger: o.stagger ?? 0, out: o.out, alpha: o.alpha ?? 1 }); c.restore(); },
};
const pill = (c, s, x, y, t, t0, o = {}) => F.pill(c, s, x, y, t, t0, { size: o.size || 46, bg: o.bg || 'rgba(255,255,255,.94)', fg: o.fg || INK, out: o.out });

// ---------- 0–3.1 · the macaque notices the pot and goes to it (clip c1) ----------
SCENES['a1'] = { draw: (c, lt, t) => { scrim(c, 0.6, 700); vignette(c, 0.28);
  T.rise(c, 'Sometimes, What Traps You', 300, 80, t, 0.15);
  T.rise(c, 'Is What You Refuse to Release.', 410, 80, t, 0.75, { face: GOLD }); } };
// ---------- 3.1–6.6 · top view: peanuts deep in the narrow mouth; its hand slips in (clip c2) ----------
SCENES['a2'] = { draw: (c, lt, t) => { vignette(c, 0.35); scrim(c, 0.4, 420);
  pill(c, 'A Simple Story', 540, 300, t, 3.2, { size: 44, fg: '#5A3A1A' });
  pill(c, 'मूंगफलियां', 540, 1620, t, 5.1, { size: 46, fg: '#8A4A1E' }); } };
// ---------- 6.6–8.7 · side: its hand is inside the pot (clip c3) ----------
SCENES['a3'] = { draw: (c, lt, t) => vignette(c, 0.28) };
// ---------- 8.7–11.1 · from inside the pot: the hand comes down and grabs a fistful (clip c4) ----------
SCENES['a4'] = { draw: (c, lt, t) => { vignette(c, 0.35); pill(c, 'मुट्ठी भर मूंगफलियां', 540, 1640, t, 9.0, { size: 44, fg: '#8A4A1E' }); } };
// ---------- 11.1–20.1 · it pulls, the pot jerks and swings, it screeches (clip c5, one take over two eras) ----------
SCENES['a5'] = { draw: (c, lt, t) => { vignette(c, 0.3); scrim(c, 0.4, 520);
  T.slam(c, 'Trapped!', 330, 170, t, 14.24, { face: CORAL, side: 'rgba(90,30,20,.5)' }); } };
SCENES['a6'] = { draw: (c, lt, t) => { vignette(c, 0.3); scrim(c, 0.35 * (1 - seg(t, 14.9, 15.6)), 520);
  if (t < 15.6) T.slam(c, 'Trapped!', 330, 170, t, 14.24, { face: CORAL, side: 'rgba(90,30,20,.5)', alpha: 1 - seg(t, 14.9, 15.5) }); } };

// ---------- 20.1–24.6 · why? close on the neck (clip c3, slowed and zoomed); an x-ray of the fist inside ----------
// neck geometry measured in clip c3 at 1080×1920: rim top y 1035, rim x 675–910, inner opening ≈ 715–870, neck bottom ≈ 1120
const NK = { cx: 792, rim: 1035, open: 155, bottom: 1125 };
const zoomA7 = t => { const q = MO.sineInOut(seg(t, 20.1, 24.6)), z = lerp(1.3, 1.5, q); return { z, x: Math.min(NK.cx - 10, W - 540 / z), y: Math.min(1170, H - 960 / z) }; };
const toScreen = (p, k) => [(p[0] - k.x) * k.z + 540, (p[1] - k.y) * k.z + 960];
window.MTK = { a7clip: (c, im, lt, t) => { const k = zoomA7(t); c.save(); c.translate(540, 960); c.scale(k.z, k.z); c.translate(-k.x, -k.y); MD.cover(c, im); c.restore(); } };
const xrayBuf = (() => { let b = null; return () => { if (b) return b; const im = IM('r_hand_fist.png'); b = window.__mk(); b.width = im.width; b.height = im.height; const g = b.getContext('2d');
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#7FF0EA'; g.fillRect(0, 0, b.width, b.height); return b; }; })();
const xLayer = (() => { let L = null; return () => { if (!L) { L = window.__mk(); L.width = W; L.height = H; } return L; }; })();
const dimLine = (c, x0, x1, y, col, q) => { if (q <= 0) return; const xm = (x0 + x1) / 2, h = (x1 - x0) / 2 * q; c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 7; c.lineCap = 'round'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 8;
  c.beginPath(); c.moveTo(xm - h, y); c.lineTo(xm + h, y); c.stroke();
  for (const [x, d] of [[xm - h, 1], [xm + h, -1]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + d * 22, y - 14); c.lineTo(x + d * 22, y + 14); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x, y + 30); c.stroke(); }
  c.restore(); };
SCENES['a7'] = { draw: (c, lt, t) => {
  const k = zoomA7(t), xr = co(seg(t, 21.1, 21.8));
  const ow = NK.open * k.z, rim = toScreen([NK.cx, NK.rim], k), nb = toScreen([NK.cx, NK.bottom], k);
  const fw = ow * 1.3, fs = fw / 924, fistCy = nb[1] + 0.5 * 500 * fs + 30;     // fist sits in the belly just under the neck
  if (xr > 0) { const im = IM('r_hand_fist.png'), b = xrayBuf(), x = rim[0] - 756 * fs, y = fistCy - 1982 * fs;
    // build the x-ray on its own layer: teal glow, the real fist photo, a light teal tint, then fade it out up the neck
    const L = xLayer(), g = L.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none'; g.clearRect(0, 0, W, H);
    g.globalAlpha = 0.75; g.filter = 'blur(10px)'; g.drawImage(b, x - 6, y - 6, b.width * fs + 12, b.height * fs + 12); g.filter = 'none';
    g.globalAlpha = 1; g.drawImage(im, x, y, im.width * fs, im.height * fs);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.16; g.fillStyle = '#7FF0EA'; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; const fade = g.createLinearGradient(0, nb[1] - 10, 0, nb[1] + 90); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fade; g.fillRect(0, 0, W, nb[1] + 90); g.globalCompositeOperation = 'source-over';
    c.save(); c.globalAlpha = 0.92 * xr; c.drawImage(L, 0, 0); c.restore(); }
  vignette(c, 0.3); scrim(c, 0.45, 480);
  dimLine(c, rim[0] - ow / 2, rim[0] + ow / 2, rim[1] - 60, TEAL, co(seg(t, 23.0, 23.4)));
  dimLine(c, rim[0] - fw / 2, rim[0] + fw / 2, fistCy + 40, CORAL, co(seg(t, 22.64, 23.0)));
  T.rise(c, "Why Can't It Escape?", 320, 84, t, 20.28);
  pill(c, 'मटके का मुंह', clamp(rim[0] + 40, 260, 820), rim[1] - 150, t, 23.05, { size: 42, fg: '#1F6E6C' });
  pill(c, 'मुट्ठी', clamp(rim[0] + fw / 2 + 120, 200, 960), fistCy + 40, t, 22.7, { size: 46, fg: '#B4553F' });
} };

// ---------- 24.6–29.2 · let go: inside, the fist opens and the peanuts fall, the hand slips out (c6); then free (c7) ----------
const letGo = (c, t) => { scrim(c, 0.45, 480); T.slam(c, 'Let Go', 330, 190, t, 25.96, { face: GOLD, side: 'rgba(90,60,10,.45)' }); };
SCENES['a8'] = { draw: (c, lt, t) => { vignette(c, 0.32); letGo(c, t); } };
SCENES['a8b'] = { draw: (c, lt, t) => { vignette(c, 0.28); letGo(c, t); } };
// ---------- 29.2–32.0 · the free macaque (c7 continues) dissolves into the man at dusk ----------
SCENES['a9'] = { draw: (c, lt, t) => {
  const x = MO.sineInOut(seg(t, 29.3, 30.6));
  if (x > 0) { const k = CAM.track({ x: 540, y: 1100, z: 1.1 }, [{ at: 29.2, kind: 'push', k: 0.05, x: 540, y: 1150, dur: 2.6 }], t);
    c.save(); c.globalAlpha = x; CAM.apply(c, { x: clamp(k.x, 540 / k.z, W - 540 / k.z), y: clamp(k.y, 960 / k.z, H - 960 / k.z), z: Math.max(1, k.z) });
    c.drawImage(IMG[P + 'b3_dusk.jpg'], 0, 0, W, H); const im = IMG[P + 'u1_heavy.png'], h = 900, w = im.width * h / im.height; c.drawImage(im, 560 - w / 2, 1570 - h, w, h); c.restore(); }
  vignette(c, 0.4);
} };
})();
