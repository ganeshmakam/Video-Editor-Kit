/* s10–s17 · the typed prompt → send → the agent cursor takes over → Finder → editor bin → timeline (18.17–39.21) */
(function () {
  const { E, p, el, clamp, lerp, about, zoom, kf } = FILM, C = CFG.col, S = CFG.shots;
  const T = (id) => S.find((s) => s[0] === id);
  const stills = (n) => `media/stills/${n}.jpg`;
  const bA = FILM.dirBlur(), bB = FILM.dirBlur(), bC = FILM.dirBlur(), bD = FILM.dirBlur(), bE = FILM.dirBlur(), bF = FILM.dirBlur();
  const CHIP_IC = ['dollar', 'dollar', 'cursor'];
  const chipRow = (parent, x, y, s = 1) => {
    const r = el('div', `position:absolute;left:${x}px;top:${y}px;display:flex;gap:${12 * s}px`, parent);
    CFG.prompt.chips.forEach((t, k) => { const c = el('div', `height:${46 * s}px;padding:0 ${16 * s}px;border-radius:${12 * s}px;background:#2A282D;display:flex;align-items:center;gap:${8 * s}px;font:500 ${22 * s}px Inter;color:#E8E6EA;box-shadow:0 0 0 1px rgba(255,255,255,.07) inset`, r);
      if (k === 0) el('span', `width:${26 * s}px;height:${26 * s}px;border-radius:${6 * s}px;background:${C.lime};display:inline-block`, c);
      else el('span', '', c, UI.icon(CHIP_IC[k], 22 * s, '#bbb'));
      el('span', '', c, t); });
    return r;
  };

  /* ---------- s10 the prompt types into the dark chat on the desktop ---------- */
  {
    const [id, t0, t1] = T('s10'), D = t1 - t0; let R = {};
    FILM.scene({
      id, t0, t1,
      zoom: (lt) => zoom(lt, 0, D, 1.45, 1.8, E.glide),
      build(root) {
        UI.desktop(root);
        R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        R.win = el('div', 'position:absolute;left:-260px;top:-420px;width:2700px;height:1180px;border-radius:44px;background:#151317;box-shadow:0 40px 120px rgba(60,0,30,.5)', R.cam);
        R.cards = el('div', 'position:absolute;left:0;top:0', R.win);
        ['coffee', 'aerial_a', 'props', 'woman_smile', 'car_front'].forEach((n, i) => {
          const x = 330 + i * 640, c = el('div', `position:absolute;left:${x}px;top:280px;width:600px;height:520px`, R.cards);
          const im = el('div', 'position:absolute;left:0;top:0;width:600px;height:330px;border-radius:22px;overflow:hidden;background:#fff', c);
          UI.img(stills(n), 'left:50%;top:50%;width:100%;transform:translate(-50%,-50%)', im);
          el('div', 'position:absolute;left:6px;top:356px;font:500 30px Inter;color:#F2F0F4;white-space:nowrap', c, CFG.app.card);
          el('div', 'position:absolute;right:10px;top:358px', c, UI.icon('arrowNE', 26, '#999'));
          el('div', 'position:absolute;left:6px;top:400px;font:400 23px Inter;color:#8D8990;white-space:nowrap', c, CFG.app.cardSub);
          chipRow(c, 6, 452, .9);
        });
        R.bar = el('div', 'position:absolute;left:520px;top:900px;width:1880px;height:116px;border-radius:30px;background:#232126;box-shadow:0 0 0 1px rgba(255,255,255,.08) inset', R.win);
        el('div', 'position:absolute;left:36px;top:38px', R.bar, UI.icon('plus', 40, '#ddd', 2));
        R.txt = el('div', 'position:absolute;left:106px;top:0;line-height:116px;font:400 36px Inter;color:#F2F0F4;white-space:pre', R.bar);
        R.caret = el('div', 'position:absolute;top:36px;width:2.5px;height:44px;background:#fff', R.bar);
        R.model = el('div', 'position:absolute;left:1420px;top:0;line-height:116px;font:500 34px Inter;color:#cfcdd2', R.bar, CFG.chat.model);
        R.send = el('div', 'position:absolute;left:1760px;top:22px;width:72px;height:72px;border-radius:36px;background:#4A474D;display:flex;align-items:center;justify-content:center', R.bar, UI.icon('up', 38, '#fff', 2.4));
      },
      update(lt) {
        R.cards.style.transform = `translateX(${lerp(240, -380, E.glide(p(lt, 0, D)))}px)`;
        const z = zoom(lt, 0, D, 1.45, 1.8, E.glide);
        R.cam.style.transform = about(960, 560, z, lerp(560, -560, E.glide(p(lt, 0, D))), lerp(-60, -120, E.glide(p(lt, 0, D))));
        R.txt.textContent = UI.typed(CFG.prompt.text, lt, .12, 1.2, 21);
        R.caret.style.left = 108 + R.txt.offsetWidth + 'px'; R.caret.style.opacity = FILM.caretOn(lt, 1.2, 2.4);
        bA(R.cam, 6 * clamp(1 - lt / .25), 0);
      },
    });
    FILM.cue('type', t0 + .12, 'type');
  }

  /* ---------- s11 the model chip + send button, close; click turns it blue; needle into the button ---------- */
  {
    const [id, t0, t1] = T('s11'), D = t1 - t0; let R = {};
    const BX = 1060, BY = 520;
    FILM.scene({
      id, t0, t1,
      zoom: (lt) => zoom(lt, 0, .5, .9, 1, E.out(3)) * zoom(lt, .7, D, 1, 7, E.in(4)),
      build(root) {
        UI.desktop(root);
        R.null = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        el('div', 'position:absolute;left:-400px;top:-500px;width:1720px;height:1300px;border-radius:64px;background:#151317;box-shadow:0 40px 120px rgba(60,0,30,.5)', R.null);
        el('div', 'position:absolute;left:-400px;top:330px;width:1640px;height:380px;border-radius:72px;background:#232126;box-shadow:0 0 0 2px rgba(255,255,255,.08) inset', R.null);
        el('div', 'position:absolute;left:140px;top:470px;font:500 100px Inter;color:#F2F0F4;letter-spacing:-.02em;white-space:nowrap', R.null, CFG.chat.model);
        R.send = el('div', `position:absolute;left:${BX - 85}px;top:${BY - 85}px;width:170px;height:170px;border-radius:85px;background:#4A474D;display:flex;align-items:center;justify-content:center`, R.null, UI.icon('up', 92, '#fff', 2.4));
        el('div', 'position:absolute;left:-400px;top:-90px;font:500 46px Inter;color:#9a979c;white-space:nowrap', R.null, 'mputer use');
        R.cur = UI.cursor(R.null, false);
      },
      update(lt) {
        const z = zoom(lt, 0, .5, .9, 1, E.out(3)) * zoom(lt, .7, D, 1, 7, E.in(4));
        R.null.style.transform = about(BX, BY, z);
        const [cx, cy] = UI.path(lt, [[0, 1500, 900], [.3, BX + 30, BY + 30]]);
        R.cur.set(cx, cy, 0, R.cur.click(lt, .33) * 1.3);
        R.send.style.background = lt > .33 ? UI.mix('#4A474D', '#1E88FF', E.soft(p(lt, .33, .45))) : '#4A474D';
        R.send.style.transform = `scale(${R.cur.click(lt, .33)})`;
        const b = clamp((z - 1.6) * 6, 0, 24); R.null.style.filter = b > .3 ? `blur(${b.toFixed(1)}px)` : 'none';
      },
    });
    FILM.cue('click', t0 + .33, 'ui'); FILM.cue('riser', t1, 'riser');
  }

  /* ---------- s12 the system cursor becomes the glowing agent cursor; "Locating footage..." pill ---------- */
  {
    const [id, t0, t1] = T('s12'), D = t1 - t0; let R = {};
    FILM.scene({
      id, t0, t1,
      zoom: (lt) => zoom(lt, 0, .6, 1.15, 1.45, E.out(3)) * zoom(lt, .6, D - .3, 1, .92, E.glide),
      build(root) {
        root.style.background = '#08070A';
        R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        R.bgui = el('div', 'position:absolute;left:-200px;top:-100px;width:2400px;height:1400px;filter:blur(16px)', R.cam);
        el('div', 'position:absolute;inset:0;background:#0E0D11', R.bgui);
        ['Marketing', 'Social media', 'Paid ads', 'Social media', 'Paid ads'].forEach((t, i) => {
          const c = el('div', `position:absolute;left:${180 + i * 470}px;top:230px;display:flex;align-items:center;gap:22px;font:500 56px Inter;color:#3B3940;white-space:nowrap`, R.bgui);
          el('span', `width:58px;height:58px;border-radius:29px;background:#2B2930;display:inline-block`, c); el('span', '', c, t); });
        el('div', 'position:absolute;left:330px;top:560px;width:1900px;height:900px;border-radius:60px;background:linear-gradient(180deg,#1B5FD8,#0E3E9E)', R.bgui);
        el('div', 'position:absolute;left:1700px;top:600px;width:160px;height:360px;border-radius:70px 70px 20px 20px;background:linear-gradient(#E9D8C8,#C48E6E)', R.bgui);
        R.cur = UI.cursor(R.cam, false);
        R.pill = UI.pill(R.cam); R.blob = el('div', 'position:absolute;width:70px;height:70px;border-radius:35px;background:radial-gradient(circle at 40% 35%,#79A9FF,#1E5FE8);box-shadow:0 0 30px rgba(40,120,255,.7)', R.cam);
      },
      update(lt) {
        const z = zoom(lt, 0, .6, 1.15, 1.45, E.out(3)) * zoom(lt, .6, D - .3, 1, .92, E.glide);
        R.cam.style.transform = about(930, 320, z, -820 * E.in(3)(p(lt, D - .26, D)), 0);
        bB(R.cam, 34 * E.in(2)(p(lt, D - .26, D)), 0);
        const [cx, cy] = UI.path(lt, [[0, 1080, 380], [.45, 940, 300], [.75, 930, 300], [1.4, 900, 330]]);
        const k = E.smooth(p(lt, .7, 1.1)), glow = 1 + .06 * Math.sin(lt * 6);
        R.cur.set(cx, cy, k, k > .5 ? 1.25 * glow : 1.4);
        // blob → pill grows out of the cursor's side
        const qb = E.back(1.6)(p(lt, 1.7, 2.0)), qw = E.width(p(lt, 1.95, 2.45)), W = lerp(70, 470, qw);
        const bx = cx + 150, by = cy + 10;
        R.blob.style.transform = `translate(${bx - 35}px,${by - 35}px) scale(${lt < 1.95 ? qb : 0})`;
        R.pill.style.left = bx - 35 + 'px'; R.pill.style.top = by - 32 + 'px'; R.pill.style.width = W + 'px';
        R.pill.style.opacity = lt < 1.95 ? 0 : 1;
        R.pill.txt.textContent = UI.typed(CFG.agent.locating, lt, 2.2, 3.0, 5);
      },
    });
    FILM.cue('morph', t0 + .7, 'pop'); FILM.cue('pill', t0 + 1.7, 'pop'); FILM.cue('type', t0 + 2.2, 'type'); FILM.cue('whip', t1, 'whoosh');
  }

  /* ---------- s13 Finder: starts close on the first clips, pulls back to the whole folder, the agent selects, files fly out ---------- */
  {
    const [id, t0, t1] = T('s13'), D = t1 - t0; let R = {};
    const GX = 470, GY = 210, CW = 252, CH = 188;
    FILM.scene({
      id, t0, t1,
      build(root) {
        UI.desktop(root);
        R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        R.win = UI.window(R.cam, 110, 60, 1700, 960, { bg: '#232025', lights: true });
        const sb = el('div', 'position:absolute;left:0;top:0;bottom:0;width:320px;background:#2A272C', R.win);
        const sec = (y, h) => el('div', `position:absolute;left:28px;top:${y}px;font:600 19px Inter;color:#8B878E`, sb, h);
        const item = (y, t, color, sel) => { const r = el('div', `position:absolute;left:16px;top:${y}px;width:288px;height:44px;border-radius:9px;${sel ? 'background:#3D6FD8;' : ''}display:flex;align-items:center;gap:14px;padding-left:14px;font:500 22px Inter;color:#E9E7EB`, sb);
          el('span', `width:22px;height:18px;border-radius:4px;background:${color};display:inline-block`, r); el('span', '', r, t); };
        sec(90, 'Favorites'); CFG.finder.fav.forEach((t, i) => item(122 + i * 50, t, '#5E8FEF'));
        sec(400, 'Locations'); CFG.finder.loc.forEach((t, i) => item(432 + i * 50, t, '#8C8A90', i === 1));
        sec(560, 'Tags'); CFG.finder.tags.forEach((t, i) => item(592 + i * 50, t, ['#FF5F57', '#FEBC2E', '#28C840'][i]));
        el('div', 'position:absolute;left:350px;top:26px;display:flex;gap:16px', R.win, UI.icon('chevl', 30, '#bbb') + UI.icon('chevr', 30, '#777'));
        el('div', 'position:absolute;left:450px;top:26px;font:700 28px Inter;color:#F0EEF2', R.win, CFG.finder.folder);
        el('div', 'position:absolute;left:1300px;top:26px;display:flex;gap:14px', R.win, UI.icon('grid', 28, '#ddd') + UI.icon('list', 28, '#888'));
        el('div', 'position:absolute;left:1420px;top:20px;width:250px;height:40px;border-radius:9px;background:#353238;font:400 19px/40px Inter;color:#888;padding-left:44px;box-sizing:border-box', R.win, 'Search');
        R.grid = el('div', 'position:absolute;left:0;top:0', R.win);
        R.tiles = [];
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
          const i = r * 5 + c, t = el('div', `position:absolute;left:${GX + c * CW}px;top:${GY + r * CH}px;width:220px`, R.grid);
          t.box = el('div', 'width:220px;height:124px;border-radius:10px;background:#3A373D;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 1px rgba(255,255,255,.06) inset', t, UI.icon('play', 44, '#d8d6da'));
          el('div', 'margin-top:10px;font:500 15px Inter;color:#C9C6CC;text-align:center;white-space:nowrap', t, `A00${1 + (i % 4)}_C00${1 + (i % 7)}_0930${'ABCDEFGHJKLMNPQRSTUVWXYZ'[i % 24]}${(i * 7) % 10}_001.mov`);
          R.tiles.push(t);
        }
        R.sel = el('div', 'position:absolute;border:2px solid rgba(110,160,255,.9);background:rgba(70,130,255,.18);border-radius:6px', R.win);
        el('div', 'position:absolute;left:350px;bottom:18px;font:400 18px Inter;color:#77737A', R.win, `25 items, CAR_FOOTAGE`);
        R.cur = UI.cursor(R.win, false);
      },
      update(lt) {
        const z = zoom(lt, .45, 1.05, 2.25, 1, E.inOut(2.5));
        R.cam.style.transform = about(560, 330, z, lerp(-40, 0, E.smooth(p(lt, .45, 1.05))));
        bC(R.cam, 14 * clamp(1 - lt / .3), 0);
        const q = E.smooth(p(lt, 1.15, 1.85)), x0 = GX - 30, y0 = GY - 30, x1 = lerp(x0, GX + 5 * CW - 10, q), y1 = lerp(y0, GY + 5 * CH - 30, q);
        R.sel.style.left = x0 + 'px'; R.sel.style.top = y0 + 'px'; R.sel.style.width = x1 - x0 + 'px'; R.sel.style.height = y1 - y0 + 'px';
        R.sel.style.opacity = lt > 1.15 && lt < 2.1 ? 1 : 0;
        R.tiles.forEach((t, i) => { const r = Math.floor(i / 5), c = i % 5, on = lt > 1.15 && (GX + c * CW < x1) && (GY + r * CH < y1);
          t.box.style.boxShadow = on ? '0 0 0 3px #4F86F7 inset' : '0 0 0 1px rgba(255,255,255,.06) inset';
          t.style.transform = `translateX(${1100 * E.in(3)(p(lt, D - .42 + (4 - c) * .02, D))}px)`; });
        bD(R.grid, 40 * E.in(2)(p(lt, D - .42, D)), 0);
        const [cx, cy] = UI.path(lt, [[0, GX - 20, GY + 40], [.9, GX - 30, GY - 30], [1.15, x0, y0]]);
        const fx = lt < 1.15 ? cx : x1, fy = lt < 1.15 ? cy : y1;
        R.cur.set(fx, fy, 1, 1.0 + .05 * Math.sin(lt * 6));
      },
    });
    FILM.cue('select', t0 + 1.15, 'ui'); FILM.cue('whip', t1, 'whoosh');
  }

  /* ---------- editor window used by s14 / s16 ---------- */
  const editor = (root, R) => {
    UI.desktop(root);
    R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
    R.win = UI.window(R.cam, 300, 40, 1600, 1000, { bg: '#1D1B1F' });
    const mb = el('div', 'position:absolute;left:0;right:0;top:0;height:46px;background:#252327;display:flex;align-items:center;gap:30px;padding-left:24px;font:500 19px Inter;color:#cfcdd2', R.win);
    el('span', 'font-weight:800;color:#fff', mb, CFG.editor.app); CFG.editor.menu.forEach((m) => el('span', '', mb, m));
    el('div', 'position:absolute;right:24px;top:12px;font:500 18px Inter;color:#9a979c', R.win, CFG.editor.project);
    R.bin = el('div', 'position:absolute;left:20px;top:66px;width:760px;height:700px;border-radius:12px;background:#232126', R.win);
    el('div', 'position:absolute;left:20px;top:16px;font:600 20px Inter;color:#eee', R.bin, 'Project');
    el('div', 'position:absolute;left:20px;top:44px;font:400 16px Inter;color:#8a878c', R.bin, CFG.editor.project);
    const vw = el('div', 'position:absolute;left:800px;top:66px;width:780px;height:700px;border-radius:12px;background:#232126', R.win);
    el('div', 'position:absolute;left:20px;top:16px;font:600 20px Inter;color:#eee', vw, 'Timeline viewer');
    el('div', 'position:absolute;left:300px;top:60px;width:460px;height:560px;background:#000;border-radius:6px', vw);
    el('div', 'position:absolute;left:20px;top:640px;font:500 17px Inter;color:#9a979c', vw, CFG.editor.tc);
    const tl = el('div', 'position:absolute;left:20px;top:786px;width:1560px;height:196px;border-radius:12px;background:#232126', R.win);
    el('div', 'position:absolute;left:20px;top:18px;font:600 18px Inter;color:#eee', tl, CFG.editor.seq);
    el('div', 'position:absolute;left:20px;top:50px;font:500 17px Inter;color:#9a979c', tl, CFG.editor.tc);
    el('div', 'position:absolute;left:220px;top:16px;display:flex;gap:18px', tl, ['cursor', 'scissors', 'magnet', 'link'].map((n) => UI.icon(n, 22, '#aaa')).join(''));
    const names = ['car_front', 'car_mid', 'car_far', 'aerial_a', 'aerial_b', 'aerial_c', 'car_van', 'car_front', 'aerial_b'];
    R.thumbs = names.map((n, i) => { const c = el('div', `position:absolute;left:${20 + (i % 3) * 244}px;top:${96 + Math.floor(i / 3) * 196}px;width:228px`, R.bin);
      const im = el('div', 'width:228px;height:128px;border-radius:8px;overflow:hidden;background:#333', c);
      UI.img(stills(n), 'position:relative;width:100%;height:100%;object-fit:cover', im);
      el('div', 'margin-top:8px;font:500 13px Inter;color:#aaa;white-space:nowrap', c, `A00${1 + i % 3}_C00${i + 1}_0930${'KQRSTUVWX'[i]}${i}_001.mov`); return c; });
    R.folders = CFG.editor.folders.map((n, i) => { const c = el('div', `position:absolute;left:${70 + (i % 3) * 230}px;top:${110 + Math.floor(i / 3) * 190}px;width:150px;text-align:center`, R.bin);
      el('div', 'margin:0 auto;width:110px', c, UI.icon('folder', 110, '#9C9AA0', 0).replace('fill="none"', 'fill="#8E8C92"'));
      el('div', 'font:500 15px Inter;color:#cfcdd2;white-space:nowrap', c, n); return c; });
    R.cur = UI.cursor(R.win, false);
  };

  /* ---------- s14 editor bin: clips arrive from Finder, then sort themselves into folders ---------- */
  {
    const [id, t0, t1] = T('s14'), D = t1 - t0; let R = {};
    FILM.scene({
      id, t0, t1,
      build(root) { editor(root, R); },
      update(lt) {
        R.cam.style.transform = about(700, 500, lerp(1.0, 1.06, E.glide(p(lt, 0, D))));
        R.thumbs.forEach((c, i) => { const qi = E.out(3)(p(lt, i * .05, .45 + i * .05)), qo = E.in(2)(p(lt, 1.05 + (i % 3) * .04, 1.45 + (i % 3) * .04));
          const f = R.folders[i % 7], fx = parseFloat(f.style.left) + 20, fy = parseFloat(f.style.top) + 10, x0 = parseFloat(c.style.left), y0 = parseFloat(c.style.top);
          c.style.transform = `translate(${lerp(-1300 * (1 - qi), fx - x0, qo)}px,${lerp(0, fy - y0, qo)}px) scale(${lerp(1, .2, qo)})`;
          c.style.visibility = qo >= 1 ? 'hidden' : 'visible'; });
        bE(R.bin, 30 * (1 - E.out(3)(p(lt, 0, .5))), 0);
        R.folders.forEach((f, i) => { const q = E.back(1.6)(p(lt, 1.1 + i * .04, 1.45 + i * .04)); f.style.transform = `scale(${q})`; });
        const [cx, cy] = UI.path(lt, [[0, 900, 600], [.8, 700, 420], [1.5, 400, 360], [2.2, 560, 620]]);
        R.cur.set(cx, cy, 1, 1.0 + .05 * Math.sin(lt * 6));
      },
    });
    FILM.cue('sort', t0 + 1.1, 'pop');
  }

  /* ---------- s16 editor bin again: clips fan down into the timeline; vertical whip down ---------- */
  {
    const [id, t0, t1] = T('s16'), D = t1 - t0; let R = {};
    FILM.scene({
      id, t0, t1,
      build(root) { editor(root, R); R.folders.forEach((f) => (f.style.display = 'none')); },
      update(lt) {
        R.cam.style.transform = about(700, 600, lerp(1.04, 1.12, E.glide(p(lt, 0, D))), 0, -620 * E.in(3)(p(lt, D - .3, D)));
        bF(R.cam, 0, 36 * E.in(2)(p(lt, D - .3, D)));
        R.thumbs.forEach((c, i) => { const q = E.in(2)(p(lt, .55 + i * .06, .95 + i * .06));
          c.style.transform = `translate(${(i % 3) * 120 * q}px,${(760 - parseFloat(c.style.top)) * q}px) scale(${lerp(1, .55, q)})`; });
        const [cx, cy] = UI.path(lt, [[0, 820, 300], [.9, 760, 760]]);
        R.cur.set(cx, cy, 1, 1.0);
      },
    });
    FILM.cue('whip', t1, 'whoosh');
  }

  /* ---------- s17 timeline close → pulls back to the full editor; clips assemble; two red continuity flags ---------- */
  {
    const [id, t0, t1] = T('s17'), D = t1 - t0; let R = {};
    FILM.scene({
      id, t0, t1,
      build(root) {
        UI.desktop(root);
        R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        const w = R.win = UI.window(R.cam, 40, 60, 1840, 940, { bg: '#1D1B1F' });
        R.binT = ['car_front', 'aerial_a', 'car_mid', 'aerial_b', 'car_far', 'aerial_c'].map((n, i) => { const im = el('div', `position:absolute;left:${20 + (i % 3) * 170}px;top:${20 + Math.floor(i / 3) * 110}px;width:158px;height:92px;border-radius:6px;overflow:hidden`, w);
          UI.img(stills(n), 'position:relative;width:100%;height:100%;object-fit:cover', im); return im; });
        const vbox = el('div', 'position:absolute;left:560px;top:20px;width:860px;height:300px;background:#000;border-radius:6px;overflow:hidden', w);
        R.view = UI.img('', 'left:0;top:0;width:100%;height:100%;object-fit:cover', vbox);
        el('div', 'position:absolute;left:1440px;top:20px;width:380px;height:300px;border-radius:6px;background:#232126', w);
        R.meters = [0, 1].map((k) => el('div', `position:absolute;left:${1760 + k * 26}px;top:40px;width:16px;height:260px;border-radius:3px;background:#2E2C31;overflow:hidden`, w));
        R.meterFill = R.meters.map((m) => el('div', 'position:absolute;left:0;right:0;bottom:0;background:linear-gradient(#E9F25A,#4FCB6A 30%,#3BA55C)', m));
        const tl = el('div', 'position:absolute;left:20px;top:340px;width:1800px;height:580px;border-radius:10px;background:#232126', w);
        el('div', 'position:absolute;left:20px;top:16px;font:600 22px Inter;color:#eee', tl, CFG.editor.seq);
        el('div', 'position:absolute;left:20px;top:56px;font:600 30px Inter;color:#F0EEF2', tl, CFG.editor.tc);
        el('div', 'position:absolute;left:20px;top:94px;font:400 15px Inter;color:#8a878c', tl, '24 fps · 1080p');
        el('div', 'position:absolute;left:260px;top:18px;display:flex;gap:20px', tl, ['cursor', 'scissors', 'magnet', 'link'].map((n) => UI.icon(n, 24, '#aaa')).join(''));
        CFG.editor.markers.forEach((m, i) => el('div', `position:absolute;left:${340 + i * 380}px;top:70px;font:500 15px Inter;color:#cfcdd2;white-space:nowrap`, tl, m));
        R.rows = CFG.editor.tracks.map(([a, b], i) => { const y = 130 + i * 84;
          el('div', `position:absolute;left:20px;top:${y + 26}px;font:600 18px Inter;color:#cfcdd2`, tl, a);
          el('div', `position:absolute;left:70px;top:${y + 26}px;font:400 18px Inter;color:#9a979c`, tl, b);
          el('div', `position:absolute;left:220px;top:${y + 24}px;opacity:.5`, tl, UI.icon(i < 3 ? 'eye' : 'speaker', 22, '#aaa') );
          el('div', `position:absolute;left:260px;top:${y + 24}px;opacity:.5`, tl, UI.icon('lock', 22, '#aaa'));
          el('div', `position:absolute;left:310px;right:20px;top:${y}px;height:74px;border-top:1px solid rgba(255,255,255,.05)`, tl); return y; });
        R.clips = [];
        const add = (row, x, w, col) => { const c = el('div', `position:absolute;left:${x}px;top:${R.rows[row] + 12}px;width:${w}px;height:50px;border-radius:6px;background:${col};box-shadow:0 0 0 1px rgba(255,255,255,.15) inset`, tl); R.clips.push(c); return c; };
        [[320, 220], [550, 140], [700, 240], [950, 170], [1130, 200], [1340, 150], [1500, 260]].forEach(([x, w]) => add(2, x, w - 6, 'linear-gradient(#9AD8A6,#5FA873)'));
        [[560, 120], [960, 140], [1480, 120]].forEach(([x, w]) => add(1, x, w, 'linear-gradient(#8FB8E8,#5A86C2)'));
        [[320, 600], [940, 820]].forEach(([x, w]) => add(3, x, w, 'linear-gradient(#C7A6F0,#8E6CC4)'));
        add(4, 320, 1440, 'linear-gradient(#E8C98A,#B8914C)');
        R.flags = [760, 1200].map((x) => el('div', `position:absolute;left:${x}px;top:${R.rows[2] - 4}px;width:120px;height:84px;border-radius:12px;background:radial-gradient(closest-side,rgba(255,40,40,.85),rgba(255,40,40,.0));opacity:0`, tl));
        R.head = el('div', `position:absolute;left:320px;top:120px;width:3px;height:440px;background:#fff`, tl);
      },
      update(lt) {
        const z = zoom(lt, .4, 1.0, 2.7, 1, E.inOut(2.5)) * zoom(lt, 1.0, D, 1, 1.07, E.glide);
        R.cam.style.transform = about(420, 640, z, lerp(60, 0, E.inOut(2.5)(p(lt, .4, 1.0))));
        R.cam.style.filter = lt < .4 ? `blur(${(12 * (1 - lt / .4)).toFixed(1)}px)` : 'none';
        FILM.frame(R.view, 'viewer', clamp(lt - .5, 0, 4.2));
        R.clips.forEach((c, i) => { const q = E.out(3)(p(lt, .7 + i * .12, 1.05 + i * .12)); c.style.transform = `translateX(${-220 * (1 - q)}px) scaleX(${q})`; c.style.transformOrigin = '0 50%'; });
        const ph = lerp(320, 1500, E.lin(p(lt, .8, D)));
        R.head.style.left = ph + 'px';
        R.meterFill.forEach((m, k) => { m.style.height = (45 + 35 * Math.abs(Math.sin(lt * (7 + k) + k))) + '%'; });
        R.flags.forEach((f, i) => { const q = p(lt, 2.75 + i * .25, 3.1 + i * .25); f.style.opacity = q > 0 ? .55 + .45 * Math.abs(Math.sin((lt - 2.75) * 7)) : 0; f.style.transform = `scale(${E.back(1.6)(q)})`; });
      },
    });
    FILM.cue('flag', t0 + 2.75, 'pop'); FILM.cue('flag', t0 + 3.0, 'pop');
  }
})();
