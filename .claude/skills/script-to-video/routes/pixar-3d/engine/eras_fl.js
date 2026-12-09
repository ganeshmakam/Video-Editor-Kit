// GGM · Fatty Liver — vertical 1080×1920, 103.2 s, Pixar-style stills animated in code (scenes in fl/fl.js).
window.FILM_SIZE = [1080, 1920];
window.PUNCH = 0;
window.SCENE_LIBS = ['fl/fj_lib.js', 'fl/fl.js'];
const _P = 'fl/img/';
window.EXTRA_ASSETS = ['ggm_logo.png'].concat(
  ['liver_healthy', 'liver_fatty', 'scale', 'junk0', 'junk1', 'junk2', 'junk3', 'junk4', 'good0', 'good1', 'good1b', 'good2', 'good3', 'cellp0', 'cellp1', 'cellp2', 'cellp3'].map(k => _P + k + '.png'),
  ['p_sofa', 'p_meal', 'p_park', 'p_balcony', 'p_inside', 'p_blood'].map(k => _P + k + '.jpg'));
window.FILM_DURATION = 103.2;
const X = d => ({ type: 'crossfade', dur: d });
window.ERAS = [
  { id: 'l1', dur: 5.6 },                         // hook: is your liver storing fat?
  { id: 'l2', dur: 9.4, transition: X(0.6) },     // the liver works hard
  { id: 'l3', dur: 3.2 },                         // when things go wrong
  { id: 'l4', dur: 10.2, transition: X(0.5) },    // more energy than needed; food turns into fat
  { id: 'l5', dur: 5.2, transition: X(0.5) },     // fatty liver
  { id: 'l6', dur: 2.2 },                         // dive in
  { id: 'l7', dur: 4.2, transition: X(0.4) },     // linked to insulin resistance
  { id: 'l8', dur: 4.4 },                         // insulin is the key
  { id: 'l9', dur: 2.4 },                         // the lock won't open
  { id: 'l10', dur: 5.4, transition: X(0.5) },    // glucose keeps pouring out; blood sugar climbs
  { id: 'l11', dur: 5.4 },                        // type 2 diabetes risk
  { id: 'l12', dur: 7.0, transition: X(0.6) },    // good news
  { id: 'l13', dur: 4.2, transition: X(0.5) },    // cut sugary drinks and ultra-processed food
  { id: 'l14', dur: 4.8 },                        // whole foods
  { id: 'l15', dur: 6.0, transition: X(0.5) },    // move every day
  { id: 'l16', dur: 6.2, transition: X(0.5) },    // gradual weight loss
  { id: 'l17', dur: 8.2, transition: X(0.6) },    // the liver recovers
  { id: 'l18', dur: 4.2, transition: X(0.6) },    // closing line
  { id: 'l19', dur: 5.0, transition: X(0.5) },    // GGM end card
];
