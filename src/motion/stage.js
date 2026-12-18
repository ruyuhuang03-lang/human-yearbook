// Public, character-only reels. No user stats or text are passed into this renderer.
(() => {
  const types = window.HYroles;
  const byId = (id) => document.getElementById(id);
  const ink = '#191637',
    night = '#12102e',
    paper = '#fff7e4',
    yellow = '#ffd449';
  const pi = Math.PI;
  function image(src) {
    const im = new Image();
    im.src = src;
    return im;
  }
  const cast = image(byId('cast').getAttribute('href'));
  const raccoon = image(
    (byId('night') || byId('inkSource')).getAttribute(byId('night') ? 'href' : 'src'),
  );
  const city = byId('citySource');
  const notice = {
    LATE: ['在吗？', '再改一下。'],
    EDIT: ['就这版！', '改回第一版。'],
    AUTO: ['你定吧。', '我先躺会儿。'],
    PLUS: ['顺便，', '再加八个。'],
    CITE: ['众所周知？', '众人名单呢？'],
    SPEC: ['偏了。', '半个像素。'],
    IDEA: ['有个想法！', '又有一个！'],
    SAVE: ['记得吧？', '我忘了。'],
    LOVE: ['你好棒！', '再来一版？'],
  };
  const ease = (a, b, t) => {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  function loaded(im) {
    if (im.complete && im.naturalWidth) return Promise.resolve();
    return new Promise((resolve, reject) => {
      im.onload = resolve;
      im.onerror = reject;
    });
  }
  const direct = location.hash === '#hy-gif';
  const ready = Promise.all([
    loaded(cast),
    loaded(city),
    loaded(raccoon),
    document.fonts.load('22px B'),
    document.fonts.load('40px D'),
  ]);
  function rounded(c, x, y, w, h, r, fill, line, strokeWidth = 4) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (line) {
      c.strokeStyle = line;
      c.lineWidth = strokeWidth;
      c.stroke();
    }
  }
  function dot(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, 2 * pi);
    c.fillStyle = color;
    c.fill();
  }
  function draw(c, d, fill, line, w = 3) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (line) {
      c.lineWidth = w;
      c.strokeStyle = line;
      c.stroke(p);
    }
  }
  function text(c, t, x, y, n, font = 'B', color = ink, align = 'left', width = 720) {
    c.font = n + 'px ' + font + ',sans-serif';
    c.textAlign = align;
    c.fillStyle = color;
    c.fillText(t, x, y, width);
  }
  function glint(c, x, y, s, color = paper, a = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s / 20, s / 20);
    draw(c, 'M0 -20Q2 -2 20 0 Q2 2 0 20Q-2 2 -20 0 Q-2 -2 0 -20Z', color);
    c.restore();
  }
  function boat(c, x, y, w, color) {
    c.save();
    c.translate(x, y);
    c.scale(w, w);
    draw(c, 'M-34 0H35L18 11H-21Z M-22 -4L0 -45V-4Z M4 -39L22 -4H4Z', color);
    c.restore();
  }
  function stationery(c, x, y, a, accent) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    rounded(c, -42, -53, 84, 106, 4, paper, ink);
    for (let n = 0; n < 5; n++) rounded(c, -30, -32 + n * 14, n === 4 ? 29 : 58, 3, 1, ink);
    draw(c, 'M-15 -10L14 26M-15 22L20 -12', null, accent, 7);
    c.restore();
  }
  // Print backgrounds are cached. Only the foreground performance changes on a frame.
  const sets = new Map();
  const thumbnails = new Map();
  function scenery(role, small) {
    const cache = small ? thumbnails : sets;
    if (cache.has(role.code)) return cache.get(role.code);
    const cv = document.createElement('canvas');
    cv.width = small ? 300 : 1080;
    cv.height = small ? 214 : 771;
    const c = cv.getContext('2d');
    c.scale(cv.width / 720, cv.height / 514);
    const { code, color } = role;
    const fills = {
      EDIT: '#303065',
      AUTO: '#79d1ea',
      CITE: '#143831',
      SPEC: '#194683',
      PLUS: '#42245e',
      IDEA: '#242255',
      LOVE: '#982747',
      SAVE: '#194041',
    };
    const bg = fills[code];
    rounded(c, 0, 0, 720, 514, 0, bg);
    // Backlit poster with ink rays and a different set for each character.
    if (code === 'SPEC') {
      for (let i = 0; i < 720; i += 31) {
        c.fillStyle = i % 155 ? '#72a6d260' : '#9bd4fb8c';
        c.fillRect(i, 0, 1, 515);
        c.fillRect(0, i, 720, 1);
      }
      draw(
        c,
        'M37 110h98v263h-98z M44 226H128M85 69v330M625 88v282M589 340h88M658 95v312M19 423H682',
        null,
        paper,
        2,
      );
      for (const [x, y] of [
        [86, 212],
        [625, 190],
        [625, 328],
      ]) {
        dot(c, x, y, 42, paper);
        dot(c, x, y, 40, bg);
        dot(c, x, y, 5, paper);
      }
      text(c, '90°', 44, 386, 23, 'D', paper);
    } else if (code === 'AUTO') {
      dot(c, 355, 239, 210, '#ffe28a');
      rounded(c, 0, 268, 720, 200, 0, '#357dc0');
      for (let j = 0; j < 53; j++)
        rounded(
          c,
          (j * j * 53) % 720,
          273 + ((j * 43) % 155),
          15 + (j % 7) * 7,
          4,
          2,
          j % 2 ? '#7dd3e7' : '#bee6f0',
        );
      boat(c, 574, 281, 0.87, ink);
      boat(c, 149, 290, 0.6, paper);
      for (const b of [-1, 1]) {
        c.save();
        if (b === -1) {
          c.translate(720, 0);
          c.scale(-1, 1);
        }
        draw(c, 'M-15 435Q38 235 75 125Q58 279 21 435Z', ink);
        for (let j = 0; j < 7; j++) {
          c.save();
          c.translate(72, 134);
          c.rotate(j * 0.74 - 3.35);
          draw(c, 'M0 0 Q45 -69 132 4 Q91 -14 79 -6 L78 -17L67 -7 Q30 -16 0 0Z', ink);
          c.restore();
        }
        c.restore();
      }
    } else {
      for (let i = 0; i < 22; i++) {
        c.save();
        c.globalAlpha = 0.11;
        c.translate(360, 242);
        c.rotate((2 * pi * i) / 22);
        draw(c, 'M0 0 L520 0 520 61Z', color);
        c.restore();
      }
      if (code === 'SAVE' || code === 'CITE') {
        for (let r = 0; r < 4; r++) {
          for (let j = 0; j < 32; j++) {
            const h = 61 + ((j * 83 + r * 9) % 44);
            rounded(
              c,
              24 * j - 8,
              112 + r * 115 - h,
              22,
              h,
              2,
              ['#a47b65', '#bb6743', '#617168', '#448089', '#9884b3'][(j + r * 3) % 5],
              ink,
              2,
            );
            rounded(c, 24 * j - 5, 112 + r * 115 - h + 10, 15, 16, 1, paper);
          }
          rounded(c, 0, 112 + r * 115, 720, 10, 0, ink);
        }
        rounded(c, 0, 0, 720, 514, 0, '#110d2e70');
      }
      dot(c, 360, 246, 217, ink);
      dot(c, 360, 246, 212, color);
      if (code === 'PLUS') {
        for (let i = 0; i < 5; i++) {
          c.save();
          c.translate(i % 2 ? 646 : 73, 100 + 74 * i);
          c.rotate(i % 2 ? 0.18 : -0.17);
          rounded(c, -39, -37, 78, 74, 1, yellow, ink);
          rounded(c, -40, -37, 80, 14, 0, '#f7a520', ink, 3);
          text(c, '+' + (i + 1), 2, 17, 36, 'D', ink, 'center');
          c.restore();
        }
      }
      if (code === 'EDIT') {
        stationery(c, 76, 184, -0.32, '#e43a23');
        stationery(c, 99, 356, 0.49, '#e43a23');
        stationery(c, 656, 326, -0.28, '#e43a23');
        stationery(c, 634, 131, 0.28, '#e43a23');
      }
      if (code === 'IDEA') {
        for (const i of [-1, 1]) {
          c.save();
          c.translate(360, 0);
          c.scale(i, 1);
          draw(c, 'M-342 143L-212 29L-259 129L-208 114L-325 312L-280 158Z', yellow, ink, 6);
          c.restore();
        }
      }
      if (code === 'LOVE') {
        for (let i = 0; i < 5; i++) {
          c.save();
          c.translate(i % 2 ? 630 : 77, 115 + 67 * i);
          c.rotate(i % 2 ? 0.32 : -0.21);
          draw(
            c,
            'M0 30 C-69 -8 -15 -49 0 -23 C20 -54 65 -10 0 30Z',
            i % 3 ? paper : yellow,
            ink,
            4,
          );
          c.restore();
        }
      }
    }
    rounded(c, -4, 427, 728, 97, 0, code === 'AUTO' ? '#f7c965' : color, ink, 5);
    if (code !== 'AUTO') draw(c, 'M0 464H720 M-10 473H730', null, ink, 3);
    for (let i = 0; i < 4; i++) {
      dot(c, 42 + (i % 2) * 628, 443 + Math.floor(i / 2) * 49, 6, ink);
      dot(c, 40 + (i % 2) * 628, 441 + Math.floor(i / 2) * 49, 2, paper);
    }
    c.beginPath();
    for (let y = 0; y <= 515; y += 6)
      for (let x = y % 12 ? 0 : 3; x <= 720; x += 6) {
        c.moveTo(x + 1, y);
        c.arc(x, y, 1.03, 0, 2 * pi);
      }
    c.fillStyle = 'rgba(22,10,24,.16)';
    c.fill();
    c.beginPath();
    c.ellipse(360, 438, 172, 13, 0, 0, pi * 2);
    c.fillStyle = '#15132b99';
    c.fill();
    cache.set(code, cv);
    if (sets.size > 3) sets.delete(sets.keys().next().value);
    return cv;
  }
  function cue(c, code, t) {
    const appear = ease(5.48, 5.68, t),
      leave = ease(7.34, 7.68, t);
    if (!appear || leave === 1) return;
    c.save();
    c.globalAlpha *= appear - leave;
    const k = 0.75 + 0.25 * appear + 0.08 * Math.sin(pi * ease(5.54, 5.9, t));
    c.translate(605, 116 + 15 * (1 - appear) - 20 * leave);
    c.rotate(0.058);
    c.scale(k, k);
    rounded(c, -88, -52, 190, 118, 19, ink);
    rounded(c, -95, -59, 190, 118, 19, paper, ink, 5);
    draw(c, 'M-55 55L-87 91L-80 56', paper, ink, 5);
    dot(c, 83, -50, 17, '#fe523b');
    text(c, '1', 83, -42, 20, 'D', paper, 'center');
    text(c, notice[code][0], 0, -11, 27, 'B', ink, 'center', 161);
    if (t > 5.89) text(c, notice[code][1], 0, 30, 27, 'B', ink, 'center', 164);
    else for (let j = 0; j < 3; j++) dot(c, -20 + j * 18, 18 + 3 * Math.sin(t * 24 + j), 4, ink);
    c.restore();
  }
  function stage(c, role, t, small = false) {
    c.save();
    c.beginPath();
    c.rect(0, 0, 720, 514);
    c.clip();
    const code = role.code;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    if (code === 'LATE') {
      c.save();
      c.scale(720 / 1484, 514 / 1060);
      HYnight(c, city, t);
      HYactors.LATE(c, raccoon, t);
      c.restore();
    } else {
      c.drawImage(scenery(role, small), 0, 0, 720, 514);
      for (const [i, [x, y]] of [
        [103, 249],
        [182, 88],
        [578, 320],
        [516, 45],
        [138, 383],
        [663, 368],
      ].entries()) {
        const r = Math.sin(t * pi * 0.5 + i) * 0.48 + 0.51;
        glint(c, x, y, 6 + r * 18, i % 2 ? paper : yellow, r * 0.25);
      }
      c.save();
      c.translate(124, 6);
      c.scale(472 / 420, 472 / 420);
      HYactors[code](c, cast, t);
      c.restore();
    }
    if (!small) cue(c, code, t);
    c.restore();
  }
  function poster(c, role, t) {
    c.save();
    c.scale(c.canvas.width / 420, c.canvas.height / 530);
    const { name, num, code, color, quote } = role;
    rounded(c, 0, 0, 420, 530, 0, color);
    text(c, 'HUMAN YEARBOOK', 21, 29, 17, 'D');
    text(c, 'NO. ' + num + '   /   09', 399, 29, 16, 'D', ink, 'right');
    rounded(c, 20, 39, 380, 2, 0, ink);
    text(c, code, 19, 97, 56, 'D', ink, 'left', 166);
    text(c, name, 399, 94, 37, 'B', ink, 'right', 196);
    c.save();
    c.translate(0, 114);
    c.scale(420 / 720, 300 / 514);
    stage(c, role, t);
    c.restore();
    rounded(c, 0, 112, 420, 3, 0, ink);
    rounded(c, 0, 413, 420, 3, 0, ink);
    text(c, quote[0], 20, 459, 25, 'B', ink, 'left', 376);
    text(c, quote[1], 20, 495, 25, 'B', ink, 'left', 376);
    for (let i = 0; i < 42; i++) dot(c, i * 10 + 5, 517, 2, ink);
    c.restore();
  }
  async function encode(code, onProgress = () => {}, cancel = () => false) {
    await ready;
    const role = types[code];
    const cv = document.createElement('canvas');
    cv.width = 420;
    cv.height = 530;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const out = HYgif.create(420, 530, 8);
    // Warm the font rasterizer so the first frame uses the same antialiasing as the loop.
    poster(ctx, role, 0);
    for (let i = 0; i < 100; i++) {
      if (cancel()) return null;
      poster(ctx, role, i * 0.08);
      out.add(ctx.getImageData(0, 0, 420, 530).data);
      if ((i + 1) % 4 === 0) {
        onProgress(i + 1);
        if (!direct) await new Promise((r) => setTimeout(r, 0));
      }
    }
    cv.width = 0;
    return direct ? out.finish() : new Blob([out.finish()], { type: 'image/gif' });
  }
  window.HYstage = { ready, stage, poster, encode };
})();
