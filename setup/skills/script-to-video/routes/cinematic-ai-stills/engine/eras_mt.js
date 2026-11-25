// GGM Pilot 3 · The Monkey Trap — vertical 1080×1920, 68 s (shot list: ../镜头表.md).
window.FILM_SIZE = [1080, 1920];
window.PUNCH = 0;
window.SCENE_LIBS = ['mt/fj_lib.js', 'mt/mt.js', 'mt/kling.js'];
const _P = 'mt/img/';
window.EXTRA_ASSETS = ['ggm_logo.png'].concat(['m1_walk', 'm2_peer', 'm3_reach', 'm4_pull', 'm5_free', 'h1_fist', 'h2_open', 'p1_pot', 'p3_cut', 'u1_heavy', 'u2_breath', 'u3_stand', 'k1_fist', 'k2_open',
  'pn0', 'pn1', 'pn2', 'pn3', 'pn4', 'pn5', 'pn6', 'pn7', 'st0', 'st1', 'st2', 'st3'].map(k => _P + k + '.png'),
  ['b1_forest', 'b2_macro', 'b3_dusk', 'b4_sunrise', 'b1_forest_blur', 'b3_dusk_blur', 'b4_sunrise_blur'].map(k => _P + k + '.jpg'));
window.EXTRA_ASSETS = window.EXTRA_ASSETS.concat([_P + 'r_hand_fist.png']);
window.FILM_DURATION = 68.0;
window.ERAS = [
  { id: 'a1', dur: 3.1, clip: { dir: 'mt/clips/c1', fps: 30, n: 151, in: 0.4, speed: 1.4 } },   // hook: the macaque notices the pot and goes to it
  { id: 'a2', dur: 3.5, clip: { dir: 'mt/clips/c2', fps: 30, n: 151, in: 1.0 } },   // top view: peanuts inside; the hand slips in
  { id: 'a3', dur: 2.1, clip: { dir: 'mt/clips/c3', fps: 30, n: 151, in: 0.5 } },   // side: hand inside the pot
  { id: 'a4', dur: 2.4, clip: { dir: 'mt/clips/c4', fps: 30, n: 151, in: 0.9, speed: 1.05 } },   // inside the pot: the hand grabs a fistful
  { id: 'a5', dur: 3.8, clip: { dir: 'mt/clips/c5', fps: 30, n: 301, in: 0 } },   // pulls: the pot jerks: Trapped!
  { id: 'a6', dur: 5.2, clip: { dir: 'mt/clips/c5', fps: 30, n: 301, in: 3.8 } },   // pulls, the pot swings, it screeches
  { id: 'a7', dur: 4.5, clip: { dir: 'mt/clips/c3', fps: 30, n: 151, in: 2.6, speed: 0.35 }, clipDraw: (c, im, lt, t) => window.MTK.a7clip(c, im, lt, t) },  // why: x-ray of the fist
  { id: 'a8', dur: 3.3, clip: { dir: 'mt/clips/c6', fps: 30, n: 151, in: 0.14, speed: 1.15 } },   // inside: the fist opens, peanuts fall, the hand slips out
  { id: 'a8b', dur: 1.3, clip: { dir: 'mt/clips/c7', fps: 30, n: 151, in: 0 } },  // free: it looks at its empty hand
  { id: 'a9', dur: 2.8, clip: { dir: 'mt/clips/c7', fps: 30, n: 151, in: 1.3 } },   // dissolve to the man
  { id: 'a10', dur: 5.4 },  // stones with names into the fist
  { id: 'a11', dur: 5.9 },  // heavy mind: frame shrinks, greys
  { id: 'a12', dur: 3.9 },  // deep breath
  { id: 'a13', dur: 4.4 },  // the hand opens: snap back to colour
  { id: 'a14', dur: 6.5 },  // sunrise
  { id: 'a15', dur: 4.9 },  // Release. Rise. Serve.
  { id: 'a16', dur: 5.0 },  // GGM end card
];
