// GGM · What Happens Inside Your Body When You Walk? — vertical 1080×1920, 68.4 s (shot list: ../镜头表.md).
window.FILM_SIZE = [1080, 1920];
window.PUNCH = 0;
window.SCENE_LIBS = ['wk/walk_meta.js', 'wk/stills.js', 'wk/fj_lib.js', 'wk/rig_walk.js', 'wk/wk.js'];
const _P = 'wk/img/';
window.EXTRA_ASSETS = ['ggm_logo.png'].concat(
  [0, 1, 2, 3, 4, 5, 6, 7].map(i => _P + 'walk_sprite_' + i + '.png'), [0, 1, 2, 3, 4, 5, 6, 7].map(i => _P + 'walk_muscle_' + i + '.png'),
  ['pano_morning', 'pano_evening', 'pano_sunrise', 'med_fibers', 'med_capillary'].map(k => _P + k + '.jpg'), ['chest', 'full', 'xray'].map(k => _P + k + '.png'), ['torso', 'uarm', 'farm', 'thigh', 'shin', 'shoe'].map(k => _P + 'rig_' + k + '.png'));
window.FILM_DURATION = 68.4;
const X = (d) => ({ type: 'crossfade', dur: d });
window.ERAS = [
  { id: 'w1', dur: 3.6, clip: { dir: 'wk/clips/morning', fps: 30, n: 151, in: 0 } },                         // morning walk + hook
  { id: 'w2', dur: 3.7 },                         // scan line: translucent, muscles glow
  { id: 'w3', dur: 3.7, transition: X(0.6) },     // muscles work (morph from park to navy)
  { id: 'w4', dur: 3.7 },                         // energy sparks; Muscles Need Energy
  { id: 'w5', dur: 5.5, transition: X(0.7) },     // dive into fibres; Glucose Powers Movement
  { id: 'w6', dur: 3.8, transition: X(0.7) },     // the cell: contraction moves GLUT4
  { id: 'w7', dur: 4.4 },                         // glucose streams in
  { id: 'w8', dur: 4.6, transition: X(0.8) },     // pull out to the glowing walker
  { id: 'w9', dur: 2.9, transition: X(0.6) },     // benefits row 1
  { id: 'w10', dur: 3.5 },                        // benefits rows 2–3
  { id: 'w11', dur: 3.6, transition: X(0.7), clip: { dir: 'wk/clips/evening', fps: 30, n: 241, in: 0 } },    // evening walk after a meal
  { id: 'w12', dur: 3.5, clip: { dir: 'wk/clips/evening', fps: 30, n: 241, in: 3.6 } },                        // illustrative curve; Small Walks Can Help
  { id: 'w13', dur: 4.0, transition: X(1.0), clip: { dir: 'wk/clips/sunrise', fps: 30, n: 451, in: 0, speed: 0.8876 } },    // sunrise: Start Small
  { id: 'w14', dur: 5.3, clip: { dir: 'wk/clips/sunrise', fps: 30, n: 451, in: 3.55, speed: 0.8876 } },                        // Stay Consistent: the week
  { id: 'w15', dur: 4.1, clip: { dir: 'wk/clips/sunrise', fps: 30, n: 451, in: 8.255, speed: 0.8876 } },                        // closing lines 1–2
  { id: 'w16', dur: 3.5, clip: { dir: 'wk/clips/sunrise', fps: 30, n: 451, in: 11.894, speed: 0.8876 } },                        // closing line 3 + GGM
  { id: 'w17', dur: 5.0, transition: X(0.6) },    // the GGM end card
];
