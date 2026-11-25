/* Live-action slots. The clips themselves are laid in by scripts/assemble.py from ../edl.json, so footage and motion stay
   separate. Here each slot draws only its caption layer: rendered with ?overlay=1 on a transparent background and composited
   over the clip. Without ?overlay the slot shows a labelled stand-in, for previewing the motion edit alone. */
(function () {
  const { el, p, E, clamp } = FILM, S = CFG.shots;
  const CAP_TOP = 890;                                     // under the chin in every clip (checked per clip in review/)
  S.filter((s) => s[0][0] === 'L').forEach(([id, t0, t1]) => {
    const groups = CFG.captions.filter((c) => c.shot === id);
    let R = {};
    FILM.scene({
      id, t0, t1,
      build(root) {
        if (!FILM.overlay) {
          root.style.background = '#111';
          el('div', 'position:absolute;left:0;right:0;top:470px;text-align:center;font:600 54px Inter;color:#444', root, `LIVE ${id}`);
        }
        R.caps = groups.map((g) => { const c = UI.caption(root); c.style.top = CAP_TOP + 'px';
          c.spans = g.words.map(([w]) => el('span', '', c.line, (g.caps ? w.toUpperCase() : w) + ' ')); return c; });
        if (id === 'L28') R.end = el('div', 'position:absolute;left:0;right:0;top:518px;text-align:center;font:500 38px Inter;letter-spacing:.05em;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.6)', root, CFG.endCaption);
      },
      update(lt, t) {
        groups.forEach((g, gi) => {
          const c = R.caps[gi], w = g.words, start = w[0][1], end = w[w.length - 1][2];
          c.style.visibility = t >= start && t < end ? 'visible' : 'hidden';
          w.forEach(([, ws], i) => { const next = i + 1 < w.length ? w[i + 1][1] : ws + .3, on = t >= ws;
            c.spans[i].style.opacity = on ? .45 + .55 * E.smooth(p(t, ws, Math.min(next, ws + .3))) : 0; });
          c.mic.style.transform = `scale(${1 + .06 * Math.sin(t * 18)})`;
        });
      },
    });
  });
})();
