// GGM Pilot 3 · The Monkey Trap — 68 s vertical. AI-generated 3D-style stills (one monkey, one man, one forest),
// animated in code: parallax camera, cut-out motion, the cutaway pot proof, the frame that shrinks and greys on the
// low point and snaps back on release. Film time t; VO starts at 0.3 s (audio/words.json). End card reuses fj_lib f14.
(() => {
const W = 1080, H = 1920;
const { clamp, lerp, rng } = U;
const seg = MO.seg;
const F = window.FJ;                       // shared kinetic-type helpers from the fruit-vs-juice film
const FONT = (s, w = 800) => `${s}px "Poppins-${w}"`;
const P = 'mt/img/';
const IM = k => { const im = IMG[P + (/\.(png|jpg)$/.test(k) ? k : k + '.png')]; if (!im) throw new Error('missing image ' + k); return im; };
const GOLD = '#FFC56B', CORAL = '#F28C7A', TEAL = '#5FC2C0', INK = '#1E2A2E';

// ---------- helpers ----------
// draw image k so its height is h, anchored at (x, y) by (ax, ay) fractions of its box
const img = (c, k, x, y, h, { ax = 0.5, ay = 1, alpha = 1, rot = 0, flip = false, sx = 1 } = {}) => {
  const im = IM(k); if (!im || alpha <= 0) return; const s = h / im.height, w = im.width * s;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); if (rot) c.rotate(rot); c.scale((flip ? -1 : 1) * sx, 1);
  c.drawImage(im, -w * ax, -h * ay, w, h); c.restore(); };
const plate = (c, k, alpha = 1) => { const im = IM(k); c.save(); c.globalAlpha = alpha; c.drawImage(im, 0, 0, W, H); c.restore(); };
// contact shadow under a character or prop
const ground = (c, x, y, rx, a = 0.32) => { const g = c.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, `rgba(20,24,14,${a})`); g.addColorStop(1, 'rgba(20,24,14,0)');
  c.save(); c.translate(x, y); c.scale(1, 0.18); c.translate(-x, -y); c.fillStyle = g; c.beginPath(); c.arc(x, y, rx, 0, Math.PI * 2); c.fill(); c.restore(); };
// camera that never shows past the plate (zoom ≥ 1, centre clamped)
const cam = (c, t, base, ev, fn) => { const k = CAM.track(base, ev, t), z = Math.max(1, k.z), hw = 540 / z, hh = 960 / z;
  const cm = { x: clamp(k.x, hw, W - hw), y: clamp(k.y, hh, H - hh), z }; c.save(); CAM.apply(c, cm); fn(c); c.restore(); };
// readability scrim behind top titles
const scrim = (c, a = 0.55, h = 620) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(8,12,10,${a})`); g.addColorStop(1, 'rgba(8,12,10,0)'); c.fillStyle = g; c.fillRect(0, 0, W, h); };
const vignette = (c, a = 0.35) => { const g = c.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
// cinematic white titles (shadowed) built on the FJ kinetic helpers
const T = {
  rise: (c, s, y, size, t, t0, o = {}) => { c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 4; F.rise(c, s, 540, y, size, t, t0, { face: o.face || '#FFFFFF', w: o.w || 800, out: o.out }); c.restore(); },
  slam: (c, s, y, size, t, t0, o = {}) => { c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 20; c.shadowOffsetY = 5; F.slam(c, s, 540, y, size, t, t0, { face: o.face || '#FFFFFF', side: o.side || 'rgba(0,0,0,.28)', stagger: o.stagger ?? 0, out: o.out, alpha: o.alpha ?? 1 }); c.restore(); },
};
const pill = (c, s, x, y, t, t0, o = {}) => F.pill(c, s, x, y, t, t0, { size: o.size || 46, bg: o.bg || 'rgba(255,255,255,.94)', fg: o.fg || INK, out: o.out });

// ---------- geometry (measured from the generated art) ----------
// wide shots: monkey bottom at GY, pot in the foreground with its neck over the monkey's hand
const GY = 1380, MH = 600;
const handPt = (k, x0) => { const im = IM(k), s = MH / im.height, pt = { m3_reach: [899, 758], m4_pull: [896, 764] }[k]; return [x0 + pt[0] * s, GY - MH + pt[1] * s]; };
const POT = { h: 520, neck: [351, 70] };            // p1_pot neck centre in its own pixels (709x800)
const potAt = (c, hx, hy, { rot = 0 } = {}) => { const im = IM('p1_pot'), s = POT.h / im.height; const x = hx - POT.neck[0] * s, y = hy - POT.neck[1] * s;
  ground(c, x + im.width * s / 2, y + POT.h - 12, im.width * s * 0.62, 0.38);
  c.save(); c.translate(x + im.width * s / 2, y + POT.h); c.rotate(rot); c.drawImage(im, -im.width * s / 2, -POT.h, im.width * s, POT.h); c.restore(); };
// cutaway pot close-up
const CUT = { s: 0.95, top: 560 };                    // p3_cut 961x1300; neck x≈481, neck bottom y≈190
const cutPot = c => { const im = IM('p3_cut'), w = im.width * CUT.s, h = im.height * CUT.s; c.drawImage(im, 540 - w / 2, CUT.top, w, h); };
const NECK_Y = CUT.top + 190 * CUT.s, NECK_W = 172 * CUT.s;
const HS = 0.48;                                       // hand scale: open hand fits the neck, the fist does not
// hand from the top: arm continues off the top of the frame (stretch the top rows of the arm)
const arm = (c, k, top, alpha = 1) => { const im = IM(k); if (alpha <= 0) return; const w = im.width * HS, h = im.height * HS, x = 541 - w / 2;
  const tile = 260, th = tile * HS;                      // repeat a real stretch of fur up to the top of the frame (no smeared strip)
  c.save(); c.globalAlpha = alpha;
  for (let y = top - th + 2, i = 0; y > -th - 400; y -= th - 2, i++) { if (i % 2 === 1) c.drawImage(im, 0, 10, im.width, tile, x, y, w, th); else { c.save(); c.translate(0, y + th); c.scale(1, -1); c.drawImage(im, 0, 10, im.width, tile, x, 0, w, th); c.restore(); } }
  c.drawImage(im, x, top, w, h); c.restore(); };
const FIST_TOP_STUCK = NECK_Y + 12 - 0.58 * 1100 * HS;  // the top of the fist (≈58 % down the image) presses under the neck
const HEAP_Y = CUT.top + 1060 * CUT.s;                 // top of the peanut heap inside the cutaway

// ---------- SHOT 1 · 0–3.1 · hook: the monkey walks into the clearing and finds the pot ----------
SCENES['a1'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 1000, z: 1.0 }, [{ at: 0, kind: 'push', k: 0.07, x: 560, y: 1080, dur: 3.0 }], g => {
    plate(g, 'b1_forest.jpg');
    ground(g, 780, 1500, 160); img(g, 'p1_pot', 780, 1505, 330);
    const q = MO.cubicOut(seg(t, 0, 2.2)), x = lerp(-260, 400, q), bob = Math.abs(Math.sin(t * 7)) * 10 * (1 - seg(t, 1.9, 2.2));
    ground(g, x, 1500, 200); img(g, 'm1_walk', x, 1500 - bob, 400);
  });
  scrim(c, 0.6, 700); vignette(c, 0.3);
  T.rise(c, 'Sometimes, What Traps You', 300, 80, t, 0.15);
  T.rise(c, 'Is What You Refuse to Release.', 410, 80, t, 0.75, { face: GOLD });
} };

// ---------- SHOT 2 · 3.1–6.6 · the cutaway: a heap of peanuts inside ----------
SCENES['a2'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 1000, z: 1.0 }, [{ at: 3.2, kind: 'push', k: 0.18, x: 540, y: 1350, dur: 3.2 }], g => {
    plate(g, 'b2_macro.jpg'); ground(g, 540, CUT.top + 1300 * CUT.s - 30, 520, 0.4); cutPot(g);
    for (let i = 0; i < 5; i++) { const ph = (t * 0.7 + i * 0.2) % 1; if (ph > 0.25) continue; TOON.glow(g, 380 + i * 80, HEAP_Y + 60 + (i % 2) * 40, 40, '#FFF1C4', 0.6 * Math.sin(ph / 0.25 * Math.PI)); }
  });
  vignette(c, 0.35); scrim(c, 0.45, 420);
  pill(c, 'A Simple Story', 540, 300, t, 3.2, { size: 44, fg: '#5A3A1A' });
  pill(c, 'मूंगफलियां', 540, 1620, t, 5.1, { size: 46, fg: '#8A4A1E' });
} };

// ---------- SHOT 3 · 6.6–8.7 · the monkey peers in, then reaches into the pot ----------
const MX = 60;
SCENES['a3'] = { draw: (c, lt, t) => {
  const [hx, hy] = handPt('m3_reach', MX), reach = seg(t, 7.3, 7.5);
  cam(c, t, { x: 560, y: 1180, z: 1.12 }, [{ at: 7.3, kind: 'push', k: 0.06, x: 600, y: 1240, dur: 0.9 }], g => {
    plate(g, 'b1_forest.jpg');
    ground(g, 360, GY, 260);
    img(g, 'm2_peer', 330, GY, 610, { alpha: 1 - reach });
    img(g, 'm3_reach', MX, GY, MH, { ax: 0, alpha: reach });
    potAt(g, hx, hy);
  });
  vignette(c, 0.3);
} };

// ---------- SHOT 4 · 8.7–11.1 · cutaway: the open hand slides down, grabs a fistful ----------
SCENES['a4'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 1050, z: 1.0 }, [{ at: 8.75, kind: 'push', k: 0.1, x: 540, y: 1200, dur: 1.5 }], g => {
    plate(g, 'b2_macro.jpg'); ground(g, 540, CUT.top + 1300 * CUT.s - 30, 520, 0.4); cutPot(g);
    const d = MO.sineInOut(seg(t, 8.75, 9.8)), top = lerp(-600, HEAP_Y - 1100 * HS + 40, d), grab = seg(t, 9.9, 10.15);
    arm(g, 'h2_open', top, 1 - grab); arm(g, 'h1_fist', top, grab);
  });
  vignette(c, 0.35);
  pill(c, 'मुट्ठी भर मूंगफलियां', 540, 1640, t, 9.0, { size: 44, fg: '#8A4A1E' });
} };

// ---------- SHOT 5 · 11.1–14.9 · the fist comes up and jams under the neck: Trapped! ----------
SCENES['a5'] = { draw: (c, lt, t) => {
  const start = HEAP_Y - 1100 * HS + 40;
  cam(c, t, { x: 540, y: 1150, z: 1.05 }, [{ at: 13.95, kind: 'punch', k: 0.16, x: 540, y: NECK_Y }, { at: 14.0, kind: 'shake', amp: 16 }, { at: 14.5, kind: 'pull', z: 1.05, x: 540, y: 1100, dur: 0.4 }], g => {
    plate(g, 'b2_macro.jpg'); ground(g, 540, CUT.top + 1300 * CUT.s - 30, 520, 0.4); cutPot(g);
    const up = MO.cubicIn(seg(t, 12.4, 13.98)), bump = t > 13.98 ? MO.settle(t - 13.98, 26, 4, 7) : 0;
    arm(g, 'h1_fist', lerp(start, FIST_TOP_STUCK, up) + Math.abs(bump));
    if (t > 13.98) { const q = seg(t, 13.98, 14.5); g.save(); g.globalAlpha = 1 - q; g.strokeStyle = '#FFE3A0'; g.lineWidth = 8; g.lineCap = 'round';
      for (let i = 0; i < 6; i++) { const a = -Math.PI + i * Math.PI / 5, r0 = 120 + q * 30, r1 = 170 + q * 60; g.beginPath(); g.moveTo(541 + Math.cos(a) * r0, NECK_Y + Math.sin(a) * r0 * 0.6); g.lineTo(541 + Math.cos(a) * r1, NECK_Y + Math.sin(a) * r1 * 0.6); g.stroke(); } g.restore(); }
  });
  vignette(c, 0.35); scrim(c, 0.4, 520);
  T.slam(c, 'Trapped!', 330, 170, t, 14.24, { face: CORAL, side: 'rgba(90,30,20,.5)' });
} };

// ---------- SHOT 6 · 14.9–20.1 · he pulls and fusses; the hand won't come out ----------
SCENES['a6'] = { draw: (c, lt, t) => {
  const tug = Math.sin((t - 14.9) * Math.PI * 2 * 1.3), lean = 0.04 * tug, dx = -12 * Math.max(0, tug);
  const [hx, hy] = handPt('m4_pull', MX);
  cam(c, t, { x: 520, y: 1180, z: 1.14 }, [{ at: 15.0, kind: 'glide', x: 620, y: 1200, dur: 4.6 }], g => {
    plate(g, 'b1_forest.jpg');
    ground(g, 340, GY, 260);
    g.save(); g.translate(hx, hy); g.rotate(lean * 0.4); g.translate(-hx, -hy);
    g.save(); g.translate(MX + 300, GY); g.rotate(-lean); g.translate(-(MX + 300) + dx, -GY); img(g, 'm4_pull', MX, GY, MH, { ax: 0 }); g.restore();
    potAt(g, hx, hy, { rot: 0.025 * tug }); g.restore();
    // little dust puffs at the pot's base on each tug
    const ph = ((t - 14.9) * 1.3) % 1; if (ph < 0.3) for (let i = 0; i < 5; i++) { const q = ph / 0.3; g.globalAlpha = (1 - q) * 0.5; g.fillStyle = '#D8C7A0'; g.beginPath(); g.arc(hx - 80 + i * 45 + q * (i - 2) * 20, hy + 470 - q * 20, 12 + q * 18, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
  });
  vignette(c, 0.3);
} };

// ---------- SHOT 7 · 20.1–24.6 · why? the fist is wider than the neck ----------
const dimLine = (c, x0, x1, y, col, q) => { if (q <= 0) return; const xm = (x0 + x1) / 2, h = (x1 - x0) / 2 * q; c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(xm - h, y); c.lineTo(xm + h, y); c.stroke();
  for (const [x, d] of [[xm - h, 1], [xm + h, -1]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + d * 22, y - 14); c.lineTo(x + d * 22, y + 14); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x, y + 30); c.stroke(); }
  c.restore(); };
SCENES['a7'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 900, z: 1.25 }, [{ at: 22.5, kind: 'push', k: 0.1, x: 540, y: 880, dur: 1.2 }], g => {
    plate(g, 'b2_macro.jpg'); cutPot(g);
    const tug = Math.sin(t * 9) * 4 * (1 - seg(t, 21.5, 22.3)); arm(g, 'h1_fist', FIST_TOP_STUCK + Math.abs(tug));
    dimLine(g, 541 - NECK_W / 2, 541 + NECK_W / 2, NECK_Y - 120, TEAL, MO.cubicOut(seg(t, 23.0, 23.4)));
    dimLine(g, 541 - 442 * HS / 2 - 6, 541 + 442 * HS / 2 + 6, FIST_TOP_STUCK + 0.76 * 1100 * HS, CORAL, MO.cubicOut(seg(t, 22.64, 23.0)));
  });
  vignette(c, 0.3); scrim(c, 0.45, 480);
  T.rise(c, "Why Can't It Escape?", 320, 84, t, 20.28);
  pill(c, 'मुट्ठी', 840, 1080, t, 22.7, { size: 46, fg: '#B4553F' });
  pill(c, 'मटके का मुंह', 790, 610, t, 23.05, { size: 42, fg: '#1F6E6C' });
} };

// ---------- SHOT 8 · 24.6–29.2 · let go: the fist opens, peanuts fall, the hand slides free ----------
const NUTS = (() => { const r = rng(17), o = []; for (let i = 0; i < 12; i++) o.push({ k: 'pn' + (i % 8) + '.png', dx: (r() - 0.5) * 120, vx: (r() - 0.5) * 260, rot: r() * 6, vr: (r() - 0.5) * 9, d: r() * 0.25, fy: HEAP_Y + 10 + r() * 90, fx: 380 + r() * 320 }); return o; })();
SCENES['a8'] = { draw: (c, lt, t) => {
  const free = seg(t, 27.9, 28.4);
  if (free < 1) cam(c, t, { x: 540, y: 1000, z: 1.12 }, [{ at: 26.5, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.4 }], g => {
    plate(g, 'b2_macro.jpg'); ground(g, 540, CUT.top + 1300 * CUT.s - 30, 520, 0.4); cutPot(g);
    const open = seg(t, 25.96, 26.2), out = MO.cubicInOut(seg(t, 26.45, 27.5)), top = lerp(FIST_TOP_STUCK, -900, out);
    arm(g, 'h1_fist', top, 1 - open); arm(g, 'h2_open', top + 40 * open, open);
    // peanuts tumble back into the pot
    for (const n of NUTS) { const q = clamp((t - 25.98 - n.d) / 0.9); if (q <= 0) continue; const x = lerp(541 + n.dx, n.fx, q), y = lerp(FIST_TOP_STUCK + 1100 * HS * 0.8, n.fy, q * q) - (q >= 1 ? 0 : Math.sin(q * Math.PI) * 30);
      img(g, n.k, x, y, 54, { ay: 0.5, rot: n.rot + n.vr * q }); }
  });
  if (free > 0) { c.save(); c.globalAlpha = free;
    cam(c, t, { x: 520, y: 1150, z: 1.15 }, [{ at: 28.0, kind: 'push', k: 0.05, x: 520, y: 1120, dur: 1.2 }], g => { plate(g, 'b1_forest.jpg'); TOON.glow(g, 360, 900, 520, '#FFE2A8', 0.35); ground(g, 400, GY, 240); img(g, 'm5_free', 400, GY, 640); });
    c.restore(); }
  vignette(c, 0.3); scrim(c, 0.45, 480);
  T.slam(c, 'Let Go', 330, 190, t, 25.96, { face: GOLD, side: 'rgba(90,60,10,.45)' });
} };

// ---------- SHOT 9 · 29.2–32.0 · "our mind does the same": the monkey's forest dissolves into the man at dusk ----------
SCENES['a9'] = { draw: (c, lt, t) => {
  const x = MO.sineInOut(seg(t, 29.3, 30.6));
  cam(c, t, { x: 540, y: 1100, z: 1.1 }, [{ at: 29.2, kind: 'push', k: 0.05, x: 540, y: 1150, dur: 2.6 }], g => {
    if (x < 1) { g.save(); g.globalAlpha = 1 - x; plate(g, 'b1_forest.jpg'); img(g, 'm5_free', 400, GY, 640); g.restore(); }
    if (x > 0) { g.save(); g.globalAlpha = x; plate(g, 'b3_dusk.jpg'); ground(g, 560, 1560, 360, 0.45); img(g, 'u1_heavy', 560, 1570, 900); g.restore(); }
  });
  vignette(c, 0.4);
} };

// ---------- stones that carry labels (one row each) ----------
const STONES = [{ k: 'st0.png', s: 'गुस्सा', t: 33.18 }, { k: 'st1.png', s: 'दुख', t: 33.9 }, { k: 'st2.png', s: 'डर', t: 34.5 }, { k: 'st3.png', s: 'अपेक्षाएं', t: 35.26 }];
const stoneTag = (c, st, x, y, h, alpha = 1) => { c.save(); c.globalAlpha *= alpha; img(c, st.k, x, y, h, { ay: 0.5 });
  c.font = FONT(Math.round(h * 0.26), 800); const tw = c.measureText(st.s).width, pw = tw + h * 0.34, ph = h * 0.42;
  c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.roundRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2); c.fill();
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(st.s, x, y + h * 0.02); c.restore(); };

// ---------- SHOT 10 · 32.0–37.4 · the fist: stones fly in, each a burden with a name ----------
SCENES['a10'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 1000, z: 1.0 }, [{ at: 32.1, kind: 'push', k: 0.08, x: 540, y: 1050, dur: 1.4 }, { at: 36.0, kind: 'push', k: 0.06, x: 540, y: 1080, dur: 1.2 }], g => {
    plate(g, 'b3_dusk_blur.jpg');
    const squeeze = 1 + 0.03 * Math.sin(Math.PI * seg(t, 36.0, 36.6));
    g.save(); g.translate(560, 1380); g.scale(squeeze, squeeze); g.translate(-560, -1380); img(g, 'k1_fist', 1080, 1380, 470, { ax: 1, ay: 0.5 }); g.restore();
    // labelled stones stack one per row above the fist, each landing on its word
    STONES.forEach((st, i) => { const q = MO.backOut(seg(t, st.t, st.t + 0.45), 1.4); if (q <= 0) return; const y = 560 + i * 150, x = lerp(i % 2 ? 1300 : -220, 540, Math.min(1, q));
      stoneTag(g, st, x, y, 130); });
  });
  vignette(c, 0.45); scrim(c, 0.5, 440);
  T.rise(c, 'What Are You Holding On To?', 300, 72, t, 32.1);
} };

// ---------- playing small: the whole frame shrinks onto a dark stage and greys out, then snaps back ----------
const buf = (() => { let b = null; return () => b || (b = window.__mk()); })();
const stage = (c, k, grey, draw) => { k = Math.max(0, k); if (k <= 0.001 && grey <= 0.001) { draw(c); return; }
  const b = buf(), g = b.getContext('2d'); g.save(); g.clearRect(0, 0, W, H); draw(g); g.restore();
  c.fillStyle = '#121618'; c.fillRect(0, 0, W, H);
  const s = 1 - k, w = W * s, h = H * s, x = (W - w) / 2, y = (H - h) / 2 - 40 * k;
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 50 * k; c.beginPath(); c.roundRect(x, y, w, h, 40 * k); c.fillStyle = '#000'; c.fill(); c.restore();
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 40 * k); c.clip(); c.filter = `grayscale(${grey}) brightness(${1 - 0.18 * grey})`; c.drawImage(b, x, y, w, h); c.filter = 'none'; c.restore(); };
// how small and how grey, by film time (39.06 "मन", 39.72 "भारी" → smallest; 44.12 breath eases it; 50.24 "हल्का" snaps back)
const smallK = t => { if (t >= 50.24) return 0.28 * (1 - MO.backOut(seg(t, 50.24, 50.6), 2.2));
  const a = 0.16 * MO.cubicOut(seg(t, 39.06, 39.5)) + 0.12 * MO.cubicOut(seg(t, 39.72, 40.1)); return a - 0.04 * MO.sineInOut(seg(t, 44.1, 45.3)); };
const greyK = t => t >= 50.24 ? 1 - seg(t, 50.24, 50.5) : 0.85 * seg(t, 39.0, 39.8);

// ---------- SHOT 11 · 37.4–43.3 · "why is the mind so heavy?" — stones circle him; the frame shrinks ----------
const orbit = (c, t, cx, cy, R, h) => STONES.forEach((st, i) => { const a = i * Math.PI / 2 + t * 0.35, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.35 + Math.sin(t * 1.4 + i) * 10; stoneTag(c, st, x, y, h); });
SCENES['a11'] = { draw: (c, lt, t) => {
  stage(c, smallK(t), greyK(t), g => {
    cam(g, t, { x: 540, y: 1150, z: 1.12 }, [{ at: 37.5, kind: 'pull', z: 1.0, x: 540, y: 1000, dur: 1.4 }], g2 => {
      plate(g2, 'b3_dusk.jpg'); ground(g2, 560, 1560, 360, 0.45);
      const sink = 14 * MO.sineInOut(seg(t, 39.5, 40.3));
      img(g2, 'u1_heavy', 560, 1570 + sink * 0.3, 900);
      orbit(g2, t, 560, 760 + sink, 300, 120);
    });
    vignette(g, 0.45);
  });
} };

// ---------- SHOT 12 · 43.3–47.2 · one deep breath; pause ----------
SCENES['a12'] = { draw: (c, lt, t) => {
  stage(c, smallK(t), greyK(t), g => {
    const br = seg(t, 44.0, 44.6);
    cam(g, t, { x: 540, y: 1000, z: 1.0 }, [{ at: 43.4, kind: 'push', k: 0.1, x: 560, y: 1150, dur: 3.5 }], g2 => {
      plate(g2, 'b3_dusk.jpg'); ground(g2, 560, 1560, 360, 0.45);
      img(g2, 'u1_heavy', 560, 1570, 900, { alpha: 1 - br }); img(g2, 'u2_breath', 560, 1570, 900, { alpha: br });
      g2.save(); g2.globalAlpha = 1 - 0.35 * br; orbit(g2, t * (1 - 0.6 * br), 560, 760, 300 + 30 * br, 120); g2.restore();
      if (br > 0) TOON.glow(g2, 600, 1000, 420 + 40 * Math.sin(t * 1.6), '#FFE9C2', 0.18 * br);
    });
    vignette(g, 0.45);
  });
} };

// ---------- SHOT 13 · 47.2–51.6 · the hand opens, the stones drop, the frame snaps back to colour ----------
SCENES['a13'] = { draw: (c, lt, t) => {
  stage(c, smallK(t), greyK(t), g => {
    cam(g, t, { x: 540, y: 1000, z: 1.0 }, [{ at: 47.3, kind: 'push', k: 0.06, x: 540, y: 1100, dur: 2.5 }, { at: 50.24, kind: 'punch', k: 0.08, x: 540, y: 1150 }, { at: 50.8, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 0.8 }], g2 => {
      plate(g2, 'b3_dusk_blur.jpg'); g2.save(); g2.globalAlpha = seg(t, 50.24, 50.9); plate(g2, 'b4_sunrise_blur.jpg'); g2.restore();
      const open = seg(t, 50.0, 50.3);
      img(g2, 'k1_fist', 1080, 1380, 470, { ax: 1, ay: 0.5, alpha: 1 - open }); img(g2, 'k2_open', 1080, 1380, 560, { ax: 1, ay: 0.5, alpha: open });
      STONES.forEach((st, i) => { const q = clamp((t - 50.24 - i * 0.09) / 0.95); const y0 = 560 + i * 150; const y = lerp(y0, 2300, q * q), x = 540 + (i - 1.5) * 60 * q;
        stoneTag(g2, st, x, y, 130, 1 - seg(q, 0.7, 1)); });
    });
    vignette(g, 0.4);
  });
  // warm release ring when the frame snaps back
  const rq = seg(t, 50.24, 51.0); if (rq > 0 && rq < 1) { c.save(); c.globalAlpha = (1 - rq) * 0.8; c.strokeStyle = GOLD; c.lineWidth = 18 * (1 - rq) + 2; c.beginPath(); c.arc(540, 1150, 200 + rq * 900, 0, Math.PI * 2); c.stroke(); c.restore(); }
  scrim(c, 0.45 * seg(t, 50.3, 50.6), 480);
  T.rise(c, 'Release What', 300, 84, t, 50.4); T.rise(c, 'Weighs You Down', 400, 84, t, 50.65, { face: GOLD });
} };

// ---------- SHOT 14 · 51.6–58.1 · dusk turns to sunrise; he stands lighter, the monkey beside him ----------
SCENES['a14'] = { draw: (c, lt, t) => {
  const d = MO.sineInOut(seg(t, 51.7, 53.8));
  cam(c, t, { x: 540, y: 1150, z: 1.15 }, [{ at: 52.0, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 5.5 }], g => {
    plate(g, 'b3_dusk.jpg'); plate(g, 'b4_sunrise.jpg', d);
    TOON.glow(g, 860, 820, 600, '#FFD58A', 0.35 * d);
    ground(g, 560, 1560, 220, 0.4); img(g, 'u3_stand', 560, 1565, 820);
    /* photoreal remake: the cartoon monkey no longer appears beside the man */
  });
  vignette(c, 0.3);
} };

// ---------- SHOT 15 · 58.1–63.0 · Release. Rise. Serve. ----------
SCENES['a15'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 1000, z: 1.0 }, [{ at: 58.1, kind: 'push', k: 0.08, x: 540, y: 900, dur: 4.8 }], g => {
    plate(g, 'b4_sunrise.jpg'); TOON.glow(g, 860, 820, 640 + 30 * Math.sin(t), '#FFD58A', 0.4);
    ground(g, 560, 1560, 220, 0.4); img(g, 'u3_stand', 560, 1565, 820); ground(g, 230, 1600, 120, 0.35); img(g, 'm5_free', 230, 1600, 330);
  });
  vignette(c, 0.3); scrim(c, 0.4, 900);
  T.rise(c, 'Global Good Health Mission', 210, 50, t, 61.4, { w: 700 });
  T.slam(c, 'Release.', 380, 150, t, 58.18);
  T.slam(c, 'Rise.', 540, 150, t, 59.58, { face: GOLD, side: 'rgba(90,60,10,.4)' });
  T.slam(c, 'Serve.', 700, 150, t, 60.62);
} };

// ---------- SHOT 16 · 63.0–68.0 · the same GGM end card as "Fruit Vs Juice" ----------
const END0 = 63.0, F14_0 = 52.4;
SCENES['a16'] = { draw: (c, lt, t) => SCENES['f14'].draw(c, lt, t - END0 + F14_0) };
})();
