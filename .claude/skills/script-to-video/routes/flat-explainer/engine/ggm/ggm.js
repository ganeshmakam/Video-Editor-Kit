// GGM · What Is Insulin Resistance? — 30 s vertical reel, flat Kurzgesagt-style world on warm cream.
// One running example: a plate of rice → sugar crystals → the cell's door, its lock, the insulin key.
// All timing is film time t (VO starts at 0.25 s; word times in ggm/words.js). Camera via CAM.track, deterministic.
(() => {
const W = 1080, H = 1920;
const { clamp, lerp, rng } = U;
const seg = MO.seg;
const flat = TOON.flat, glow = TOON.glow, circ = TOON.circle, ell = TOON.ellipse;
const G = window.GGM = {};

// ---------- palette (locked: cream, charcoal, GGM green, GGM blue, turmeric gold, coral) ----------
const C = {
  cream: '#F6EFE2', cream2: '#EFE4CF', ink: '#2B2A29',
  green: '#72B831', greenSh: '#5A9A22', greenHi: '#9BD45E', greenIn: '#CFE9A8', greenIn2: '#B9DE86',
  blue: '#016195', blueSh: '#014A73', blueHi: '#2E86B8',
  gold: '#F2A81D', goldSh: '#C98410', goldHi: '#FFD873',
  coral: '#E0685A', coralSh: '#C24E41', coralHi: '#F09A8E',
  plasma: ['#FBE9DF', '#F5D6C7'],
  rust: '#9C5A2E', rust2: '#B8733F', rust3: '#7A4220',
  steel: '#C9CED3', steelSh: '#A6ADB4', steelHi: '#EEF1F3', steelIn: '#DCE0E4',
  rice: '#FFFDF7', riceSh: '#E8DFCB',
  skin: '#B97A4E', skinSh: '#98603A', skinHi: '#D29A6E',
  red: '#D2483B',
};

// ---------- shared shapes ----------
const rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const hexPath = (r) => { const p = new Path2D(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3, x = Math.cos(a) * r, y = Math.sin(a) * r; i ? p.lineTo(x, y) : p.moveTo(x, y); } p.closePath(); return p; };
const HEX = {}; const hexR = r => HEX[r] || (HEX[r] = hexPath(r));
// sugar crystal (glucose): rounded gold hexagon
G.crystal = (c, x, y, r, rot = 0, a = 1, glowA = 0) => {
  if (a <= 0) return;
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot);
  if (glowA > 0) glow(c, 0, 0, r * 3, C.goldHi, glowA);
  c.lineJoin = 'round'; c.lineWidth = r * 0.35; c.strokeStyle = C.gold;
  const p = hexR(Math.round(r)); c.stroke(p);
  flat(c, p, C.gold, C.goldSh, C.goldHi, [r * 0.25, r * 0.3], [r * 0.1, r * 0.12]);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-r * 0.3, -r * 0.35, r * 0.28, r * 0.14, -0.5, 0, Math.PI * 2); c.fill();
  c.restore();
};
// red blood cell: coral disc with a dimple
G.rbc = (c, x, y, r, rot) => {
  c.save(); c.translate(x, y); c.rotate(rot);
  flat(c, ell(0, 0, r, r * 0.62), C.coral, C.coralSh, C.coralHi, [r * 0.12, r * 0.14], [r * 0.05, r * 0.05]);
  c.fillStyle = C.coralSh; c.beginPath(); c.ellipse(r * 0.05, r * 0.04, r * 0.45, r * 0.24, 0, 0, Math.PI * 2); c.fill();
  c.restore();
};
// insulin key: origin = tip of the blade, key points +x; s = scale
const KEY = (() => {
  const p = new Path2D();
  p.roundRect(0, -10, 118, 20, 8);                       // shaft
  p.roundRect(8, -10, 16, 40, 5); p.roundRect(34, -10, 14, 30, 5);   // teeth
  p.arc(150, 0, 40, 0, Math.PI * 2);                     // bow
  return p;
})();
G.key = (c, x, y, s, rot, a = 1, glowA = 0) => {
  if (a <= 0) return;
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s);
  if (glowA > 0) glow(c, 110, 0, 170, C.goldHi, glowA);
  flat(c, KEY, C.gold, C.goldSh, C.goldHi, [6, 7], [2.5, 3]);
  c.fillStyle = C.goldSh; c.beginPath(); c.arc(150, 0, 15, 0, Math.PI * 2); c.fill();          // hole
  c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(132, -24, 12, 5, -0.6, 0, Math.PI * 2); c.fill();
  c.restore();
};

// ---------- KITCHEN: steel plate, rice, hand + spoon ----------
const PL = { x: 540, y: 1000, rx: 410, ry: 300 };
const plate = (c) => {
  c.save(); c.fillStyle = 'rgba(80,60,30,.13)'; c.beginPath(); c.ellipse(PL.x + 18, PL.y + 34, PL.rx + 8, PL.ry + 6, 0, 0, Math.PI * 2); c.fill(); c.restore();
  flat(c, ell(PL.x, PL.y, PL.rx, PL.ry), C.steel, C.steelSh, C.steelHi, [-14, -16], [-5, -6]);
  flat(c, ell(PL.x, PL.y + 8, PL.rx - 46, PL.ry - 38), C.steelIn, C.steel, '#F4F6F7', [16, 18], [6, 7]);
  c.save(); c.globalAlpha = 0.45; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(PL.x - 190, PL.y - 150, 120, 28, -0.42, 0, Math.PI * 2); c.fill(); c.restore();
};
// rice grains in a heap; (cx, cy) heap centre, k = size factor
const RICE = (() => { const r = rng(7), o = []; for (let i = 0; i < 520; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); const x = Math.cos(a) * d, y = Math.sin(a) * d; o.push({ x, y, h: (1 - d * d), rot: r() * Math.PI, ph: r() }); } return o.sort((p, q) => p.y - q.y); })();
const riceHeap = (c, cx, cy, k, t, goldK = 0, hideFrac = 0) => {
  const RX = 210 * k, RY = 120 * k, HT = 110 * k;
  flat(c, ell(cx, cy + 10 * k, RX * 1.04, RY * 1.0), C.riceSh, '#D9CDB3', C.rice, [0, -10], [0, 4]);
  for (let i = 0; i < RICE.length; i++) {
    const g = RICE[i];
    const gx = cx + g.x * RX, gy = cy + g.y * RY - g.h * HT;
    const top = g.h > 0.35;                                         // grains near the top turn to sugar first
    const gk = top ? clamp(goldK * 1.4 - g.ph * 0.4) : 0;
    if (top && hideFrac > g.ph) continue;                            // grain has left as a crystal
    c.save(); c.translate(gx, gy); c.rotate(g.rot);
    c.fillStyle = gk > 0 ? lerpHex(C.rice, C.gold, gk) : (i % 5 === 0 ? C.riceSh : C.rice);
    c.beginPath(); c.ellipse(0, 0, 10 * k, 4.6 * k, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
};
G.riceGrainWorld = (i, cx, cy, k) => { const g = RICE[i]; return [cx + g.x * 210 * k, cy + g.y * 120 * k - g.h * 110 * k]; };

// hand holding a steel spoon; origin = spoon bowl centre; rot tilts the spoon
const hand = (c, x, y, rot, s = 1) => {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  // spoon handle + bowl
  flat(c, rr(40, -11, 330, 22, 11), C.steel, C.steelSh, C.steelHi, [-4, -5], [-2, -2]);
  flat(c, ell(0, 0, 78, 52), C.steel, C.steelSh, C.steelHi, [-8, -9], [-3, -3]);
  c.fillStyle = C.steelIn; c.beginPath(); c.ellipse(-4, -2, 62, 38, 0, 0, Math.PI * 2); c.fill();
  // sleeve (GGM green kurta) + hand gripping the handle
  flat(c, rr(330, -78, 330, 156, 60), C.green, C.greenSh, C.greenHi, [-10, -12], [-4, -5]);
  c.fillStyle = C.greenSh; c.fillRect(330, -78, 22, 156);
  flat(c, rr(232, -58, 130, 116, 50), C.skin, C.skinSh, C.skinHi, [-8, -10], [-3, -4]);   // palm
  for (let k = 0; k < 4; k++) flat(c, rr(206 + k * 2, -46 + k * 26, 64, 26, 13), C.skin, C.skinSh, C.skinHi, [-4, -5], [-2, -2]);   // fingers over handle
  flat(c, rr(250, -74, 70, 30, 15), C.skin, C.skinSh, C.skinHi, [-4, -5], [-2, -2]);   // thumb
  c.restore();
};
const kitchenBg = (c, t) => {
  c.fillStyle = C.cream; c.fillRect(-2000, -2000, 5080, 5920);
  // tablecloth: faint woven checks in cream (no gradients)
  c.fillStyle = 'rgba(114,184,49,.07)';
  for (let y = -600; y < 2600; y += 120) c.fillRect(-600, y, 2300, 46);
  for (let x = -600; x < 1700; x += 120) c.fillRect(x, -600, 46, 3200);
};
// motes of light drifting over the table
const MOTES = (() => { const r = rng(5), o = []; for (let i = 0; i < 26; i++) o.push({ x: r() * W, y: r() * H, ph: r() * 6.28, s: 2 + r() * 3 }); return o; })();
const motes = (c, t, col = '#FFF4D6') => { for (const m of MOTES) { const x = m.x + Math.sin(t * 0.5 + m.ph) * 26, y = (m.y - t * 18 + 4000) % H; c.globalAlpha = 0.35 + 0.3 * Math.sin(t * 1.6 + m.ph); glow(c, x, y, m.s * 6, col, 0.6); } c.globalAlpha = 1; };

// ---------- SHOT 1 · 0–4.55 · a hand serves rice; the rice turns into sugar and rises ----------
const S1 = { a: 0, b: 4.55 };
const s1cam = t => CAM.track({ x: 600, y: 920, z: 1.12 }, [
  { at: 2.55, kind: 'push', k: 0.28, x: 540, y: 880, dur: 1.1 },
  { at: 3.65, kind: 'glide', x: 540, y: 640, dur: 0.9 },
], t);
const FALL = (() => { const r = rng(9), o = []; for (let i = 0; i < 70; i++) o.push({ dx: (r() - 0.5) * 90, t0: 0.85 + r() * 0.6, lx: (r() - 0.5) * 220, ly: (r() - 0.5) * 90, rot: r() * 6, vr: (r() - 0.5) * 8 }); return o; })();
const RISE = (() => { const r = rng(10), o = []; for (let i = 0; i < 38; i++) { let k; do { k = Math.floor(r() * 520); } while (RICE[k].h < 0.45); o.push({ g: k, t0: 2.75 + r() * 1.1, vx: (r() - 0.5) * 120, sp: 330 + r() * 240, rot: r() * 6, vr: (r() - 0.5) * 2, r: 15 + r() * 9 }); } return o; })();
SCENES['g1'] = { draw: (c, lt, t) => {
  const cam = s1cam(t);
  CAM.with(c, cam, g => {
    kitchenBg(g, t); plate(g);
    const goldK = seg(t, 2.35, 3.0), hide = seg(t, 2.75, 3.9);
    riceHeap(g, 540, 960, 1, t, goldK, hide);
    // steam
    U.steam(g, t, { x: 520, y: 820, h: 150, n: 3, w: 6, spread: 34, wobble: 14, color: 'rgba(255,255,255,.75)', seed: 2 });
    // falling grains from the spoon
    for (const f of FALL) { const q = (t - f.t0) / 0.42; if (q < 0 || q > 1) continue;
      const x = 600 + f.dx * (1 - q) + f.lx * q, y = lerp(720, 900 + f.ly, q * q);
      g.save(); g.translate(x, y); g.rotate(f.rot + f.vr * q); g.fillStyle = C.rice; g.beginPath(); g.ellipse(0, 0, 10, 4.6, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    // hand + spoon: in from top-right, tilt, pour, leave
    const inK = MO.cubicOut(seg(t, 0.05, 0.75)), outK = MO.cubicIn(seg(t, 1.55, 2.2));
    const tilt = MO.sineInOut(seg(t, 0.7, 1.05)) * 0.95 - MO.sineInOut(seg(t, 1.35, 1.6)) * 0.5;
    const hx = lerp(1150, 610, inK) + outK * 700, hy = lerp(260, 700, inK) - outK * 520;
    if (outK < 1) hand(g, hx, hy, -0.62 + tilt, 0.7);
    // rising sugar crystals
    for (const r of RISE) { const q = t - r.t0; if (q < 0) continue; const [gx, gy] = G.riceGrainWorld(r.g, 540, 960, 1);
      const x = gx + r.vx * Math.min(q, 1.2) + Math.sin(q * 2 + r.rot) * 14, y = gy - r.sp * q;
      const pop = MO.backOut(clamp(q / 0.35), 2);
      G.crystal(g, x, y, r.r * pop, r.rot + r.vr * q, 1, 0.35); }
    motes(g, t);
  });
} };

// ---------- BODY WORLD: plasma, red cells, the cell with its blue door and gold lock ----------
const CELL = { x: 540, y: 1330, r: 520 };
const DOOR = { x: 540, top: 930, w: 330, bot: 1420 };            // arch door
const LOCK = { x: 625, y: 1200 };                                  // keyhole
const doorPath = (() => { const p = new Path2D(), hw = DOOR.w / 2, ay = DOOR.top + hw;
  p.moveTo(DOOR.x - hw, DOOR.bot); p.lineTo(DOOR.x - hw, ay); p.arc(DOOR.x, ay, hw, Math.PI, 0); p.lineTo(DOOR.x + hw, DOOR.bot); p.closePath(); return p; })();
const PLASMA_RBC = (() => { const r = rng(21), o = []; for (let i = 0; i < 22; i++) o.push({ x: r() * 1500 - 200, y: r() * 1500 - 300, r: 34 + r() * 26, rot: r() * 6, sp: 30 + r() * 40, ph: r() * 6, d: 0.6 + r() * 0.5 }); return o; })();
const BLOBS = (() => { const r = rng(22), o = []; for (let i = 0; i < 14; i++) o.push({ x: r() * 1400 - 160, y: r() * 2600 - 400, r: 60 + r() * 140, ph: r() * 6 }); return o; })();
const plasmaBg = (c, cam, t) => {
  c.fillStyle = TOON.vgrad(c, 0, H, C.plasma); c.fillRect(0, 0, W, H);
  CAM.layer(c, cam, 0.35, g => { g.fillStyle = 'rgba(224,104,90,.07)'; for (const b of BLOBS) { g.beginPath(); g.arc(b.x + Math.sin(t * 0.4 + b.ph) * 30, b.y, b.r, 0, Math.PI * 2); g.fill(); } });
  for (const b of PLASMA_RBC) CAM.layer(c, cam, b.d, g => { const x = ((b.x + t * b.sp) % 1500 + 1500) % 1500 - 220, y = b.y + Math.sin(t * 0.8 + b.ph) * 20; G.rbc(g, x, y, b.r * b.d, b.rot + t * 0.3); });
};
// sugar crystals outside the closed door: `n` of them bob around the membrane
const CROWD = (() => { const r = rng(31), o = []; for (let i = 0; i < 90; i++) o.push({ x: 60 + r() * 960, y: 380 + r() * 700, ph: r() * 6, r: 13 + r() * 10, rot: r() * 6 }); return o.sort((a, b) => a.y - b.y); })();
const crowd = (c, t, n, t0 = 0) => { for (let i = 0; i < Math.min(n, CROWD.length); i++) { const q = CROWD[i]; const a = clamp((n - i) * 1.5); const pop = MO.backOut(clamp((t - t0 - i * 0.02) / 0.4), 1.6);
  G.crystal(c, q.x + Math.sin(t * 1.1 + q.ph) * 12, q.y + Math.cos(t * 0.9 + q.ph) * 10, q.r * pop, q.rot + Math.sin(t + q.ph) * 0.4, a); } };
// rust blotches on the lock plate and around the keyhole
const RUST = (() => { const r = rng(41), o = []; for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * 95; o.push({ x: LOCK.x + Math.cos(a) * d * 0.55, y: LOCK.y + Math.sin(a) * d, r: 14 + r() * 24, k: d / 95 * 0.8 + r() * 0.2, col: [C.rust, C.rust2, C.rust3][i % 3] }); } return o; })();
const lockPlate = rr(LOCK.x - 50, LOCK.y - 82, 100, 170, 28);
const drawLock = (c, rust, flake = 0, t = 0) => {
  flat(c, lockPlate, C.gold, C.goldSh, C.goldHi, [6, 7], [2.5, 3]);
  c.fillStyle = C.ink; c.beginPath(); c.arc(LOCK.x, LOCK.y - 8, 15, 0, Math.PI * 2); c.fill(); c.fillRect(LOCK.x - 6, LOCK.y - 8, 12, 34);
  if (rust > 0) { c.save(); c.clip(lockPlate);
    for (const b of RUST) { const g = clamp((rust - b.k * 0.85) / 0.25); if (g <= 0) continue;
      let ox = 0, oy = 0, a = 1; if (flake > 0) { const f = clamp(flake * 1.6 - b.k * 0.6); ox = (b.x - LOCK.x) * f * 3; oy = f * f * 260; a = 1 - f; }
      c.globalAlpha = 0.92 * a; c.fillStyle = b.col; c.beginPath(); c.arc(b.x + ox, b.y + oy, b.r * g, 0, Math.PI * 2); c.fill(); }
    c.restore(); c.globalAlpha = 1; }
};
// the cell, door (open 0..1 swings on its left hinge), interior glow, lock
const cellBody = (c, t, S) => {
  const pulse = 1 + 0.006 * Math.sin(t * 2.2);
  c.save(); c.translate(CELL.x, CELL.y); c.scale(pulse, pulse); c.translate(-CELL.x, -CELL.y);
  glow(c, CELL.x, CELL.y, CELL.r * 1.25, S.healthy ? '#D8F2A8' : '#F1E3B8', 0.35 + 0.35 * (S.cellGlow || 0));
  flat(c, circ(CELL.x, CELL.y, CELL.r), C.green, C.greenSh, C.greenHi, [-22, -26], [-9, -10]);
  flat(c, circ(CELL.x, CELL.y + 10, CELL.r - 44), S.cellGlow ? lerpHex(C.greenIn2, '#E4F7C4', S.cellGlow) : C.greenIn2, C.greenIn2, C.greenIn, [16, 18], [6, 7]);
  // receptors dotted around the membrane
  for (let i = 0; i < 26; i++) { const a = -Math.PI * 0.98 + i * (Math.PI * 0.96 / 25), x = CELL.x + Math.cos(a) * (CELL.r - 6), y = CELL.y + Math.sin(a) * (CELL.r - 6);
    c.fillStyle = C.blueHi; c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fill(); }
  c.restore();
  // doorway: warm glow behind the door
  c.save(); c.clip(doorPath); c.fillStyle = '#FFE9A6'; c.fill(doorPath); glow(c, DOOR.x, DOOR.top + 200, 260, '#FFFFFF', 0.5 * (S.open || 0)); c.restore();
  // door frame
  c.save(); c.lineWidth = 20; c.strokeStyle = C.greenSh; c.stroke(doorPath); c.restore();
  // door leaf
  const op = S.open || 0, sx = Math.cos(op * 1.35);
  c.save(); c.translate(DOOR.x - DOOR.w / 2, 0); c.scale(Math.max(0.08, sx), 1); c.translate(-(DOOR.x - DOOR.w / 2), 0);
  flat(c, doorPath, C.blue, C.blueSh, C.blueHi, [-10, -12], [-4, -5]);
  c.save(); c.clip(doorPath); c.strokeStyle = C.blueSh; c.lineWidth = 6; for (const y of [DOOR.top + 230, DOOR.top + 360]) { c.beginPath(); c.moveTo(DOOR.x - 120, y); c.lineTo(DOOR.x + 120, y); c.stroke(); } c.restore();
  // rust stains bleed onto the door around the plate
  if (false) { c.save(); c.clip(doorPath); for (const b of RUST) { const g = clamp((S.rust - b.k * 0.85) / 0.25) * clamp(1 - (S.flake || 0) * 1.5); if (g <= 0) continue; c.globalAlpha = 0.55; c.fillStyle = b.col; c.beginPath(); c.arc(lerp(LOCK.x, b.x, 1.45), lerp(LOCK.y, b.y, 1.3), b.r * 0.7 * g, 0, Math.PI * 2); c.fill(); } c.restore(); c.globalAlpha = 1; }
  drawLock(c, S.rust || 0, S.flake || 0, t);
  c.restore();
};
const lerpHex = (a, b, k) => { const A = PAINT.hex(a), B = PAINT.hex(b); return PAINT.rgb([0, 1, 2].map(i => A[i] + (B[i] - A[i]) * k), 1); };

// keys raining onto a pile in front of the door
const PILE = (() => { const r = rng(51), o = []; let row = 0, n = 0; const rows = [9, 8, 8, 7, 6, 5, 4, 3];
  for (const cnt of rows) { for (let i = 0; i < cnt; i++) o.push({ x: 540 + (i - (cnt - 1) / 2) * 92 + (r() - 0.5) * 30, y: 1500 - row * 44 + (r() - 0.5) * 14, rot: (r() - 0.5) * 2.4 + (r() < 0.5 ? Math.PI : 0), s: 0.5 + r() * 0.1, sx: (r() - 0.5) * 300 }); row++; }
  return o; })();
const PILE_T0 = 15.3, PILE_T1 = 19.6;
const pileTime = i => PILE_T0 + (PILE_T1 - PILE_T0) * Math.pow(i / PILE.length, 0.62);
const keyPile = (c, t) => { for (let i = 0; i < PILE.length; i++) { const k = PILE[i], t0 = pileTime(i), q = (t - t0) / 0.5; if (q < 0) continue;
  const e = Math.min(1, q), y = lerp(k.y - 1150, k.y, e * e), x = lerp(k.x + k.sx, k.x, e), bounce = q > 1 ? MO.settle(q - 1, 10, 3, 9) : 0;
  G.key(c, x, y - bounce, k.s, k.rot + (1 - e) * 2, 1, q < 1 ? 0.25 : 0); } };

// generic body-world frame: background + cell + extra layers in world space
const bodyFrame = (c, cam, t, S, extra) => {
  plasmaBg(c, cam, t);
  CAM.with(c, cam, g => { if (S.crowdN) crowd(g, t, S.crowdN, S.crowdT0 || 0); cellBody(g, t, S); if (extra) extra(g); });
};

// ---------- SHOT 2 · 4.55–8.2 · sugar drifts to the cell; the insulin key opens the door ----------
const S2 = { a: 4.55, b: 8.2 };
const s2cam = t => CAM.track({ x: 540, y: 640, z: 1.15 }, [
  { at: 4.75, kind: 'glide', x: 560, y: 1080, dur: 1.4 },
  { at: 6.4, kind: 'push', k: 0.14, x: 560, y: 1140, dur: 1.0 },
], t);
const FLOW = (() => { const r = rng(61), o = []; for (let i = 0; i < 70; i++) o.push({ x0: 80 + r() * 920, y0: 300 + r() * 650, t0: 6.5 + r() * 1.5, r: 14 + r() * 9, rot: r() * 6, ph: r() * 6 }); return o; })();
const flowIn = (c, t, list) => { for (const f of list) { const q = clamp((t - f.t0) / 0.75); const ex = DOOR.x + Math.sin(f.ph) * 50, ey = DOOR.top + 240;
  const x = lerp(f.x0 + Math.sin(t + f.ph) * 10, ex, MO.cubicIn(q)), y = lerp(f.y0, ey, MO.cubicIn(q)); G.crystal(c, x, y, f.r * (1 - 0.5 * q), f.rot + t, 1 - seg(q, 0.85, 1)); } };
// key flies in from the right, tip into the keyhole; turn = -π/2 rotation about the keyhole
const keyIn = (c, t, tIn, tTurn, { jam = false, s = 0.8 } = {}) => {
  const q = MO.cubicOut(seg(t, tIn, tIn + 0.45));
  if (q <= 0) return;
  let x = lerp(LOCK.x + 700, LOCK.x - 6, q), y = lerp(LOCK.y - 260, LOCK.y - 8, q), rot = lerp(-0.5, 0, q);
  if (!jam) rot -= MO.sineInOut(seg(t, tTurn, tTurn + 0.35)) * Math.PI / 2;
  else { const k = t - tTurn; if (k > 0 && k < 1.0) rot += -0.24 * Math.abs(Math.sin(k * Math.PI / 0.3)) * (1 - seg(k, 0.85, 1.0)); }
  G.key(c, x, y, s, rot, 1, 0.3);
};
SCENES['g2'] = { draw: (c, lt, t) => {
  const cam = s2cam(t);
  const open = MO.backOut(seg(t, 6.45, 6.95), 1.2);
  bodyFrame(c, cam, t, { open, crowdN: Math.round(lerp(26, 6, seg(t, 6.6, 8.2))), crowdT0: 4.4 }, g => {
    if (open < 0.2) keyIn(g, t, 5.35, 5.95);
    flowIn(g, t, FLOW);
  });
} };

// ---------- SHOT 3 · 8.2–13.4 · refined carbs, sugary drinks, sitting still → rust creeps over the lock ----------
const S3 = { a: 8.2, b: 13.4 };
const s3cam = t => CAM.track({ x: 560, y: 1080, z: 1.3 }, [
  { at: 11.9, kind: 'push', k: 0.3, x: 590, y: 1180, dur: 1.3 },
], t);
const bread = (c) => { const p = new Path2D(); p.moveTo(-80, 90); p.lineTo(-80, -20); p.bezierCurveTo(-110, -40, -100, -110, -40, -110); p.bezierCurveTo(-10, -130, 10, -130, 40, -110); p.bezierCurveTo(100, -110, 110, -40, 80, -20); p.lineTo(80, 90); p.closePath();
  flat(c, p, '#E3A55E', '#C27F3B', '#F2C487', [-8, -9], [-3, -3]); c.save(); c.translate(0, 8); c.scale(0.8, 0.82); flat(c, p, '#FBF0D9', '#EEDDBB', '#FFFFFF', [6, 7], [2, 2]); c.restore(); };
const soda = (c, t) => { const glass = new Path2D(); glass.moveTo(-60, -110); glass.lineTo(60, -110); glass.lineTo(46, 100); glass.lineTo(-46, 100); glass.closePath();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(glass); c.save(); c.clip(glass); c.fillStyle = '#7A3B22'; c.fillRect(-70, -70, 140, 180); c.fillStyle = '#A0552F'; c.fillRect(-70, -70, 140, 14);
  c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-25 + (i * 17) % 50, 80 - ((t * 60 + i * 30) % 140), 4, 0, Math.PI * 2); c.fill(); } c.restore();
  c.lineWidth = 5; c.strokeStyle = 'rgba(43,42,41,.25)'; c.stroke(glass);
  c.save(); c.strokeStyle = C.coral; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, 60); c.lineTo(40, -150); c.lineTo(70, -168); c.stroke(); c.restore();
  for (const [x, y] of [[-30, -84], [10, -90]]) flat(c, rr(x, y, 26, 26, 6), '#FFFFFF', '#D8E4EA', '#FFFFFF', [3, 3], [1, 1]); };
const chair = (c) => { flat(c, rr(-90, -150, 180, 150, 40), C.blue, C.blueSh, C.blueHi, [-8, -9], [-3, -3]);
  flat(c, rr(-110, -20, 220, 70, 30), C.blue, C.blueSh, C.blueHi, [-8, -9], [-3, -3]);
  for (const x of [-120, 120]) flat(c, rr(x - 22, -70, 44, 120, 20), C.blueSh, '#013A5A', C.blue, [-4, -4], [-2, -2]);
  c.fillStyle = C.ink; c.fillRect(-90, 50, 14, 50); c.fillRect(76, 50, 14, 50); };
const ITEMS = [
  { draw: (c, t) => bread(c), x: 270, y: 700, t0: 8.95, rot: -0.18 },
  { draw: soda, x: 850, y: 690, t0: 10.1, rot: 0.14 },
  { draw: (c, t) => chair(c), x: 330, y: 1300, t0: 11.0, rot: 0.08 },
];
const itemDust = (c, t, it) => { const r = rng(70 + Math.round(it.x)); for (let i = 0; i < 30; i++) { const t0 = it.t0 + 0.5 + r() * 0.5 + i * 0.04, q = clamp((t - t0) / 0.9); if (q <= 0 || q >= 1) continue;
  const sx = it.x + (r() - 0.5) * 120, sy = it.y + (r() - 0.5) * 120; const x = lerp(sx, LOCK.x + (r() - 0.5) * 60, MO.cubicInOut(q)), y = lerp(sy, LOCK.y + (r() - 0.5) * 90, MO.cubicInOut(q)) - Math.sin(q * Math.PI) * 60;
  c.globalAlpha = 1 - q * 0.5; c.fillStyle = [C.rust, C.rust2, C.rust3][i % 3]; c.beginPath(); c.arc(x, y, 15 * (1 - q * 0.4), 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1; };
SCENES['g3'] = { draw: (c, lt, t) => {
  const cam = s3cam(t);
  const rust = 0.12 * seg(t, 9.5, 10.0) + 0.14 * seg(t, 10.7, 11.2) + 0.14 * seg(t, 11.6, 12.1) + 0.6 * MO.sineInOut(seg(t, 11.9, 13.25));
  bodyFrame(c, cam, t, { open: 0, rust, crowdN: Math.round(lerp(8, 26, seg(t, 8.2, 13.4))) }, g => {
    for (const it of ITEMS) { const q = seg(t, it.t0, it.t0 + 0.5); if (q <= 0) continue;
      const fade = 1 - seg(t, 12.2, 12.9);
      const y = lerp(it.y - 500, it.y, MO.cubicIn(Math.min(1, q * 1.1))) - (q > 0.9 ? MO.settle(t - it.t0 - 0.45, 18, 3, 8) : 0);
      g.save(); g.globalAlpha = fade; g.translate(it.x, y); g.rotate(it.rot + MO.settle(t - it.t0 - 0.45, 0.08, 2.5, 6)); it.draw(g, t); g.restore();
      itemDust(g, t, it); }
  });
} };


// insight card: the body hides the problem — insulin climbs while blood sugar still reads "normal"
const meters = (c, t, t0) => { const q = MO.backOut(seg(t, t0, t0 + 0.4), 1.4); if (q <= 0) return;
  const ins = lerp(0.3, 0.96, MO.sineInOut(seg(t, t0 + 0.2, 19.4)));
  c.save(); c.translate(540, 330); c.scale(q, q);
  c.fillStyle = 'rgba(43,42,41,.16)'; c.beginPath(); c.roundRect(-412, -132, 832, 272, 36); c.fill();
  flat(c, rr(-420, -140, 840, 272, 36), '#FFFFFF', '#EEE7D8', '#FFFFFF', [5, 6], [2, 2]);
  c.textBaseline = 'middle'; c.textAlign = 'left';
  const row = (y, label, v, col, word) => { const fw = Math.max(64, 420 * v);
    c.font = '38px "Poppins-800"'; c.fillStyle = C.ink; c.fillText(label, -380, y);
    c.fillStyle = '#EFE8DA'; c.beginPath(); c.roundRect(-40, y - 32, 420, 64, 32); c.fill();
    c.fillStyle = col; c.beginPath(); c.roundRect(-40, y - 32, fw, 64, 32); c.fill();
    if (word) { c.font = '32px "Poppins-800"'; c.fillStyle = '#FFFFFF'; c.textAlign = 'right'; c.fillText(word, -40 + fw - 24, y + 2); c.textAlign = 'left'; } };
  row(-58, 'INSULIN', ins, ins > 0.7 ? C.red : C.gold, ins > 0.7 ? 'HIGH' : '');
  row(58, 'SUGAR', 0.42, C.green, 'normal');
  c.restore(); };
// ---------- SHOT 4 · 13.4–17.75 · the key won't turn; the body makes more and more keys ----------
const S4 = { a: 13.4, b: 17.75 };
const s4cam = t => CAM.track({ x: 590, y: 1170, z: 1.4 }, [
  { at: 14.18, kind: 'punch', k: 0.3, x: 620, y: 1190 },
  { at: 14.36, kind: 'shake', amp: 16, dur: 0.16 },
  { at: 15.25, kind: 'pull', z: 1.15, x: 540, y: 1180, dur: 1.3 },
], t);
SCENES['g4'] = { draw: (c, lt, t) => {
  const cam = s4cam(t);
  bodyFrame(c, cam, t, { open: 0, rust: 1, crowdN: Math.round(lerp(26, 52, seg(t, 13.4, 17.75))) }, g => {
    keyIn(g, t, 13.45, 14.15, { jam: true });
    // jam jolt marks
    const jq = seg(t, 14.2, 15.2); if (jq > 0 && jq < 1) { g.save(); g.globalAlpha = (1 - jq) * (0.4 + 0.6 * Math.abs(Math.sin((t - 14.2) * Math.PI / 0.3))); g.strokeStyle = C.red; g.lineWidth = 9; g.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const a = -Math.PI * 0.85 + i * 0.42, r0 = 120 + jq * 30, r1 = 165 + jq * 50; g.beginPath(); g.moveTo(LOCK.x + Math.cos(a) * r0, LOCK.y + Math.sin(a) * r0); g.lineTo(LOCK.x + Math.cos(a) * r1, LOCK.y + Math.sin(a) * r1); g.stroke(); } g.restore(); }
    keyPile(g, t);
  });
  meters(c, t, 15.45);
} };

// ---------- SHOT 5 · 17.75–20.0 · pull back: the pile, and a tag on the door ----------
const S5 = { a: 17.75, b: 20.0 };
const s5cam = t => CAM.track({ x: 540, y: 1200, z: 1.25 }, [
  { at: 17.8, kind: 'pull', z: 0.98, x: 540, y: 1130, dur: 1.6 },
], t);
const tag = (c, t, t0) => { const q = t - t0; if (q < 0) return;
  const drop = MO.cubicOut(clamp(q / 0.4)), sw = MO.settle(q, 0.32, 1.4, 2.6);
  const nx = DOOR.x, ny = DOOR.top + 70;
  c.save(); c.translate(nx, ny); c.rotate(sw); c.translate(0, -60 * (1 - drop));
  c.strokeStyle = C.ink; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, 70); c.moveTo(0, 0); c.lineTo(90, 70); c.stroke();
  c.fillStyle = 'rgba(43,42,41,.18)'; c.beginPath(); c.roundRect(-196, 74, 400, 170, 26); c.fill();
  flat(c, rr(-200, 64, 400, 170, 26), '#FFFDF7', '#EADFC8', '#FFFFFF', [6, 7], [2, 2]);
  c.fillStyle = C.ink; c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.fill();
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = C.ink;
  c.font = '58px "Poppins-800"'; c.fillText('INSULIN', 0, 140);
  c.fillStyle = C.red; c.font = '46px "Poppins-800"'; c.fillText('RESISTANCE', 0, 200);
  c.restore(); };
SCENES['g5'] = { draw: (c, lt, t) => {
  const cam = s5cam(t);
  bodyFrame(c, cam, t, { open: 0, rust: 1, crowdN: Math.round(lerp(52, 80, seg(t, 17.75, 20))) }, g => { keyPile(g, t); tag(g, t, 18.0); });
  meters(c, t, 15.45);
} };

// ---------- SHOT 6 · 20.0–23.5 · the blood-sugar gauge creeps into the red ----------
const S6 = { a: 20.0, b: 23.5 };
const GA = { x: 540, y: 1020, r: 380 };
const s6cam = t => CAM.track({ x: 620, y: 990, z: 1.0 }, [
  { at: 20.05, kind: 'glide', x: 540, y: 960, dur: 1.4 },
  { at: 22.6, kind: 'push', k: 0.1, x: 560, y: 930, dur: 0.9 },
], t);
const GCROWD = (() => { const r = rng(81), o = []; for (let i = 0; i < 130; i++) o.push({ x: -100 + r() * 1300, y: 200 + r() * 1400, r: 12 + r() * 12, ph: r() * 6, rot: r() * 6, t0: 20 + r() * 3.2 }); return o; })();
const gauge = (c, t, v) => {   // v: 0 (low) .. 1 (high); arc from 200° to 340°
  const A0 = Math.PI * 1.1, A1 = Math.PI * 1.9;
  c.fillStyle = 'rgba(43,42,41,.15)'; c.beginPath(); c.arc(GA.x + 16, GA.y + 24, GA.r + 30, 0, Math.PI * 2); c.fill();
  flat(c, circ(GA.x, GA.y, GA.r + 30), C.ink, '#1A1918', '#4A4846', [-10, -12], [-4, -5]);
  flat(c, circ(GA.x, GA.y, GA.r), '#FFFDF7', '#EFE6D3', '#FFFFFF', [10, 12], [4, 5]);
  const zones = [[0, 0.45, C.green], [0.45, 0.68, C.gold], [0.68, 1, C.red]];
  c.lineWidth = 52; c.lineCap = 'butt';
  for (const [a, b, col] of zones) { c.strokeStyle = col; c.beginPath(); c.arc(GA.x, GA.y, GA.r - 64, lerp(A0, A1, a), lerp(A0, A1, b)); c.stroke(); }
  c.strokeStyle = 'rgba(43,42,41,.5)'; c.lineWidth = 5;
  for (let i = 0; i <= 10; i++) { const a = lerp(A0, A1, i / 10); c.beginPath(); c.moveTo(GA.x + Math.cos(a) * (GA.r - 100), GA.y + Math.sin(a) * (GA.r - 100)); c.lineTo(GA.x + Math.cos(a) * (GA.r - 122), GA.y + Math.sin(a) * (GA.r - 122)); c.stroke(); }
  c.textAlign = 'center'; c.fillStyle = C.ink; c.font = '44px "Poppins-800"'; c.fillText('BLOOD SUGAR', GA.x, GA.y + 150);
  c.font = '30px "Poppins-700"'; c.fillStyle = C.greenSh; c.fillText('normal', GA.x - 205, GA.y + 30); c.fillStyle = C.red; c.fillText('high', GA.x + 215, GA.y + 30);
  const a = lerp(A0, A1, v);
  c.save(); c.translate(GA.x, GA.y); c.rotate(a);
  c.fillStyle = 'rgba(43,42,41,.2)'; c.beginPath(); c.moveTo(6, -14 + 8); c.lineTo(GA.r - 70, 8); c.lineTo(6, 14 + 8); c.fill();
  c.fillStyle = C.ink; c.beginPath(); c.moveTo(0, -16); c.lineTo(GA.r - 76, 0); c.lineTo(0, 16); c.closePath(); c.fill(); c.restore();
  flat(c, circ(GA.x, GA.y, 34), C.ink, '#151413', '#55524F', [-5, -6], [-2, -2]);
};
SCENES['g6'] = { draw: (c, lt, t) => {
  const cam = s6cam(t);
  plasmaBg(c, cam, t);
  // sugar keeps piling up in the blood
  CAM.layer(c, cam, 0.8, g => { for (const q of GCROWD) { const p = MO.backOut(clamp((t - q.t0) / 0.4), 1.6); if (p <= 0) continue; G.crystal(g, q.x + Math.sin(t + q.ph) * 12, q.y + Math.cos(t * 0.8 + q.ph) * 12, q.r * p, q.rot + t * 0.3, 0.9); } });
  // the needle: steady in green, then creeps up through yellow into red on "type 2 diabetes"
  const v = 0.3 + 0.16 * MO.sineInOut(seg(t, 20.2, 21.3)) + 0.4 * MO.sineInOut(seg(t, 21.2, 22.9)) + 0.012 * Math.sin(t * 9) * seg(t, 22.9, 23.2);
  CAM.with(c, cam, g => {
    if (v > 0.7) glow(g, GA.x, GA.y, GA.r * 1.7, C.red, 0.28 * seg(t, 22.5, 23.0));
    gauge(g, t, v);
    // label pill lands under the gauge when the needle hits the red
    const q = seg(t, 22.55, 22.95); if (q > 0) { const e = MO.backOut(q, 1.6); g.save(); g.translate(GA.x, GA.y - GA.r - 130); g.scale(e, e);
      g.font = '56px "Poppins-800"'; const tw = g.measureText('TYPE 2 DIABETES').width, pw = tw + 90;
      g.fillStyle = 'rgba(43,42,41,.2)'; g.beginPath(); g.roundRect(-pw / 2 + 8, -48 + 10, pw, 104, 52); g.fill();
      flat(g, rr(-pw / 2, -48, pw, 104, 52), C.red, '#A93529', '#E8705F', [-5, -6], [-2, -2]);
      g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TYPE 2 DIABETES', 0, 4); g.restore(); }
  });
} };

// ---------- SHOT 7 · 23.5–26.9 · the same plate, rebuilt: less rice, dal, sabzi, salad; a shoe steps in ----------
const S7 = { a: 23.5, b: 26.9 };
const s7cam = t => CAM.track({ x: 540, y: 1000, z: 1.1 }, [
  { at: 26.0, kind: 'glide', x: 580, y: 1060, dur: 0.8 },
], t);
const katori = (c, x, y, r, fill, fillSh, bits) => {
  if (r < 30) return;
  c.fillStyle = 'rgba(80,60,30,.15)'; c.beginPath(); c.ellipse(x + 10, y + 18, r + 6, r * 0.62 + 4, 0, 0, Math.PI * 2); c.fill();
  flat(c, ell(x, y, r, r * 0.62), C.steel, C.steelSh, C.steelHi, [-8, -9], [-3, -3]);
  flat(c, ell(x, y + 4, r - 18, r * 0.62 - 14), fill, fillSh, fill, [6, 7], [2, 2]);
  if (bits) bits(c, x, y + 4, r - 18, r * 0.62 - 14);
};
const BITS = (seed, n) => { const r = rng(seed), o = []; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()); o.push([Math.cos(a) * d, Math.sin(a) * d, r()]); } return o; };
const DAL_B = BITS(91, 14), SAB_B = BITS(92, 22), SAL_B = BITS(93, 9);
const dalBits = (c, x, y, rx, ry) => { for (const [a, b, k] of DAL_B) { c.fillStyle = k > 0.5 ? '#D9932A' : '#5E8F2A'; c.beginPath(); c.arc(x + a * rx * 0.8, y + b * ry * 0.8, 6 + k * 4, 0, Math.PI * 2); c.fill(); } };
const sabBits = (c, x, y, rx, ry) => { for (const [a, b, k] of SAB_B) { c.fillStyle = k > 0.66 ? '#9BD45E' : k > 0.33 ? '#4E8A22' : '#E39A3B'; c.beginPath(); c.roundRect(x + a * rx * 0.8 - 9, y + b * ry * 0.8 - 7, 18, 14, 5); c.fill(); } };
const salBits = (c, x, y, rx, ry) => { for (const [a, b, k] of SAL_B) { const cx = x + a * rx * 0.75, cy = y + b * ry * 0.75;
  if (k > 0.5) { flat(c, circ(cx, cy, 22), '#9BD45E', '#72B831', '#CFEFA0', [3, 3], [1, 1]); c.fillStyle = '#E8F7D0'; c.beginPath(); c.arc(cx, cy, 13, 0, Math.PI * 2); c.fill(); }
  else { flat(c, circ(cx, cy, 20), C.coral, C.coralSh, C.coralHi, [3, 3], [1, 1]); c.fillStyle = '#F7C9A6'; c.beginPath(); c.arc(cx, cy, 8, 0, Math.PI * 2); c.fill(); } } };
const BOWLS = [
  { x: 355, y: 900, r: 120, fill: '#F2BE3C', sh: '#D9A22A', bits: dalBits, t0: 24.55 },   // dal
  { x: 725, y: 900, r: 120, fill: '#6FA33A', sh: '#5A8A2C', bits: sabBits, t0: 24.85 },   // sabzi
  { x: 690, y: 1140, r: 112, fill: '#EAF5DA', sh: '#D6EBC0', bits: salBits, t0: 25.45 },  // salad (fibre)
];
const shoe = (c, x, y, s) => {   // walking shoe, side view, toe pointing left
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(80,60,30,.16)'; c.beginPath(); c.ellipse(10, 70, 230, 26, 0, 0, Math.PI * 2); c.fill();
  const up = new Path2D(); up.moveTo(-200, 40); up.bezierCurveTo(-210, -10, -150, -40, -80, -46); up.lineTo(20, -60); up.bezierCurveTo(60, -120, 150, -130, 190, -90); up.lineTo(205, 40); up.closePath();
  flat(c, up, C.green, C.greenSh, C.greenHi, [-8, -10], [-3, -4]);
  flat(c, rr(-214, 30, 434, 44, 22), '#FFFFFF', '#E3E3DD', '#FFFFFF', [4, 5], [2, 2]);
  c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-20 + i * 32, -60 + i * 6); c.lineTo(10 + i * 32, -30 + i * 6); c.stroke(); }
  flat(c, rr(120, -60, 60, 70, 20), C.blue, C.blueSh, C.blueHi, [-4, -4], [-2, -2]);
  c.restore();
};
const balancedPlate = (c, t, shrinkK, bowlsT) => {
  plate(c);
  riceHeap(c, lerp(540, 380, shrinkK), lerp(960, 1120, shrinkK), lerp(1, 0.45, shrinkK), t);
  for (const b of BOWLS) { const q = bowlsT == null ? 1 : MO.backOut(seg(t, b.t0, b.t0 + 0.45), 1.3); if (q <= 0) continue;
    const dx = (b.x - 540) * 1.6 * (1 - q), dy = -500 * (1 - Math.min(1, q));
    katori(c, b.x + dx, b.y + dy, b.r * Math.min(1.08, q), b.fill, b.sh, b.bits); }
};
SCENES['g7'] = { draw: (c, lt, t) => {
  const cam = s7cam(t);
  CAM.with(c, cam, g => {
    kitchenBg(g, t);
    balancedPlate(g, t, MO.cubicInOut(seg(t, 23.55, 24.05)), true);
    const sq = seg(t, 26.2, 26.6); if (sq > 0) { const e = MO.cubicOut(sq); shoe(g, lerp(1500, 830, e), 1390 - Math.sin(e * Math.PI) * 120, 0.72); }
    motes(g, t);
  });
} };

// ---------- SHOT 8 · 26.9–29.1 · rust flakes off, the key turns, the door opens ----------
const S8 = { a: 26.9, b: 29.1 };
const s8cam = t => CAM.track({ x: 590, y: 1150, z: 1.3 }, [
  { at: 27.95, kind: 'pull', z: 1.0, x: 540, y: 1080, dur: 1.1 },
], t);
const FLOW8 = (() => { const r = rng(62), o = []; for (let i = 0; i < 70; i++) o.push({ x0: 40 + r() * 1000, y0: 300 + r() * 650, t0: 28.05 + r() * 1.0, r: 14 + r() * 9, rot: r() * 6, ph: r() * 6 }); return o; })();
SCENES['g8'] = { draw: (c, lt, t) => {
  const cam = s8cam(t);
  const flake = seg(t, 26.95, 27.55), open = MO.backOut(seg(t, 27.95, 28.45), 1.2);
  bodyFrame(c, cam, t, { open, rust: 1, flake, healthy: true, cellGlow: seg(t, 28.2, 28.9), crowdN: Math.round(lerp(40, 4, seg(t, 28.0, 29.0))) }, g => {
    if (open < 0.2) keyIn(g, t, 27.15, 27.6);
    flowIn(g, t, FLOW8);
    const sp = seg(t, 28.0, 28.6); if (sp > 0 && sp < 1) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.globalAlpha = 1 - sp; g.fillStyle = C.goldHi; g.beginPath(); g.arc(DOOR.x + Math.cos(a) * (150 + sp * 120), DOOR.top + 180 + Math.sin(a) * (150 + sp * 120), 12 * (1 - sp), 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
  });
} };

// ---------- SHOT 9 · 29.1–32.0 · the balanced plate, the shoe, the GGM logo ----------
const S9 = { a: 29.1, b: 32.0 };
const s9cam = t => CAM.track({ x: 560, y: 1060, z: 1.15 }, [
  { at: 29.15, kind: 'pull', z: 0.95, x: 540, y: 930, dur: 1.5 },
], t);
SCENES['g9'] = { draw: (c, lt, t) => {
  const cam = s9cam(t);
  CAM.with(c, cam, g => {
    kitchenBg(g, t);
    balancedPlate(g, t, 1, null);
    shoe(g, 830, 1390, 0.72);
    U.steam(g, t, { x: 355, y: 860, h: 120, n: 3, w: 5, spread: 26, wobble: 12, color: 'rgba(255,255,255,.8)', seed: 4 });
    motes(g, t);
  });
  // logo card (screen space, above the plate)
  const q = seg(t, 29.45, 29.95); if (q > 0) { const e = MO.backOut(q, 1.4), im = IMG['ggm_logo.png'];
    c.save(); c.translate(540, 330); c.scale(e, e);
    c.fillStyle = 'rgba(43,42,41,.14)'; c.beginPath(); c.roundRect(-392, -128, 800, 276, 44); c.fill();
    flat(c, rr(-400, -140, 800, 276, 44), '#FFFFFF', '#EEE7D8', '#FFFFFF', [6, 7], [2, 2]);
    const lw = 640, lh = lw * im.height / im.width; c.drawImage(im, -lw / 2, -lh / 2 - 2, lw, lh);
    c.restore(); }
  const h = seg(t, 30.0, 30.4); if (h > 0) { c.save(); c.globalAlpha = h; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.font = '44px "Poppins-700"'; c.fillStyle = C.blue; c.fillText('@global.goodhealth.mission', 540, 540 + (1 - h) * 20); c.restore(); }
  // disclaimer (small, always readable, bottom-safe)
  c.save(); c.globalAlpha = seg(t, 30.1, 30.5) * 0.8; c.textAlign = 'center'; c.font = '34px "Poppins-600"'; c.fillStyle = C.ink;
  c.fillText('Educational content, not medical advice.', 540, 610); c.restore();
} };

// ---------- CAPTIONS: chunks of ≤3 words, one line, in a white pill under the action ----------
const KEYW = { insulin: C.greenSh, key: C.greenSh, lock: C.greenSh, sugar: '#C98410', resistance: C.red, diabetes: C.red, rice: C.greenSh, cells: C.greenSh, fibre: C.greenSh, walk: C.greenSh, jam: C.red, foods: C.greenSh };
const CHUNKS = (() => { const Wd = window.VO_WORDS || [], out = []; let cur = [];
  const flush = () => { if (cur.length) out.push(cur); cur = []; };
  const BRAND = ['Good', 'Health', 'Mission.'];
  Wd.forEach((w, i) => { const prev = Wd[i - 1]; const brand = BRAND.includes(w.w) && cur.some(x => x.w === 'Global');
    if (cur.length && (w.w === 'Global' || (!brand && (cur.length >= 3 || /[.,?!]$/.test(prev.w) || w.s - prev.e > 0.35)))) flush(); cur.push(w); });
  flush();
  return out.map((ws, i) => ({ ws, s: ws[0].s - 0.05, e: out[i + 1] ? out[i + 1][0].s - 0.05 : ws[ws.length - 1].e + 0.5 })); })();
G.CHUNKS = CHUNKS;
const CAP_Y = 1520, CAP_SIZE = 66;
window.GLOBAL_OVERLAY = (c, t) => {
  const ch = CHUNKS.find(k => t >= k.s && t < k.e); if (!ch) return;
  const q = MO.backOut(seg(t, ch.s, ch.s + 0.16), 1.6), out = 1 - seg(t, ch.e - 0.06, ch.e);
  c.save(); c.globalAlpha = out; c.font = `${CAP_SIZE}px "Poppins-800"`; c.textBaseline = 'middle'; c.textAlign = 'left';
  const words = ch.ws.map(w => w.w.replace(/[.,?!]+$/, '').replace(/\.\.\.$/, '')).map(s => s === '2' ? '2' : s);
  const sp = c.measureText(' ').width, widths = words.map(w => c.measureText(w).width), tw = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const pw = tw + 84, ph = CAP_SIZE + 48, fit = Math.min(1, 1000 / pw);
  c.translate(540, CAP_Y); c.scale((0.9 + 0.1 * q) * fit, (0.9 + 0.1 * q) * fit);
  c.fillStyle = 'rgba(43,42,41,.18)'; c.beginPath(); c.roundRect(-pw / 2 + 6, -ph / 2 + 9, pw, ph, ph / 2); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); c.fill();
  let x = -tw / 2;
  words.forEach((w, i) => { const word = ch.ws[i], key = w.toLowerCase().replace(/[^a-z]/g, '');
    const active = t >= word.s - 0.02;
    c.fillStyle = KEYW[key] || C.ink; c.globalAlpha = out * (active ? 1 : 0.35);
    c.fillText(w, x, 3); x += widths[i] + sp; });
  c.restore();
};
})();
