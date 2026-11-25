// Pledg · How Bitcoin-Backed Loans Work — vertical 1080×1920, 168 s, Route A "The Link" (brief: ../creative-brief.md).
window.FILM_SIZE = [1080, 1920];
window.PUNCH = 0;
window.SCENE_LIBS = ['pledg/captions.js', 'pledg/p.js'];
window.FILM_DURATION = 168.0;
// brand fonts (fontsource woff; latin + latin-ext so ₹ and ₿ come from the brand faces)
(() => {
  const LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
  const EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
  const add = (fam, file, w) => {
    window.FONT_FACES.push({ family: fam, url: `lib/fonts/${file}-${w}-latin.woff`, desc: { weight: String(w), unicodeRange: LAT } });
    window.FONT_FACES.push({ family: fam, url: `lib/fonts/${file}-${w}-latin-ext.woff`, desc: { weight: String(w), unicodeRange: EXT } });
  };
  add('SG', 'space-grotesk', 500); add('SG', 'space-grotesk', 700);
  add('IN', 'inter', 500); add('IN', 'inter', 700);
  add('PM', 'ibm-plex-mono', 500); add('PM', 'ibm-plex-mono', 600);
})();
window.ERAS = [
  { id: 'p1', dur: 14.0 },   // hook: coin, SELL struck, three questions, links lock into the Pledg mark
  { id: 'p2', dur: 22.2 },   // LTV: letters → loan-to-value, ₹2L coin, 50% sweep, chain to ₹1L, collateral hex
  { id: 'p3', dur: 13.8 },   // loan card; ₹16,000? struck — not quite
  { id: 'p4', dur: 22.3 },   // HERO: reducing-balance staircase, EMI, interest caps fly into ≈ ₹8,877
  { id: 'p5', dur: 12.4 },   // receipt: interest + fee = ≈ ₹11,237
  { id: 'p6', dur: 29.2 },   // price falls: LTV gauge 50 → 70 margin call → 80 liquidation
  { id: 'p7', dur: 8.0 },    // every EMI lowers the LTV
  { id: 'p8', dur: 18.3 },   // 2-of-3 vault; repaid; the chain unhooks, coin released
  { id: 'p9', dur: 9.0 },    // recap, one per row
  { id: 'p10', dur: 7.5 },   // risk card
  { id: 'p11', dur: 3.1 },   // SELL callback: not your only option
  { id: 'p12', dur: 8.2 },   // end card
];
