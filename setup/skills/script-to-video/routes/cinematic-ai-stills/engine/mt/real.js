// GGM Monkey Trap · photoreal remake of the monkey section (0–29.2 s, eras a1–a8, plus the a9 dissolve).
// One photoreal rhesus macaque (AI stills, transparent) animated in code with a puppet-warp mesh (mt/warp.js):
// small, soft bends of a single photo (head tilt, lean, tug) instead of a cut-out rig. Arms keep their true length:
// the arm never comes from off-frame in a cutaway; the hand is seen entering the neck from outside (pot rim hides it)
// or from INSIDE the pot looking up through the opening.
(() => {
const W = 1080, H = 1920;
const { clamp, lerp, rng } = U;
const seg = MO.seg;
const F = window.FJ;
const P = 'mt/img/';
const IM = k => { const im = IMG[P + k]; if (!im) throw new Error('missing image ' + k); return im; };
const GOLD = '#FFC56B', CORAL = '#F28C7A', TEAL = '#5FC2C0', INK = '#1E2A2E';
const sm = MO.sineInOut, co = MO.cubicOut;

// ---------- shared helpers ----------
const plate = (c, k, alpha = 1) => { c.save(); c.globalAlpha *= alpha; c.drawImage(IM(k), 0, 0, W, H); c.restore(); };
const cam = (c, t, base, ev, fn) => { const k = CAM.track(base, ev, t), z = Math.max(1, k.z), hw = 540 / z, hh = 960 / z;
  const cm = { x: clamp(k.x, hw, W - hw), y: clamp(k.y, hh, H - hh), z }; c.save(); CAM.apply(c, cm); fn(c); c.restore(); };
const scrim = (c, a = 0.55, h = 620) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(8,12,10,${a})`); g.addColorStop(1, 'rgba(8,12,10,0)'); c.fillStyle = g; c.fillRect(0, 0, W, h); };
const vignette = (c, a = 0.35) => { const g = c.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const T = {
  rise: (c, s, y, size, t, t0, o = {}) => { c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 4; F.rise(c, s, 540, y, size, t, t0, { face: o.face || '#FFFFFF', w: o.w || 800, out: o.out }); c.restore(); },
  slam: (c, s, y, size, t, t0, o = {}) => { c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 20; c.shadowOffsetY = 5; F.slam(c, s, 540, y, size, t, t0, { face: o.face || '#FFFFFF', side: o.side || 'rgba(0,0,0,.28)', stagger: o.stagger ?? 0, out: o.out, alpha: o.alpha ?? 1 }); c.restore(); },
};
const pill = (c, s, x, y, t, t0, o = {}) => F.pill(c, s, x, y, t, t0, { size: o.size || 46, bg: o.bg || 'rgba(255,255,255,.94)', fg: o.fg || INK, out: o.out });
const shadow = (c, x, y, rx, a = 0.4) => { const g = c.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, `rgba(18,16,8,${a})`); g.addColorStop(1, 'rgba(18,16,8,0)');
  c.save(); c.translate(x, y); c.scale(1, 0.16); c.translate(-x, -y); c.fillStyle = g; c.beginPath(); c.arc(x, y, rx, 0, Math.PI * 2); c.fill(); c.restore(); };
// floating dust in the sun shafts (seeded, deterministic)
const MOTES = (() => { const r = rng(5), o = []; for (let i = 0; i < 46; i++) o.push({ x: r() * W, y: r() * H * 0.8, s: 1.5 + r() * 3.5, v: 6 + r() * 14, ph: r() * 6.28 }); return o; })();
const motes = (c, t, a = 0.5) => { c.save(); for (const m of MOTES) { const x = (m.x + Math.sin(t * 0.5 + m.ph) * 30 + t * m.v) % W, y = m.y + Math.sin(t * 0.8 + m.ph) * 18;
  c.globalAlpha = a * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + m.ph))); c.fillStyle = '#FFF2CC'; c.beginPath(); c.arc(x, y, m.s, 0, Math.PI * 2); c.fill(); } c.restore(); };

// ---------- the pot (r_pot_narrow 2048²: rim top y 326, neck centre x 1017, front lip of the opening y≈392, base y 1907) ----------
const POT = { nx: 1017, top: 326, lip: 394, base: 1907, open: 410 };
// draw the pot with its rim-top centre at (x, y), scale s; part: 'all' | 'back' | 'front' (front = everything below the lip,
// drawn over the monkey so a hand that went in through the opening disappears inside the pot)
const pot = (c, x, y, s, { part = 'all', rot = 0, alpha = 1 } = {}) => { const im = IM('r_pot_narrow.png'), bx = x, by = y + (POT.base - POT.top) * s;
  c.save(); c.globalAlpha *= alpha; c.translate(bx, by); c.rotate(rot); c.translate(-bx, -by);
  if (part === 'front') { c.beginPath(); c.rect(x - 1100 * s, y + (POT.lip - POT.top) * s, 2200 * s, 2000 * s); c.clip(); }
  c.filter = 'saturate(0.82) brightness(0.94)'; c.drawImage(im, x - POT.nx * s, y - POT.top * s, im.width * s, im.height * s); c.restore(); };
const potBase = (x, y, s) => [x, y + (POT.base - POT.top) * s];

// ---------- monkey images and their joints (image px) ----------
// unit scale: everything is calibrated to the head height of m_reach (470 px); K converts each image to those units
const MK = {
  sit:   { k: 'r_m_sit.png',   K: 470 / 640, foot: [1060, 1995], neck: [1280, 760], hip: [820, 1560], box: [330, 30, 1800, 2010] },
  reach: { k: 'r_m_reach.png', K: 1,         foot: [1100, 1900], neck: [1330, 640], hip: [700, 1380], shoulder: [1290, 850], tip: [1835, 1425], box: [280, 160, 1900, 1920] },
  pull:  { k: 'r_m_pull2.png', K: 450 / 470, foot: [1100, 1950], hip: [820, 1250], neck: [900, 560], shoulder: [950, 680], fist: [1726, 1346] },
  free:  { k: 'r_m_free.png',  K: 470 / 550, foot: [1060, 1971], hip: [880, 1600], neck: [1152, 717], palm: [1613, 691], box: [390, 30, 1740, 1985] },
};
const PW_ = window.PW;
// head bone (tilt about the neck), torso lean (about the hip), arm swing (about the shoulder); all soft-weighted
const headBone = (m, a, extra = {}) => ({ p: m.neck, a, w: PW_.mul(PW_.above(m.neck[1] + 60, 180), PW_.right(m.neck[0] - 340, 260)), ...extra });
const leanBone = (m, a) => ({ p: m.hip, a, w: PW_.above(m.hip[1] - 40, 380) });
const armBone = (m, a) => ({ p: m.shoulder, a, w: PW_.mul(PW_.right(m.shoulder[0] + 110, 170), PW_.below(m.shoulder[1] - 40, 200)) });
const breathe = (m, t, amp = 0.012) => ({ p: m.hip, s: 1 + amp * Math.sin(t * 2 * Math.PI / 2.6), w: PW_.mul(PW_.above(m.hip[1], 300), PW_.below(m.neck[1] + 100, 200)) });
const monkey = (c, m, x, y, s, bones) => PW_.draw(c, IM(m.k), x, y, s * m.K, bones, { ax: m.foot[0], ay: m.foot[1], box: m.box, n: 24 });
const mpt = (m, p, x, y, s, bones) => PW_.point(p, x, y, s * m.K, bones, { ax: m.foot[0], ay: m.foot[1] });

// ---------- side close-up rig (a3, a5): the monkey reaches into the pot on the forest floor ----------
// scale chain: pot opening 410 pot-px = 140 monkey units (the open hand ~110 slips in, the fist ~150 does not)
const KP = 140 / POT.open;
const SIDE = { s: 0.72, G: 1650, nx: 770 };
const sidePotY = () => SIDE.G - (POT.base - POT.top) * KP * SIDE.s;
// arm angle a (rad, 0 = hand in the neck, negative = raised), lean l (rad, + = leaning in), lift = pot lift in px
const sideScene = (c, t, { a = 0, l = 0, head = 0, potLift = 0, potRot = 0 }) => {
  const m = MK.reach, s = SIDE.s, bones = [armBone(m, a), leanBone(m, l), headBone(m, head), breathe(m, t, 0.008)];
  // place the monkey so that, at rest (a = 0, l = 0), its fingertip is in the middle of the opening
  const mx = SIDE.nx + 38 - (m.tip[0] - m.foot[0]) * s, my = SIDE.G;
  const py = sidePotY() - potLift, ps = KP * s;
  plate(c, 'r_plate_side.jpg');
  shadow(c, SIDE.nx + 10, SIDE.G + 6, 230, 0.45 * (1 - clamp(potLift / 60)));
  shadow(c, mx - 260, SIDE.G + 4, 330, 0.4);
  pot(c, SIDE.nx, py, ps, { part: 'all', rot: potRot });
  monkey(c, m, mx, my, s, bones);
  pot(c, SIDE.nx, py, ps, { part: 'front', rot: potRot });
  return { tip: mpt(m, m.tip, mx, my, s, bones), rimY: py };
};

// ---------- view from INSIDE the pot (a4, a8): the opening is a bright circle; the arm comes down through it ----------
const OP = { x: 540, y: 268, r: 140 };          // the opening in r_plate_inside at 1080×1920
const HEAP = 1200;                               // top of the peanut heap
const HANDS = { open: { k: 'r_hand_open.png', top: [780, 0] }, fist: { k: 'r_hand_fist.png', top: [775, 0], centre: [756, 1982] } };
// d = 0 the hand is just inside the opening (small), d = 1 it is down at the heap (near the camera, large)
const handScale = d => lerp(0.16, 0.43, d);
const handTopY = d => OP.y - OP.r * lerp(0.2, 0.62, d);
const insideHand = (c, key, d, { alpha = 1, squash = 0, dx = 0 } = {}) => { if (alpha <= 0) return; const h = HANDS[key], im = IM(h.k), s = handScale(d);
  c.save(); c.globalAlpha *= alpha;
  // the arm only exists inside the pot: below the opening's centre line, or seen through the opening itself
  c.beginPath(); c.arc(OP.x, OP.y, OP.r, 0, Math.PI * 2); c.rect(0, OP.y, W, H); c.clip();
  c.translate(OP.x + dx, handTopY(d)); c.scale(s * (1 + squash * 0.06), s * (1 - squash * 0.04)); c.drawImage(im, -h.top[0], -h.top[1]);
  c.restore(); };
const fistCentre = d => [OP.x + (HANDS.fist.centre[0] - HANDS.fist.top[0]) * handScale(d), handTopY(d) + HANDS.fist.centre[1] * handScale(d)];
const lightBeam = (c, t, a = 0.22) => { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, OP.y, 0, HEAP + 200);
  g.addColorStop(0, `rgba(255,226,170,${a})`); g.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = g; c.beginPath();
  const wob = Math.sin(t * 1.7) * 8; c.moveTo(OP.x - OP.r * 0.8, OP.y); c.lineTo(OP.x + OP.r * 0.8, OP.y); c.lineTo(OP.x + 260 + wob, HEAP + 200); c.lineTo(OP.x - 260 + wob, HEAP + 200); c.closePath(); c.fill(); c.restore(); };
const glints = (c, t, y0, n = 6, seed = 3) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = 300 + r() * 480, y = y0 + r() * 260, ph = (t * 0.6 + r()) % 1; if (ph > 0.3) continue;
  TOON.glow(c, x, y, 34, '#FFF1C4', 0.55 * Math.sin(ph / 0.3 * Math.PI)); } };

// ---------- SHOT 1 · 0–3.1 · hook: the macaque sits in the clearing and notices the pot ----------
// r_plate_wide already holds a pot at about (820, 1330); the narrow-necked hero pot is drawn over it
const WIDE = { pot: [818, 1172], ps: 0.25, mx: 450, my: 1505, ms: 0.56 };
SCENES['a1'] = { draw: (c, lt, t) => {
  const m = MK.sit, look = sm(seg(t, 0.9, 1.7)), lean = sm(seg(t, 1.8, 2.8));
  cam(c, t, { x: 540, y: 1000, z: 1.0 }, [{ at: 0, kind: 'push', k: 0.08, x: 600, y: 1150, dur: 3.1 }], g => {
    plate(g, 'r_plate_wide.jpg');
    shadow(g, WIDE.pot[0], potBase(...WIDE.pot, WIDE.ps)[1] + 4, 210, 0.5); pot(g, WIDE.pot[0], WIDE.pot[1], WIDE.ps);
    shadow(g, WIDE.mx + 20, WIDE.my + 6, 300, 0.42);
    // head turns from looking ahead to looking down at the pot, then the body leans in, curious
    monkey(g, m, WIDE.mx, WIDE.my, WIDE.ms, [headBone(m, lerp(-0.12, 0.05, look) + 0.015 * Math.sin(t * 3.1)), leanBone(m, 0.07 * lean), breathe(m, t)]);
    motes(g, t, 0.45);
  });
  scrim(c, 0.6, 700); vignette(c, 0.3);
  T.rise(c, 'Sometimes, What Traps You', 300, 80, t, 0.15);
  T.rise(c, 'Is What You Refuse to Release.', 410, 80, t, 0.75, { face: GOLD });
} };

// ---------- SHOT 2 · 3.1–6.6 · looking down into the narrow neck: peanuts at the bottom; a hand appears ----------
const TOP = { x: 530, y: 880 };                  // centre of the opening in r_plate_top
SCENES['a2'] = { draw: (c, lt, t) => {
  cam(c, t, { x: 540, y: 980, z: 1.0 }, [{ at: 3.15, kind: 'push', k: 0.16, x: TOP.x, y: TOP.y, dur: 3.3 }], g => {
    plate(g, 'r_plate_top.jpg'); for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i * 0.33) % 1; if (ph < 0.3) TOON.glow(g, TOP.x - 50 + i * 45, TOP.y - 10 + (i % 2) * 30, 30, '#FFF1C4', 0.6 * Math.sin(ph / 0.3 * Math.PI)); }
    // the monkey's hand reaches in over the rim from the top of frame (seen from above: forearm and hand, true length)
    const q = sm(seg(t, 5.3, 6.6)); if (q > 0) { const im = IM('r_hand_top.png'), s = 0.4, y = lerp(-im.height * s - 40, TOP.y - 2470 * s, q);
      g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 40; g.shadowOffsetY = 34; g.drawImage(im, TOP.x - 830 * s, y, im.width * s, im.height * s); g.restore(); }
  });
  vignette(c, 0.4); scrim(c, 0.45, 420);
  pill(c, 'A Simple Story', 540, 300, t, 3.2, { size: 44, fg: '#5A3A1A' });
  pill(c, 'मूंगफलियां', 540, 1620, t, 5.1, { size: 46, fg: '#8A4A1E' });
} };

// ---------- SHOT 3 · 6.6–8.7 · side close-up: it peers in, then slides its hand into the neck ----------
SCENES['a3'] = { draw: (c, lt, t) => {
  const down = sm(seg(t, 7.2, 8.1)), deep = sm(seg(t, 7.9, 8.6));
  cam(c, t, { x: 560, y: 1160, z: 1.06 }, [{ at: 7.2, kind: 'push', k: 0.06, x: 640, y: 1250, dur: 1.4 }], g => {
    sideScene(g, t, { a: lerp(-0.2, 0, down), l: 0.06 * deep, head: lerp(-0.04, 0.06, down) });
  });
  vignette(c, 0.3);
} };

// ---------- SHOT 4 · 8.7–11.1 · from inside the pot: the hand comes down through the opening and grabs ----------
SCENES['a4'] = { draw: (c, lt, t) => {
  const d = sm(seg(t, 8.75, 9.85)), grab = seg(t, 9.9, 10.1), squash = Math.sin(clamp((t - 9.9) / 0.25) * Math.PI);
  cam(c, t, { x: 540, y: 1000, z: 1.0 }, [{ at: 8.75, kind: 'push', k: 0.08, x: 540, y: 1100, dur: 2.2 }], g => {
    plate(g, 'r_plate_inside.jpg'); lightBeam(g, t);
    insideHand(g, 'open', d, { alpha: 1 - grab }); insideHand(g, 'fist', d, { alpha: grab, squash });
    glints(g, t, HEAP, 5, 4);
  });
  vignette(c, 0.4);
  pill(c, 'मुट्ठी भर मूंगफलियां', 540, 1640, t, 9.0, { size: 44, fg: '#8A4A1E' });
} };

// ---------- SHOT 5 · 11.1–14.9 · the fist comes up, jams in the neck, the pot jerks off the ground: Trapped! ----------
SCENES['a5'] = { draw: (c, lt, t) => {
  const up = MO.cubicIn(seg(t, 12.4, 13.98)), jam = t > 13.98 ? MO.settle(t - 13.98, 1, 4, 8) : 0;
  const lift = up * 34 + (t > 13.98 ? 34 * (1 - Math.abs(jam)) : 0);
  cam(c, t, { x: 600, y: 1240, z: 1.12 }, [{ at: 13.95, kind: 'punch', k: 0.14, x: SIDE.nx, y: sidePotY() }, { at: 14.0, kind: 'shake', amp: 14 }, { at: 14.5, kind: 'pull', z: 1.05, x: 560, y: 1160, dur: 0.4 }], g => {
    sideScene(g, t, { a: lerp(0, -0.05, up), l: lerp(0.06, -0.05, up), head: lerp(0.06, -0.05, up), potLift: lift, potRot: -0.05 * up });
    if (t > 13.98) { const q = seg(t, 13.98, 14.5), y = sidePotY() - lift; g.save(); g.globalAlpha = (1 - q) * 0.55; g.fillStyle = '#D9C9A3';
      for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(SIDE.nx - 150 + i * 50 + q * (i - 3) * 22, SIDE.G - 10 - q * 24, 10 + q * 22, 0, Math.PI * 2); g.fill(); } g.restore(); }
  });
  vignette(c, 0.35); scrim(c, 0.4, 520);
  T.slam(c, 'Trapped!', 330, 170, t, 14.24, { face: CORAL, side: 'rgba(90,30,20,.5)' });
} };

// ---------- SHOT 6 · 14.9–20.1 · it pulls and fusses: knees-up medium shot, then its screeching face ----------
const PULL = { s: 0.6, G: 1840, x: 340 };
SCENES['a6'] = { draw: (c, lt, t) => {
  const face = seg(t, 17.2, 17.45);
  if (face < 1) cam(c, t, { x: 520, y: 1180, z: 1.08 }, [{ at: 15.0, kind: 'glide', x: 600, y: 1200, dur: 2.4 }], g => {
    const m = MK.pull, ph = (t - 14.9) * 1.35, tug = Math.max(0, Math.sin(ph * Math.PI * 2)), jerk = Math.pow(tug, 3);
    const bones = [{ p: m.foot, a: -0.06 * jerk, w: PW_.above(m.foot[1] - 300, 500) }, headBone(m, -0.05 * jerk + 0.02 * Math.sin(t * 9)), breathe(m, t, 0.01)];
    const fx = mpt(m, m.fist, PULL.x, PULL.G, PULL.s, bones);
    plate(g, 'r_plate_side.jpg');
    // the pot hangs on the stuck fist: its base rocks off the ground on every tug
    const rot = -0.1 * jerk;
    pot(g, fx[0], fx[1] - 18, KP * PULL.s, { rot });
    PW_.draw(g, IM(m.k), PULL.x, PULL.G, PULL.s * m.K, bones, { ax: m.foot[0], ay: m.foot[1], n: 24 });
    pot(g, fx[0], fx[1] - 18, KP * PULL.s, { part: 'front', rot });
    if (tug > 0.85) { const q = (tug - 0.85) / 0.15; g.save(); g.globalAlpha = 0.4 * q; g.fillStyle = '#D9C9A3'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(fx[0] - 120 + i * 60, 1880 - q * 20, 14 + q * 16, 0, Math.PI * 2); g.fill(); } g.restore(); }
  });
  if (face > 0) { c.save(); c.globalAlpha = face;
    const ph = (t - 17.2) * 1.6, j = Math.pow(Math.max(0, Math.sin(ph * Math.PI * 2)), 2);
    cam(c, t, { x: 540, y: 900, z: 1.1 }, [{ at: 17.3, kind: 'push', k: 0.08, x: 540, y: 860, dur: 2.7 }, { at: 18.4, kind: 'shake', amp: 6 }], g => {
      g.save(); g.translate(540, 1500); g.rotate(-0.025 * j); g.translate(-540, -1500 + 14 * j); plate(g, 'r_m_face.jpg'); g.restore(); });
    c.restore(); }
  vignette(c, 0.32);
} };

// ---------- SHOT 7 · 20.1–24.6 · why? close on the neck: an x-ray of the fist inside, wider than the opening ----------
const dimLine = (c, x0, x1, y, col, q) => { if (q <= 0) return; const xm = (x0 + x1) / 2, h = (x1 - x0) / 2 * q; c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 7; c.lineCap = 'round';
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 8;
  c.beginPath(); c.moveTo(xm - h, y); c.lineTo(xm + h, y); c.stroke();
  for (const [x, d] of [[xm - h, 1], [xm + h, -1]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + d * 22, y - 14); c.lineTo(x + d * 22, y + 14); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x, y + 30); c.stroke(); }
  c.restore(); };
const CL = { x: 540, y: 760, s: 0.7 };            // pot rim-top centre and scale in the close-up
const xrayBuf = (() => { let b = null; return () => { if (b) return b; const im = IM('r_hand_fist.png'); b = window.__mk(); b.width = im.width; b.height = im.height; const g = b.getContext('2d');
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#7FF0EA'; g.fillRect(0, 0, b.width, b.height);
  // hollow it out: keep a bright 14 px rim and a faint fill, like an x-ray outline
  const e = window.__mk(); e.width = b.width; e.height = b.height; const eg = e.getContext('2d'); eg.drawImage(b, 0, 0);
  g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.8;
  const inner = window.__mk(); inner.width = b.width; inner.height = b.height; const ig = inner.getContext('2d'); ig.drawImage(e, 0, 0);
  ig.globalCompositeOperation = 'destination-in'; for (const [dx, dy] of [[16, 0], [-16, 0], [0, 16], [0, -16]]) { ig.drawImage(e, dx, dy); }
  g.drawImage(inner, 0, 0); return b; }; })();
SCENES['a7'] = { draw: (c, lt, t) => {
  const xr = co(seg(t, 21.2, 21.9)), tug = Math.sin(t * 9) * 5 * (1 - seg(t, 21.5, 22.3));
  const fs = 0.37, fw = 924 * fs, ow = POT.open * CL.s, neckBottom = CL.y + (500 - POT.top) * CL.s;
  const fistTop = neckBottom - 120 * fs;          // the fist's knuckles press up under the neck
  cam(c, t, { x: 540, y: 1000, z: 1.0 }, [{ at: 20.2, kind: 'push', k: 0.08, x: 540, y: 980, dur: 4.2 }], g => {
    plate(g, 'r_plate_side.jpg');
    // the monkey's forearm enters the neck diagonally from the upper left (true scale; only the forearm is in shot)
    const m = MK.reach, ms = CL.s / KP, tipAt = [CL.x + 40, CL.y + (POT.lip - POT.top) * CL.s + 175 * ms + Math.abs(tug)];
    shadow(g, CL.x, CL.y + (POT.base - POT.top) * CL.s, 560, 0.5);
    pot(g, CL.x, CL.y, CL.s);
    PW_.draw(g, IM(m.k), tipAt[0], tipAt[1], ms, [], { ax: m.tip[0], ay: m.tip[1], box: [1150, 700, 1900, 1440] });
    pot(g, CL.x, CL.y, CL.s, { part: 'front' });
    // x-ray: the fist inside, drawn as a glowing teal silhouette clipped to the inside of the pot
    if (xr > 0) { const b = xrayBuf(); g.save(); g.beginPath(); g.rect(0, CL.y + (POT.lip - POT.top) * CL.s, W, H); g.clip();
      const top = fistTop - 1982 * fs + 0.5 * 500 * fs + Math.abs(tug), fim = IM('r_hand_fist.png');
      // a darker 'window' into the pot, the real fist photo seen through the clay, then a glowing teal outline
      g.globalAlpha = 0.55 * xr; const wg = g.createRadialGradient(CL.x, fistTop + 160, 40, CL.x, fistTop + 160, 330); wg.addColorStop(0, 'rgba(20,10,4,.9)'); wg.addColorStop(1, 'rgba(20,10,4,0)'); g.fillStyle = wg; g.fillRect(CL.x - 340, fistTop - 200, 680, 700);
      g.globalAlpha = 0.88 * xr; g.drawImage(fim, CL.x - 756 * fs, top, fim.width * fs, fim.height * fs);
      g.globalAlpha = xr; g.shadowColor = '#7FF0EA'; g.shadowBlur = 24; g.drawImage(b, CL.x - 756 * fs, top, b.width * fs, b.height * fs); g.restore(); }
    dimLine(g, CL.x - ow / 2, CL.x + ow / 2, CL.y - 70, TEAL, co(seg(t, 23.0, 23.4)));
    dimLine(g, CL.x - fw / 2, CL.x + fw / 2, fistTop + 330 * fs + 60, CORAL, co(seg(t, 22.64, 23.0)));
  });
  vignette(c, 0.3); scrim(c, 0.45, 480);
  T.rise(c, "Why Can't It Escape?", 320, 84, t, 20.28);
  pill(c, 'मुट्ठी', 860, 1180, t, 22.7, { size: 46, fg: '#B4553F' });
  pill(c, 'मटके का मुंह', 790, 610, t, 23.05, { size: 42, fg: '#1F6E6C' });
} };

// ---------- SHOT 8 · 24.6–29.2 · let go: inside the pot the fist opens, peanuts fall, the hand slips out; then free ----------
const NUTS = (() => { const r = rng(17), o = []; for (let i = 0; i < 14; i++) o.push({ k: 'r_pnr' + (i % 8) + '.png', dx: (r() - 0.5) * 140, vx: (r() - 0.5) * 300, vy: -60 - r() * 120, rot: r() * 6, vr: (r() - 0.5) * 10, d: r() * 0.18, floor: HEAP + 40 + r() * 260, size: 70 + r() * 50 }); return o; })();
const nutAt = (n, t0, t) => { let tt = t - t0 - n.d; if (tt <= 0) return null; const g = 2600, [fx, fy] = fistCentre(1);
  let x = fx + n.dx + n.vx * tt, y = fy + n.vy * tt + 0.5 * g * tt * tt, rot = n.rot + n.vr * tt;
  const tHit = (-n.vy + Math.sqrt(n.vy * n.vy + 2 * g * (n.floor - fy))) / g;     // first contact with the heap
  if (tt > tHit) { const tb = tt - tHit, vb = 0.28 * (n.vy + g * tHit); x = fx + n.dx + n.vx * (tHit + Math.min(tb, 0.35) * 0.35); y = n.floor - Math.max(0, vb * tb - 0.5 * g * tb * tb); rot = n.rot + n.vr * (tHit + Math.min(tb, 0.3) * 0.3); }
  return { x, y, rot }; };
SCENES['a8'] = { draw: (c, lt, t) => {
  const free = seg(t, 27.9, 28.4);
  if (free < 1) cam(c, t, { x: 540, y: 1060, z: 1.08 }, [{ at: 26.5, kind: 'pull', z: 1.0, x: 540, y: 960, dur: 1.4 }], g => {
    plate(g, 'r_plate_inside.jpg'); lightBeam(g, t, 0.26);
    const open = seg(t, 25.96, 26.16), out = MO.cubicInOut(seg(t, 26.45, 27.6)), d = 1 - out;
    insideHand(g, 'fist', d, { alpha: 1 - open, squash: Math.sin(clamp((t - 25.9) / 0.2) * Math.PI) * 0.5 });
    insideHand(g, 'open', d, { alpha: open });
    for (const n of NUTS) { const p = nutAt(n, 25.98, t); if (!p) continue; const im = IM(n.k), s = n.size / Math.max(im.width, im.height);
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); g.restore(); }
    glints(g, t, HEAP, 5, 4);
  });
  if (free > 0) { c.save(); c.globalAlpha = free; freeWide(c, t); c.restore(); }
  vignette(c, 0.3); scrim(c, 0.45, 480);
  T.slam(c, 'Let Go', 330, 190, t, 25.96, { face: GOLD, side: 'rgba(90,60,10,.45)' });
} };
// the freed macaque sits by the pot and looks at its empty open hand
const freeWide = (c, t, zoomFrom = 27.9) => { const m = MK.free;
  cam(c, t, { x: 520, y: 1060, z: 1.1 }, [{ at: zoomFrom, kind: 'push', k: 0.05, x: 520, y: 1060, dur: 2.0 }], g => {
    plate(g, 'r_plate_wide.jpg'); TOON.glow(g, 380, 900, 520, '#FFE2A8', 0.3);
    shadow(g, WIDE.pot[0], potBase(...WIDE.pot, WIDE.ps)[1] + 4, 210, 0.5); pot(g, WIDE.pot[0], WIDE.pot[1], WIDE.ps);
    shadow(g, WIDE.mx + 20, WIDE.my + 6, 300, 0.42);
    monkey(g, m, WIDE.mx, WIDE.my, WIDE.ms, [headBone(m, 0.03 * Math.sin(t * 1.4)), breathe(m, t, 0.014)]);
    motes(g, t, 0.45);
  }); };

// ---------- SHOT 9 · 29.2–32.0 · the macaque's clearing dissolves into the man at dusk (photoreal monkey) ----------
SCENES['a9'] = { draw: (c, lt, t) => {
  const x = MO.sineInOut(seg(t, 29.3, 30.6));
  if (x < 1) { c.save(); c.globalAlpha = 1 - x; freeWide(c, t, 27.9); c.restore(); }
  if (x > 0) { c.save(); c.globalAlpha = x; cam(c, t, { x: 540, y: 1100, z: 1.1 }, [{ at: 29.2, kind: 'push', k: 0.05, x: 540, y: 1150, dur: 2.6 }], g => {
    g.drawImage(IMG[P + 'b3_dusk.jpg'], 0, 0, W, H); const im = IMG[P + 'u1_heavy.png'], h = 900, w = im.width * h / im.height; g.drawImage(im, 560 - w / 2, 1570 - h, w, h); }); c.restore(); }
  vignette(c, 0.4);
} };
})();
