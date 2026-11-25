/* fx-library.js: shared effects for HyperFrames reels (1080x1920, 30 fps).
 * Load AFTER gsap.min.js. Every function adds its own DOM and tweens to the one paused timeline `tl`
 * the page already has, so any seek draws the right frame. Brand colour comes from the CSS variable
 * --fx-brand (set it on :root to the client colour). Recipes and placement rules: ../recipes/*.md
 *
 *   FX.lowerThird(tl, {...})     FX.overShoulder(tl, {...})   FX.tierList(tl, {...})
 *   FX.stickerFreeze(tl, {...})  FX.gradeWipe(tl, {...})      FX.chatIntro(tl, {...})
 *   FX.whip(tl, {...})  FX.circleWipe(tl, {...})  FX.flash(tl, {...})  FX.lightLeak(tl, {...})  FX.stutter(tl, {...})
 */
(function () {
  const F = 1 / 30;

  const SVG = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    compose: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg>',
    tick: '<svg viewBox="0 0 24 24" fill="none" stroke="#3CCB6E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    spin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="12" cy="12" r="9" opacity=".25"/><path d="M21 12a9 9 0 0 0-9-9"/></svg>'
  };

  const CSS = `
  :root { --fx-brand:#F5E37A; }
  .fx-full { position:absolute; left:0; top:0; width:1080px; height:1920px; display:block; }
  /* lower third */
  .fx-lt { position:absolute; opacity:0; display:flex; align-items:stretch; }
  .fx-lt-bar { display:block; width:10px; border-radius:5px; background:var(--fx-brand); transform-origin:50% 100%; margin-right:14px; }
  .fx-lt-plate { background:rgba(14,14,16,.88); border:1.5px solid rgba(255,255,255,.12); border-radius:16px; padding:16px 30px 18px; box-shadow:0 18px 44px rgba(0,0,0,.5); }
  .fx-lt-mask { overflow:hidden; }
  .fx-lt-name { font-weight:800; font-size:52px; line-height:1.1; letter-spacing:-.03em; color:#fff; white-space:nowrap; width:max-content; }
  .fx-lt-role { margin-top:6px; font-weight:700; font-size:28px; letter-spacing:.14em; text-transform:uppercase; color:#C9C9CF; white-space:nowrap; width:max-content; }
  /* over the shoulder */
  .fx-os-card { position:absolute; opacity:0; padding:22px 28px 26px; border-radius:26px; box-sizing:border-box;
    background:linear-gradient(180deg, rgba(255,255,255,.10), rgba(255,255,255,0) 45%), rgba(18,18,22,.82);
    border:1.5px solid rgba(255,255,255,.2); box-shadow:0 24px 60px rgba(0,0,0,.55); }
  .fx-os-card small { display:block; font-weight:700; font-size:28px; letter-spacing:.12em; color:#B9B9C0; text-transform:uppercase; white-space:nowrap; }
  .fx-os-card b { display:block; margin-top:8px; font-weight:800; font-size:68px; line-height:1; letter-spacing:-.04em; color:#fff; white-space:nowrap; width:max-content; }
  .fx-os-r { text-align:right; } .fx-os-r b { margin-left:auto; color:var(--fx-brand); }
  /* tier list */
  .fx-tl { position:absolute; opacity:0; padding:16px; box-sizing:border-box; border-radius:28px; background:rgba(16,16,19,.92); border:1.5px solid rgba(255,255,255,.12); box-shadow:0 26px 64px rgba(0,0,0,.55); }
  .fx-tl-pill { position:relative; height:52px; margin:0 0 4px 2px; }
  .fx-tl-pill > span { position:absolute; left:0; top:0; height:52px; padding:0 22px 0 14px; border-radius:26px; background:#26262B; color:#fff; font-weight:700; font-size:28px; white-space:nowrap; display:flex; align-items:center; gap:10px; }
  .fx-tl-pill svg { width:28px; height:28px; display:block; }
  .fx-tl-b { opacity:0; }
  .fx-tl-row { display:flex; gap:10px; height:66px; margin-top:8px; }
  .fx-tl-lab { flex:0 0 66px; height:66px; border-radius:14px; color:#111; font-weight:800; font-size:38px; line-height:66px; text-align:center; }
  .fx-tl-items { flex:1; min-width:0; display:flex; gap:8px; align-items:center; padding:0 8px; border-radius:14px; background:#222227; overflow:hidden; }
  .fx-tl-chip { flex:0 0 auto; height:50px; padding:0 18px; border-radius:12px; background:#F6F1E7; color:#17171A; font-weight:800; font-size:28px; line-height:50px; white-space:nowrap; opacity:0; letter-spacing:-.01em; }
  .fx-tl-chip.logo { width:50px; padding:0; background:#fff; display:grid; place-items:center; }
  .fx-tl-chip.logo img { width:34px; height:34px; display:block; }
  /* sticker freeze */
  .fx-sf { position:absolute; inset:0; opacity:0; }
  .fx-sf-grey, .fx-sf-ol { opacity:0; }
  .fx-sf-fig { position:absolute; inset:0; }
  .fx-flash { position:absolute; inset:0; background:#fff; opacity:0; }
  .fx-sf-tag { position:absolute; left:0; width:1080px; display:flex; justify-content:center; }
  .fx-sf-pill { opacity:0; display:flex; flex-direction:column; align-items:center; padding:16px 36px 18px; border-radius:22px; background:rgba(14,14,16,.9); border:1.5px solid rgba(255,255,255,.14); box-shadow:0 18px 44px rgba(0,0,0,.5); }
  .fx-sf-pill b { font-weight:800; font-size:50px; line-height:1.05; letter-spacing:-.03em; color:#fff; white-space:nowrap; }
  .fx-sf-pill span { margin-top:6px; font-weight:700; font-size:28px; letter-spacing:.2em; text-transform:uppercase; color:var(--fx-brand); white-space:nowrap; }
  /* grade wipe */
  .fx-gw-line { position:absolute; left:-3px; top:0; width:6px; height:1920px; background:#fff; opacity:0; box-shadow:0 0 18px 6px rgba(255,255,255,.7), 0 0 70px 24px rgba(255,214,150,.35); }
  .fx-gw-pill { position:absolute; opacity:0; height:54px; padding:0 24px; border-radius:27px; background:rgba(14,14,16,.82); border:1.5px solid rgba(255,255,255,.16); color:#fff; font-weight:800; font-size:28px; letter-spacing:.16em; line-height:54px; white-space:nowrap; }
  /* light leak (blends with the footage: lives on the stage, not in a card host) */
  .fx-ll { position:absolute; inset:0; opacity:0; mix-blend-mode:screen; pointer-events:none; overflow:hidden; }
  .fx-ll i { position:absolute; display:block; }
  .fx-ll .a { left:0; top:260px; width:1100px; height:1300px; background:radial-gradient(closest-side, rgba(255,150,70,.95), rgba(255,90,40,.45) 48%, rgba(255,60,30,0)); }
  .fx-ll .b { left:0; top:950px; width:900px; height:900px; background:radial-gradient(closest-side, rgba(255,80,120,.75), rgba(255,80,120,0)); }
  .fx-ll .w { left:0; top:0; width:1080px; height:1920px; opacity:0; background:linear-gradient(115deg, rgba(255,190,120,0) 10%, rgba(255,190,120,.4) 50%, rgba(255,190,120,0) 90%); }
  /* circle wipe */
  .fx-cw { position:absolute; inset:0; opacity:0; }
  .fx-cw-img { --r:0px; -webkit-mask-image:radial-gradient(circle at var(--cx) var(--cy), transparent var(--r), #000 calc(var(--r) + 2px));
    mask-image:radial-gradient(circle at var(--cx) var(--cy), transparent var(--r), #000 calc(var(--r) + 2px)); }
  .fx-cw-ring { position:absolute; width:2600px; height:2600px; border-radius:50%; border:14px solid var(--fx-brand); box-sizing:border-box; opacity:0; }
  .fx-st { opacity:0; }
  /* chat intro */
  .fx-ci { position:absolute; inset:0; opacity:0; background:#0E0E10; overflow:hidden; color:#fff; }
  .fx-ci svg { width:100%; height:100%; display:block; }
  .fx-ci-top i { position:absolute; top:96px; width:60px; height:60px; color:#E8E8EC; }
  .fx-ci-top .m { left:48px; } .fx-ci-top .c { right:48px; }
  .fx-ci-box { position:absolute; left:32px; right:32px; top:960px; height:310px; border-radius:40px; background:#1C1C20; border:1.5px solid rgba(255,255,255,.1); }
  .fx-ci-att { position:absolute; left:28px; top:24px; width:104px; height:184px; }
  .fx-ci-att img { width:104px; height:184px; object-fit:cover; border-radius:16px; display:block; }
  .fx-ci-att u { position:absolute; right:-12px; top:-12px; width:38px; height:38px; box-sizing:border-box; border-radius:50%; background:#3A3A40; padding:10px; color:#fff; }
  .fx-ci-plus { position:absolute; left:28px; top:234px; width:46px; height:46px; color:#B8B8C0; }
  .fx-ci-txt { position:absolute; left:96px; right:200px; top:226px; height:62px; font-size:40px; line-height:62px; font-weight:600; white-space:nowrap; overflow:hidden; }
  .fx-ci-ph { color:#74747C; }
  .fx-ci-caret { display:inline-block; width:3px; height:44px; margin-left:3px; vertical-align:-8px; background:var(--fx-brand); }
  .fx-ci-mic { position:absolute; right:114px; top:232px; width:50px; height:50px; color:#B8B8C0; }
  .fx-ci-send { position:absolute; right:22px; top:220px; width:74px; height:74px; box-sizing:border-box; border-radius:50%; background:var(--fx-brand); padding:18px; }
  .fx-ci-pop { position:absolute; left:32px; right:32px; top:812px; height:126px; box-sizing:border-box; border-radius:26px; background:#232328; border:1.5px solid rgba(255,255,255,.12); opacity:0; padding:18px 30px; }
  .fx-ci-pop b { display:block; font-size:36px; line-height:1.15; font-weight:800; color:var(--fx-brand); white-space:nowrap; }
  .fx-ci-pop span { display:block; width:max-content; margin-top:4px; font-size:30px; color:#A8A8B0; white-space:nowrap; }
  .fx-ci-kb { position:absolute; left:0; right:0; top:1330px; bottom:0; background:#17171A; padding-top:26px; }
  .fx-ci-kb .row { display:flex; justify-content:center; gap:12px; margin-bottom:16px; }
  .fx-ci-kb .k { width:92px; height:118px; border-radius:14px; background:#2C2C31; color:#fff; font-size:44px; line-height:118px; text-align:center; }
  .fx-ci-kb .k.w { width:150px; font-size:28px; } .fx-ci-kb .k.sp { width:480px; }
  .fx-ci-sent { position:absolute; left:800px; top:220px; width:240px; opacity:0; transform-origin:0 0; }
  .fx-ci-sent img { width:240px; height:426px; border-radius:24px; object-fit:cover; display:block; }
  .fx-ci-pill { position:absolute; right:0; top:440px; height:54px; padding:0 22px; border-radius:27px; background:var(--fx-brand); color:#111; font-weight:800; font-size:28px; line-height:54px; white-space:nowrap; opacity:0; }
  .fx-ci-status { position:absolute; left:48px; top:740px; display:flex; align-items:center; gap:14px; color:#9A9AA2; font-size:30px; font-weight:600; opacity:0; white-space:nowrap; }
  .fx-ci-status i { width:34px; height:34px; color:var(--fx-brand); display:block; }
  .fx-ci-tile { position:absolute; left:315px; top:830px; width:450px; height:800px; border-radius:28px; overflow:hidden; opacity:0;
    background:#111 radial-gradient(circle, rgba(255,255,255,.18) 2px, transparent 2.6px) 0 0 / 18px 18px; border:1.5px solid rgba(255,255,255,.12); }
  .fx-ci-tile img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; --r:0px;
    -webkit-mask-image:radial-gradient(circle, #000 var(--r), transparent calc(var(--r) + 1px)); -webkit-mask-size:18px 18px;
    mask-image:radial-gradient(circle, #000 var(--r), transparent calc(var(--r) + 1px)); mask-size:18px 18px; }
  `;

  function css() {
    if (document.getElementById('fx-css')) return;
    const s = document.createElement('style'); s.id = 'fx-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function $(x) { return typeof x === 'string' ? document.querySelector(x) : x; }
  function el(tag, cls, parent, html) {
    const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e); return e;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // fromTo that never paints its start values before its own time (safe for any seek order)
  function ft(tl, target, from, to, at) { return tl.fromTo(target, from, Object.assign({ immediateRender: false }, to), at); }
  // shrink a nowrap node's font until it is no wider than maxW (text must fit its container)
  function fit(node, maxW, minPx) {
    let px = parseFloat(getComputedStyle(node).fontSize);
    while (node.getBoundingClientRect().width > maxW && px > minPx) { px -= 2; node.style.fontSize = px + 'px'; }
    return px;
  }

  /* 1. LOWER THIRD: name + role plate that wipes in under the chin. */
  function lowerThird(tl, o) {
    css();
    const host = $(o.host), t = o.t, dur = o.dur || 3, x = o.x == null ? 120 : o.x;
    const w = el('div', 'fx-lt', host); w.style.left = x + 'px'; w.style.top = o.y + 'px';
    const bar = el('i', 'fx-lt-bar', w);
    const plate = el('div', 'fx-lt-plate', w);
    const nm = el('div', 'fx-lt-name', el('div', 'fx-lt-mask', plate), esc(o.name));
    const rl = el('div', 'fx-lt-role', plate, esc(o.role));
    const maxW = (o.right || 960) - x - 24 - 60;
    fit(nm, maxW, 34); fit(rl, maxW, 28);
    tl.set(bar, { scaleY: 0 }, t); tl.set(plate, { clipPath: 'inset(0% 100% 0% 0%)' }, t);   // start states first: no 2-frame flash
    tl.set(nm, { yPercent: 110 }, t); tl.set(rl, { opacity: 0 }, t);
    tl.set(w, { opacity: 1 }, t);
    ft(tl, bar, { scaleY: 0 }, { scaleY: 1, duration: 0.22, ease: 'power3.out' }, t);
    ft(tl, plate, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.38, ease: 'power3.out' }, t + 0.08);
    ft(tl, nm, { yPercent: 110 }, { yPercent: 0, duration: 0.4, ease: 'power3.out' }, t + 0.16);
    ft(tl, rl, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, t + 0.34);
    const te = t + dur - 0.32;
    ft(tl, plate, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.26, ease: 'power2.in' }, te);
    ft(tl, bar, { scaleY: 1 }, { scaleY: 0, duration: 0.18, ease: 'power2.in' }, te + 0.12);
    tl.set(w, { opacity: 0 }, t + dur);
    return w;
  }

  /* 2. OVER THE SHOULDER: camera pushes over one shoulder to a BEFORE card behind the speaker, swings to the
   *    other shoulder for AFTER, settles. Cards live in #behind (inside #video-zoom), so they move with the shot. */
  function overShoulder(tl, o) {
    css();
    const t = o.t, D = o.dur || 2.8, k = D / 2.8;
    const zoom = $(o.zoom || '#video-zoom'), behind = $(o.behind || '#behind'), matte = $(o.matte || '#fg-matte');
    const s = o.scale || 1.3, max = 540 * (s - 1), tx = Math.min(o.shift == null ? max : o.shift, max), s2 = 1 + (s - 1) * 0.4;
    const card = function (c, side) {
      const d = el('div', 'fx-os-card fx-os-' + side, behind);
      d.style.left = c.x + 'px'; d.style.top = c.y + 'px'; d.style.width = (c.w || 300) + 'px';
      el('small', null, d, esc(c.label)); const b = el('b', null, d, esc(c.value));
      fit(b, (c.w || 300) - 56, 34); return d;
    };
    const L = card(o.left, 'l'), R = card(o.right, 'r');
    const f = function (n) { return t + n * F * k; };   // frame n of the 84-frame original
    const mv = function (a, b, n0, n1, ease) { ft(tl, zoom, a, Object.assign({ duration: (n1 - n0) * F * k, ease: ease || 'power2.inOut' }, b), f(n0)); };
    if (matte) { tl.set(matte, { opacity: 1 }, t); tl.set(matte, { opacity: 0 }, t + D); }
    mv({ scale: 1, x: 0 }, { scale: s, x: tx }, 5, 20);
    mv({ scale: s, x: tx }, { scale: s * 1.01, x: tx - 6 }, 20, 27, 'sine.inOut');
    mv({ scale: s * 1.01, x: tx - 6 }, { scale: s2, x: 0 }, 27, 36);
    mv({ scale: s2, x: 0 }, { scale: s, x: -tx }, 36, 46);
    mv({ scale: s, x: -tx }, { scale: s * 1.01, x: -tx + 6 }, 46, 55, 'sine.inOut');
    mv({ scale: s * 1.01, x: -tx + 6 }, { scale: 1, x: 0 }, 55, 70);
    if (o.blur !== false) {   // motion blur that peaks mid-move and is gone on every hold (uses the reel's one animated blur)
      [[5, 20, 4], [27, 36, 5], [36, 46, 5], [55, 70, 3]].forEach(function (m) {
        const h = (m[1] - m[0]) / 2;
        ft(tl, zoom, { filter: 'blur(0px)' }, { filter: 'blur(' + m[2] + 'px)', duration: h * F * k, ease: 'power1.in' }, f(m[0]));
        ft(tl, zoom, { filter: 'blur(' + m[2] + 'px)' }, { filter: 'blur(0px)', duration: h * F * k, ease: 'power1.out' }, f(m[0] + h));
      });
    }
    ft(tl, L, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3 * k, ease: 'back.out(1.8)' }, f(10));
    ft(tl, R, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3 * k, ease: 'back.out(1.8)' }, f(40));
    // the BEFORE card leaves while the camera holds on the other shoulder (it would sit half off the frame edge),
    // and comes back for the settle so both numbers read side by side
    ft(tl, L, { opacity: 1 }, { opacity: 0, duration: 6 * F * k, ease: 'power1.in' }, f(30));
    ft(tl, L, { opacity: 0 }, { opacity: 1, duration: 8 * F * k, ease: 'power1.out' }, f(58));
    ft(tl, [L, R], { opacity: 1 }, { opacity: 0, duration: 10 * F * k, ease: 'power1.in' }, f(72));
    return { left: L, right: R };
  }

  /* 3. TIER LIST: S-D rows fill one item at a time; status pill flips Ranking... -> Ranked. */
  function tierList(tl, o) {
    css();
    const host = $(o.host), t = o.t, step = o.step || 4 * F;
    const COL = Object.assign({ S: '#E5412D', A: '#F28C28', B: '#F5C84B', C: '#3CB371', D: '#3D8BFD' }, o.colors || {});
    const p = el('div', 'fx-tl', host);
    p.style.left = (o.x == null ? 120 : o.x) + 'px'; p.style.top = o.y + 'px'; p.style.width = (o.w || 840) + 'px';
    const pill = el('div', 'fx-tl-pill', p);
    const a = el('span', 'fx-tl-a', pill, '<i>' + SVG.spin + '</i>Ranking ' + esc(o.topic) + '...');
    const b = el('span', 'fx-tl-b', pill, '<i>' + SVG.tick + '</i>Ranked');
    const spinner = a.querySelector('i');
    const items = [];
    (o.tiers || ['S', 'A', 'B', 'C', 'D']).forEach(function (k) {
      const row = el('div', 'fx-tl-row', p);
      const lab = el('b', 'fx-tl-lab', row, esc(k)); lab.style.background = COL[k] || '#888';
      const box = el('div', 'fx-tl-items', row);
      (o.rows[k] || []).forEach(function (it) {
        const name = typeof it === 'string' ? it : it.name, logo = (o.logos || {})[name];
        const chip = el('div', logo ? 'fx-tl-chip logo' : 'fx-tl-chip', box, logo ? '<img src="' + logo + '" alt="">' : esc(name));
        items.push({ chip: chip, at: typeof it === 'string' ? null : it.at });
      });
      // a full row shrinks its chips until everything fits inside the row
      let px = 28, pad = 18;
      while (box.scrollWidth > box.clientWidth + 1 && px > 20) {
        px -= 2; pad = Math.max(10, pad - 2);
        box.querySelectorAll('.fx-tl-chip:not(.logo)').forEach(function (c) { c.style.fontSize = px + 'px'; c.style.padding = '0 ' + pad + 'px'; });
      }
    });
    ft(tl, p, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 8 * F, ease: 'power2.out' }, t);
    let last = t;
    items.forEach(function (it, j) {
      const at = it.at != null ? it.at : t + 10 * F + j * step; last = Math.max(last, at);
      ft(tl, it.chip, { opacity: 0, y: -36, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'back.out(2.4)' }, at);
    });
    const done = last + 0.28 + 0.12, end = Math.max(t + (o.dur || 3), done + 0.9);
    ft(tl, spinner, { rotation: 0 }, { rotation: 360 * Math.ceil((done - t) / 0.7), duration: done - t, ease: 'none' }, t);
    ft(tl, a, { opacity: 1 }, { opacity: 0, duration: 0.12 }, done);           // a clean crossfade, never two labels at full
    ft(tl, b, { opacity: 0 }, { opacity: 1, duration: 0.12 }, done + 0.06);
    ft(tl, p, { opacity: 1, y: 0 }, { opacity: 0, y: 30, duration: 10 * F, ease: 'power2.in' }, end - 10 * F);
    return { panel: p, done: done, end: end };
  }

  /* 4. STICKER FREEZE: flash, picture freezes, background greys, white sticker outline + name tag, release.
   *    Needs four stills from scripts/fx_prep.py freeze (frame, grey, person, outline). The voice keeps playing. */
  function stickerFreeze(tl, o) {
    css();
    const host = $(o.host), t = o.t, H = o.hold || 1.5, P = o.prefix || 'img/fx-freeze';
    const w = el('div', 'fx-sf', host);
    el('img', 'fx-full', w).src = P + '-frame.jpg';
    const grey = el('img', 'fx-full fx-sf-grey', w); grey.src = P + '-grey.jpg';
    const fig = el('div', 'fx-sf-fig', w); fig.style.transformOrigin = o.origin || '50% 55%';
    const ol = el('img', 'fx-full fx-sf-ol', fig); ol.src = P + '-outline.png';
    el('img', 'fx-full', fig).src = P + '-person.png';
    const tag = el('div', 'fx-sf-tag', w); tag.style.top = o.tagY + 'px';
    const pill = el('div', 'fx-sf-pill', tag, '<b>' + esc(o.name) + '</b>' + (o.role ? '<span>' + esc(o.role) + '</span>' : ''));
    fit(pill.querySelector('b'), 760, 30);
    const flash = el('div', 'fx-flash', w);
    tl.set(w, { opacity: 1 }, t);
    ft(tl, flash, { opacity: 0.8 }, { opacity: 0, duration: 6 * F, ease: 'power1.out' }, t);
    ft(tl, grey, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t);
    ft(tl, ol, { opacity: 0 }, { opacity: 1, duration: 0.15 }, t + 0.03);
    ft(tl, fig, { scale: 1 }, { scale: 1.04, duration: 0.4, ease: 'back.out(2)' }, t);
    ft(tl, pill, { opacity: 0, scale: 0.7, y: 16 }, { opacity: 1, scale: 1, y: 0, duration: 0.32, ease: 'back.out(2)' }, t + 0.2);
    const r = t + H;
    ft(tl, [ol, pill], { opacity: 1 }, { opacity: 0, duration: 0.24 }, r);
    ft(tl, grey, { opacity: 1 }, { opacity: 0, duration: 0.3 }, r);
    ft(tl, fig, { scale: 1.04 }, { scale: 1, duration: 0.33, ease: 'power2.inOut' }, r);
    tl.set(w, { opacity: 0 }, r + 0.34);
    return w;
  }

  /* 5. GRADE WIPE: a line of light wipes the flat look off a graded shot. `flat` is a muted clip video of the
   *    same frames (scripts/fx_prep.py flat) placed over the graded footage. */
  function gradeWipe(tl, o) {
    css();
    const host = $(o.host), flat = $(o.flat), t = o.t, d = o.wipe || 20 * F, y = o.y || 240;
    const line = el('div', 'fx-gw-line', host);
    const bL = el('div', 'fx-gw-pill', host, esc(o.before || 'BEFORE')); bL.style.right = '120px'; bL.style.top = y + 'px';
    const aL = el('div', 'fx-gw-pill', host, esc(o.after || 'AFTER')); aL.style.left = '120px'; aL.style.top = y + 'px';
    ft(tl, flat, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 100%)', duration: d, ease: 'power2.inOut' }, t);
    ft(tl, line, { x: 0, opacity: 1 }, { x: 1086, duration: d, ease: 'power2.inOut' }, t);
    tl.set(line, { opacity: 0 }, t + d);
    tl.set(bL, { opacity: 1 }, o.from == null ? t - 0.8 : o.from);
    ft(tl, bL, { opacity: 1 }, { opacity: 0, duration: 0.12 }, t + d * 0.68);
    ft(tl, aL, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.2, ease: 'power2.out' }, t + d * 0.42);
    const end = o.end || t + d + 1.5;
    ft(tl, aL, { opacity: 1 }, { opacity: 0, duration: 0.25 }, end - 0.25);
    return { line: line };
  }

  /* 6. CHAT INTRO: a generic dark chat app types a command, sends it, and a dot tile resolves into the first
   *    frame of what follows, then grows to full screen and hard-cuts. No real app's look or logo. */
  function chatIntro(tl, o) {
    css();
    const host = $(o.host), t = o.t || 0, D = o.dur || 2.6, k = D / 2.6, cmd = o.command;
    const root = el('div', 'fx-ci', host);
    root.innerHTML =
      '<div class="fx-ci-top"><i class="m">' + SVG.menu + '</i><i class="c">' + SVG.compose + '</i></div>' +
      '<div class="fx-ci-sent"><img src="' + o.thumb + '" alt=""><span class="fx-ci-pill">' + esc(cmd) + '</span></div>' +
      '<div class="fx-ci-status"><i>' + SVG.star + '</i><span>Editing with ' + esc(cmd) + '...</span></div>' +
      '<div class="fx-ci-pop"><b>' + esc(cmd) + '</b><span>' + esc(o.desc) + '</span></div>' +
      '<div class="fx-ci-box"><div class="fx-ci-att"><img src="' + o.thumb + '" alt=""><u>' + SVG.x + '</u></div>' +
      '<i class="fx-ci-plus">' + SVG.plus + '</i><div class="fx-ci-txt"><span class="fx-ci-ph">Reply...</span><span class="fx-ci-ty"></span><span class="fx-ci-caret"></span></div>' +
      '<i class="fx-ci-mic">' + SVG.mic + '</i><i class="fx-ci-send">' + SVG.send + '</i></div>' +
      '<div class="fx-ci-kb"></div>' +
      '<div class="fx-ci-tile"><img src="' + o.first + '" alt=""></div>';
    const q = function (s) { return root.querySelector(s); };
    const kb = q('.fx-ci-kb'), keys = {};
    ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach(function (r, i) {
      const row = el('div', 'row', kb);
      if (i === 2) el('div', 'k w', row, 'shift');
      r.split('').forEach(function (c) { keys[c] = el('div', 'k', row, c); });
      if (i === 2) el('div', 'k w', row, 'del');
    });
    const r4 = el('div', 'row', kb); el('div', 'k w', r4, '123'); keys[' '] = el('div', 'k sp', r4, ''); el('div', 'k w', r4, 'return');
    fit(q('.fx-ci-pop span'), 950, 28);
    const ty = q('.fx-ci-ty'), ph = q('.fx-ci-ph'), caret = q('.fx-ci-caret');
    const t0 = t + 0.25 * k, t1 = t + 1.25 * k, ts = t + 1.35 * k, n = cmd.length;
    const charT = function (i) { return n < 2 ? t0 : t0 + i * (t1 - t0) / (n - 1); };
    // one clock drives the typed text and caret, so a seek to any frame shows the right characters
    const clock = { v: 0 };
    const paint = function () {
      const now = t + clock.v; let c = 0;
      if (now >= t0 && now < ts) { for (let i = 0; i < n; i++) if (now >= charT(i)) c = i + 1; }
      ty.textContent = cmd.slice(0, c);
      ph.style.display = (c === 0) ? '' : 'none';
      caret.style.opacity = (now >= ts || Math.floor(clock.v / 0.27) % 2) ? 0 : 1;
    };
    ft(tl, clock, { v: 0 }, { v: D, duration: D, ease: 'none', onUpdate: paint }, t);
    tl.set(root, { opacity: 1 }, t);
    ft(tl, q('.fx-ci-pop'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' }, t0);
    ft(tl, q('.fx-ci-pop'), { opacity: 1 }, { opacity: 0, duration: 0.1 }, ts);
    for (let i = 0; i < n; i++) {
      const key = keys[cmd[i].toLowerCase()];
      if (key) ft(tl, key, { backgroundColor: o.brandHex || '#F5E37A', color: '#111' }, { backgroundColor: '#2C2C31', color: '#fff', duration: 0.16, ease: 'power1.out' }, charT(i));
    }
    const send = q('.fx-ci-send');
    ft(tl, send, { scale: 1 }, { scale: 0.84, duration: 0.06 }, ts);
    ft(tl, send, { scale: 0.84 }, { scale: 1, duration: 0.14, ease: 'back.out(2)' }, ts + 0.06);
    tl.set(q('.fx-ci-att'), { opacity: 0 }, ts);
    // the attached thumbnail (60,984 at 104 px wide) flies up to the sent bubble (800,220 at 240 px wide)
    ft(tl, q('.fx-ci-sent'), { opacity: 1, x: -740, y: 764, scale: 104 / 240 }, { x: 0, y: 0, scale: 1, duration: 0.38 * k, ease: 'power3.inOut' }, ts);
    ft(tl, q('.fx-ci-pill'), { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.2, ease: 'back.out(2)' }, ts + 0.3 * k);
    ft(tl, q('.fx-ci-status'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.18 }, ts + 0.25 * k);
    ft(tl, q('.fx-ci-status i'), { rotation: 0 }, { rotation: 540, duration: D - 1.6 * k, ease: 'none' }, ts + 0.25 * k);
    const tile = q('.fx-ci-tile'), tileImg = q('.fx-ci-tile img');
    ft(tl, tile, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out' }, t + 1.6 * k);
    ft(tl, tileImg, { '--r': '0px' }, { '--r': '14px', duration: 0.6 * k, ease: 'power2.in' }, t + 1.68 * k);
    ft(tl, tile, { left: 315, top: 830, width: 450, height: 800, borderRadius: 28 },
      { left: 0, top: 0, width: 1080, height: 1920, borderRadius: 0, duration: 0.3 * k, ease: 'power3.inOut' }, t + 2.28 * k);
    tl.set(root, { opacity: 0 }, t + D);   // hard cut into the effect
    return root;
  }

  /* 7. TRANSITIONS for a source cut at time o.t (all optional, one or two per reel). */
  function whip(tl, o) {   // fast horizontal blur swipe through the cut; uses the reel's one animated blur
    const z = $(o.zoom || '#video-zoom'), T = o.t, dir = o.dir || 1, s = 1.45, x = 240 * dir;   // x <= 540*(s-1): no black edge
    ft(tl, z, { x: 0, scale: 1, filter: 'blur(0px)' }, { x: -x, scale: s, filter: 'blur(16px)', duration: 0.12, ease: 'power2.in' }, T - 0.12);
    ft(tl, z, { x: x, scale: s, filter: 'blur(16px)' }, { x: 0, scale: 1, filter: 'blur(0px)', duration: 0.16, ease: 'power2.out' }, T);
  }
  function flash(tl, o) {   // white flash, 4 frames
    css(); const f = el('div', 'fx-flash', $(o.host));
    ft(tl, f, { opacity: o.peak || 0.85 }, { opacity: 0, duration: 4 * F, ease: 'power1.out' }, o.t);
    return f;
  }
  function circleWipe(tl, o) {   // a still of the outgoing shot; a circle opens in it to reveal the new shot
    css();
    const host = $(o.host), T = o.t, d = o.dur || 0.4, cx = o.cx || 540, cy = o.cy || 800, R = 1400;
    const w = el('div', 'fx-cw', host);
    const img = el('img', 'fx-full fx-cw-img', w); img.src = o.still;
    img.style.setProperty('--cx', cx + 'px'); img.style.setProperty('--cy', cy + 'px');
    const ring = el('i', 'fx-cw-ring', w); ring.style.left = (cx - 1300) + 'px'; ring.style.top = (cy - 1300) + 'px';
    tl.set(w, { opacity: 1 }, T);
    ft(tl, img, { '--r': '0px' }, { '--r': R + 'px', duration: d, ease: 'power2.inOut' }, T);
    ft(tl, ring, { scale: 0, opacity: 1 }, { scale: R / 1300, duration: d, ease: 'power2.inOut' }, T);
    ft(tl, ring, { opacity: 1 }, { opacity: 0, duration: 0.1 }, T + d - 0.1);
    tl.set(w, { opacity: 0 }, T + d);
    return w;
  }
  function lightLeak(tl, o) {   // warm leak sweeping across; screen-blended, so it sits on the stage itself
    css();
    const w = el('div', 'fx-ll', $(o.stage || '#stage')); w.style.zIndex = o.z || 8;
    const a = el('i', 'a', w), b = el('i', 'b', w), wash = el('i', 'w', w), t = o.t, d = o.dur || 0.8;
    tl.set(w, { opacity: 1 }, t);
    ft(tl, a, { x: -1000 }, { x: 1200, duration: d, ease: 'sine.inOut' }, t);
    ft(tl, b, { x: -1100, y: 200 }, { x: 1100, y: -120, duration: d * 1.1, ease: 'sine.inOut' }, t);
    ft(tl, wash, { opacity: 0 }, { opacity: 1, duration: d / 2, ease: 'sine.in' }, t);
    ft(tl, wash, { opacity: 1 }, { opacity: 0, duration: d / 2, ease: 'sine.out' }, t + d / 2);
    tl.set(w, { opacity: 0 }, t + d * 1.1);
    return w;
  }
  function stutter(tl, o) {   // the picture steps back and forth over 2-3 stills on a beat; the voice runs on
    css();
    const host = $(o.host), t = o.t, step = o.step || 2 * F, pat = o.pattern || [0, 1, 0, 2, 0, 1];
    const imgs = o.stills.map(function (s) { const i = el('img', 'fx-full fx-st', host); i.src = s; return i; });
    pat.forEach(function (p, j) {
      const at = t + j * step;
      imgs.forEach(function (im, q) { tl.set(im, { opacity: q === p ? 1 : 0 }, at); });
      ft(tl, imgs[p], { scale: 1.03 }, { scale: 1, duration: step, ease: 'power1.out' }, at);
    });
    imgs.forEach(function (im) { tl.set(im, { opacity: 0 }, t + pat.length * step); });
    return imgs;
  }

  window.FX = { lowerThird: lowerThird, overShoulder: overShoulder, tierList: tierList, stickerFreeze: stickerFreeze,
    gradeWipe: gradeWipe, chatIntro: chatIntro, whip: whip, flash: flash, circleWipe: circleWipe, lightLeak: lightLeak,
    stutter: stutter, fit: fit, F: F };
})();
