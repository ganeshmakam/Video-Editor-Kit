/* s24–s27 · export (with the Higgsfield mark) → the file lands, "Done." → usage 100% → 91% left (59.92–73.00) */
(function () {
  const { E, p, el, clamp, lerp, about, zoom } = FILM, C = CFG.col, S = CFG.shots, X = CFG.export, U = CFG.usage;
  const T = (id) => S.find((s) => s[0] === id);
  const bA = FILM.dirBlur(), bB = FILM.dirBlur();

  /* ---------- s24 the export panel: push in on Export, the agent clicks it, the panel is thrown off ---------- */
  {
    const [id, t0, t1] = T('s24'), D = t1 - t0; let R = {};
    const EX = 900, EY = 296;                         // Export button centre (panel space = screen space at z=1)
    FILM.scene({
      id, t0, t1,
      build(root) {
        UI.desktopSoft(root);
        R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        R.panel = el('div', 'position:absolute;left:180px;top:170px;width:960px;height:640px;border-radius:30px;background:#1F1D21;box-shadow:0 40px 120px rgba(60,0,30,.5),0 0 0 1px rgba(255,255,255,.07) inset', R.cam);
        const hd = el('div', 'position:absolute;left:70px;top:84px;display:flex;align-items:center;gap:18px', R.panel);
        UI.brandTile(64, hd, 'position:relative;border-radius:15px');
        el('span', 'font:600 34px Inter;color:#F4F2F5;letter-spacing:-.02em', hd, CFG.brand.name);
        el('span', 'font:400 30px Inter;color:#8E8B90', hd, '· Export');
        R.btn = el('div', `position:absolute;left:${EX - 180}px;top:${EY - 170 - 36}px;width:240px;height:72px;margin-left:-120px;border-radius:18px;background:#2C2A2F;display:flex;align-items:center;justify-content:center;gap:10px;font:500 32px Inter;color:#F4F2F5;box-shadow:0 0 0 1px rgba(255,255,255,.1) inset`, R.panel);
        el('span', '', R.btn, X.button); el('span', '', R.btn, UI.icon('arrowNE', 28, '#F4F2F5', 2));
        el('div', 'position:absolute;left:40px;right:40px;top:200px;height:1px;background:rgba(255,255,255,.08)', R.panel);
        const row = el('div', 'position:absolute;left:70px;top:236px;display:flex;align-items:center;gap:44px;font:400 30px Inter;color:#8E8B90', R.panel);
        el('span', '', row, X.fit); el('span', '', row, X.size);
        el('div', 'position:absolute;left:600px;top:214px;width:240px;height:86px;border-radius:14px;background:#2C2A2F;font:500 32px/86px Inter;color:#F4F2F5;padding-left:28px;box-sizing:border-box', R.panel, X.master);
        el('div', 'position:absolute;left:640px;top:330px;font:400 24px Inter;color:#8E8B90;letter-spacing:.4em', R.panel, 'L R');
        R.m = [0, 1].map((k) => el('div', `position:absolute;left:${644 + k * 40}px;top:380px;width:22px;height:200px;border-radius:4px;background:#2C2A2F;overflow:hidden`, R.panel));
        R.mf = R.m.map((m) => el('div', 'position:absolute;left:0;right:0;bottom:0;background:linear-gradient(#E9F25A,#4FCB6A 30%,#3BA55C)', m));
        el('div', 'position:absolute;left:760px;top:560px;font:400 22px Inter;color:#8E8B90', R.panel, '0');
        R.thumb = el('div', 'position:absolute;left:70px;top:330px;width:480px;height:250px;border-radius:14px;overflow:hidden', R.panel);
        UI.img('media/stills/car_front.jpg', 'position:relative;width:100%;height:100%;object-fit:cover', R.thumb);
        R.cur = UI.cursor(R.cam, false);
      },
      update(lt) {
        // pivot chosen so the Higgsfield mark (left) and the Export button (right) both stay in frame at full push
        const z = zoom(lt, 0, .95, 1.15, 1.55, E.smooth), out = E.in(3)(p(lt, D - .45, D));
        R.cam.style.transform = about(620, EY, z, -1500 * out, -80 * out);
        bA(R.cam, 46 * out, 0);
        const [cx, cy] = UI.path(lt, [[0, 1400, 820], [.75, EX + 10, EY + 14]]);
        R.cur.set(cx, cy, 1, .9 * R.cur.click(lt, .8));
        const hit = Math.sin(Math.PI * p(lt, .8, 1.05));
        R.btn.style.background = UI.mix('#2C2A2F', '#3A3F2A', hit); R.btn.style.boxShadow = `0 0 0 ${1 + 2 * hit}px ${hit > .05 ? C.lime : 'rgba(255,255,255,.1)'} inset`;
        R.btn.style.transform = `scale(${R.cur.click(lt, .8)})`;
        R.mf.forEach((m, k) => (m.style.height = (40 + 40 * Math.abs(Math.sin(lt * (8 + k)))) + '%'));
      },
    });
    FILM.cue('click', t0 + .8, 'ui'); FILM.cue('whip', t1 - .2, 'whoosh');
  }

  /* ---------- s25 the finished file pops onto the desktop; the agent says "Done." and hands back the cursor ---------- */
  {
    const [id, t0, t1] = T('s25'), D = t1 - t0; let R = {};
    FILM.scene({
      id, t0, t1,
      build(root) {
        UI.desktopSoft(root);
        R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        R.icon = el('div', 'position:absolute;left:0;top:0;width:560px', R.cam);
        const im = el('div', 'width:560px;height:336px;border-radius:46px;overflow:hidden;box-shadow:0 20px 50px rgba(80,0,30,.4)', R.icon);
        UI.img('media/stills/car_mid.jpg', 'position:relative;width:100%;height:100%;object-fit:cover', im);
        el('div', 'margin-top:20px;text-align:center;white-space:pre-line;font:500 48px/1.18 Inter;color:#fff;text-shadow:0 2px 10px rgba(120,0,40,.5)', R.icon, X.file);
        R.cur = UI.cursor(R.cam, false);
        R.bub = el('div', `position:absolute;left:0;top:0;height:100px;border-radius:50px;background:linear-gradient(180deg,#2F6BE0,#183F9E);box-shadow:0 10px 30px rgba(20,40,140,.4);overflow:hidden;font:600 50px/100px Inter;color:#fff;white-space:nowrap;padding:0 38px;box-sizing:border-box`, R.cam);
      },
      update(lt) {
        const pop = E.back(1.4)(p(lt, .1, .5)), dr = E.glide(p(lt, 1.6, D));
        const ix = lerp(680, 470, dr), iy = lerp(130, 230, dr);
        R.icon.style.transform = `translate(${ix}px,${iy}px) scale(${pop})`; R.icon.style.transformOrigin = '50% 40%';
        const [cx, cy] = UI.path(lt, [[0, 1600, 1000], [.55, ix + 540, iy + 380], [1.6, ix + 540, iy + 380], [D, ix + 520, iy + 400]]);
        const k = 1 - E.smooth(p(lt, 2.3, 2.75));
        R.cur.set(cx, cy, k, k > .5 ? 1.5 : 1.8);
        const qb = E.width(p(lt, .75, 1.05)) * (1 - E.in(2)(p(lt, 1.95, 2.25)));
        const w = lerp(100, 270, qb);
        R.bub.style.width = w + 'px'; R.bub.style.transform = `translate(${cx + 50}px,${cy + 90}px) scale(${qb > .02 ? 1 : 0})`;
        R.bub.textContent = UI.typed(X.done, lt, .82, 1.0, 7);
        R.cam.style.transform = about(960, 540, lerp(1, 1.06, E.glide(p(lt, 0, D))));
      },
    });
    FILM.cue('pop', t0 + .1, 'pop'); FILM.cue('done', t0 + .75, 'pop');
  }

  /* ---------- s27 the usage menu; needle into "100% left"; it rolls to 91% ---------- */
  {
    const [id, t0, t1] = T('s27'), D = t1 - t0; let R = {};
    const PX = 1180, PY = 60, WY = 330;                  // panel origin; weekly-limit row top (panel space)
    FILM.scene({
      id, t0, t1,
      build(root) {
        root.style.background = '#0E0D11';
        R.menu = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        el('div', 'position:absolute;left:-40px;top:120px;width:1100px;height:60px;border-radius:30px;background:#1A191D;filter:blur(6px)', R.menu);
        el('div', 'position:absolute;left:820px;top:720px;width:430px;height:420px;border-radius:24px;background:#F5F4F2;filter:blur(3px)', R.menu);
        el('div', 'position:absolute;left:-30px;top:760px;width:260px;height:400px;border-radius:24px;background:linear-gradient(#5CB8E8,#E9C27A);filter:blur(5px)', R.menu);
        const P = R.panel = el('div', `position:absolute;left:${PX}px;top:${PY}px;width:700px;height:780px;border-radius:30px;background:#2A282D;box-shadow:0 30px 90px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.07) inset`, R.menu);
        el('div', 'position:absolute;left:40px;top:44px;width:64px;height:64px;border-radius:32px;background:linear-gradient(135deg,#E0457B,#A3175A);font:600 28px/64px Inter;color:#fff;text-align:center', P, U.user[0]);
        el('div', 'position:absolute;left:128px;top:40px;font:500 36px Inter;color:#F4F2F5', P, U.user);
        el('div', 'position:absolute;left:128px;top:84px;font:400 28px Inter;color:#8E8B90', P, U.plan);
        el('div', 'position:absolute;left:30px;right:30px;top:150px;height:1px;background:rgba(255,255,255,.08)', P);
        const row = (y, ic, t, chev) => { el('div', `position:absolute;left:44px;top:${y + 4}px`, P, UI.icon(ic, 34, '#BDBAC0'));
          el('div', `position:absolute;left:104px;top:${y}px;font:400 36px Inter;color:#E9E7EB`, P, t);
          if (chev) el('div', `position:absolute;right:40px;top:${y + 8}px`, P, UI.icon('chevr', 26, '#8E8B90')); };
        row(190, 'gauge', U.usage);
        el('div', `position:absolute;left:24px;right:24px;top:${WY - 14}px;height:76px;border-radius:16px;background:#343238`, P);
        el('div', `position:absolute;left:104px;top:${WY}px;font:400 34px Inter;color:#E9E7EB`, P, U.weekly);
        R.small = el('div', `position:absolute;right:46px;top:${WY}px;font:400 34px Inter;color:#E9E7EB`, P, `${U.from}% left`);
        row(440, 'gear', U.settings, true);
        el('div', 'position:absolute;left:30px;right:30px;top:530px;height:1px;background:rgba(255,255,255,.08)', P);
        row(570, 'help', U.help, true); row(670, 'out', U.logout);
        R.big = el('div', 'position:absolute;left:0;top:0;width:1920px;height:1080px;background:#0E0D11', root);
        R.card = el('div', 'position:absolute;left:-200px;top:380px;width:1640px;height:320px;border-radius:80px;background:#2A282D', R.big);
        R.num = el('div', 'position:absolute;right:120px;top:0;line-height:320px;font:400 168px Inter;letter-spacing:-.03em;color:#F4F2F5;font-variant-numeric:tabular-nums', R.card);
      },
      update(lt) {
        const qin = E.out(3)(p(lt, 0, .35));
        const zx = PX + 700 - 120, zy = PY + WY + 22;
        const z = zoom(lt, .8, 1.3, 1, 5, E.in(3));
        R.menu.style.transform = about(zx, zy, z * lerp(.95, 1, qin) * 1.3);
        R.menu.style.filter = `blur(${(10 * (1 - qin) + clamp((z - 1.6) * 5, 0, 22)).toFixed(1)}px)`;
        const qb = E.out(3)(p(lt, 1.3, 1.75));
        R.big.style.visibility = lt >= 1.3 ? 'visible' : 'hidden';
        R.card.style.transform = about(1300, 540, lerp(.55, 1, qb));
        R.card.style.filter = qb < 1 ? `blur(${(14 * (1 - qb)).toFixed(1)}px)` : 'none';
        const v = Math.round(lerp(U.from, U.to, E.smooth(p(FILM.TQ(lt), 1.75, 2.15))));
        R.num.textContent = `${v}% left`;
      },
    });
    FILM.cue('riser', t0 + 1.3, 'riser'); FILM.cue('tick', t0 + 1.75, 'ui');
  }
})();
