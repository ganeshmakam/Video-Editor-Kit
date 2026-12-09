SCENES['rt'] = { draw: (c, lt, t) => { const H = 920, v = RIGW.speed(H), im = IMG['wk/img/pano_morning.jpg'];
  c.drawImage(im, -(900 + t * v), 0, im.width, 1920);
  RIGW.draw(c, t, 470, 1700, H); } };
