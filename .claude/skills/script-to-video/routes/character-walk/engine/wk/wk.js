// GGM · What Happens Inside Your Body When You Walk? — 68.4 s vertical, premium 2.5D medical.
// One Indian man (AI 8-frame walk cycle + matching muscle-layer cycle, played at 9 fps) walks through the film;
// the medical middle (fibres, capillary, muscle cell, GLUT4) is code over AI plates. Worlds morph (crossfades while the
// camera keeps moving); shots inside one world share a single draw keyed by film time, so their cuts are invisible.
// Film time t; VO starts at 0.3 s (audio/words.json). End card reuses fj_lib f14.
(() => {
const W = 1080, H = 1920;
const { clamp, lerp, rng } = U;
const seg = MO.seg;
const F = window.FJ;
const FONT = (s, w = 800) => `${s}px "Poppins-${w}"`;
const NAVY = '#0B1B33', NAVY2 = '#12305A', TEAL = '#2EC4C1', TEAL2 = '#7FF0EA', AMBER = '#F5A524', AMBER2 = '#FFD27A', WHITE = '#FFFFFF', CORAL = '#F28C7A';
const P = 'wk/img/';
const IM = k => { const im = IMG[P + k]; if (!im) throw new Error('missing image ' + k); return im; };
const META = window.WALK_META;

// ---------- type ----------
const T = {
  rise: (c, s, y, size, t, t0, o = {}) => { c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 4; F.rise(c, s, 540, y, size, t, t0, { face: o.face || WHITE, w: o.w || 800, out: o.out }); c.restore(); },
  slam: (c, s, y, size, t, t0, o = {}) => { c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 20; c.shadowOffsetY = 5; F.slam(c, s, 540, y, size, t, t0, { face: o.face || WHITE, side: o.side || 'rgba(0,0,0,.3)', stagger: 0, out: o.out }); c.restore(); },
};
const pill = (c, s, x, y, t, t0, o = {}) => F.pill(c, s, x, y, t, t0, { size: o.size || 42, bg: o.bg || 'rgba(255,255,255,.95)', fg: o.fg || NAVY, out: o.out });
// label with a leader line from (px,py) to a pill at (lx,ly)
const label = (c, s, px, py, lx, ly, t, t0, o = {}) => { const q = MO.cubicOut(seg(t, t0, t0 + 0.4)); if (q <= 0) return; const fo = 1 - seg(t, o.out || 1e9, (o.out || 1e9) + 0.3);
  c.save(); c.globalAlpha = fo; c.strokeStyle = o.col || TEAL2; c.lineWidth = 3; c.beginPath(); c.moveTo(px, py); c.lineTo(lerp(px, lx, q), lerp(py, ly, q)); c.stroke();
  c.fillStyle = o.col || TEAL2; c.beginPath(); c.arc(px, py, 8, 0, Math.PI * 2); c.fill(); c.restore();
  if (q > 0.6) F.pill(c, s, lx + (lx > px ? 1 : -1) * 10, ly, t, t0 + 0.25, { size: o.size || 38, bg: 'rgba(11,27,51,.85)', fg: o.fg || WHITE, out: o.out }); };
const scrim = (c, a = 0.5, h = 560) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(5,12,24,${a})`); g.addColorStop(1, 'rgba(5,12,24,0)'); c.fillStyle = g; c.fillRect(0, 0, W, h); };
const vignette = (c, a = 0.4) => { const g = c.createRadialGradient(W / 2, H * 0.5, H * 0.28, W / 2, H * 0.5, H * 0.78); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const cam = (c, t, base, ev, fn) => { const k = CAM.track(base, ev, t), z = Math.max(1, k.z), hw = 540 / z, hh = 960 / z;
  const cm = { x: clamp(k.x, hw, W - hw), y: clamp(k.y, hh, H - hh), z }; c.save(); CAM.apply(c, cm); fn(c, cm); c.restore(); };

// ---------- the walker ----------
const FADED = {};
const frame = (set, i) => { const key = set + i; if (FADED[key]) return FADED[key];
  const im = IM(`${set}_${i}.png`), cv = window.__mk(); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'destination-out'; const gr = g.createLinearGradient(0, im.height * 0.965, 0, im.height); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 0, im.width, im.height);
  return (FADED[key] = cv); };
const FPS = 9, REFH = 885;
const fIdx = t => Math.floor(t * FPS + 1e-6) % 8;
// draw one walk frame; anchored at the head x (cx) and the foot baseline (by); h = figure height
const walker = (c, set, t, cx, by, h, o = {}) => { const i = fIdx(t), m = META[set][i], im = frame(set, i), s = h / REFH;
  if (o.shadow !== false && set === 'walk_sprite') { const g = c.createRadialGradient(cx, by, 0, cx, by, 210 * s); g.addColorStop(0, 'rgba(10,14,20,.35)'); g.addColorStop(1, 'rgba(10,14,20,0)'); c.save(); c.translate(cx, by); c.scale(1, 0.14); c.translate(-cx, -by); c.fillStyle = g; c.beginPath(); c.arc(cx, by, 210 * s, 0, Math.PI * 2); c.fill(); c.restore(); }
  c.save(); c.globalAlpha *= (o.alpha ?? 1);
  if (o.glow) { c.shadowColor = TEAL; c.shadowBlur = o.glow; }
  c.drawImage(im, cx - m.hx * s, by - m.h * s, m.w * s, m.h * s); c.restore(); };
const stepPulse = t => { const ph = (t * FPS / 4) % 1; return Math.pow(Math.max(0, Math.cos(ph * Math.PI * 2)), 6); };   // peaks on each foot contact

// ---------- worlds ----------
// endless panorama: alternate normal and mirrored copies so a long walk never runs off the plate
const pano = (c, k, x, a = 1) => { const im = IM(k), w = im.width, P2 = 2 * w; let o = ((x % P2) + P2) % P2;
  c.save(); c.globalAlpha = a;
  for (let i = -1; i <= 2; i++) { const bx = i * w - o; if (bx > W || bx + w < 0) continue; const mir = ((i % 2) + 2) % 2 === 1;
    if (mir) { c.save(); c.translate(bx + w, 0); c.scale(-1, 1); c.drawImage(im, 0, 0, w, 1920); c.restore(); } else c.drawImage(im, bx, 0, w, 1920); }
  c.restore(); };
const BOKEH = (() => { const r = rng(5), o = []; for (let i = 0; i < 60; i++) o.push({ x: r() * W, y: r() * H, r: 2 + r() * 7, a: 0.15 + r() * 0.5, sp: 10 + r() * 30, ph: r() * 6, amber: r() < 0.35 }); return o; })();
const navy = (c, t, a = 1) => { c.save(); c.globalAlpha = a; const g = c.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.5, H * 0.8); g.addColorStop(0, NAVY2); g.addColorStop(1, '#050D1C'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (const b of BOKEH) { const y = ((b.y - t * b.sp) % H + H) % H, x = b.x + Math.sin(t * 0.5 + b.ph) * 20; c.globalAlpha = a * b.a * (0.6 + 0.4 * Math.sin(t * 1.3 + b.ph)); TOON.glow(c, x, y, b.r * 4, b.amber ? AMBER : TEAL, 0.9); }
  c.restore(); };
// a glucose molecule: small glowing amber hexagon
const glucose = (c, x, y, r, a = 1) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; TOON.glow(c, x, y, r * 3.2, AMBER, 0.55); c.beginPath();
  for (let i = 0; i < 6; i++) { const an = Math.PI / 6 + i * Math.PI / 3; i ? c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r) : c.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } c.closePath();
  c.fillStyle = AMBER; c.fill(); c.strokeStyle = AMBER2; c.lineWidth = r * 0.25; c.stroke(); c.restore(); };


// ---------- the walker, filmed the way premium explainers do it ----------
// real-world walks: a chest-up tracking shot in profile (step bob + sway, background sliding past, softly defocused)
// full-body moments: a freeze-frame mid-stride; the x-ray still is registered onto it for the scan-line swap
const STEP = 0.56;                                              // seconds per step
const WX = 470, WGY = 1700, WH = 900;                            // full-body rigged walker: hip line, sole line, height
const walkRig = (c, t, k, x0) => { pano(c, k, x0 + t * RIGW.speed(WH)); RIGW.draw(c, t, WX, WGY, WH); };
const bobK = t => Math.abs(Math.sin(Math.PI * t / STEP));
const tracker = (c, t, { x = 470, bottom = 2090, h = 1260 } = {}) => { const im = IM('chest.png'), s = h / im.height, w = im.width * s;
  const yb = bottom - 14 * bobK(t), sway = 0.006 * Math.sin(Math.PI * t / STEP);
  c.save(); c.translate(x, yb); c.rotate(sway); c.drawImage(im, -w / 2, -h, w, h); c.restore(); };
const panoTrack = (c, k, x, blur = 3) => { c.save(); c.filter = `blur(${blur}px)`; pano(c, k, x); c.restore(); c.filter = 'none'; };
const FH = 1320, FBY = 1660, FCX = 520;                          // freeze-frame figure: height, foot line, centre
const still = (c, k, alpha = 1, glow = 0) => { const im = IM(k), s = FH / im.height, w = im.width * s;
  c.save(); c.globalAlpha *= alpha; if (glow) { c.shadowColor = TEAL; c.shadowBlur = glow; } c.drawImage(im, FCX - w / 2, FBY - FH, w, FH); c.restore(); };
const fpt = (u, v) => { const im = IM('full.png'), w = im.width * FH / im.height; return [FCX - w / 2 + u * w, FBY - FH + v * FH]; };   // point on the figure in fractions
// contraction pulses: the near and far leg brighten alternately on each step beat
const legPulse = (c, t, amt = 1) => { const im = IM('xray.png'), w = im.width * FH / im.height, x0 = FCX - w / 2, y0 = FBY - FH;
  const k = Math.floor(t / STEP), ph = (t % STEP) / STEP, a = Math.pow(Math.sin(Math.PI * ph), 2) * amt; const [hx] = fpt(0.47, 0.5);
  if (a <= 0.01) return; const b = PULSEBUF(), g = b.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.drawImage(im, x0, y0, w, FH);
  g.globalCompositeOperation = 'destination-in'; const gv = g.createLinearGradient(0, y0 + FH * 0.42, 0, y0 + FH * 0.58); gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gv; g.fillRect(0, 0, W, H);
  const gh = g.createLinearGradient(hx - 90, 0, hx + 90, 0); const L = k % 2 === 0; gh.addColorStop(0, L ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)'); gh.addColorStop(1, L ? 'rgba(0,0,0,1)' : 'rgba(0,0,0,0)'); g.fillStyle = gh; g.fillRect(0, 0, W, H); g.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.6 * a; c.drawImage(b, 0, 0); c.restore(); };
const PULSEBUF = (() => { let b = null; return () => b || (b = window.__mk()); })();

// ---------- A · 0–7.3 · the morning walk (tracking), then time freezes and the scan line turns him translucent ----------
const walkA = (c, t) => {
  const dark = MO.sineInOut(seg(t, 4.3, 6.6)), fz = seg(t, 3.46, 3.56);
  if (fz < 1) { c.save(); c.globalAlpha = 1 - fz;
    /* morning walk: Kling clip under the scene (era w1 clip) */
    c.restore(); }
  if (fz > 0) { c.save(); c.globalAlpha = fz;
    const hp = fpt(0.6, 0.06);
    cam(c, t, { x: hp[0], y: hp[1] + 260, z: 1.55 }, [{ at: 3.5, kind: 'to', x: 540, y: 1060, z: 1.05, dur: 1.4, ease: MO.cubicInOut }], g => {
      pano(g, 'pano_morning.jpg', 900 + 3.46 * RIGW.speed(WH));                // time stops: the world holds still
      if (dark > 0) navy(g, t, dark * 0.96);
      const scan = lerp(FBY - FH - 40, FBY + 20, MO.sineInOut(seg(t, 3.9, 5.1)));
      still(g, 'full.png');
      if (t > 3.9) { g.save(); g.beginPath(); g.rect(0, 0, W, scan); g.clip(); still(g, 'xray.png', 1, 24); g.restore();
        if (scan < FBY + 10) { g.save(); g.fillStyle = TEAL2; g.shadowColor = TEAL; g.shadowBlur = 30; g.fillRect(120, scan - 3, 840, 6); g.restore(); } }
      if (t > 5.1) legPulse(g, t, seg(t, 5.1, 5.6));
    });
    c.restore(); }
  const fl = Math.max(0, 1 - Math.abs(t - 3.51) / 0.16); if (fl > 0) { c.save(); c.globalAlpha = 0.85 * fl; c.fillStyle = '#E6FFFD'; c.fillRect(0, 0, W, H); c.restore(); }   // the freeze flash
  vignette(c, 0.35);
  scrim(c, 0.55 * (1 - dark * 0.4), 560);
  T.rise(c, 'What Happens', 300, 96, t, 0.35, { out: 3.3 });
  T.rise(c, 'When You Walk?', 410, 96, t, 0.7, { face: AMBER2, out: 3.3 });
  pill(c, 'सिर्फ 10 मिनट', 540, 540, t, 1.66, { size: 50, fg: NAVY, out: 3.2 });
};
SCENES['w1'] = { draw: (c, lt, t) => walkA(c, t) };
SCENES['w2'] = { draw: (c, lt, t) => walkA(c, t) };

// ---------- B · 7.3–14.7 · the leg muscles work with every step; they need energy ----------
const SPARKS = (() => { const r = rng(9), o = []; for (let i = 0; i < 26; i++) o.push({ a: r() * Math.PI * 2, d: 600 + r() * 300, t0: 11.4 + r() * 2.6, ty: r() }); return o; })();
const walkB = (c, t) => {
  cam(c, t, { x: 540, y: 1150, z: 1.12 }, [{ at: 7.4, kind: 'push', k: 0.14, x: 540, y: 1300, dur: 2.6 }, { at: 11.0, kind: 'pull', z: 1.12, x: 540, y: 1180, dur: 1.4 }, { at: 14.0, kind: 'push', k: 0.5, x: 560, y: 1300, dur: 0.75 }], g => {
    navy(g, t);
    still(g, 'xray.png', 1, 24); legPulse(g, t, 1);
    const [tx, ty] = fpt(0.56, 0.62), [kx, ky] = fpt(0.74, 0.82), hip = fpt(0.5, 0.62);
    label(g, 'जांघ · Thigh', tx, ty, 800, ty - 120, t, 9.72, { size: 36 });
    label(g, 'पिंडली · Calf', kx, ky, 820, ky + 60, t, 10.1, { size: 36 });
    for (const sp of SPARKS) { const q = seg(t, sp.t0, sp.t0 + 0.9); if (q <= 0 || q >= 1) continue; const ex = hip[0], ey = hip[1] + FH * 0.12 * sp.ty;
      const x = lerp(ex + Math.cos(sp.a) * sp.d, ex, MO.cubicIn(q)), y = lerp(ey + Math.sin(sp.a) * sp.d * 0.6, ey, MO.cubicIn(q)); g.save(); g.globalAlpha = 1 - q * 0.3; TOON.glow(g, x, y, 30, AMBER, 0.8); g.fillStyle = AMBER2; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); g.restore(); }
  });
  vignette(c, 0.45); scrim(c, 0.5, 520);
  T.rise(c, 'Muscles Need', 300, 92, t, 12.3);
  T.rise(c, 'Energy', 410, 110, t, 13.4, { face: AMBER2 });
};
SCENES['w3'] = { draw: (c, lt, t) => walkB(c, t) };
SCENES['w4'] = { draw: (c, lt, t) => walkB(c, t) };

// ---------- C · 14.7–20.2 · inside the thigh: fibres contract; glucose drifts in ----------
const GLU = (() => { const r = rng(13), o = []; for (let i = 0; i < 40; i++) o.push({ x: r() * W, y: r() * H, t0: 15.6 + r() * 3.5, vx: (r() - 0.5) * 80, ph: r() * 6 }); return o; })();
SCENES['w5'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 960, z: 1.18 }, [{ at: 14.7, kind: 'pull', z: 1.04, x: 540, y: 960, dur: 1.6 }, { at: 18.3, kind: 'push', k: 0.25, x: 560, y: 900, dur: 1.9 }], g => {
    const sq = 1 + 0.025 * stepPulse(t);
    g.save(); g.translate(540, 960); g.rotate(-0.6); g.scale(sq, 1 / sq); g.rotate(0.6); g.translate(-540, -960); g.drawImage(IM('med_fibers.jpg'), -40, -40, W + 80, H + 80); g.restore();
    // a bright contraction band sweeping along the fibres on each step
    const ph = (t * FPS / 4) % 1; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * stepPulse(t); g.translate(540, 960); g.rotate(-0.6);
    const gr = g.createLinearGradient(-900, 0, 900, 0); const p = ph; gr.addColorStop(clamp(p - 0.08), 'rgba(46,196,193,0)'); gr.addColorStop(clamp(p), 'rgba(127,240,234,1)'); gr.addColorStop(clamp(p + 0.08), 'rgba(46,196,193,0)');
    g.fillStyle = gr; g.fillRect(-1200, -1200, 2400, 2400); g.restore();
    for (const q of GLU) { const k = seg(t, q.t0, q.t0 + 2.2); if (k <= 0) continue; glucose(g, q.x + q.vx * k + Math.sin(t + q.ph) * 14, q.y + Math.cos(t * 0.8 + q.ph) * 14, 13, (k < 0.85 ? 1 : 1 - (k - 0.85) / 0.15)); }
  });
  vignette(c, 0.45); scrim(c, 0.5, 520);
  T.rise(c, 'Glucose Powers', 300, 92, t, 16.16, { face: AMBER2 });
  T.rise(c, 'Movement', 410, 92, t, 16.7);
  pill(c, 'Glucose · ग्लूकोज़', 540, 1600, t, 16.3, { size: 40, fg: '#8A5A00' });
} };

// ---------- D · 20.2–28.4 · one muscle cell: contraction moves GLUT4 to the membrane; glucose flows in ----------
const CELL = { x0: 90, x1: 990, y0: 820, y1: 1560, r: 120 };
const GATES = [230, 390, 540, 690, 850];
const VES = GATES.map((x, i) => ({ x: x + (i % 2 ? 30 : -25), y: 1200 + (i % 3) * 90 }));
const STREAM = (() => { const r = rng(21), o = []; for (let i = 0; i < 120; i++) o.push({ g: i % 5, t0: 23.6 + r() * 4.6, dx: (r() - 0.5) * 30 }); return o; })();
const CAPG = (() => { const r = rng(22), o = []; for (let i = 0; i < 14; i++) o.push({ x: r() * 1400, sp: 60 + r() * 80, y: 590 + (r() - 0.5) * 50 }); return o; })();
const membrane = (c, sx, sy) => { c.beginPath(); c.roundRect(CELL.x0, CELL.y0, (CELL.x1 - CELL.x0), (CELL.y1 - CELL.y0), CELL.r); };
const cellWorld = (c, t) => {
  navy(c, t);
  // capillary with red cells and glucose
  c.save(); const cg = c.createLinearGradient(0, 520, 0, 660); cg.addColorStop(0, 'rgba(242,140,122,.18)'); cg.addColorStop(0.5, 'rgba(242,140,122,.32)'); cg.addColorStop(1, 'rgba(242,140,122,.18)'); c.fillStyle = cg; c.fillRect(-100, 520, W + 200, 140);
  c.strokeStyle = 'rgba(242,140,122,.55)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-100, 520); c.lineTo(W + 100, 520); c.moveTo(-100, 660); c.lineTo(W + 100, 660); c.stroke(); c.restore();
  for (let i = 0; i < 7; i++) { const x = ((i * 230 + t * 90) % 1500) - 200; c.save(); c.fillStyle = CORAL; c.globalAlpha = 0.8; c.beginPath(); c.ellipse(x, 590 + (i % 2) * 18 - 9, 34, 20, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#C9604F'; c.beginPath(); c.ellipse(x, 590 + (i % 2) * 18 - 9, 15, 8, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
  for (const q of CAPG) glucose(c, ((q.x + t * q.sp) % 1400) - 160, q.y, 11);
  // the cell: squashes a little on each contraction
  const ct = Math.max(MO.springHz(Math.max(0, t - 21.44), 1.6, 5) > 0 ? Math.sin(Math.PI * seg(t, 21.44, 21.9)) : 0, t > 22 ? stepPulse(t) * 0.7 : 0);
  const sx = 1 + 0.02 * ct, sy = 1 - 0.045 * ct;
  c.save(); c.translate(540, 1190); c.scale(sx, sy); c.translate(-540, -1190);
  membrane(c); const ig = c.createLinearGradient(0, CELL.y0, 0, CELL.y1); ig.addColorStop(0, 'rgba(46,196,193,.28)'); ig.addColorStop(1, 'rgba(18,48,90,.6)'); c.fillStyle = ig; c.fill();
  c.save(); membrane(c); c.clip(); c.strokeStyle = 'rgba(127,240,234,.12)'; c.lineWidth = 6; for (let x = CELL.x0 + 40; x < CELL.x1; x += 46) { c.beginPath(); c.moveTo(x, CELL.y0); c.lineTo(x + 30, CELL.y1); c.stroke(); }
  for (const [x, y] of [[300, 1420], [760, 1460]]) { c.fillStyle = 'rgba(11,27,51,.7)'; c.beginPath(); c.ellipse(x, y, 70, 34, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(127,240,234,.35)'; c.lineWidth = 3; c.stroke(); }
  c.restore();
  c.save(); membrane(c); c.strokeStyle = TEAL2; c.lineWidth = 12; c.shadowColor = TEAL; c.shadowBlur = 30 + 30 * ct; c.stroke(); c.restore();
  // contraction signal: an amber pulse ring spreading through the cell
  const sp = seg(t, 21.6, 22.6); if (sp > 0 && sp < 1) { c.save(); c.globalAlpha = (1 - sp) * 0.8; c.strokeStyle = AMBER2; c.lineWidth = 10 * (1 - sp) + 2; c.shadowColor = AMBER; c.shadowBlur = 24; c.beginPath(); c.ellipse(540, 1250, 80 + sp * 520, 40 + sp * 300, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
  // GLUT4: vesicles inside glide up to the membrane and open as gates
  VES.forEach((v, i) => { const q = MO.cubicInOut(seg(t, 22.6 + i * 0.12, 23.5 + i * 0.12)), x = lerp(v.x, GATES[i], q), y = lerp(v.y, CELL.y0 + 4, q);
    if (q < 1) { c.save(); c.shadowColor = TEAL; c.shadowBlur = 18; c.fillStyle = 'rgba(214,255,252,.9)'; c.beginPath(); c.roundRect(x - 30, y - 18, 60, 36, 18); c.fill(); c.fillStyle = TEAL; c.fillRect(x - 6, y - 14, 12, 28); c.restore(); }
    else { const open = MO.backOut(seg(t, 23.6 + i * 0.12, 23.9 + i * 0.12), 2); c.save(); c.shadowColor = TEAL2; c.shadowBlur = 20; c.fillStyle = '#D6FFFC';
      for (const sgn of [-1, 1]) { c.beginPath(); c.roundRect(x + sgn * (10 + 10 * open) - 9, y - 34, 18, 68, 9); c.fill(); } c.restore(); } });
  c.restore();
  // glucose streams down through the open gates
  for (const s of STREAM) { const q = seg(t, s.t0, s.t0 + 1.1); if (q <= 0) continue; const gx = GATES[s.g] + s.dx * (1 - Math.min(1, q));
    if (q < 1) glucose(c, gx, lerp(640, CELL.y0 + 60, MO.cubicIn(q)), 12);
    else { const k = t - s.t0 - 1.1, dx = Math.sin(k * 0.9 + s.dx) * 120 * Math.min(1, k), dy = Math.min(1, k * 0.6) * (200 + Math.abs(s.dx) * 9);   // inside the cell it drifts and stays (uptake accumulates)
      glucose(c, clamp(gx + dx, CELL.x0 + 60, CELL.x1 - 60), clamp(CELL.y0 + 60 + dy, CELL.y0 + 50, CELL.y1 - 60), 11, 0.9); } }
  // the insulin route, drawn faint and separate (the voice-over: "besides insulin, other signals")
  const iq = seg(t, 22.78, 23.2); if (iq > 0) { c.save(); c.globalAlpha = 0.55 * iq; c.strokeStyle = 'rgba(255,255,255,.6)'; c.setLineDash([10, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(150, 700); c.lineTo(150, CELL.y0); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(150, 700, 16, 0, Math.PI * 2); c.fill(); c.restore(); }
};
const D_LABELS = (c, t) => {
  label(c, 'Insulin', 150, 700, 330, 760, t, 22.78, { col: 'rgba(255,255,255,.8)', size: 34, out: 27.6 });
  label(c, 'GLUT4', GATES[3], CELL.y0, 860, CELL.y0 - 110, t, 23.7, { size: 40 });
  label(c, 'Muscle cell · मांसपेशी कोशिका', 540, 1430, 540, 1700, t, 20.8, { size: 36, out: 23.5 });
};
SCENES['w6'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 1100, z: 1.25 }, [{ at: 20.3, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.4 }, { at: 22.6, kind: 'punch', k: 0.14, x: 540, y: 900 }, { at: 23.4, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.6 }], g => cellWorld(g, t));
  vignette(c, 0.4); D_LABELS(c, t);
  pill(c, 'इंसुलिन के अलावा दूसरे सिग्नल्स', 540, 330, t, 23.4, { size: 40, fg: '#8A5A00' });
} };
SCENES['w7'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 960, z: 1.0 }, [{ at: 24.2, kind: 'push', k: 0.1, x: 540, y: 1000, dur: 3.8 }], g => cellWorld(g, t));
  vignette(c, 0.4); D_LABELS(c, t); scrim(c, 0.55, 520);
  T.rise(c, 'Movement Helps', 300, 88, t, 26.26);
  T.rise(c, 'Glucose Uptake', 405, 88, t, 26.8, { face: AMBER2 });
} };

// ---------- E · 28.4–33.0 · pull out: back to the glowing walker; particles stream into his legs ----------
const FLOW = (() => { const r = rng(31), o = []; for (let i = 0; i < 50; i++) o.push({ x: r() * W, y: 200 + r() * 1500, t0: 28.6 + r() * 4.2 }); return o; })();
SCENES['w8'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 1250, z: 1.4 }, [{ at: 28.5, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 2.6 }], g => {
    navy(g, t); still(g, 'xray.png', 1, 24); legPulse(g, t, 1); const [cx, cy] = fpt(0.5, 0.7);
    for (const f of FLOW) { const q = seg(t, f.t0, f.t0 + 1.4); if (q <= 0 || q >= 1) continue; const tx = cx + (f.x - 540) * 0.08, ty = cy;
      glucose(g, lerp(f.x, tx, MO.cubicIn(q)), lerp(f.y, ty, MO.cubicIn(q)), 10, 1 - q * 0.4); }
  });
  vignette(c, 0.45);
  pill(c, 'Can help manage blood sugar', 540, 330, t, 30.46, { size: 42, fg: NAVY });
} };

// ---------- F · 33.0–39.4 · regular walking may support: one row each, ticked on its word ----------
const ROWS = [{ t: 34.34, en: 'Insulin sensitivity', hi: 'इंसुलिन सेंसिटिविटी', icon: 'key' }, { t: 35.96, en: 'Heart health', hi: 'हृदय स्वास्थ्य', icon: 'heart' }, { t: 37.3, en: 'Fitness', hi: 'फिटनेस', icon: 'walk' }];
const rowIcon = (c, k, x, y, t) => { c.save(); c.shadowColor = k === 'heart' ? CORAL : TEAL; c.shadowBlur = 20;
  if (k === 'key') { c.strokeStyle = TEAL2; c.lineWidth = 9; c.beginPath(); c.arc(x - 18, y, 20, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(x + 2, y); c.lineTo(x + 44, y); c.moveTo(x + 30, y); c.lineTo(x + 30, y + 16); c.moveTo(x + 42, y); c.lineTo(x + 42, y + 12); c.stroke(); }
  else if (k === 'heart') { const s = 1 + 0.08 * Math.max(0, Math.sin(t * 7)); c.translate(x, y); c.scale(s, s); c.fillStyle = CORAL; c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-56, -6, -30, -50, 0, -20); c.bezierCurveTo(30, -50, 56, -6, 0, 30); c.fill(); }
  else { c.restore(); c.save(); const im = IM('xray.png'), h = 130, w = im.width * h / im.height; c.shadowColor = TEAL; c.shadowBlur = 14; c.drawImage(im, x - w / 2, y + 62 - h, w, h); }
  c.restore(); };
const benefits = (c, t) => {
  navy(c, t);
  const cw = 900, cx = 540, cy0 = 640, RH = 210; const n = ROWS.filter(r => t >= r.t - 0.15).length, hh = 150 + RH * Math.max(1, n);
  c.save(); c.fillStyle = 'rgba(255,255,255,.06)'; c.strokeStyle = 'rgba(127,240,234,.35)'; c.lineWidth = 3; c.beginPath(); c.roundRect(cx - cw / 2, cy0, cw, hh, 44); c.fill(); c.stroke(); c.restore();
  c.save(); c.font = FONT(40, 700); c.fillStyle = TEAL2; c.textAlign = 'center'; c.fillText('नियमित चलने से फायदा हो सकता है', cx, cy0 + 90); c.restore();
  ROWS.forEach((r, i) => { const q = MO.expoOut(seg(t, r.t - 0.15, r.t + 0.3)); if (q <= 0) return; const y = cy0 + 150 + RH * i + RH / 2;
    c.save(); c.globalAlpha = q; c.translate(0, (1 - q) * 30); rowIcon(c, r.icon, cx - cw / 2 + 110, y, t);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = FONT(54, 800); c.fillStyle = WHITE; c.fillText(r.en, cx - cw / 2 + 210, y - 6);
    c.font = FONT(38, 700); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText(r.hi, cx - cw / 2 + 210, y + 46);
    const bx = cx + cw / 2 - 90, k = MO.cubicOut(seg(t, r.t + 0.3, r.t + 0.6)); c.strokeStyle = TEAL2; c.lineWidth = 7; c.beginPath(); c.roundRect(bx - 36, y - 36, 72, 72, 18); c.stroke();
    if (k > 0) { c.fillStyle = TEAL; c.beginPath(); c.roundRect(bx - 36, y - 36, 72, 72, 18); c.fill(); c.strokeStyle = WHITE; c.lineWidth = 10; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(bx - 18, y); c.lineTo(bx - 4, y + 16 * Math.min(1, k * 2)); if (k > 0.5) c.lineTo(lerp(bx - 4, bx + 22, (k - 0.5) * 2), lerp(y + 16, y - 16, (k - 0.5) * 2)); c.stroke(); }
    c.restore(); });
};
SCENES['w9'] = { draw: (c, lt, t) => { cam(c, t, { x: 540, y: 960, z: 1.18 }, [{ at: 33.1, kind: 'push', k: 0.04, x: 540, y: 1000, dur: 2.6 }], g => benefits(g, t)); vignette(c, 0.4); } };
SCENES['w10'] = { draw: (c, lt, t) => { cam(c, t, { x: 540, y: 1000, z: 1.22 }, [{ at: 35.9, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.8 }], g => benefits(g, t)); vignette(c, 0.4); } };

// ---------- G · 39.4–46.5 · after dinner: the evening walk; an illustrative curve ----------
const curve = (c, t) => { const q = seg(t, 43.2, 45.4); if (q <= 0) return; const x0 = 160, x1 = 920, y0 = 430, y1 = 530;
  c.save(); c.globalAlpha = MO.cubicOut(seg(t, 43.0, 43.4)); c.fillStyle = 'rgba(11,27,51,.82)'; c.strokeStyle = 'rgba(127,240,234,.35)'; c.lineWidth = 3; c.beginPath(); c.roundRect(x0 - 60, y0 - 90, x1 - x0 + 120, y1 - y0 + 165, 36); c.fill(); c.stroke();
  c.font = FONT(30, 700); c.fillStyle = 'rgba(255,255,255,.75)'; c.textAlign = 'left'; c.fillText('Blood sugar after a meal', x0, y0 - 38); c.textAlign = 'right'; c.fillStyle = AMBER2; c.fillText('Illustrative only', x1, y0 - 38);
  c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y1); c.lineTo(x1, y1); c.stroke();
  const f = u => y1 - (y1 - y0) * 0.75 * Math.exp(-Math.pow((u - 0.32) / 0.2, 2)) * (1 - 0.18 * seg(u, 0.25, 0.6));
  c.strokeStyle = AMBER; c.lineWidth = 8; c.lineCap = 'round'; c.shadowColor = AMBER; c.shadowBlur = 18; c.beginPath();
  for (let i = 0; i <= 100 * q; i++) { const u = i / 100, x = lerp(x0, x1, u), y = f(u); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  c.shadowBlur = 0; c.font = FONT(28, 700); c.fillStyle = 'rgba(255,255,255,.6)'; c.textAlign = 'center'; c.fillText('time →', (x0 + x1) / 2, y1 + 46); c.restore(); };
const evening = (c, t) => {
  /* evening walk: Kling clip under the scene (eras w11–w12 clip) */
  vignette(c, 0.35);
  pill(c, 'खाने के बाद · after a meal', 540, 260, t, 40.4, { size: 42, fg: NAVY, out: 42.9 });
  pill(c, 'अगर सेहत और डॉक्टर अनुमति दें', 540, 260, t, 42.95, { size: 40, fg: '#5A4A2A', out: 44.7 });
  curve(c, t);
  if (t > 44.8) { scrim(c, 0, 0); T.rise(c, 'Small Walks Can Help', 255, 80, t, 45.0, { face: AMBER2 }); }
};
SCENES['w11'] = { draw: (c, lt, t) => evening(c, t) };
SCENES['w12'] = { draw: (c, lt, t) => evening(c, t) };

// ---------- H · 46.5–63.4 · sunrise walk: start small, stay consistent; the closing lines ----------
const chips = (c, t) => { const steps = [{ s: '5 मिनट', t: 47.5, w: 0.33 }, { s: '10 मिनट', t: 48.8, w: 0.66 }, { s: '15 मिनट', t: 49.4, w: 1 }];
  const fq = MO.cubicOut(seg(t, 47.4, 47.8)) * (1 - seg(t, 50.4, 50.8)); if (fq <= 0) return; c.save(); c.globalAlpha = fq;
  const x0 = 160, x1 = 920, y = 520; c.fillStyle = 'rgba(11,27,51,.75)'; c.beginPath(); c.roundRect(x0 - 40, y - 70, x1 - x0 + 80, 170, 40); c.fill();
  let w = 0; steps.forEach(s => { w = Math.max(w, s.w * MO.cubicOut(seg(t, s.t, s.t + 0.5))); });
  c.fillStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.roundRect(x0, y - 18, x1 - x0, 36, 18); c.fill();
  c.fillStyle = AMBER; c.shadowColor = AMBER; c.shadowBlur = 16; c.beginPath(); c.roundRect(x0, y - 18, Math.max(36, (x1 - x0) * w), 36, 18); c.fill(); c.shadowBlur = 0;
  steps.forEach(s => { const q = seg(t, s.t, s.t + 0.3); if (q <= 0) return; c.globalAlpha = fq * q; c.font = FONT(32, 800); c.fillStyle = WHITE; c.textAlign = 'center'; c.fillText(s.s, x0 + (x1 - x0) * s.w - (s.w === 1 ? 70 : 0), y + 70); });
  c.restore(); };
const week = (c, t) => { const fq = MO.cubicOut(seg(t, 51.0, 51.4)) * (1 - seg(t, 55.4, 55.8)); if (fq <= 0) return; const x0 = 180, dx = 120, y = 530;
  c.save(); c.globalAlpha = fq; c.fillStyle = 'rgba(11,27,51,.75)'; c.beginPath(); c.roundRect(110, y - 90, 860, 200, 40); c.fill();
  for (let i = 0; i < 7; i++) { const q = MO.backOut(seg(t, 52.0 + i * 0.36, 52.3 + i * 0.36), 2.2), x = x0 + i * dx;
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 34, 0, Math.PI * 2); c.stroke();
    if (q > 0) { c.save(); c.translate(x, y); c.scale(q, q); c.shadowColor = AMBER; c.shadowBlur = 20; c.fillStyle = AMBER; c.beginPath(); c.arc(0, 0, 34, 0, Math.PI * 2); c.fill();
      c.strokeStyle = NAVY; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-4, 11); c.lineTo(15, -11); c.stroke(); c.restore(); } }
  c.font = FONT(30, 700); c.fillStyle = 'rgba(255,255,255,.75)'; c.textAlign = 'center'; c.fillText('हर दिन थोड़ा', 540, y + 85); c.restore(); };
const sunrise = (c, t) => {
  cam(c, t, { x: 540, y: 1000, z: 1.06 }, [{ at: 46.6, kind: 'push', k: 0.05, x: 540, y: 1050, dur: 3.8 }, { at: 55.8, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 3.5 }, { at: 59.9, kind: 'push', k: 0.06, x: 540, y: 900, dur: 3.4 }], g => {
    /* sunrise walk: Kling clip under the scene (eras w13–w16 clip) */
  });
  vignette(c, 0.3);
  if (t < 55.8) { scrim(c, 0.45, 480); T.rise(c, 'Start Small.', 300, 92, t, 47.5, { out: 55.4 }); T.rise(c, 'Stay Consistent.', 405, 92, t, 50.6, { face: AMBER2, out: 55.4 }); chips(c, t); week(c, t); }
  else { scrim(c, 0.5, 760);
    T.rise(c, 'Understand Your Body.', 290, 70, t, 55.85); T.rise(c, 'Transform Your Habits.', 390, 70, t, 58.3); T.rise(c, 'Transform Your Health.', 490, 70, t, 59.96, { face: AMBER2 });
    T.rise(c, 'Global Good Health Mission', 600, 46, t, 61.5, { w: 700 }); }
};
['w13', 'w14', 'w15', 'w16'].forEach(id => { SCENES[id] = { draw: (c, lt, t) => sunrise(c, t) }; });

// ---------- end card: identical to the earlier GGM reels ----------
const END0 = 63.4, F14_0 = 52.4;
SCENES['w17'] = { draw: (c, lt, t) => SCENES['f14'].draw(c, lt, t - END0 + F14_0) };
})();
