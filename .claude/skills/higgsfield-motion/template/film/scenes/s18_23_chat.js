/* s18–s23 · the agent reports: continuity error → aerial patch generated and filed → cleanup → the scan-bar wipe (39.21–59.92) */
(function () {
  const { E, p, el, clamp, lerp, about, zoom, kf } = FILM, C = CFG.col, S = CFG.shots, B = CFG.chatBeats;
  const T = (id) => S.find((s) => s[0] === id);
  const bA = FILM.dirBlur(), bB = FILM.dirBlur(), bC = FILM.dirBlur(), bD = FILM.dirBlur(), bE = FILM.dirBlur();
  const BIG = 110;                                   // chat line type size while it types; it then settles to SMALL
  const SMALL = .62;
  const typedN = (text, lt, a, b, seed) => FILM.typedN(FILM.cadence(text, a, b, seed), lt);
  // a chat line that types big at the centre, then shrinks to its resting place (x, y = left/centre of the small line)
  const beat = (parent, icon, text, hiFrom) => { const w = UI.chatLine(parent, icon, text, hiFrom); w.style.fontSize = BIG + 'px'; return w; };
  const width = (w) => { const s = w.a.textContent, s2 = w.b.textContent; w.show(w.full.length); const W = w.offsetWidth; w.a.textContent = s; w.b.textContent = s2; return W; };

  /* ---------- s18 "Found a continuity error." / "Let's patch it with some aerial footage." ---------- */
  {
    const [id, t0, t1] = T('s18'), D = t1 - t0; let R = {};
    FILM.scene({
      id, t0, t1,
      build(root) {
        root.style.background = C.chat;
        R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        R.l1 = beat(R.cam, 'chat', B.err); R.l2 = beat(R.cam, 'hf', B.patch, B.patch.indexOf(B.patchHi));
        R.w1 = width(R.l1); R.w2 = width(R.l2);
      },
      update(lt) {
        const n1 = typedN(B.err, lt, .25, .85, 31), ic1 = E.back(1.5)(p(lt, 0, .3));
        R.l1.show(n1, E.smooth(p(lt, .85, 1.1)), Math.max(0, n1 - 4));
        R.l1.ic.style.transform = `scale(${ic1}) rotate(${-90 * (1 - ic1)}deg)`;
        const q = E.smooth(p(lt, .9, 1.35)), s1 = lerp(1, SMALL, q);
        const bw = Math.max(R.w1, R.w2) * SMALL;
        R.l1.style.transform = `translate(${lerp(960 - R.w1 / 2, 960 - bw / 2, q)}px,${lerp(540 - BIG * .6, 420, q)}px) scale(${s1})`;
        // line 2: logo pops, types small under line 1, its tail lime until it lands
        const n2 = typedN(B.patch, lt, 2.3, 3.15, 32), ic2 = E.back(1.6)(p(lt, 2.1, 2.4));
        R.l2.show(n2, E.smooth(p(lt, 3.4, 3.9)));
        R.l2.ic.style.transform = `scale(${ic2})`; R.l2.style.visibility = lt < 2.1 ? 'hidden' : 'visible';
        R.l2.style.transform = `translate(${960 - bw / 2}px,${530}px) scale(${SMALL})`;
        const z = zoom(lt, 1.35, D - .35, 1, 1.1, E.glide);
        R.cam.style.transform = about(960, 520, z, 0, -560 * E.in(3)(p(lt, D - .3, D)));
        bA(R.cam, 0, 40 * E.in(2)(p(lt, D - .3, D)));
      },
    });
    FILM.cue('pop', t0, 'pop'); FILM.cue('type', t0 + .25, 'type'); FILM.cue('pop', t0 + 2.1, 'pop'); FILM.cue('type', t0 + 2.3, 'type'); FILM.cue('whip', t1, 'whoosh');
  }

  /* ---------- s19 "Generating" → lime pixel shimmer dissolves into the generated aerial clip; the clip is carried off ---------- */
  {
    const [id, t0, t1] = T('s19'), D = t1 - t0; let R = {};
    const PX = 300, PY = 290, PW = 1320, PH = 742;
    FILM.scene({
      id, t0, t1,
      build(root) {
        root.style.background = C.chat;
        R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        R.l2 = UI.chatLine(R.cam, 'hf', B.patch); R.l2.style.fontSize = BIG + 'px'; R.l2.show(B.patch.length, 1);
        R.w2 = width(R.l2);
        R.panel = el('div', `position:absolute;left:${PX}px;top:${PY}px;width:${PW}px;height:${PH}px;border-radius:22px;overflow:hidden;background:#1E2320;box-shadow:0 0 0 1px rgba(209,254,23,.18) inset,0 30px 80px rgba(0,0,0,.5)`, R.cam);
        R.vid = UI.img('', 'left:0;top:0;width:100%;height:100%;object-fit:cover', R.panel);
        R.cv = el('canvas', 'position:absolute;left:0;top:0;width:100%;height:100%', R.panel); R.cv.width = PW; R.cv.height = PH; R.cx = R.cv.getContext('2d');
        R.pill = el('div', `position:absolute;left:${PW / 2 - 160}px;top:${PH / 2 - 42}px;width:320px;height:84px;border-radius:42px;background:rgba(20,24,20,.85);box-shadow:0 0 0 1px rgba(209,254,23,.25) inset;display:flex;align-items:center;justify-content:center;gap:16px;font:600 36px Inter;color:${C.lime}`, R.panel);
        R.spin = el('div', `width:30px;height:30px;border-radius:15px;border:4px solid ${C.lime};border-right-color:transparent;box-sizing:border-box`, R.pill); el('span', '', R.pill, B.generating);
      },
      update(lt) {
        R.l2.style.transform = `translate(${960 - R.w2 * SMALL / 2}px,${150 + 80 * (1 - E.out(3)(p(lt, 0, .3)))}px) scale(${SMALL})`;
        bB(R.l2, 0, 20 * (1 - E.out(3)(p(lt, 0, .3))));
        R.spin.style.transform = `rotate(${lt * 520}deg)`;
        FILM.frame(R.vid, 'aerial', clamp(lt - .15, 0, 1.85));
        // pixel shimmer: a lime dot grid; inside a growing circle the dots light up, then thin out to reveal the clip
        const g = R.cx, rr = lerp(0, 560, E.smooth(p(lt, .15, .85))), fade = E.smooth(p(lt, .55, 1.15));
        g.clearRect(0, 0, PW, PH); g.fillStyle = '#1E2320'; g.globalAlpha = 1;
        g.save(); g.beginPath(); g.rect(0, 0, PW, PH); g.arc(PW / 2, PH / 2, rr, 0, 6.2832, true); g.fill('evenodd'); g.restore();
        for (let y = 7; y < PH; y += 14) for (let x = 7; x < PW; x += 14) {
          const d = Math.hypot(x - PW / 2, y - PH / 2), h = FILM.hash(x * .37 + y * 1.13), edge = clamp(1 - Math.abs(d - rr) / 90);
          const a = (d < rr ? (1 - fade) * (.25 + .6 * h) : 0) + edge * .9 * (1 - fade);
          if (a > .02) { g.globalAlpha = clamp(a); g.fillStyle = h > .7 ? '#F4FFC2' : C.lime; g.fillRect(x - 3, y - 3, 6, 6); }
        }
        g.globalAlpha = 1;
        const qp = E.smooth(p(lt, .05, .2)) * (1 - E.smooth(p(lt, .5, .75)));
        R.pill.style.transform = `scale(${lerp(.6, 1, qp)})`; R.pill.style.visibility = qp > .01 ? 'visible' : 'hidden';
        // carried off toward the folders
        const qc = E.in(3)(p(lt, D - .45, D));
        R.panel.style.transform = `translate(${360 * qc}px,${380 * qc}px) scale(${lerp(1, .35, qc)})`;
        bC(R.panel, 30 * qc, 30 * qc);
      },
    });
    FILM.cue('pop', t0 + .05, 'pop'); FILM.cue('shimmer', t0 + .2, 'whoosh');
  }

  /* ---------- s20 the new clip is filed into 08_aerial ---------- */
  {
    const [id, t0, t1] = T('s20'), D = t1 - t0; let R = {};
    const F = [['04_interior', 240, -150], ['05_cockpit', 780, -150], ['06_b-roll', 1320, -150], ['07_clean_plates', 240, 400], [B.newFolder, 780, 400]];
    FILM.scene({
      id, t0, t1,
      build(root) {
        root.style.background = C.chat;
        R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        R.f = F.map(([n, x, y]) => { const c = el('div', `position:absolute;left:${x}px;top:${y}px;width:380px;text-align:center`, R.cam);
          c.ic = el('div', 'margin:0 auto;width:300px;transform-origin:50% 100%', c, UI.icon('folder', 300, '#9C9AA0', 0).replace('fill="none"', 'fill="#8E8C92"'));
          el('div', 'margin-top:-10px;font:500 44px Inter;color:#cfcdd2;white-space:nowrap', c, n); return c; });
        R.chip = el('div', 'position:absolute;left:0;top:0;height:92px;padding:0 34px 0 12px;border-radius:46px;background:linear-gradient(180deg,#3B8BFF,#1F66E5);display:flex;align-items:center;gap:14px;font:600 38px Inter;color:#fff;white-space:nowrap;box-shadow:0 10px 30px rgba(20,80,255,.45)', R.cam);
        const th = el('div', 'width:112px;height:68px;border-radius:12px;overflow:hidden', R.chip); UI.img('media/stills/aerial_a.jpg', 'position:relative;width:100%;height:100%;object-fit:cover', th);
        el('span', '', R.chip, B.file);
        R.cur = UI.cursor(R.cam, false);
      },
      update(lt) {
        const ng = E.back(1.5)(p(lt, 0, .3)); R.f[4].style.transform = `scale(${ng})`;
        const [x, y] = UI.path(lt, [[0, 1500, 900], [.6, 1080, 560]]);
        const drop = E.in(2)(p(lt, .62, .82));
        R.chip.style.transform = `translate(${x - 120}px,${y - 30}px) scale(${lerp(1, .15, drop)})`; R.chip.style.visibility = drop >= 1 ? 'hidden' : 'visible';
        R.f[4].ic.style.transform = `scaleY(${1 - .08 * Math.sin(Math.PI * p(lt, .8, 1.0))})`;
        R.cur.set(x + 30, y + 20, 1, 1.05);
        const z = zoom(lt, .85, D, 1, .9, E.glide);
        R.cam.style.transform = about(960, 540, z, lerp(0, -60, E.glide(p(lt, .85, D))), lerp(0, 40, E.glide(p(lt, .85, D))));
      },
    });
    FILM.cue('drop', t0 + .8, 'pop');
  }

  /* ---------- s22 "Some shots need cleanup." / "Using Higgsfield Genjutsu …" → a car card that grows into the next shot ---------- */
  {
    const [id, t0, t1] = T('s22'), D = t1 - t0; let R = {};
    const CARD0 = [160, 330, 900, 506], CARD1 = [20, 20, 1880, 1040];
    FILM.scene({
      id, t0, t1,
      build(root) {
        root.style.background = C.chat;
        R.cam = el('div', 'position:absolute;inset:0;transform-origin:0 0', root);
        R.l1 = beat(R.cam, 'chat', B.clean); R.l2 = beat(R.cam, 'hf', B.genjutsu, B.genjutsu.indexOf(B.genjutsuHi));
        R.w1 = width(R.l1); R.w2 = width(R.l2);
        R.sm = Math.min(SMALL, 1360 / R.w2);   // the long Genjutsu line must fit whole under the 1.19x push (no cropped words)
        R.fly = el('div', `position:absolute;left:0;top:0;white-space:nowrap;font:600 110px Inter;letter-spacing:-.02em;color:${C.text}`, root, B.genjutsuHi);
        R.card = el('div', 'position:absolute;border-radius:22px;overflow:hidden;background:#000;box-shadow:0 30px 80px rgba(0,0,0,.5)', root);
        R.cimg = UI.img('', 'left:0;top:0;width:100%;height:100%;object-fit:cover', R.card);
      },
      update(lt) {
        // line 1 types big at centre, settles small
        const n1 = typedN(B.clean, lt, .25, .9, 41), ic1 = E.back(1.5)(p(lt, 0, .3));
        R.l1.show(n1, E.smooth(p(lt, .9, 1.15)), Math.max(0, n1 - 4)); R.l1.ic.style.transform = `scale(${ic1}) rotate(${-90 * (1 - ic1)}deg)`;
        const q1 = E.smooth(p(lt, .95, 1.4)), qL = E.smooth(p(lt, 3.5, 4.0));
        const restX = lerp(960 - R.w1 * R.sm / 2, 300, qL), restY = lerp(470, 120, qL);   // 300: icons clear the left edge under the 1.19x push
        R.l1.style.transform = `translate(${lerp(960 - R.w1 / 2, restX, q1)}px,${lerp(540 - BIG * .6, restY, q1)}px) scale(${lerp(1, R.sm, q1)})`;
        // line 2 types BIG (the camera follows the caret), then drops in under line 1
        const n2 = typedN(B.genjutsu, lt, 2.55, 3.45, 42), ic2 = E.back(1.6)(p(lt, 2.35, 2.6)), q2 = E.smooth(p(lt, 3.45, 3.95));
        R.l2.show(n2, E.smooth(p(lt, 4.2, 4.7))); R.l2.ic.style.transform = `scale(${ic2})`; R.l2.style.visibility = lt < 2.35 ? 'hidden' : 'visible';
        R.l2.show && 0;
        const caretX = 200 + (R.l2.a.offsetWidth + R.l2.b.offsetWidth + BIG * 1.7);
        const follow = Math.max(0, caretX - 1500);
        R.l2.style.transform = `translate(${lerp(200 - follow, restX, q2)}px,${lerp(640, restY + 102, q2)}px) scale(${lerp(1, R.sm, q2)})`;
        // the big tail flies across with motion blur (the "hybrid production workflow" smear)
        const qf = p(lt, 4.25, 5.0);
        R.fly.style.transform = `translate(${lerp(1950, -1500, E.inOut(2)(qf))}px,${470}px)`; R.fly.style.visibility = qf > 0 && qf < 1 ? 'visible' : 'hidden';
        bD(R.fly, 60 * Math.sin(Math.PI * qf), 0);
        // car card pops in, then grows to the full frame (the next shot opens on the same rectangle)
        const qc = E.back(1.3)(p(lt, 5.0, 5.4)), qg = E.in(2.4)(p(lt, 5.75, D));
        const r = CARD0.map((v, i) => lerp(v, CARD1[i], qg));
        R.card.style.left = r[0] + 'px'; R.card.style.top = r[1] + 'px'; R.card.style.width = r[2] + 'px'; R.card.style.height = r[3] + 'px';
        R.card.style.transform = `scale(${qc})`; R.card.style.transformOrigin = '0 0'; R.card.style.borderRadius = lerp(22, 26, qg) + 'px';
        FILM.frame(R.cimg, 'car_van', 0);
        const z = zoom(lt, 1.4, 2.4, 1, 1.06, E.glide) * zoom(lt, 2.4, 2.75, 1, 1.12, E.out(3));
        R.cam.style.transform = about(960, 540, z, 0, -40 * E.smooth(p(lt, 5.0, 5.6)));
        R.cam.style.filter = qg > .02 ? `blur(${(6 * qg).toFixed(1)}px)` : 'none';
      },
    });
    FILM.cue('pop', t0, 'pop'); FILM.cue('type', t0 + .25, 'type'); FILM.cue('pop', t0 + 2.35, 'pop'); FILM.cue('type', t0 + 2.55, 'type');
    FILM.cue('smear', t0 + 4.6, 'whoosh'); FILM.cue('card', t0 + 5.0, 'pop');
  }

  /* ---------- s23 one continuous take; a lime scan bar sweeps across and the van is gone behind it ---------- */
  {
    const [id, t0, t1] = T('s23'), D = t1 - t0; let R = {};
    FILM.scene({
      id, t0, t1,
      build(root) {
        root.style.background = C.chat;
        R.frame = el('div', 'position:absolute;left:20px;top:20px;width:1880px;height:1040px;border-radius:26px;overflow:hidden;background:#000', root);
        R.inner = el('div', 'position:absolute;inset:0;transform-origin:50% 50%', R.frame);
        R.clean = UI.img('', 'left:0;top:0;width:100%;height:100%;object-fit:cover', R.inner);
        R.van = UI.img('', 'left:0;top:0;width:100%;height:100%;object-fit:cover', R.inner);
        R.bar = el('div', `position:absolute;top:-20px;bottom:-20px;width:150px;margin-left:-75px;
          background:linear-gradient(90deg,rgba(209,254,23,0),rgba(209,254,23,.45) 35%,rgba(240,255,170,.85) 50%,rgba(209,254,23,.45) 65%,rgba(209,254,23,0));
          box-shadow:0 0 60px rgba(209,254,23,.55);mix-blend-mode:screen`, R.frame);
        el('div', 'position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 3px,transparent 3px 7px)', R.bar);
      },
      update(lt) {
        FILM.frame(R.clean, 'car_clean', lt); FILM.frame(R.van, 'car_van', lt);
        const bx = lerp(-160, 2040, E.inOut(2)(p(lt, .25, 2.0)));
        R.bar.style.left = bx + 'px'; R.bar.style.visibility = lt > .2 && lt < 2.05 ? 'visible' : 'hidden';
        R.van.style.clipPath = `inset(0 0 0 ${clamp(bx / 1880 * 100, 0, 100)}%)`;
        R.inner.style.transform = `scale(${lerp(1, 1.05, E.glide(p(lt, 0, D)))})`;
      },
    });
    FILM.cue('scan', t0 + .25, 'whoosh');
  }
})();
