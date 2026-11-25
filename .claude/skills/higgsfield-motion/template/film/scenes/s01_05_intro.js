/* s01–s05 · title card → chat sidebar → plugin search → plugin row → the app's own page (0.00–10.71) */
(function () {
  const { E, p, el, clamp, lerp, about, zoom, kf, tw } = FILM, C = CFG.col, S = CFG.shots;
  const T = (id) => S.find((s) => s[0] === id);
  const dirX = FILM.dirBlur(), dirY = FILM.dirBlur(), dirX2 = FILM.dirBlur(), dirY2 = FILM.dirBlur();
  const stills = (n) => `media/stills/${n}.jpg`;

  /* ---------- s01 title: lime square → pink pill → black two-line label → dots fly in → needle zoom through ---------- */
  {
    const [id, t0, t1] = T('s01'), D = t1 - t0; let R = {};
    FILM.scene({
      id, t0, t1,
      zoom: (lt) => zoom(lt, 2.28, D, 1.04, 9, E.in(4)),
      build(root) {
        root.style.background = '#F7F8F3';
        R.bg = el('div', 'position:absolute;inset:-300px', root);
        R.b1 = el('div', 'position:absolute;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,#E2FF3A 0%,rgba(226,255,58,.55) 40%,rgba(226,255,58,0) 70%);filter:blur(30px)', R.bg);
        R.b2 = el('div', 'position:absolute;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,#BFE0B8 0%,rgba(191,224,184,.5) 45%,rgba(191,224,184,0) 72%);filter:blur(40px)', R.bg);
        R.b3 = el('div', 'position:absolute;width:820px;height:820px;border-radius:50%;background:radial-gradient(circle,#5B4BFF 0%,#2546FF 35%,rgba(37,70,255,0) 70%);filter:blur(30px);opacity:0', R.bg);
        R.null = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        R.arrow = el('div', 'position:absolute;left:1640px;top:378px', R.null,
          '<svg width="20" height="350" viewBox="0 0 20 350"><path id="ar" d="M10 2V340 M2 330L10 342L18 330" fill="none" stroke="#111" stroke-width="2.6" stroke-linecap="round"/></svg>');
        R.sq1 = el('div', `position:absolute;left:266px;top:828px;width:34px;height:34px;background:#8BE8E6`, R.null);
        R.sq2 = el('div', `position:absolute;left:238px;top:860px;width:34px;height:34px;background:#F28BB4`, R.null);
        R.box = el('div', 'position:absolute;left:960px;top:539px;overflow:hidden', R.null);
        R.l1 = el('div', 'position:absolute;left:0;right:0;top:0;display:flex;justify-content:center;align-items:center;gap:22px;white-space:nowrap;font:600 82px Inter;letter-spacing:-.025em;color:#fff', R.box);
        R.g1 = FILM.el('img', 'width:96px;height:90px;display:block', R.l1); R.g1.src = 'brand/higgsfield-glyph-white.svg';
        R.w1 = el('span', '', R.l1, CFG.title.line1a); R.w2 = el('span', 'margin-left:30px', R.l1, CFG.title.line1b);
        R.l2 = el('div', 'position:absolute;left:0;right:0;top:0;display:flex;justify-content:center;align-items:center;gap:24px;white-space:nowrap;font:600 82px Inter;letter-spacing:-.025em;color:#fff', R.box);
        R.cl = el('span', 'display:inline-block;font-weight:700', R.l2, '»'); R.in = el('span', '', R.l2, CFG.title.line2a);
        R.cm = FILM.el('img', 'width:84px;height:84px;display:block;margin-left:14px', R.l2); R.cm.src = CFG.chat.markWhite;
        R.cg = el('span', '', R.l2, CFG.title.line2b); R.cr = el('span', 'display:inline-block;font-weight:700', R.l2, '«');
        R.dots = ['#7B3CFF', '#22C55E', '#2563EB', '#F2F2F2', '#16A34A'].map((c, i) => el('div', `position:absolute;left:0;top:0;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;
          background:radial-gradient(circle at 35% 30%,#fff 0%,${c} 35%,${c} 100%);box-shadow:0 6px 18px rgba(0,0,0,.25)`, R.null));
        R.flash = el('div', 'position:absolute;inset:0;background:#fff;opacity:0', root);
      },
      update(lt) {
        R.b1.style.transform = `translate(${1150 + 60 * Math.sin(lt * 1.3)}px,${190 + 40 * Math.cos(lt)}px)`;
        R.b2.style.transform = `translate(${780 + 50 * Math.cos(lt * 1.1)}px,${560 + 30 * Math.sin(lt * .9)}px)`;
        // box: square → pill → label (size, not scale, so the type keeps its weight)
        const qa = E.soft(p(lt, 0, .28)), qb = E.morph2(p(lt, .3, .62)), qc = E.morph2(p(lt, .62, 1.0));
        let w = lerp(70, 250, qa), h = lerp(70, 110, qa);
        w = lerp(w, 640, qb); w = lerp(w, 1056, qc); h = lerp(h, 258, qc);
        R.box.style.width = w + 'px'; R.box.style.height = h + 'px'; R.box.style.marginLeft = -w / 2 + 'px'; R.box.style.marginTop = -h / 2 + 'px';
        const pink = '#E2357D', black = '#000000';
        R.box.style.background = lt < .3 ? C.lime : UI.mix(pink, black, qc);
        R.box.style.borderRadius = lerp(qa < 1 ? 16 : 6, 0, qc) + 'px';
        // line 1 rides the box; in the pill it is 0.62× size, in the label full size and up top
        const s1 = lerp(.6, 1, qc);
        R.l1.style.transform = `translateY(${lerp(h / 2 - 50, 24, qc)}px) scale(${s1})`;
        R.l1.style.opacity = lt < .3 ? 0 : 1;
        R.l1.style.clipPath = `inset(0 ${100 - 100 * E.soft(p(lt, .3, .7))}% 0 0)`;
        R.l2.style.transform = `translateY(${lerp(270, 128, E.soft(p(lt, .74, 1.12)))}px)`;
        R.cl.style.transform = `translateX(${-60 * (1 - E.soft(p(lt, .95, 1.3)))}px)`; R.cr.style.transform = `translateX(${60 * (1 - E.soft(p(lt, .95, 1.3)))}px)`;
        FILM.drawOn(R.arrow.querySelector('path'), E.smooth(p(lt, .55, 1.25)));
        R.sq1.style.transform = `scale(${E.back(1.5)(p(lt, .5, .8))})`; R.sq2.style.transform = `scale(${E.back(1.5)(p(lt, .56, .86))})`;
        // dots orbit in from the top and gather at the label centre
        R.dots.forEach((d, i) => {
          const q = E.smooth(p(lt, 1.8 + i * .05, 2.55)), a0 = -1.4 + i * .55, rad = lerp(560, 70 + 40 * (i % 2), q), ang = a0 + q * (2.2 + .3 * i);
          d.style.transform = `translate(${960 + rad * Math.cos(ang)}px,${lerp(200, 540, q) + rad * .4 * Math.sin(ang)}px) scale(${lerp(.55, 1.15, q)})`;
          d.style.opacity = lt < 1.8 ? 0 : 1;
        });
        // needle zoom INTO the label; the background turns electric blue on the way in
        const z = zoom(lt, 1.2, 2.28, 1, 1.04, E.glide) * zoom(lt, 2.28, D, 1, 9 / 1.04, E.in(4));
        R.null.style.transform = about(960, 540, z);
        const bl = clamp((z - 1.4) / 3) * 18; R.null.style.filter = bl > .3 ? `blur(${bl.toFixed(1)}px)` : 'none';
        R.b3.style.opacity = E.smooth(p(lt, 2.2, 2.6)); R.b3.style.transform = `translate(${760}px,${130}px) scale(${lerp(.6, 1.6, p(lt, 2.2, D))})`;
        R.flash.style.opacity = E.in(3)(p(lt, 2.55, D)) * .9;
      },
    });
    FILM.cue('pop', t0 + .02, 'pop'); FILM.cue('swoosh', t0 + .62, 'whoosh'); FILM.cue('riser', t1, 'riser');
  }

  /* ---------- s02 sidebar: push in, cursor clicks Plugins ---------- */
  {
    const [id, t0, t1] = T('s02'), D = t1 - t0; let R = {};
    const ROW0 = 300, GAP = 66, PLUG = 3;
    FILM.scene({
      id, t0, t1,
      zoom: (lt) => zoom(lt, 0, 1.9, 1.2, 1.75, E.out(2.2)) * zoom(lt, 1.95, D, 1, 1.9, E.in(3)),
      build(root) {
        root.style.background = '#fff';
        R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        const hd = el('div', 'position:absolute;left:470px;top:196px;display:flex;align-items:center;gap:10px;font:600 40px Inter;color:#111;letter-spacing:-.02em', R.cam, CFG.chat.name);
        el('span', 'opacity:.6', hd, UI.icon('chev', 26, '#333'));
        el('div', 'position:absolute;left:1010px;top:204px', R.cam, UI.icon('search', 28, '#555'));
        el('div', 'position:absolute;left:1070px;top:204px', R.cam, UI.icon('bell', 28, '#555'));
        R.hl = el('div', 'position:absolute;left:452px;width:600px;height:58px;border-radius:12px;background:#DFE7F5;opacity:0', R.cam);
        R.dot = el('div', 'position:absolute;left:1020px;width:12px;height:12px;border-radius:6px;background:#2D6BF0;opacity:0', R.cam);
        const ic = ['edit', 'git', 'clock', 'at', 'dots'];
        R.rows = CFG.sidebar.map((s, i) => { const r = el('div', `position:absolute;left:476px;top:${ROW0 + i * GAP}px;display:flex;align-items:center;gap:22px;font:450 31px Inter;color:#222`, R.cam);
          el('span', '', r, UI.icon(ic[i], 28, '#333')); el('span', '', r, s); return r; });
        el('div', 'position:absolute;left:1066px;top:' + (ROW0 + 4) + 'px', R.cam, UI.icon('plusc', 26, '#999'));
        R.cur = UI.cursor(R.cam, true);
      },
      update(lt) {
        const z = zoom(lt, 0, 1.9, 1.2, 1.75, E.out(2.2)) * zoom(lt, 1.95, D, 1, 1.9, E.in(3));
        R.cam.style.transform = about(640, ROW0 + PLUG * GAP + 20, z, lerp(120, 0, E.smooth(p(lt, 0, 1.6))), lerp(-60, 0, E.smooth(p(lt, 0, 1.6))));
        const [cx, cy] = UI.path(lt, [[0, 1180, 760], [.5, 1120, 700], [1.1, 640, ROW0 + PLUG * GAP + 30]]);
        R.cur.set(cx, cy, 0, R.cur.click(lt, 1.2) * .9);
        const on = E.soft(p(lt, 1.22, 1.4));
        R.hl.style.top = ROW0 + PLUG * GAP - 12 + 'px'; R.hl.style.opacity = on;
        R.dot.style.top = ROW0 + PLUG * GAP + 11 + 'px'; R.dot.style.opacity = on;
        const zc = zoom(lt, 1.95, D, 1, 1.9, E.in(3)), bx = clamp((zc - 1.05) * 30, 0, 26); dirX(R.cam, bx, bx * .3);   // blur only on the push into the cut
      },
    });
    FILM.cue('click', t0 + 1.2, 'ui');
  }

  /* ---------- s03 plugin search: page settles in, types the name, result row, click Open plugin ---------- */
  {
    const [id, t0, t1] = T('s03'), D = t1 - t0; let R = {};
    FILM.scene({
      id, t0, t1,
      zoom: (lt) => zoom(lt, 0, .4, .9, 1.45, E.out(3)) * zoom(lt, .4, 1.8, 1, 1.1, E.glide),
      build(root) {
        root.style.background = '#fff';
        R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        el('div', 'position:absolute;left:300px;top:250px;font:600 72px Inter;color:#111;letter-spacing:-.03em', R.cam, CFG.plugins.title);
        el('div', 'position:absolute;left:302px;top:350px;font:400 30px Inter;color:#8A8A8A', R.cam, CFG.plugins.sub);
        const f = el('div', 'position:absolute;left:300px;top:420px;width:1500px;height:84px;border-radius:42px;background:#F4F4F5;box-shadow:0 0 0 1px #E6E6E8 inset', R.cam);
        el('div', 'position:absolute;left:30px;top:27px', f, UI.icon('search', 30, '#666'));
        R.ph = el('div', 'position:absolute;left:80px;top:0;line-height:84px;font:400 30px Inter;color:#9A9A9A', f, CFG.plugins.placeholder);
        R.q = el('div', 'position:absolute;left:80px;top:0;line-height:84px;font:500 32px Inter;color:#111;white-space:pre', f);
        R.caret = el('div', 'position:absolute;top:24px;width:2.5px;height:36px;background:#111', f);
        R.res = el('div', 'position:absolute;left:300px;top:560px;width:1500px;height:120px', R.cam);
        UI.brandTile(92, R.res, 'left:16px;top:14px;border-radius:22px');
        el('div', 'position:absolute;left:136px;top:22px;font:600 34px Inter;color:#111', R.res, CFG.plugins.result);
        el('div', 'position:absolute;left:136px;top:66px;font:400 29px Inter;color:#666', R.res, CFG.plugins.resultSub);
        R.btn = el('div', 'position:absolute;left:760px;top:36px;height:52px;padding:0 22px;border-radius:12px;background:#111;color:#fff;font:500 25px Inter;display:flex;align-items:center;gap:8px', R.res);
        el('span', '', R.btn, CFG.plugins.open); el('span', '', R.btn, UI.icon('chev', 20, '#fff'));
        R.cur = UI.cursor(R.cam, true);
      },
      update(lt) {
        const z = zoom(lt, 0, .4, .9, 1.45, E.out(3)) * zoom(lt, .4, 1.8, 1, 1.1, E.glide);
        R.cam.style.transform = about(760, 560, z) + ` translateX(${-760 * E.in(3)(p(lt, D - .22, D))}px)`;
        dirX(R.cam, clamp(10 * (1 - p(lt, 0, .35))) + 30 * E.in(2)(p(lt, D - .22, D)), 0);
        const s = UI.typed(CFG.plugins.query, lt, .42, 1.02, 11); R.q.textContent = s; R.ph.style.opacity = lt > .35 ? 0 : 1;
        R.caret.style.left = 82 + R.q.offsetWidth + 'px'; R.caret.style.opacity = lt < .35 ? 0 : FILM.caretOn(lt, 1.02, 2.4);
        const qr = E.soft(p(lt, 1.15, 1.6)); R.res.style.opacity = qr; R.res.style.transform = `translateY(${24 * (1 - qr)}px)`;
        R.res.style.filter = qr < 1 ? `blur(${(10 * (1 - qr)).toFixed(1)}px)` : 'none';
        const [cx, cy] = UI.path(lt, [[0, 1300, 1000], [1.3, 1250, 900], [1.75, 1160, 625]]);
        R.cur.set(cx, cy, 0, R.cur.click(lt, 1.8) * .9);
        R.btn.style.background = lt > 1.8 && lt < 1.95 ? '#333' : '#111';
      },
    });
    FILM.cue('type', t0 + .42, 'type'); FILM.cue('click', t0 + 1.8, 'ui'); FILM.cue('whip', t1, 'whoosh');
  }

  /* ---------- s04 plugin row in the app sidebar: slides in, drifts up and back ---------- */
  {
    const [id, t0, t1] = T('s04'), D = t1 - t0; let R = {};
    FILM.scene({
      id, t0, t1,
      build(root) {
        R.desk = el('div', 'position:absolute;inset:0;overflow:hidden', root);
        el('div', `position:absolute;inset:0;background:linear-gradient(126deg,${C.pink1} 0%,${C.pink1} 49.8%,${C.pink3} 50%,#F592B8 100%)`, R.desk);
        R.panel = el('div', `position:absolute;left:760px;top:-200px;width:1400px;height:1600px;background:${C.panel}`, root);
        R.rows = el('div', 'position:absolute;left:0;top:200px;width:1400px;height:1080px', R.panel);
        el('div', 'position:absolute;left:96px;top:14px;width:180px;height:3px;border-radius:2px;background:#3a373c', R.rows);
        el('div', 'position:absolute;left:128px;top:150px', R.rows, UI.icon('git', 124, '#8E8B90', 1.4));
        el('div', 'position:absolute;left:412px;top:140px;font:400 104px Inter;color:#8E8B90;letter-spacing:-.02em;white-space:nowrap', R.rows, 'Code Review');
        UI.brandTile(264, R.rows, 'left:56px;top:410px;border-radius:58px');
        R.name = el('div', 'position:absolute;left:412px;top:470px;font:400 104px Inter;color:#9C999E;letter-spacing:-.02em;white-space:nowrap', R.rows, CFG.brand.name);
      },
      update(lt) {
        const qin = E.out(3)(p(lt, 0, .3)), up = E.smooth(p(lt, .3, D));
        R.panel.style.transform = `translateX(${380 * (1 - qin)}px)`;
        dirX2(R.panel, 26 * (1 - qin), 0);
        R.rows.style.transform = about(560, 540, lerp(1.06, .9, up), 0, lerp(30, -190, up) - 520 * E.in(3)(p(lt, D - .2, D)));
        dirY(R.rows, 0, 34 * E.in(2)(p(lt, D - .2, D)));
        R.name.style.color = UI.mix('#9C999E', '#FFFFFF', E.smooth(p(lt, .45, .8)));
      },
    });
    FILM.cue('whip', t1, 'whoosh');
  }

  /* ---------- s05 the app window on the desktop, scrolling through generations and use cases ---------- */
  {
    const [id, t0, t1] = T('s05'), D = t1 - t0; let R = {};
    const pics = ['woman_smile', 'loc_road', 'kitchen', 'car_sheet', 'aerial_b', 'woman_cu', 'car_front', 'coffee', 'char_sheet', 'props', 'machine', 'loc_kitchen', 'aerial_c', 'car_mid', 'ssd'];
    FILM.scene({
      id, t0, t1,
      build(root) {
        UI.desktop(root);
        R.win = UI.window(root, 170, 70, 1580, 1000, { bg: '#0E0E10', r: 26 });
        const rail = el('div', 'position:absolute;left:0;top:0;bottom:0;width:120px;background:#151517;border-right:1px solid rgba(255,255,255,.06)', R.win);
        ['grid', 'edit', 'clock', 'at', 'gear'].forEach((n, i) => el('div', `position:absolute;left:44px;top:${110 + i * 74}px;opacity:.55`, rail, UI.icon(n, 32, '#ddd')));
        UI.brandTile(46, rail, 'left:37px;top:640px;border-radius:12px');
        R.feed = el('div', 'position:absolute;left:120px;top:0;width:1460px;height:2400px', R.win);
        const top = el('div', 'position:absolute;left:0;right:0;top:46px;display:flex;justify-content:center;align-items:center;gap:10px;font:600 22px Inter;color:#eee', R.feed);
        FILM.el('img', 'width:26px;height:24px', top).src = 'brand/higgsfield-glyph-lime.svg'; el('span', '', top, CFG.brand.name);
        el('div', `position:absolute;left:0;right:0;top:110px;text-align:center;white-space:pre-line;font:800 52px/1.08 Inter;letter-spacing:-.01em;color:${C.lime}`, R.feed, CFG.app.hero);
        const hw = el('div', 'position:absolute;left:640px;top:250px;height:44px;padding:0 20px;border-radius:22px;background:#26262A;color:#ddd;font:500 20px Inter;display:flex;align-items:center;gap:8px', R.feed);
        el('span', '', hw, UI.icon('play', 18, '#fff')); el('span', '', hw, 'How it works');
        pics.slice(0, 4).forEach((n, i) => { const c = el('div', `position:absolute;left:${70 + i * 336}px;top:330px;width:316px;height:390px;border-radius:20px;overflow:hidden;background:#222`, R.feed);
          UI.img(stills(n), 'left:50%;top:50%;height:100%;transform:translate(-50%,-50%)', c);
          el('div', 'position:absolute;left:0;right:0;bottom:0;height:90px;background:linear-gradient(transparent,rgba(0,0,0,.7))', c);
          el('div', 'position:absolute;left:18px;bottom:16px;font:600 20px Inter;color:#fff', c, ['Create Image', 'Create Video', 'Genjutsu', 'Visual Effects'][i]); });
        el('div', 'position:absolute;left:70px;top:780px;font:700 22px Inter;color:#eee;letter-spacing:.04em', R.feed, CFG.app.all);
        pics.slice(4, 9).forEach((n, i) => { const c = el('div', `position:absolute;left:${70 + i * 266}px;top:826px;width:250px;height:250px;border-radius:14px;overflow:hidden;background:#222`, R.feed);
          UI.img(stills(n), 'left:50%;top:50%;height:100%;transform:translate(-50%,-50%)', c); });
        el('div', 'position:absolute;left:70px;top:1140px;font:700 22px Inter;color:#eee;letter-spacing:.04em', R.feed, CFG.app.explore);
        pics.slice(9, 15).forEach((n, i) => { const x = 70 + (i % 3) * 440, y = 1186 + Math.floor(i / 3) * 430;
          const c = el('div', `position:absolute;left:${x}px;top:${y}px;width:420px;height:400px;border-radius:18px;overflow:hidden;background:#fff`, R.feed);
          const im = el('div', 'position:absolute;left:12px;top:12px;right:12px;height:236px;border-radius:12px;overflow:hidden;background:#eee', c);
          UI.img(stills(n), 'left:50%;top:50%;width:100%;transform:translate(-50%,-50%)', im);
          el('div', 'position:absolute;left:18px;top:264px;font:600 21px Inter;color:#111', c, CFG.app.card);
          el('div', 'position:absolute;left:18px;top:296px;font:400 17px Inter;color:#777', c, CFG.app.cardSub);
          const ch = el('div', 'position:absolute;left:18px;top:340px;display:flex;gap:8px', c);
          CFG.prompt.chips.forEach((t, k) => el('div', `height:32px;padding:0 12px;border-radius:9px;font:500 15px/32px Inter;color:#222;background:${k === 0 ? C.lime : '#F0F0F2'}`, ch, t)); });
      },
      update(lt) {
        const qin = E.out(3)(p(lt, 0, .32));
        R.win.style.transform = `translateY(${360 * (1 - qin)}px) scale(${lerp(.96, 1.03, E.glide(p(lt, 0, D)))})`;
        dirY2(R.win, 0, 30 * (1 - qin));
        const sc = kf(lt, [[0, 0], [.55, 0], [1.35, -620, E.smooth], [1.6, -620], [2.4, -1080, E.smooth]]);
        R.feed.style.transform = `translateY(${sc}px)`;
      },
    });
  }
})();
