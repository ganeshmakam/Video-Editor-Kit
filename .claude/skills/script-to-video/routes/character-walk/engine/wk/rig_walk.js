// IK-rigged realistic walk for the GGM walker: six photoreal cut-out pieces (one parts sheet), assembled at the
// joints and driven by a real gait at 30 fps. Feet follow explicit paths (planted stance with heel-strike and toe-off
// roll, lifted swing arc); knees and elbows come from RIG.ik2; arms swing opposite the legs; hips bob and sway.
// The ground speed is derived from the stride, so the scrolling path moves exactly with the planted foot.
(() => {
const { clamp, lerp } = U;
const P = 'wk/img/';
const RAW = k => { const im = IMG[P + k]; if (!im) throw new Error('missing image ' + k); return im; };
// feathered joints: the child piece fades in at its top, the parent's rounded end fades out, so knees and elbows blend
const FEATHER = { 'rig_shin.png': [0.15, 0], 'rig_farm.png': [0.12, 0] };   // only the child piece blends in; parents stay solid (no see-through ring)
const FC = {};
const IM = k => { if (!FEATHER[k]) return RAW(k); if (FC[k]) return FC[k]; const im = RAW(k), cv = window.__mk(); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  const [ft, fb] = FEATHER[k]; g.globalCompositeOperation = 'destination-in'; const gr = g.createLinearGradient(0, 0, 0, im.height);
  gr.addColorStop(0, ft ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)'); if (ft) gr.addColorStop(ft, 'rgba(0,0,0,1)'); if (fb) gr.addColorStop(1 - fb, 'rgba(0,0,0,1)'); gr.addColorStop(1, fb ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
  g.fillStyle = gr; g.fillRect(0, 0, im.width, im.height); return (FC[k] = cv); };
const W = window.RIGW = {};
// piece pivots (image px): parent joint and child joint, measured from the parts sheet
const PC = {
  torso: { k: 'rig_torso.png', hip: [205, 1160], sh: [205, 455], top: 0 },
  thigh: { k: 'rig_thigh.png', a: [140, 112], b: [126, 762] },
  shin:  { k: 'rig_shin.png',  a: [96, 42],   b: [90, 702] },
  shoe:  { k: 'rig_shoe.png',  ank: [128, 48], heel: [30, 196], toe: [415, 196] },
  uarm:  { k: 'rig_uarm.png',  a: [118, 92],  b: [196, 742] },
  farm:  { k: 'rig_farm.png',  a: [82, 36],   b: [122, 722] },
};
// proportions as fractions of figure height H (head top to sole)
const PR = { torso: 0.52, thigh: 0.245, shin: 0.235, ankle: 0.045, shoe: 0.155, uarm: 0.178, farm: 0.235 };
const T = 1.12;                    // seconds per full gait cycle (two steps)
const DUTY = 0.6;                  // stance fraction
const STRIDE = 0.40;               // foot travel during stance, × H (a normal adult step ≈ 0.38 H)
W.speed = H => STRIDE * H / (DUTY * T);           // ground speed in px/s for a figure of height H
const deg = Math.PI / 180;
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
// draw a piece so its pivot `pv` lands on world point `at`, its axis pointing along `dir` (radians, 0 = straight down)
const WID = { thigh: 1.5, shin: 1.38, uarm: 1.22, farm: 1.18, shoe: 1.0 };   // the sheet's limbs are long and thin: restore natural thickness
const piece = (c, key, pv, axis, scale, at, dir) => { const im = IM(PC[key].k); c.save(); c.translate(at[0], at[1]); c.rotate(dir - axis); c.scale(scale * (WID[key] || 1), scale); c.drawImage(im, -pv[0], -pv[1]); c.restore(); };
const axisOf = (a, b) => Math.atan2(-(b[0] - a[0]), b[1] - a[1]);     // angle of a→b measured from straight down (+ = towards +x? no: towards -x)
const dirOf = (a, b) => Math.atan2(-(b[0] - a[0]), b[1] - a[1]);
const sm = u => u * u * (3 - 2 * u);
// foot state for phase p (0 = this foot's heel strike in front): returns ground point of the heel/toe and foot pitch
const foot = (p, H) => { const S = STRIDE * H; p = ((p % 1) + 1) % 1;
  if (p < DUTY) { const u = p / DUTY; const x = S / 2 - S * u;                       // planted, sliding back under the body
    let pitch = 0; if (u < 0.12) pitch = -14 * (1 - u / 0.12); else if (u > 0.72) pitch = 34 * sm((u - 0.72) / 0.28);   // heel strike → flat → heel rise
    return { x, y: 0, pitch, stance: true }; }
  const u = (p - DUTY) / (1 - DUTY), vr = -S / DUTY * (1 - DUTY);                    // relative foot velocity at both ends = −ground speed
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
  const x = h00 * (-S / 2) + h10 * vr + h01 * (S / 2) + h11 * vr;                    // swing forward (Hermite)
  const y = -0.035 * H * Math.sin(Math.PI * u) - 0.02 * H * Math.sin(Math.PI * Math.min(1, u * 2.2));   // low toe clearance, a little extra just after toe-off
  const pitch = lerp(34, -14, sm(clamp(u * 1.25)));
  return { x, y, pitch, stance: false }; };
// world positions of heel-ground, ankle and toe given the foot state
const footPose = (f, gx, gy, H) => { const sc = PR.shoe * H / len(PC.shoe.heel, PC.shoe.toe), sh = PC.shoe;
  const heel0 = [0, 0], toe0 = [(sh.toe[0] - sh.heel[0]) * sc, 0], ank0 = [(sh.ank[0] - sh.heel[0]) * sc, (sh.ank[1] - sh.heel[1]) * sc];
  const rot = (p, o, a) => { const s = Math.sin(a), c = Math.cos(a), dx = p[0] - o[0], dy = p[1] - o[1]; return [o[0] + dx * c - dy * s, o[1] + dx * s + dy * c]; };
  const a = f.pitch * deg, piv = f.pitch >= 0 ? toe0 : heel0;                        // heel rise pivots on the toe, heel strike on the heel
  const R = p => rot(p, piv, -a);
  const base = [gx + f.x - toe0[0] * 0.45, gy + f.y];                                // the foot's ground mark sits a little behind the hip line
  const tr = p => [base[0] + p[0], base[1] + p[1]];
  return { heel: tr(R(heel0)), toe: tr(R(toe0)), ank: tr(R(ank0)), ang: -a, sc }; };
// main draw: x = hip line, gy = ground (sole) line, H = figure height, t = time
W.draw = (c, t, x, gy, H, o = {}) => {
  const p = ((t / T) % 1 + 1) % 1;
  const LEG = (PR.thigh + PR.shin) * H, hs = S_ => Math.sqrt(LEG * LEG * 0.995 - (S_ / 2) ** 2);   // reach at heel strike
  const hiMid = LEG * 0.995 + PR.ankle * H, hiDS = hs(STRIDE * H) + PR.ankle * H + 0.012 * H;   // mid-stance ≈ straight leg; double support lower
  const hipY = gy - ((hiMid + hiDS) / 2 + (hiMid - hiDS) / 2 * Math.cos(4 * Math.PI * (p - 0.30)));   // highest at mid-stance (p .30/.80)
  const hip = [x, hipY];
  const lean = 3 * deg;
  const ts = PR.torso * H / (PC.torso.hip[1] - PC.torso.top);
  const shoulder = (() => { const dx = (PC.torso.sh[0] - PC.torso.hip[0]) * ts, dy = (PC.torso.sh[1] - PC.torso.hip[1]) * ts; const s = Math.sin(lean), cc = Math.cos(lean); return [hip[0] + dx * cc - dy * s, hip[1] + dx * s + dy * cc]; })();
  const shade = o.shade ?? 0.8;
  const leg = (ph, far) => { const f = foot(ph, H), fp = footPose(f, x, gy, H);
    const tl = PR.thigh * H, sl = PR.shin * H, hp = far ? [hip[0] - 0.012 * H, hip[1]] : hip;
    const { E: knee } = RIG.ik2(hp, fp.ank, tl, sl, -1);                               // knee bends forward (towards +x)
    c.save(); if (far) c.filter = `brightness(${shade})`;
    piece(c, 'thigh', PC.thigh.a, dirOf(PC.thigh.a, PC.thigh.b), tl / len(PC.thigh.a, PC.thigh.b), hp, dirOf(hp, knee));
    piece(c, 'shoe', PC.shoe.ank, 0, fp.sc, fp.ank, fp.ang);
    piece(c, 'shin', PC.shin.a, dirOf(PC.shin.a, PC.shin.b), Math.min(len(knee, fp.ank), sl * 1.03) / len(PC.shin.a, PC.shin.b), knee, dirOf(knee, fp.ank));   // meets the shoe (≤3 % stretch)
    c.restore(); return { knee, fp }; };
  const arm = (ph, far) => { const sw = -26 * deg * Math.cos(2 * Math.PI * (ph)), el = (14 + 22 * Math.max(0, Math.sin(sw))) * deg;   // elbow bends more as the arm comes forward
    const ul = PR.uarm * H, fl = PR.farm * H, sp = far ? [shoulder[0] - 0.01 * H, shoulder[1] + 0.004 * H] : shoulder;
    const elbow = [sp[0] + Math.sin(sw + lean) * ul, sp[1] + Math.cos(sw + lean) * ul];
    const fa = sw + lean + el, hand = [elbow[0] + Math.sin(fa) * fl, elbow[1] + Math.cos(fa) * fl];
    c.save(); if (far) c.filter = `brightness(${shade})`;
    piece(c, 'uarm', PC.uarm.a, dirOf(PC.uarm.a, PC.uarm.b), ul / len(PC.uarm.a, PC.uarm.b), sp, dirOf(sp, elbow));
    piece(c, 'farm', PC.farm.a, dirOf(PC.farm.a, PC.farm.b), fl / len(PC.farm.a, PC.farm.b), elbow, dirOf(elbow, hand));
    c.restore(); };
  // contact shadow under the planted foot
  if (o.shadow !== false) { const g = c.createRadialGradient(x, gy, 0, x, gy, 0.22 * H); g.addColorStop(0, 'rgba(10,14,20,.32)'); g.addColorStop(1, 'rgba(10,14,20,0)'); c.save(); c.translate(x, gy); c.scale(1, 0.12); c.translate(-x, -gy); c.fillStyle = g; c.beginPath(); c.arc(x, gy, 0.22 * H, 0, Math.PI * 2); c.fill(); c.restore(); }
  // draw order: far arm, far leg, near leg, torso, near arm (near arm leads the far leg; near leg phase 0, far leg phase 0.5)
  arm(p + 0.5, true); leg(p + 0.5, true); leg(p, false);
  c.save(); c.translate(hip[0], hip[1]); c.rotate(lean); c.scale(ts, ts); c.drawImage(IM(PC.torso.k), -PC.torso.hip[0], -PC.torso.hip[1]); c.restore();
  arm(p, false);
};
})();
