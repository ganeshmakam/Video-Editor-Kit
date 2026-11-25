/* UI kit shared by the scenes: pink desktop, app chrome, cursors, icons, typing, chat lines.
   Pure functions of t (no clocks); everything is built once in build() and only transformed in update(). */
(function () {
  const { el, clamp, E, p } = FILM, C = CFG.col;
  const UI = window.UI = {};

  const ICONS = {
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z M14 6l4 4" />',
    git: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><path d="M6 7v10 M18 7v4a4 4 0 0 1-4 4H8"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    at: '<circle cx="12" cy="12" r="3.6"/><path d="M15.6 12v1.4a2.6 2.6 0 0 0 5.2 0V12a8.8 8.8 0 1 0-3.4 6.9"/>',
    dots: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z M10 20.5h4"/>',
    plus: '<path d="M12 5v14 M5 12h14"/>',
    plusc: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8 M8 12h8"/>',
    up: '<path d="M12 19V6 M6.5 11.5L12 6l5.5 5.5"/>',
    chev: '<path d="M7 10l5 5 5-5"/>', chevr: '<path d="M10 7l5 5-5 5"/>', chevl: '<path d="M14 7l-5 5 5 5"/>',
    play: '<path d="M9 7l8 5-8 5z" fill="currentColor"/>',
    folder: '<path d="M3 7.5a1.5 1.5 0 0 1 1.5-1.5H9l2 2h8.5A1.5 1.5 0 0 1 21 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/>',
    gauge: '<path d="M4.5 17a8 8 0 1 1 15 0"/><path d="M12 13l3.5-3.5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.5 M12 18v2.5 M3.5 12H6 M18 12h2.5 M6 6l1.8 1.8 M16.2 16.2L18 18 M6 18l1.8-1.8 M16.2 7.8L18 6"/>',
    help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.7 M12 16.8v.2"/>',
    out: '<path d="M14 5h4a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 18 19h-4 M10 16l4-4-4-4 M14 12H4"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    list: '<path d="M5 7h14 M5 12h14 M5 17h14"/>',
    dollar: '<path d="M12 4v16 M16 8.5c0-1.7-1.8-3-4-3s-4 1.3-4 3 1.8 2.5 4 3 4 1.3 4 3-1.8 3-4 3-4-1.3-4-3"/>',
    cursor: '<path d="M6 4l12 7-5.5 1.5L10 18z"/>',
    arrowNE: '<path d="M8 16L16 8 M9.5 8H16v6.5"/>',
    scissors: '<circle cx="6" cy="7" r="2.3"/><circle cx="6" cy="17" r="2.3"/><path d="M8 8.5L19 17 M8 15.5L19 7"/>',
    magnet: '<path d="M6 4v8a6 6 0 0 0 12 0V4 M6 8h3 M15 8h3"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    eye: '<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.5"/>',
    lock: '<rect x="6" y="11" width="12" height="9" rx="1.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
    speaker: '<path d="M5 10h3l4-3.5v11L8 14H5z M15.5 9.5a3.5 3.5 0 0 1 0 5"/>',
  };
  UI.icon = (name, size = 24, color = 'currentColor', sw = 1.7) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="display:block;color:${color}">${ICONS[name]}</svg>`;

  UI.img = (src, css, parent) => { const i = el('img', 'position:absolute;display:block;' + (css || ''), parent); i.src = src; i.draggable = false; return i; };
  UI.brandTile = (size, parent, css = '') => UI.img(CFG.brand.icon, `width:${size}px;height:${size}px;` + css, parent);
  UI.chatMark = (size, parent, white = true, css = '') => UI.img(white ? CFG.chat.markWhite : CFG.chat.mark, `width:${size}px;height:${size}px;` + css, parent);

  // pink macOS-style wallpaper with soft diagonal folds
  UI.desktop = (parent, css = '') => el('div', `position:absolute;inset:-200px;background:
      linear-gradient(118deg, ${C.pink1} 0%, ${C.pink1} 34%, ${C.pink3} 34.2%, ${C.pink2} 58%, ${C.pinkDeep} 58.3%, ${C.pink1} 75%, ${C.pink3} 100%);` + css, parent);
  UI.desktopSoft = (parent, css = '') => el('div', `position:absolute;inset:-200px;background:
      radial-gradient(1200px 700px at 70% 30%, rgba(255,190,215,.55), transparent 60%),
      radial-gradient(900px 900px at 20% 80%, rgba(200,50,110,.55), transparent 60%),
      linear-gradient(135deg, ${C.pink2}, ${C.pink1} 55%, ${C.pink3});` + css, parent);

  UI.window = (parent, x, y, w, h, opts = {}) => {
    const win = el('div', `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${opts.r || 22}px;
      background:${opts.bg || C.panel};overflow:hidden;box-shadow:0 40px 120px rgba(60,0,30,.45),0 0 0 1px rgba(255,255,255,.07) inset;` + (opts.css || ''), parent);
    if (opts.lights) { const l = el('div', 'position:absolute;left:22px;top:20px;display:flex;gap:9px', win);
      ['#FF5F57', '#FEBC2E', '#28C840'].forEach((c) => el('div', `width:14px;height:14px;border-radius:7px;background:${c}`, l)); }
    return win;
  };

  // cursors: macOS-style white arrow (system) that can morph into the glowing blue agent arrow (k: 0 → 1)
  let curN = 0;
  UI.cursor = (parent, dark = false) => {
    const gid = 'ag' + (curN++);
    const c = el('div', 'position:absolute;left:0;top:0;width:0;height:0;z-index:50;will-change:transform', parent);
    c.sys = el('div', 'position:absolute;left:-4px;top:-3px;transform-origin:4px 3px', c,
      `<svg width="34" height="46" viewBox="0 0 17 23"><path d="M1.5 1.5v17.2l4.3-4.1 2.8 6.6 3-1.3-2.8-6.4h6z" fill="${dark ? '#111' : '#fff'}" stroke="${dark ? '#fff' : '#111'}" stroke-width="1.3" stroke-linejoin="round"/></svg>`);
    c.agent = el('div', 'position:absolute;left:-10px;top:-8px;transform-origin:10px 8px;opacity:0', c,
      `<svg width="96" height="96" viewBox="0 0 48 48" style="overflow:visible;filter:drop-shadow(0 0 10px rgba(80,170,255,.95)) drop-shadow(0 0 26px rgba(40,120,255,.7))">
        <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FD3FF"/><stop offset=".45" stop-color="#2F7BFF"/><stop offset="1" stop-color="#1A4FD8"/></linearGradient></defs>
        <path d="M5 4l36 13.5-15.5 5L19 39z" fill="url(#${gid})" stroke="rgba(210,235,255,.85)" stroke-width="1.2" stroke-linejoin="round"/></svg>`);
    c.set = (x, y, k = 0, s = 1, rot = 0) => {
      c.style.transform = `translate(${x}px,${y}px)`;
      const ks = clamp(k);
      c.sys.style.opacity = 1 - E.smooth(clamp(ks * 1.6));
      c.sys.style.transform = `scale(${s * (1 + .5 * ks)}) rotate(${rot}deg)`;
      c.agent.style.opacity = E.smooth(clamp(ks * 1.6 - .4));
      c.agent.style.transform = `scale(${s * (.55 + .45 * E.back(1.4)(ks))}) rotate(${rot - 8 * (1 - ks)}deg)`;
    };
    c.click = (lt, tc) => { const q = Math.sin(Math.PI * clamp((lt - tc) / .16)); return 1 - .14 * q; };   // squash on click
    return c;
  };
  // cursor path: keys [[t,x,y],…] glided
  UI.path = (lt, keys) => { const k = keys.map(([t, x, y]) => [t, [x, y]]); return FILM.kf(lt, k.map((v, i) => i ? [v[0], v[1], E.glide] : v)); };

  // typing with a caret: returns visible string; caret element optional
  UI.typed = (text, lt, t0, t1, seed = 3) => { const T = FILM.cadence(text, t0, t1, seed); return text.slice(0, FILM.typedN(T, lt)); };

  // agent pill: blue gradient capsule with white text (grows from a dot)
  UI.pill = (parent, css = '') => {
    const p0 = el('div', `position:absolute;height:64px;border-radius:32px;background:linear-gradient(180deg,#4C8DFF,#1E5FE8);
      box-shadow:0 0 0 1px rgba(170,210,255,.5) inset,0 10px 40px rgba(30,90,255,.55);overflow:hidden;white-space:nowrap;` + css, parent);
    p0.txt = el('div', 'position:absolute;left:30px;top:0;line-height:64px;font:500 30px Inter;color:#fff;letter-spacing:-.01em', p0);
    return p0;
  };

  // chat beat line: [icon] text, with an optional highlighted tail shown in lime while it types, turning white after
  UI.chatLine = (parent, icon, text, hiFrom = -1) => {
    const w = el('div', 'position:absolute;left:0;top:0;white-space:nowrap;display:flex;align-items:center;transform-origin:0 50%', parent);
    w.ic = el('div', 'flex:none;width:1.25em;height:1.25em;margin-right:.45em;position:relative', w);
    if (icon === 'chat') UI.chatMark(10, w.ic, true, 'width:100%;height:100%;position:absolute;left:0;top:0');
    else UI.brandTile(10, w.ic, 'width:100%;height:100%;position:absolute;left:0;top:0;border-radius:22%');
    const tx = el('span', 'white-space:pre', w);           // one inline run, so the space between the two colours survives
    w.a = el('span', `font-family:Inter;font-weight:500;letter-spacing:-.02em;color:${C.text}`, tx);
    w.b = el('span', `font-family:Inter;font-weight:500;letter-spacing:-.02em;color:${C.lime}`, tx);
    w.full = text; w.hiFrom = hiFrom < 0 ? text.length : hiFrom;
    // n chars visible; chars from hiStart on are lime, fading to white with whiteK (default hiStart: the fixed tail)
    w.show = (n, whiteK = 0, hiStart = w.hiFrom) => {
      const s = text.slice(0, n), h = clamp(hiStart, 0, n);
      w.a.textContent = s.slice(0, h); w.b.textContent = s.slice(h);
      w.b.style.color = mix(C.lime, C.text, whiteK);
    };
    return w;
  };
  const mix = UI.mix = (a, b, k) => {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), q = clamp(k);
    const c = (sh) => Math.round(((pa >> sh) & 255) * (1 - q) + ((pb >> sh) & 255) * q);
    return `rgb(${c(16)},${c(8)},${c(0)})`;
  };

  // live-action caption (mic disc + words; the newest word ghosted until spoken through)
  UI.caption = (parent) => {
    const w = el('div', 'position:absolute;left:0;right:0;top:0;text-align:center', parent);
    w.mic = el('div', `position:absolute;left:50%;top:0;width:42px;height:42px;margin-left:-21px;border-radius:21px;
      background:radial-gradient(circle at 40% 35%,#6FA8FF,#2D63E0);box-shadow:0 0 0 2px rgba(255,255,255,.65),0 4px 14px rgba(0,0,0,.35)`, w,
      '<svg width="42" height="42" viewBox="0 0 30 30"><g fill="#fff"><rect x="9" y="12" width="2" height="6" rx="1"/><rect x="12.5" y="9.5" width="2" height="11" rx="1"/><rect x="16" y="11" width="2" height="8" rx="1"/><rect x="19.5" y="13" width="2" height="4" rx="1"/></g></svg>');
    w.line = el('div', 'position:absolute;left:0;right:0;top:60px;text-align:center;white-space:nowrap;font:500 70px Inter;letter-spacing:-.015em;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.6),0 0 2px rgba(0,0,0,.4)', w);
    return w;
  };
})();
