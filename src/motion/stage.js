// Public, character-only reels. No user stats or text are passed into this renderer.
(() => {
  const types = window.HYroles;
  const byId = (id) => document.getElementById(id);
  const ink = '#191637',
    paper = '#fff7e4',
    yellow = '#ffd449';
  const pi = Math.PI;
  function image(src) {
    const im = new Image();
    im.src = src;
    return im;
  }
  const cast = image(byId('cast').getAttribute('href'));
  const raccoon = image((byId('night') || byId('inkSource')).getAttribute(byId('night') ? 'href' : 'src'));
  const city = byId('citySource');
  const notice = {
    LATE: ['在吗？', '再改一下。'],
    EDIT: ['就这版！', '改回第一版。'],
    AUTO: ['你定吧。', '我先躺会儿。'],
    PLUS: ['顺便，', '再加八个。'],
    CITE: ['众所周知？', '众人名单呢？'],
    SPEC: ['偏了。', '两像素。'],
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
  // Each theatre has a painted set, animated scenery and articulated cels.
  // Render only the immutable set to a cache; prop and lighting cues remain live.
  const tau = 2 * pi,
    vermilion = '#e83220',
    teal = '#45ded5';
  const phase = (t, f = 1, i = 0) => Math.sin(((t * pi) / 4) * f + i);
  const windowed = (t, a, b, d, e) => ease(a, b, t) - ease(d, e, t);
  const impact = (t, a, w) => 1 - ease(0, w, Math.abs(t - a));
  function at(c, x, y, a, fn, k = 1) {
    c.save();
    c.translate(x, y);
    if (a) c.rotate(a);
    if (k !== 1) c.scale(k, k);
    fn();
    c.restore();
  }
  function rect(c, x, y, w, h, f) {
    c.fillStyle = f;
    c.fillRect(x, y, w, h);
  }
  function wash(c, x, y, u, v, ...colors) {
    const gr = c.createLinearGradient(x, y, u, v);
    colors.forEach((col, i) => gr.addColorStop(i / (colors.length - 1), col));
    return gr;
  }
  function gleam(c, x, y, r, middle, edge) {
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, middle);
    gr.addColorStop(1, edge);
    dot(c, x, y, r, gr);
  }
  function segment(c, x, y, u, v, col, w = 3) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  function oval(c, x, y, a, b, fill, stroke, width = 3, rot = 0) {
    c.beginPath();
    c.ellipse(x, y, a, b, rot, 0, tau);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function ripple(c, x, y, s, h, shift, depth, base, foam) {
    c.beginPath();
    c.moveTo(0, 514);
    for (let j = 0; j <= 724; j += 4)
      c.lineTo(x + j, y + h * Math.sin(j / s + shift) + h * 0.32 * Math.cos(j / 18 + shift));
    c.lineTo(724, 514);
    c.fillStyle = base;
    c.fill();
    c.strokeStyle = foam;
    c.lineWidth = depth;
    c.stroke();
  }
  function proof(c, x, y, angle, title, col, k = 1) {
    at(
      c,
      x,
      y,
      angle,
      () => {
        rounded(c, -63, -36, 126, 72, 7, '#fffae9e0', col, 5);
        rounded(c, -57, -30, 114, 60, 3, 'transparent', col, 2);
        text(c, title, 0, 14, 40, 'B', col, 'center', 108);
        for (let i = 0; i < 42; i++) dot(c, ((i * 67) % 122) - 61, ((i * 79) % 64) - 32, 1.3, '#fff9ec93');
      },
      k,
    );
  }
  function postcard(c, x, y, k = 1) {
    at(
      c,
      x,
      y,
      -0.15,
      () => {
        oval(c, 0, 0, 47, 47, null, '#372942c2', 4);
        oval(c, 0, 0, 39, 39, null, '#372942c2', 2);
        boat(c, 0, 4, 0.67, '#372942c2');
        for (let i = 0; i < 3; i++)
          at(c, -105, 2 + 10 * i, 0, () => {
            draw(c, 'M0 0q15 -8 30 0t30 0t30 0', null, '#372942c2', 3);
          });
      },
      k,
    );
  }
  function paperSet(c) {
    rect(c, 0, 0, 720, 514, '#f5bb3c');
    for (let i = 0; i < 30; i++) segment(c, 0, i * 22, 720, i * 22 - 128, '#55391b34', 1.5);
    at(c, 354, 220, -0.11, () => {
      rounded(c, -244, -275, 525, 541, 2, '#67393466');
      rounded(c, -253, -281, 524, 538, 2, '#f8eee1', '#432521', 3);
      for (let i = 0; i < 15; i++) {
        segment(c, -239, -235 + i * 34, 258, -235 + i * 34, '#c2d1d5', 2);
        dot(c, -229, -249 + i * 34, 8, '#e0af51');
      }
      segment(c, -201, -277, -201, 250, '#ef7458', 2);
    });
    for (let j = 0; j < 2; j++) {
      at(c, j ? 684 : 51, 258, j ? -0.15 : 0.13, () => {
        let d = 'M-83 -300H80';
        for (let i = 0; i < 35; i++) d += ' L' + (65 + ((i * 7) % 24)) + ' ' + (-290 + i * 18);
        draw(c, d + 'H-83Z', j ? '#b693df' : '#fee9c6', ink, 2);
        for (let s = 0; s < 19; s++) rect(c, -59, -217 + s * 25, 55 + ((s * 47) % 61), 7, '#3a244436');
      });
    }
    stationery(c, 63, 310, 0.37, vermilion);
    stationery(c, 658, 99, 0.28, vermilion);
    stationery(c, 591, 223, -0.25, vermilion);
    at(c, 95, 115, -0.2, () => {
      rect(c, -66, -60, 136, 124, '#3b1e2544');
      rounded(c, -74, -67, 142, 126, 1, '#fffded', ink, 2);
      rect(c, -46, -81, 84, 27, '#ef6e59c8');
      text(c, 'v27', -47, 19, 74, 'D', ink);
      draw(c, 'M-66 37Q-23 26 59 35M-12 46Q-1 40 33 42', null, vermilion, 5);
    });
    draw(
      c,
      'M-12 418 L55 412 L83 424 L132 413 L229 420 L348 411 L380 420 L461 421 L488 430L559 418L589 426 L726 410V532H-12Z',
      paper,
      ink,
      4,
    );
    for (let j = 0; j < 4; j++) segment(c, 0, 436 + j * 29, 720, 439 + j * 29, '#aacbd8', 2);
    for (let i = 0; i < 11; i++) dot(c, 26 + i * 68, 485, 10, '#452627');
    segment(c, 0, 457, 720, 458, vermilion, 2);
    oval(c, 362, 420, 199, 27, '#522c2073');
  }
  function editPass(c, t) {
    const revision = ease(1.61, 1.98, t) - ease(4.3, 4.74, t) + ease(5.78, 6.14, t) - ease(7.5, 7.94, t);
    const stamp = impact(t, 0.87, 0.3) + impact(t, 4.98, 0.28);
    proof(c, 622, 341, -0.34, '定稿', vermilion, 1 + 0.24 * stamp);
    if (revision > 0)
      at(c, 622, 341, -0.34, () => {
        segment(c, -64, -32, -64 + 134 * revision, -32 + 75 * revision, '#262139', 10);
        segment(c, -60, 41, -60 + 128 * revision, 41 - 87 * revision, '#262139', 10);
      });
    for (let i = 0; i < 5; i++) {
      const f = (i / 5 + t / 4) % 1,
        x = (i % 2 === 0 ? 110 : 617) + 57 * phase(t, 2, i);
      if (x > 535 && f > 0.48 && f < 0.76) continue;
      at(
        c,
        x,
        -32 + f * 603,
        f * 6 + i,
        () => {
          draw(c, 'M-22 -19L28 -12L22 21L7 17L-6 21L-21 15Z', paper, ink, 2.6);
          draw(c, 'M-15 -10L18 -6 M-16 -2L7 1', null, '#886e57', 2.7);
          draw(c, 'M-3 -8L11 13 M-4 11L13 -7', null, vermilion, 3);
        },
        0.56 + 0.44 * f,
      );
    }
  }
  function beachSet(c) {
    rect(c, 0, 0, 720, 514, wash(c, 0, 0, 0, 270, '#159ac4', '#71e1e3', '#ffedb0'));
    dot(c, 364, 215, 177, '#ffe977');
    for (const [x, y, k] of [
      [151, 77, 1],
      [487, 125, 1.24],
      [272, 150, 0.61],
    ])
      at(
        c,
        x,
        y,
        0,
        () => {
          draw(c, 'M-74 8Q-49 -7 -38 0C-21 -42 11 -32 29 -8Q52 -13 79 8Z', '#fff9df');
        },
        k,
      );
    rect(c, 0, 260, 720, 170, wash(c, 0, 260, 0, 433, '#095398', '#069da7', '#a7ffdd'));
    for (let j = 0; j < 52; j++)
      rounded(
        c,
        (j * j * 53) % 720,
        265 + ((j * 43) % 123),
        15 + (j % 7) * 7,
        3,
        1.5,
        j % 2 ? '#f7fff7a8' : '#abeadf8c',
      );
    ripple(c, 0, 378, 82, 19, 0.2, 12, '#f7cc71', paper);
    for (const b of [-1, 1])
      at(c, b === 1 ? 0 : 720, 0, 0, () => {
        c.scale(b, 1);
        draw(c, 'M-13 404Q24 230 71 116Q54 243 14 401Z', '#192d42');
        for (let j = 0; j < 7; j++)
          at(c, 68, 115, j * 0.74 - 3.35, () => {
            draw(c, 'M0 0 Q45 -76 138 4 Q91 -14 79 -6 L78 -19L65 -8 Q30 -16 0 0Z', '#192d42');
          });
        draw(
          c,
          'M-4 518V427Q10 440 21 476Q16 426 50 397Q60 421 45 459Q85 419 101 436L77 472Q116 449 163 481L86 511Z',
          '#117464',
          ink,
          3,
        );
        draw(c, 'M22 492L34 436 M29 492L76 452 M62 494L109 482', null, '#6bb981', 3);
      });
    postcard(c, 570, 88, 0.97);
    oval(c, 365, 425, 207, 26, '#9b443468');
    for (let i = 0; i < 80; i++) dot(c, (i * 151) % 720, 409 + ((i * 53) % 109), 1 + (i % 3), '#6028304f');
  }
  function beachPass(c, t) {
    boat(c, 132 + 28 * phase(t), 267 + 4 * phase(t, 3), 0.74, ink);
    for (let i = 0; i < 6; i++) {
      const x = i % 2 ? 570 : 101,
        y = 285 + ((i * 13) % 74);
      glint(c, x + 7 * i + 9 * phase(t, 2, i), y, 5 + 4 * phase(t, 4, i), paper);
    }
    const x = 603 + 32 * phase(t),
      y = 337 + 7 * phase(t, 3);
    oval(c, x, y, 55, 7, '#04486799', paper, 2);
    at(c, x, y, 0.66 + 0.17 * phase(t, 3), () => {
      draw(c, 'M-24 -5L-23 -44Q-23 -51 -9 -58L-9 -79 H9 V-58Q23 -53 23 -44 V-5Z', '#54ebd8', ink, 4);
      rounded(c, -12, -89, 24, 17, 3, '#c28743', ink, 3);
      rounded(c, -14, -77, 28, 8, 2, '#95ffe2', ink, 3);
      rounded(c, -15, -45, 31, 35, 4, paper, ink, 2);
      draw(c, 'M-10 -37H8M-10 -30H2M-10 -24H11', null, ink, 2);
      draw(c, 'M-16 -49L-10 -53 M-20 -37V-14', null, paper, 3);
    });
    draw(c, 'M' + (x - 44) + ' ' + (y - 6) + 'q11 -9 22 0t22 0t22 0t22 0', null, paper, 5);
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.25 + i / 3) % 1;
      at(c, 98 + f * 520, 68 + 31 * Math.sin(f * pi + i), 0, () => {
        const h = 8 + 6 * phase(t, 7, i);
        draw(c, 'M-15 ' + -h + 'Q-6 -6 0 0Q5 -7 15 ' + -h, null, ink, 3);
      });
    }
  }

  // Five by seven display for the arcade cabinet. Pixel art exists in its own
  // low-resolution buffer rather than softening the ink cels with a CSS filter.
  const bitmap = {
    A: [14, 17, 17, 31, 17, 17, 17],
    B: [30, 17, 17, 30, 17, 17, 30],
    C: [15, 16, 16, 16, 16, 16, 15],
    E: [31, 16, 16, 30, 16, 16, 31],
    G: [15, 16, 16, 23, 17, 17, 15],
    H: [17, 17, 17, 31, 17, 17, 17],
    I: [14, 4, 4, 4, 4, 4, 14],
    K: [17, 18, 20, 24, 20, 18, 17],
    L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17],
    N: [17, 25, 25, 21, 19, 19, 17],
    O: [14, 17, 17, 17, 17, 17, 14],
    P: [30, 17, 17, 30, 16, 16, 16],
    R: [30, 17, 17, 30, 20, 18, 17],
    S: [15, 16, 16, 14, 1, 1, 30],
    T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14],
    V: [17, 17, 17, 17, 17, 10, 4],
    W: [17, 17, 17, 21, 21, 27, 17],
    X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 10, 4, 4, 4, 4],
    0: [14, 17, 19, 21, 25, 17, 14],
    1: [4, 12, 4, 4, 4, 4, 14],
    2: [14, 17, 1, 2, 4, 8, 31],
    3: [30, 1, 1, 14, 1, 1, 30],
    4: [2, 6, 10, 18, 31, 2, 2],
    5: [31, 16, 16, 30, 1, 1, 30],
    6: [14, 16, 16, 30, 17, 17, 14],
    7: [31, 1, 2, 4, 8, 8, 8],
    8: [14, 17, 17, 14, 17, 17, 14],
    9: [14, 17, 17, 15, 1, 1, 14],
    '+': [0, 4, 4, 31, 4, 4, 0],
    '!': [4, 4, 4, 4, 4, 0, 4],
    '-': [0, 0, 0, 31, 0, 0, 0],
  };
  function pixels(c, word, x, y, size, col) {
    for (const [i, ch] of Array.from(word).entries()) {
      const glyph = bitmap[ch];
      if (!glyph) continue;
      glyph.forEach((row, j) => {
        for (let n = 0; n < 5; n++)
          if (row & (16 >> n)) rect(c, x + (i * 6 + n) * size, y + j * size, size, size, col);
      });
    }
  }
  function coin(c, x, y, size, roll = 0) {
    at(
      c,
      x,
      y,
      0,
      () => {
        c.scale(0.23 + 0.77 * Math.abs(Math.cos(roll)), 1);
        for (const [n, color] of [
          [0, ink],
          [1, '#ff8e1c'],
          [2, '#ffeb48'],
        ]) {
          rect(c, -4 + n, -6 + n, 8 - 2 * n, 12 - 2 * n, color);
          rect(c, -5 + n, -4 + n, 10 - 2 * n, 8 - 2 * n, color);
        }
        rect(c, -1, -3, 2, 6, '#c0581a');
        rect(c, -2, -3, 1, 6, paper);
        rect(c, -3, -4, 3, 1, paper);
      },
      size,
    );
  }
  function arcadeSet(c) {
    rect(c, 0, 0, 720, 514, wash(c, 0, 0, 0, 465, '#09093b', '#363795', '#f77ca7'));
    for (let j = 0; j < 103; j++)
      rect(c, ((j * 37) % 180) * 4, ((j * j * 11) % 89) * 4, 4, j % 5 ? 4 : 8, '#fffef0');
    for (let j = 0; j < 43; j++) {
      const y = j * 8 + 38,
        radius = Math.round(Math.sqrt(175 ** 2 - (j * 8 - 168) ** 2) / 4) * 4;
      rect(c, 360 - radius, y, radius * 2, j < 25 ? 8 : 5, j < 23 ? '#ffbb44' : '#ff7063');
    }
    for (let i = 0; i < 21; i++) {
      const h = ((i * 21) % 19) * 8 + 92;
      rect(c, i * 36, 435 - h, 36, h, '#201953');
      for (let j = 0; j < Math.floor(h / 20); j++) {
        const x = i * 36 + 4,
          y = 446 - h + j * 20;
        rect(c, x, y, 8, 8, (j * i) % 3 ? teal : '#655899');
        if (j % 3) rect(c, x + 16, y, 8, 8, '#f5b746');
      }
    }
    for (const [x, y] of [
      [-4, 183],
      [572, 236],
      [18, 332],
      [600, 381],
    ]) {
      rect(c, x - 5, y - 5, 178, 40, ink);
      rect(c, x, y, 166, 28, '#fd647b');
      for (let i = 0; i < 5; i++) {
        rect(c, x + 32 * i + 3, y + 4, 27, 20, '#7a348d');
        rect(c, x + 32 * i + 6, y + 4, 20, 6, '#ec659a');
      }
      rect(c, x, y, 166, 5, '#ffdf94');
    }
    rect(c, 0, 426, 720, 88, ink);
    rect(c, 0, 430, 720, 6, teal);
    for (let j = 0; j < 36; j++) rect(c, j * 20, 439, 12, 5, '#4990b8');
    pixels(c, '1UP', 28, 54, 5, '#ff727b');
    for (let j = 0; j < 3; j++) {
      const x = 26 + j * 45;
      for (const [row, n] of [54, 127, 127, 62, 28, 8].entries())
        for (let i = 0; i < 7; i++) if (n & (64 >> i)) rect(c, x + i * 5, 99 + row * 5, 5, 5, '#ff5a7d');
      rect(c, x + 5, 104, 6, 6, paper);
    }
    pixels(c, 'LV-1', 585, 36, 5, teal);
  }
  function arcadePass(c, t) {
    const steps = [0.74, 1.31, 2.34, 3.62, 4.15, 4.68, 4.91, 5.11];
    const score = t > 7.77 ? 0 : steps.filter((n) => t >= n).length,
      more = t > 5.57 && t <= 7.77,
      done = score === 8 && !more;
    coin(c, 573, 109, 3, pi * t);
    pixels(c, 'X0' + (more ? 0 : score), 603, 93, 5, yellow);
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.5 + i / 3) % 1;
      coin(c, 46 + i * 41, 287 - 17 * Math.sin(f * pi), 3, f * tau);
    }
    for (const [i, t0] of steps.entries()) {
      if (t < t0 || t > t0 + 0.56) continue;
      const f = (t - t0) / 0.56,
        x = i % 2 ? 612 : 82,
        y = 246 - 64 * f;
      rect(c, x - 8, y - 8, 84, 49, ink);
      pixels(c, '+1', x, y, 5, paper);
    }
    if (more) {
      for (let i = 0; i < 8; i++) {
        const f = (t - 5.57) * 0.88 - i * 0.053;
        if (f < 0 || f > 1) continue;
        const x = (i % 2 === 0 ? 40 : 571) + (i % 4) * 30 + 20 * Math.sin(f * pi + i);
        const y = 360 - 302 * Math.sin(f * pi) + f * 200;
        coin(c, x, y, 5, tau * f);
      }
    }
    const word = more ? 'NEXT +8!' : done ? 'CLEAR!' : 'STAGE 01';
    pixels(c, word, more || !done ? 194 : 228, 460, 5, more ? '#ff809f' : yellow);
  }
  function fileSet(c) {
    rect(c, 0, 0, 720, 514, wash(c, 0, 0, 0, 466, '#392c21', '#a87145', '#694932'));
    for (let i = 0; i < 8000; i++) {
      const x = (((i * 41) % 911) / 911) * 720,
        y = (((i * i * 73) % 5177) / 5177) * 514;
      rect(c, x, y, 1 + (i % 5), 2 + (i % 2), i % 3 ? '#e6ba7d26' : '#140f0860');
    }
    const board = [
      [82, 95, -0.24],
      [186, 244, 0.15],
      [601, 199, -0.18],
      [647, 58, 0.19],
      [353, 34, 0.08],
      [650, 322, 0.18],
      [75, 341, -0.12],
    ];
    for (const [j, [x, y, a]] of board.entries())
      at(c, x, y, a, () => {
        rounded(c, -53, -11, 122, 130, 1, '#241a1bb0');
        rounded(c, -60, -17, 121, 129, 1, j % 3 ? '#f1dba9' : '#fff3d7', '#412526', 2);
        if (j === 0 || j === 3 || j === 6) {
          rect(c, -47, -6, 95, 86, '#40534e');
          dot(c, 0, 24, 19, '#1a2726');
          draw(c, 'M-38 80Q-41 45 0 42 Q41 45 38 80Z', '#1a2726');
          text(c, '?', 1, 48, 53, 'D', '#ffde75', 'center');
          rect(c, -40, 89, 71, 6, '#62432c');
        } else {
          for (let i = 0; i < 9; i++)
            rect(c, -48, i * 11, 43 + ((i * 57) % 51), i ? 3 : 6, i % 4 ? '#796148' : '#322024');
          rect(c, -40, 52, 77, 11, '#2c1e20');
        }
      });
    for (const [a, b] of [
      [0, 1],
      [0, 4],
      [1, 3],
      [1, 6],
      [3, 5],
      [4, 2],
      [6, 2],
      [5, 4],
    ]) {
      const [x, y] = board[a],
        [u, v] = board[b];
      segment(c, x, y + 4, u, v + 4, '#28161466', 5);
      segment(c, x, y, u, v, '#ff3526', 4);
    }
    for (const [x, y] of board) {
      dot(c, x + 2, y + 3, 9, ink);
      dot(c, x, y, 8, vermilion);
      dot(c, x - 2, y - 3, 3, paper);
    }
    rect(c, 0, 424, 720, 90, '#263731');
    for (let i = 0; i < 10; i++) segment(c, 0, 424 + i * 11, 720, 424 + i * 11, '#9b9b7f45', 2);
    oval(c, 360, 430, 213, 24, '#0e1917a6');
    draw(c, 'M-2 444H144L170 461H345V519H-5Z', '#d6a655', ink, 3);
    for (let i = 0; i < 5; i++) rect(c, 178, 480 + i * 6, 136 - i * 18, 3, '#422c19');
  }
  function searchPass(c, t) {
    const x = 284 + 149 * phase(t, 2, -1.3),
      y = 208 - 81 * phase(t);
    const gr = c.createRadialGradient(x, y, 77, x, y, 416);
    gr.addColorStop(0, '#fae4a75c');
    gr.addColorStop(0.53, '#f5e9b01c');
    gr.addColorStop(1, '#121515ab');
    rect(c, 0, 0, 720, 514, gr);
    const check = ease(0.35, 1.47, t) - ease(7.61, 7.96, t);
    if (check > 0)
      at(c, 85, 135, -0.49, () => {
        c.beginPath();
        c.ellipse(0, 0, 64, 48, 0, 0, tau * check);
        c.lineWidth = 6;
        c.strokeStyle = vermilion;
        c.stroke();
      });
    const solved = windowed(t, 5.59, 5.75, 7.28, 7.79);
    if (solved) proof(c, 625, 343, 0.29, '结案', vermilion, solved * (1 + 0.3 * impact(t, 5.76, 0.22)));
  }
  function draftingSet(c) {
    rect(c, 0, 0, 720, 514, wash(c, 0, 0, 690, 511, '#12356e', '#096db4', '#0b3578'));
    for (let i = 0; i < 720; i += 16) {
      const col = i % 80 ? '#a4f7fa34' : '#bbffff83';
      rect(c, i, 0, 1, 514, col);
      rect(c, 0, i, 720, 1, col);
    }
    for (let i = 0; i < 120; i++) {
      rect(c, 6 * i + 2, 0, 2, i % 10 ? (i % 5 ? 7 : 13) : 22, paper);
      rect(c, 708, 6 * i + 2, i % 10 ? 7 : 12, 2, paper);
    }
    draw(
      c,
      'M24 72H175 M24 236H175 M32 80V226 M26 92L32 81 L38 92M26 216L32 227L38 216 M22 382H146L22 259ZM54 366H106L54 313Z M543 389H680V244H598V250H550ZM550 389L679 245',
      null,
      '#f2fff9',
      2,
    );
    for (let j = 0; j < 9; j++) rect(c, 73 + j * 9, 384, 2, j % 3 ? 6 : 10, paper);
    text(c, '45°', 77, 351, 18, 'D', paper);
    for (let j = 0; j < 3; j++) {
      const x = 601 + j * 44;
      oval(c, x, 302, 17, 17, null, paper, 2);
      segment(c, x, 277, x, 329, paper, 1);
    }
    rounded(c, -4, 436, 728, 91, 0, '#c2e2ef', ink, 5);
    for (let j = 0; j < 90; j++) rect(c, j * 8, 438, 2, j % 5 ? 12 : 23, '#144274');
    for (let j = 1; j < 12; j++) text(c, String(j * 10), j * 60, 487, 21, 'D', '#234b85', 'center');
    oval(c, 373, 428, 202, 13, '#0a224888');
    oval(c, 621, 129, 62, 62, '#d0e8f1', ink, 4);
    oval(c, 621, 129, 53, 53, '#0e3655', ink, 2);
    for (let i = 0; i < 21; i++)
      at(c, 621, 129, -pi * 0.75 + i * 0.075 * pi, () => {
        rect(c, -1.5, -52, 3, i % 5 ? 7 : 15, i > 16 ? '#ff8661' : paper);
      });
    text(c, 'PX', 621, 166, 20, 'D', paper, 'center');
  }
  function gaugePass(c, t) {
    const adjust = ease(1.3, 2.46, t) - ease(2.97, 3.84, t) + ease(4.18, 5.52, t) - ease(6.95, 7.93, t);
    const degrees = (1 - adjust) * 1.87 + 0.19 * phase(t, 8) * (1 - adjust);
    at(c, 621, 129, degrees, () => {
      draw(c, 'M-6 9L0 -47L6 9Z', yellow);
      dot(c, 0, 0, 7, vermilion);
    });
    const col = adjust > 0.98 ? '#9dffbf' : yellow;
    const y = 140,
      x = 101;
    oval(c, x, y, 40, 40, null, paper, 2);
    segment(c, x - 53, y, x + 53, y, paper, 1);
    segment(c, x, y - 57, x, y + 58, paper, 1);
    const offset = 25 * (1 - adjust);
    oval(c, x + offset, y - offset, 39, 39, null, col, 4);
    dot(c, x + offset, y - offset, 5, col);
    text(c, adjust > 0.98 ? '0 PX' : '+2 PX', 112, 226, 32, 'D', col, 'center');
    rect(c, 0, 381 - 314 * adjust, 720, 3, '#a1ffe7c4');
  }

  function planet(c, x, y, r, angle, col1, col2) {
    at(
      c,
      x,
      y,
      angle,
      () => {
        oval(c, 0, 2, 88, 17, null, '#ffe092', 9);
        dot(c, 0, 0, 53, ink);
        dot(c, 0, 0, 49, wash(c, -33, -38, 18, 44, col1, col2));
        c.beginPath();
        c.arc(0, 0, 49, 0, tau);
        c.clip();
        for (const [j, dy] of [-32, -25, -11, 15, 34].entries()) {
          draw(c, 'M-58 ' + dy + 'q57 8 118 -12', null, j % 2 ? '#060a293a' : '#fff5a37d', 4);
        }
      },
      r / 50,
    );
    at(
      c,
      x,
      y,
      angle,
      () => {
        draw(c, 'M-87 3C-82 26 84 26 87 3', null, '#ffe69c', 9);
        glint(c, -23, -27, 11, paper);
      },
      r / 50,
    );
  }
  function starSet(c) {
    rect(c, 0, 0, 720, 514, wash(c, 0, 0, 584, 539, '#0b0b42', '#351a76', '#112a76'));
    gleam(c, 70, 420, 300, '#cb4cddbe', '#c630ed00');
    gleam(c, 535, 63, 290, '#3464d7c0', '#483ad400');
    for (let i = 1; i < 510; i++) {
      const x = (i * 811) % 719,
        y = ((i * i * 113) % 733) * 0.707;
      dot(c, x, y, i % 7 ? 0.85 : 2, i % 3 ? '#ffe8c2d9' : '#e6f7ffff');
    }
    for (let i = 0; i < 10; i++)
      oval(
        c,
        349,
        239,
        230 + i * 17,
        107 + i * 15,
        null,
        i % 2 ? '#c2d5ff4d' : '#ffbbe54b',
        i % 3 === 0 ? 2.9 : 1,
        -0.57,
      );
    oval(c, 347, 249, 250, 190, '#130f4d88', '#ca8dff8e', 7, -0.55);
    gleam(c, 314, 183, 162, '#0952ab86', '#33135200');
    for (let i = 0; i < 12; i++) {
      const x = i * 84 - 48,
        y = 507 - 32 * Math.cos(i * 2);
      dot(c, x, y, 78, wash(c, 0, y - 83, 0, y + 12, '#ffb6ea', '#a375fa', '#624dc2'));
      oval(c, x - 21, y - 44, 26, 15, '#ffcbed95', null, 0, -0.68);
    }
    oval(c, 342, 433, 151, 27, '#34226d');
    oval(c, 342, 434, 150, 30, null, '#88f2ff', 9, -0.08);
  }
  function orbitPass(c, t) {
    const leap = impact(t, 1.1, 0.46) + impact(t, 3.0, 0.56) + impact(t, 6.13, 0.74);
    for (let j = 0; j < 26; j++) {
      const f = (j / 26 + t / 8) % 1;
      const a = 3.23 + 2.5 * Math.sin(f * 3 + 0.4) + j * 7;
      const radius = 184 + f * f * 213;
      const dx = Math.cos(a),
        dy = 0.83 * Math.sin(a);
      const x = 349 + dx * radius,
        y = 225 + dy * radius;
      const tail = 4 + leap * (10 + (j % 4) * 7);
      segment(c, x, y, x + dx * tail, y + dy * tail, j % 3 ? '#905bfa99' : '#9df9ffdf', 2.7);
      if (j % 4 === 0) glint(c, x, y, 8 + phase(t, 4, j) * 6, paper);
    }
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.5 + i * 0.2) % 1;
      oval(
        c,
        343,
        432,
        150 + 110 * u,
        28 + 18 * u,
        null,
        'rgba(139,246,253,' + 0.68 * (1 - u) + ')',
        3,
        -0.08,
      );
    }
    planet(
      c,
      96 + 18 * phase(t),
      135 + 14 * phase(t, 3),
      53,
      -0.23 + 0.12 * phase(t, 2),
      '#ffe887',
      '#ff522e',
    );
    planet(
      c,
      635 + 16 * phase(t, 2),
      292 + 20 * phase(t),
      45,
      0.56 + 0.15 * phase(t, 2),
      '#a2ffe7',
      '#4573ed',
    );
    planet(c, 595 + 42 * phase(t), 67 + 18 * phase(t, 2), 19, -0.38, '#f88ada', '#ab2f86');
    for (let i = 0; i < 6; i++)
      glint(
        c,
        (i * 161 + 35) % 710,
        50 + ((i * 187) % 303),
        13 + 10 * phase(t, 4, i),
        i % 2 ? paper : yellow,
        0.26 * phase(t, 3),
      );
  }
  function bonbon(c, x, y, s, a = 0, pink = false) {
    at(
      c,
      x,
      y,
      a,
      () => {
        const d = 'M0 40 C-86 -7 -26 -59 0 -28 C26 -58 84 -6 0 40Z';
        at(c, 1, 6, 0, () => draw(c, d, '#7e153840'));
        draw(
          c,
          d,
          pink
            ? wash(c, -18, -32, 4, 37, '#ffd4d8', '#fc666e', '#ac214f')
            : wash(c, -17, -30, 8, 39, '#fffcf2', '#ffde82', '#fa8a4e'),
          '#fff4dba0',
          2.6,
        );
        oval(c, -24, -19, 10, 5, '#ffffffd4', null, 0, -0.64);
        oval(c, -30, -8, 3, 3, '#fff8ee');
      },
      s,
    );
  }
  function confectionSet(c) {
    rect(c, 0, 0, 720, 514, wash(c, 0, 0, 0, 514, '#ed827e', '#ffc6b6', '#ffebbe'));
    for (let i = -1; i <= 9; i++) rect(c, 8 + i * 91, 0, 45, 514, '#fff3c931');
    for (let i = -1; i <= 6; i++) rect(c, 0, 8 + i * 91, 720, 45, '#fff3c931');
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 14; i++) {
        const x = 59 * i - 23 + 24 * (j % 2),
          y = [408, 450, 499][j] + 7 * Math.cos(i * 2);
        dot(c, x, y, 51, wash(c, x, y - 52, x + 12, y + 56, '#fffcf2', '#ffdbbd', '#faadad'));
        oval(c, x - 15, y - 29, 17, 9, '#fffdf0', null, 0, -0.36);
      }
    for (let i = 0; i < 10; i++) {
      const x = 79 * i,
        y = 23 + 32 * Math.sin((pi * x) / 710);
      dot(c, x, y, 45, wash(c, x, y - 30, x, y + 43, '#fff8dd', '#fff2dc', '#f4b897'));
      oval(c, x - 13, y + 15, 18, 9, '#fffcf1', null, 0, 0.48);
    }
    for (let i = 0; i < 38; i++) {
      const x = (i * 87) % 720,
        y = 406 + ((i * 11) % 108);
      at(c, x, y, i * 1.3, () =>
        rounded(c, -8, -3, 16, 6, 3, ['#fc7885', '#4557ae', '#ffcd37', '#7fdbcd'][i % 4]),
      );
    }
    for (const [x, y, k, a] of [
      [82, 141, 1, -0.4],
      [621, 112, 1, 0.33],
      [145, 213, 0.55, 0.27],
      [570, 224, 0.5, -0.3],
    ])
      bonbon(c, x, y, k, a, x !== 145 && x !== 621);
    oval(c, 369, 442, 207, 27, '#b352536f');
  }
  function piggy(c, x, y, bump) {
    at(
      c,
      x,
      y,
      0,
      () => {
        draw(c, 'M48 2C74 7 75 -28 59 -23Q47 -13 66 -8Q78 -5 78 -25', null, '#af3e65', 5);
        for (const dx of [-24, 32]) rounded(c, dx, 25, 18, 25, 7, '#cb556d');
        oval(c, 0, 0, 62, 43, wash(c, -14, -39, 11, 39, '#ffded2', '#ff8992', '#d53261'));
        rounded(c, -3, -40, 35, 7, 4, '#923250');
        draw(c, 'M-43 -29Q-38 -55 -27 -46L-11 -24Q-32 -18 -43 -29', '#ed6783');
        dot(c, -38, -3, 5, ink);
        dot(c, -36, -4, 1.8, paper);
        oval(c, -58, 11, 15, 15, '#ffc0b6');
        dot(c, -65, 12, 3, '#9c4157');
        dot(c, -56, 12, 3, '#9c4157');
        oval(c, -28, 9, 7, 4, '#fd5677');
        oval(c, 38, -14, 12, 6, '#ffebdfbf', null, 0, 0.58);
      },
      1 + 0.11 * bump,
    );
  }
  function lovePass(c, t) {
    for (let i = 0; i < 8; i++) {
      const f = (t / 4 + i / 8) % 1;
      const x = (i % 2 === 0 ? 110 : 534) + (i % 3) * 42 + 25 * phase(t, 2, i);
      const y = 420 - f * 402;
      bonbon(c, x, y, (0.32 + (0.32 * i) / 8) * Math.sin(pi * f), phase(t, 4, i) * 0.55, i % 4 > 1);
    }
    const f = (t / 2 + 0.23) % 1,
      y = 388;
    const n = ease(0.04, 0.71, f);
    at(
      c,
      616 + 14 * n + 20 * Math.sin(n * pi),
      162 + (y - 201) * n,
      0,
      () => {
        bonbon(c, 0, 0, 1, 0.1, true);
        text(c, '谢', 0, 8, 27, 'B', paper, 'center');
      },
      0.85 * (1 - ease(0.56, 0.73, f)),
    );
    piggy(c, 614, y, impact(f, 0.72, 0.1));
    for (let i = 0; i < 3; i++) glint(c, 63 + i * 270, 241 - i * 63, 13 + 7 * phase(t, 5, i), paper);
  }
  function snap(c, x, y, a, size, pink = false) {
    at(
      c,
      x,
      y,
      a,
      () => {
        rounded(c, -58, -61, 128, 150, 3, '#35180888');
        rounded(c, -65, -69, 128, 150, 2, '#fff4db', '#553923', 2);
        rect(
          c,
          -55,
          -59,
          108,
          102,
          wash(c, -43, -53, 0, 34, pink ? '#d57464' : '#267795', pink ? '#ffc875' : '#e4dfbd'),
        );
        dot(c, pink ? -18 : 27, -23, 20, '#ffe58b');
        draw(c, 'M-55 43V-9L-19 11L14 -8L53 12V43Z', '#525852');
        draw(c, 'M-55 44V20L-20 7L25 26L53 14V44Z', '#273d38');
        draw(c, 'M-42 56l15 6 l8 -5 l12 6 l15 -7 M-4 68h36', null, '#745137', 2);
      },
      size,
    );
  }
  function albumSet(c) {
    rect(c, 0, 0, 720, 514, wash(c, 0, 0, 0, 514, '#5b301e', '#a9784e', '#704121'));
    for (let i = 0; i < 80; i++) rect(c, 0, i * 7, 720, 2, i % 3 ? '#ffdda423' : '#44292138');
    at(c, 364, 230, -0.08, () => {
      rounded(c, -311, -207, 639, 451, 14, '#32241f', ink);
      for (const x of [-303, 0]) rounded(c, x, -205, 302, 438, 6, '#edcc89', '#3f2c20', 2);
      for (let i = 0; i < 18; i++) rect(c, -278, -163 + 21 * i, 540, 2, '#9a653d66');
      for (let i = 0; i < 10; i++) rounded(c, -23, -169 + 35 * i, 46, 11, 6, '#463624');
    });
    snap(c, 98, 152, -0.24, 0.96, true);
    snap(c, 146, 81, 0.21, 0.87);
    snap(c, 609, 147, 0.21, 1.01, true);
    at(c, 645, 90, 0.65, () => rect(c, -60, -14, 120, 26, '#f1c561be'));
    at(c, 99, 53, -0.61, () => rect(c, -68, -13, 136, 26, '#76c8b3bf'));
    at(c, 129, 371, -0.14, () => {
      rounded(c, -43, -72, 86, 40, 11, '#a67951', '#51291b', 9);
      rounded(c, -122, -49, 242, 154, 10, '#9c4527', '#371c19', 6);
      for (let i = 0; i < 2; i++) {
        rounded(c, -86 + i * 137, -48, 25, 148, 6, '#f3ac51', '#442913', 4);
        rounded(c, -91 + i * 137, -10, 36, 27, 5, '#f8dc97', '#462819', 4);
      }
      draw(c, 'M-116 4H116', null, '#472017', 3);
      oval(c, -6, 56, 31, 18, '#fce0ae', '#533735', 3, 0.32);
    });
    oval(c, 366, 463, 197, 26, '#5a311c62');
    for (const x of [0, 691]) {
      rect(c, x, 0, 29, 514, '#1f1b1a');
      for (let i = 0; i < 19; i++) rounded(c, x + 7, 6 + i * 28, 15, 19, 3, '#e1b96f');
    }
  }
  function projectionPass(c, t) {
    const f = (t * 0.5) % 1;
    const y = 356,
      x = 620;
    at(c, x, y, 0, () => {
      for (const u of [-32, 33])
        at(c, u, -64, pi * t * (u < 0 ? -1 : 1), () => {
          dot(c, 0, 0, 32, '#d3a259');
          dot(c, 0, 0, 28, '#2c201c');
          for (let j = 0; j < 5; j++)
            dot(c, 16 * Math.cos((j * tau) / 5), 16 * Math.sin((j * tau) / 5), 7, '#e3ac5d');
          dot(c, 0, 0, 5, paper);
        });
      draw(c, 'M-19 21L-43 70M13 21L33 70', null, '#361916', 7);
      rounded(c, -52, -34, 106, 73, 9, '#336059', '#261b19', 5);
      draw(c, 'M-43 -14L-83 -30V22L-43 10Z', '#d59947', '#21191a', 4);
      dot(c, 28, -13, 7, yellow);
      for (let i = 0; i < 4; i++) rect(c, -21, -16 + i * 10, 26, 4, '#1f2822');
      c.globalAlpha = 0.78 + 0.16 * phase(t, 43) + 0.06 * phase(t, 58);
      draw(c, 'M-84 -27 L-650 -376 L-656 160 L-84 22Z', wash(c, -97, 0, -500, 0, '#fffddbad', '#f5c9682e'));
    });
    for (let i = 0; i < 16; i++) {
      const u = (f + i / 16) % 1;
      dot(c, 504 - 438 * u, 341 + (i % 2 ? 1 : -1) * u * 15 * i, 1 + (i % 3), '#fffadbac');
    }
    at(c, 386, 477, -0.04, () => {
      rect(c, -442, -22, 840, 66, '#271e1b');
      for (let i = 0; i < 25; i++)
        rounded(c, -469 + i * 39 + Math.round(f * 39), -15, 22, 13, 2, '#edcca4');
    });
  }

  // Only the backdrop sees the morning light; the worker sleeps through sunrise.
  function skyline(c, t, secret) {
    c.save();
    c.scale(720 / 1484, 514 / 1060);
    HYnight(c, city, t);
    c.restore();
    const dawn = windowed(t, 3.14, 4.86, 5.68, 7.63);
    if (dawn > 0) {
      c.save();
      c.globalCompositeOperation = 'screen';
      c.globalAlpha = dawn;
      const sky = wash(c, 0, 0, 0, 427, '#652e77', '#da5856', '#fc8b22', '#ab284b60', '#ffb63b00');
      rect(c, 0, 0, 720, 428, sky);
      gleam(c, 441, 298 - 105 * dawn, 311, '#fbc974', '#fe693800');
      c.restore();
      c.save();
      c.globalAlpha = dawn;
      for (let j = 0; j < 4; j++) {
        const x = 145 + (t - 3.18) * 151 - j * 33,
          y = 76 + 26 * phase(t, 2, j) - j * 7;
        at(c, x, y, 0.16, () => {
          const h = 3 + 5 * phase(t, 8, j);
          draw(c, 'M-9 ' + -h + ' Q-4 -5 0 0 Q4 -5 9 ' + -h, null, ink, 2.6);
        });
      }
      c.restore();
    }
    if (secret) encore(c, secret, t);
    c.save();
    c.scale(720 / 1484, 514 / 1060);
    HYactors.LATE(c, raccoon, t);
    c.restore();
  }
  const theatres = {
    EDIT: [paperSet, editPass],
    AUTO: [beachSet, beachPass],
    PLUS: [arcadeSet, arcadePass],
    CITE: [fileSet, searchPass],
    SPEC: [draftingSet, gaugePass],
    IDEA: [starSet, orbitPass],
    LOVE: [confectionSet, lovePass],
    SAVE: [albumSet, projectionPass],
  };
  const sets = new Map(),
    thumbnails = new Map();
  function scenery(code, small) {
    const cache = small ? thumbnails : sets;
    if (cache.has(code)) return cache.get(code);
    const cv = document.createElement('canvas');
    cv.width = small ? 300 : 1080;
    cv.height = small ? 214 : 771;
    const c = cv.getContext('2d');
    c.scale(cv.width / 720, cv.height / 514);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    theatres[code][0](c);
    if (!small && code !== 'PLUS') {
      c.beginPath();
      for (let y = 1; y < 514; y += 5)
        for (let x = y % 10 === 1 ? 0 : 2.5; x < 720; x += 5) {
          c.moveTo(x + 0.86, y);
          c.arc(x, y, 0.86, 0, tau);
        }
      c.fillStyle = code === 'LOVE' ? '#662a2c14' : '#221c3630';
      c.fill();
    }
    cache.set(code, cv);
    if (sets.size > 3) sets.delete(sets.keys().next().value);
    return cv;
  }

  // Secondary roles leave a small worked prop off to one side. The sign stays
  // present at t=0 for still exports and performs a short gesture mid-reel.
  const charms = {
    EDIT(c, t, g) {
      const n = 43 * ease(1.3, 2.76, t) - 43 * ease(6.4, 7.86, t);
      draw(c, 'M-42 -34L18 -30L26 9L20 39L-44 38Z', paper, ink, 4);
      draw(c, 'M-34 -19H12 M-34 -8H5 M-34 3H10', null, '#887166', 3);
      segment(c, -30, 21, -27 + n, 16 - 6 * phase(t, 7) * g, vermilion, 5);
      at(c, -27 + n, 16 - 6 * phase(t, 7) * g, 0.68 + 0.22 * g, () => {
        draw(c, 'M0 0L-10 -20V-81H10V-20Z', vermilion, ink, 4);
        draw(c, 'M0 0L-10 -20H10Z', paper, ink, 3);
        draw(c, 'M0 0L-3 -9H4Z', ink);
        segment(c, -3, -70, -3, -28, '#ff8b5a', 3);
      });
    },
    AUTO(c, t, g) {
      at(c, 0, 0, -0.17 + 0.23 * g, () => {
        draw(c, 'M-32 -15H32L20 44H-20Z', '#0da3c8', ink, 4);
        draw(c, 'M-28 -5H28L20 36H-20Z', '#ffe655', ink, 3);
        draw(c, 'M-7 10L7 -35L32 -44', null, ink, 8);
        draw(c, 'M-7 10L7 -35L32 -44', null, paper, 3);
        at(c, -15, -10, -0.4 + 0.16 * phase(t, 4), () => {
          segment(c, 0, 4, 0, -35, ink, 3);
          draw(c, 'M-35 -23Q-4 -59 32 -23Q0 -12 -35 -23Z', vermilion, ink, 4);
          draw(c, 'M-15 -20L-2 -39L11 -20Z', paper);
        });
        dot(c, 24, -7, 12, ink);
        dot(c, 24, -7, 9, vermilion);
        dot(c, 22, -10, 3, paper);
      });
    },
    LATE(c, t, g) {
      draw(c, 'M-37 14Q-35 -27 -7 -24L14 -24Q36 -18 35 14Z', yellow, ink, 5);
      rounded(c, -10, -29, 19, 32, 4, yellow, ink, 4);
      rounded(c, -44, 8, 89, 15, 4, '#ffae16', ink, 4);
      text(c, 'z', -44, 1 - 14 * g, 26, 'D', ink, 'center');
      text(c, 'Z', -23, -23 - 16 * g, 29, 'D', ink, 'center');
      glint(c, 24, -15, 6 + 7 * g, paper);
    },
    PLUS(c, t, g) {
      for (let i = 0; i < 3; i++)
        at(c, 5 - 8 * i * g, 8 - i * 8, 0.12 - 0.35 * i * g, () => {
          rounded(c, -29, -22, 59, 52, 1, yellow, ink, 4);
          rect(c, -26, -19, 53, 11, '#ff882b');
          pixels(c, '+1', -18, -3, 3, ink);
        });
    },
    CITE(c, t, g) {
      at(c, 7 * phase(t, 2), 0, 0.22 - 0.48 * g, () => {
        draw(c, 'M-18 17L-42 46', null, ink, 16);
        draw(c, 'M-18 17L-42 46', null, '#c58145', 8);
        oval(c, 0, -4, 27, 27, '#a2f3ff', ink, 5);
        glint(c, -12, -13, 8, paper);
        text(c, g > 0.5 ? '!' : '?', 3, 10, 34, 'D', ink, 'center');
      });
    },
    SPEC(c, t, g) {
      at(c, 2, 0, -0.32 + 0.64 * g, () => {
        draw(c, 'M-34 -37L41 34H-34Z', yellow, ink, 5);
        draw(c, 'M-18 -3L4 18H-18Z', paper, ink, 3);
        for (let i = 0; i < 7; i++) rect(c, -28 + i * 9, 24 + (i % 2) * 3, 3, 9 - (i % 2) * 3, ink);
      });
    },
    IDEA(c, t, g) {
      if (g > 0) gleam(c, 0, -5, 55 * g, '#ffe260', '#ff932d00');
      draw(
        c,
        'M-13 21C-9 1 -26 9 -26 -16C-26 -46 24 -46 24 -16C24 9 9 1 13 21Z',
        g > 0.5 ? '#fff8bc' : yellow,
        ink,
        4,
      );
      draw(c, 'M-4 18 L-10 -12 L0 -5 L10 -12 L5 18', null, ink, 3);
      rounded(c, -13, 17, 26, 15, 3, '#77c9fa', ink, 4);
      if (g > 0.04)
        for (let i = -1; i <= 1; i++)
          at(c, 0, -9, 1.18 * i, () => segment(c, 0, -35, 0, -38 - 9 * g, ink, 4));
    },
    LOVE(c, t, g) {
      bonbon(c, 0, 0, 0.73 + 0.19 * phase(t, 6) + g * 0.22, -0.2, true);
      glint(c, 19, -24, 7 + g * 9, paper);
    },
    SAVE(c, t, g) {
      snap(c, 8, 3, -0.06 + 0.32 * g, 0.56, true);
      snap(c, -3, 1 - 7 * g, -0.15 - 0.28 * g, 0.55);
    },
  };
  const perches = {
    EDIT: [83, 304],
    AUTO: [110, 344],
    LATE: [99, 250],
    PLUS: [95, 232],
    CITE: [110, 327],
    SPEC: [100, 305],
    IDEA: [116, 321],
    LOVE: [92, 289],
    SAVE: [93, 327],
  };
  function second(c, role, t) {
    const id = role.hidden;
    if (id === role.code || !Object.hasOwn(charms, id)) return;
    const [x, y] = perches[role.code],
      g = windowed(t, 1.21, 2.67, 3.61, 4.5);
    at(
      c,
      x,
      y + 6 * phase(t, 3) - g * 8,
      0.1 * phase(t, 4) - 0.15,
      () => {
        dot(c, 3, 6, 54, ink);
        oval(c, 0, 0, 52, 52, types[id].color, ink, 4);
        oval(c, 0, 0, 47, 47, null, paper, 2);
        charms[id](c, t, g);
        if (g) glint(c, 39, -38, g * 18, paper);
      },
      0.87 + g * 0.12,
    );
  }

  // For the middle two bars the secondary identity changes the scene itself.
  // These flourishes go behind the cels. No effect can cover the face, touch
  // the private report data or alter the neutral nine-up gallery.
  function encore(c, id, t) {
    const age = (t - 1.36) / 3.2;
    if (age <= 0 || age >= 1) return;
    const g = windowed(age, 0, 0.27, 0.72, 1);
    c.save();
    c.globalAlpha = g * 0.91;
    if (id === 'LATE') {
      rect(c, 0, 0, 720, 514, wash(c, 0, 0, 0, 464, '#121244cc', '#2c26765e', '#443e6700'));
      for (let i = 1; i < 24; i++) {
        const x = (i * 177) % 719,
          y = (i * i * 71) % 401;
        glint(c, x, y, 5 + 5 * phase(t, 4, i), i % 2 ? yellow : paper);
      }
      at(c, 611, 95 - 16 * g, -0.32, () => {
        draw(c, 'M19 -38 C-36 -43 -55 18 -13 37 Q14 53 38 26 C-5 38 -26 -20 19 -38Z', yellow, ink, 3);
        glint(c, 18, 0, 12, paper);
      });
    } else if (id === 'EDIT') {
      c.strokeStyle = vermilion;
      c.lineWidth = 6;
      for (let j = 0; j < 2; j++) {
        c.beginPath();
        c.ellipse(
          348,
          242,
          277 - j * 7,
          190 + j * 13,
          0.06 - j * 0.25,
          2.87,
          2.87 + tau * ease(0.03 + 0.31 * j, 0.41 + 0.3 * j, age),
        );
        c.stroke();
      }
      at(
        c,
        626,
        101,
        -0.28,
        () => {
          text(c, '?', 0, 17, 64, 'B', vermilion, 'center');
        },
        ease(0.51, 0.6, age),
      );
    } else if (id === 'PLUS') {
      for (let i = 0; i < 8; i++) {
        const p = (age - i * 0.03) / 0.79;
        if (p <= 0 || p >= 1) continue;
        const x = 99 + i * 78,
          y = 490 - 440 * Math.sin(pi * p);
        at(
          c,
          x,
          y,
          0.4 * phase(t, 3, i),
          () => {
            rounded(c, -20, -20, 40, 40, 1, yellow, ink, 4);
            rect(c, -19, -18, 38, 7, '#ee8924');
            pixels(c, '+1', -16, -7, 3, ink);
          },
          Math.sin(pi * p),
        );
      }
    } else if (id === 'AUTO') {
      c.globalAlpha = g * 0.66;
      const y = 410 - 28 * g + 8 * phase(t, 3);
      ripple(c, 0, y, 39, 11, t * 3, 7, wash(c, 0, y - 8, 0, 521, '#20bed4', '#1566c0'), paper);
      boat(c, 591 + 58 * age, y + 7 * phase(t, 4), 0.89, paper);
    } else if (id === 'CITE') {
      const x = 560 + 29 * phase(t, 2),
        y = 129 - 36 * phase(t);
      at(c, x, y, 0, () => {
        oval(c, 0, 0, 68, 68, '#cffbfc4d', '#261d32', 8);
        oval(c, 0, 0, 60, 60, null, paper, 3);
        draw(c, 'M43 48L92 102', null, ink, 19);
        draw(c, 'M43 48L92 102', null, '#b87545', 10);
        draw(c, 'M-45 -13Q-42 -37 -16 -46', null, paper, 7);
        glint(c, 34, 22, 9 + 4 * phase(t, 6), paper);
      });
    } else if (id === 'SPEC') {
      c.setLineDash([8, 6]);
      const dx = 63 * (1 - ease(0.23, 0.49, age));
      for (let x of [149 + dx, 571 - dx]) segment(c, x, 0, x, 514, '#86f2ff', 3);
      for (let y of [74 + dx, 421 - dx]) segment(c, 0, y, 720, y, '#86f2ff', 3);
      c.setLineDash([]);
      for (let x of [149 + dx, 571 - dx])
        for (let y of [74 + dx, 421 - dx]) {
          oval(c, x, y, 10, 10, yellow, ink, 3);
          draw(c, 'M' + x + ' ' + (y - 17) + 'v34 m-17 -17h34', null, ink, 2);
        }
    } else if (id === 'IDEA') {
      const k = age * pi * 1.3;
      gleam(c, 554, 125, 173, '#fff476a6', '#ffe83b00');
      for (let i = 0; i < 3; i++) {
        const x = 361 + 258 * Math.cos(k + (i * tau) / 3),
          y = 235 + 174 * Math.sin(k + (i * tau) / 3);
        glint(c, x - 54, y - 13, 11, paper);
        at(c, x, y, k * 0.23, () => charms.IDEA(c, t, g), 0.74);
      }
    } else if (id === 'LOVE') {
      for (let i = 0; i < 8; i++) {
        const f = (age * 1.47 + i / 8) % 1;
        const x = (i % 2 ? 123 : 577) + 59 * phase(t, 2, i * 7);
        bonbon(
          c,
          x,
          489 - 461 * f,
          (0.46 + 0.36 * Math.sin(t + i)) * Math.sin(pi * f),
          0.26 * phase(t, 3, i),
          i % 3 > 0,
        );
      }
    } else if (id === 'SAVE') {
      for (let j = 0; j < 2; j++) {
        const s = j ? 1 : -1,
          x = 360 + s * 240;
        at(c, x, 273 + s * 24 + t - 1.36, 0.17 * s, () => {
          rect(c, -54, -419, 108, 856, '#292333');
          for (let n = 0; n < 2; n++)
            for (let i = -11; i <= 11; i++)
              rounded(c, -50 + 90 * n, i * 30 + s * age * 60, 10, 15, 2, '#f1c790');
          for (let i = -3; i <= 3; i++) snap(c, 0, 94 * i + s * age * 94, 0, 0.55, i % 2 === 0);
        });
      }
    }
    c.restore();
  }

  // Every message is a scripted stage gag. No chat excerpts enter this layer.
  function cue(c, code, t) {
    const appear = ease(5.48, 5.68, t),
      leave = ease(7.34, 7.68, t);
    if (!appear || leave === 1) return;
    c.save();
    c.globalAlpha *= appear - leave;
    const k = 0.75 + 0.25 * appear + 0.07 * Math.sin(pi * ease(5.54, 5.9, t));
    const slide = 1 - appear;
    const tilt = {
      EDIT: -0.09,
      AUTO: 0.06,
      LATE: 0.058,
      PLUS: 0,
      CITE: -0.05,
      SPEC: 0,
      IDEA: 0.04,
      LOVE: -0.055,
      SAVE: 0.074,
    }[code];
    c.translate(
      604 + (code === 'PLUS' || code === 'SPEC' ? 32 * slide : 0),
      116 + (code === 'SAVE' ? -46 : 15) * slide - 20 * leave,
    );
    c.rotate(tilt * (1 + 3 * slide));
    c.scale(k, k);
    let fg = ink;
    const panel = (bg, line, r = 1) => {
      rounded(c, -89, -53, 190, 118, r, ink);
      rounded(c, -95, -59, 190, 118, r, bg, line, 5);
    };
    if (code === 'EDIT') {
      panel(paper, ink);
      rect(c, -39, -70, 78, 25, '#f89770c9');
      draw(c, 'M-80 42Q-29 36 75 40 M2 46L64 47', null, vermilion, 3);
    } else if (code === 'PLUS') {
      panel('#141338', ink);
      for (let j = 0; j < 3; j++)
        rounded(
          c,
          -94 + j * 5,
          -58 + j * 5,
          188 - j * 10,
          116 - j * 10,
          0,
          'transparent',
          j === 1 ? ink : teal,
          j === 1 ? 5 : 3,
        );
      for (let i = 0; i < 3; i++) rect(c, -14 + i * 9, 62 + i * 6, 31 - i * 10, 6, teal);
      fg = yellow;
    } else if (code === 'SPEC') {
      panel('#0c3d79', '#a8e4ff');
      draw(
        c,
        'M-103 -59h25m-17 -10v25M77 -59h25m-7 -10v25M-103 59h25m-17 10v-25M77 59h25m-7 10v-25',
        null,
        yellow,
        4,
      );
      for (let j = 0; j < 20; j++) rect(c, -83 + 8 * j, -57, 2, j % 5 ? 5 : 10, paper);
      fg = paper;
    } else if (code === 'SAVE') {
      panel('#fff5db', '#392817');
      rect(c, -85, -49, 170, 89, '#eaca92');
      draw(c, 'M-47 48l8 -3 l11 5 l9 -4 l15 3 M5 49h26', null, '#583a2c', 2);
    } else if (code === 'CITE') {
      panel('#efd39b', '#41261b');
      rect(c, -81, -53, 55, 8, '#322524');
      rect(c, 42, 42, 42, 8, '#322524');
      dot(c, -72, -55, 10, '#501417');
      dot(c, -72, -57, 8, vermilion);
      dot(c, -74, -59, 3, paper);
    } else if (code === 'AUTO') {
      panel('#fff7da', '#114c52');
      for (let i = 0; i < 13; i++)
        for (const y of [-52, 48])
          at(c, -85 + 14 * i, y, -0.51, () => rect(c, 0, 0, 10, 5, i % 2 ? vermilion : '#337fa9'));
      fg = '#10434f';
    } else if (code === 'IDEA') {
      oval(c, 0, 4, 103, 77, ink);
      oval(c, -2, 0, 102, 75, '#f4ddff', ink, 5);
      dot(c, -63, 72, 13, ink);
      dot(c, -63, 72, 9, '#f4ddff');
      dot(c, -84, 87, 6, paper);
      glint(c, 63, -64, 17, yellow);
    } else if (code === 'LOVE') {
      panel('#fff0e4', '#b72c4c', 34);
      bonbon(c, 57, -52, 0.64, 0.23, true);
      bonbon(c, 14, -50, 0.34, -0.36, false);
      fg = '#7a193d';
    } else {
      panel(paper, ink, 19);
      draw(c, 'M-55 55L-87 91L-80 56', paper, ink, 5);
      dot(c, 83, -50, 17, '#fe523b');
      text(c, '1', 83, -42, 20, 'D', paper, 'center');
    }
    text(c, notice[code][0], 0, -9, 27, 'B', fg, 'center', 161);
    if (t > 5.89) text(c, notice[code][1], 0, 29, 27, 'B', fg, 'center', 164);
    else for (let j = 0; j < 3; j++) dot(c, -20 + j * 18, 18 + 3 * Math.sin(t * 24 + j), 4, fg);
    c.restore();
  }

  function palette(r, g, b) {
    if (r < 115 && g < 91 && b < 112) return 0x170e28;
    if (b > r * 1.19 && b > 94) return b > 172 ? 0x327ff5 : 0x3245b9;
    if (g > 99 && g < 221 && r > b * 1.84) return g > 157 ? 0xffd33a : 0xef8131;
    if (g < 103 && r > g * 1.85) return r > 169 ? 0xff3e37 : 0xb32032;
    if (g > 198) return 0xfff5da;
    if (g > 136) return 0xd49177;
    return g > 82 ? 0x864b4f : 0x3e253a;
  }
  // Camera moves are tied to the pose beats in act-a/act-b. The body cels
  // carry their own articulation; parallax, rack-in and light stay outside.
  let bitmapActor;
  function actor(c, code, t) {
    c.save();
    let x = 360,
      y = 242,
      w = 472;
    if (code === 'LOVE') {
      const jump = windowed(t, 4.82, 5.48, 6.68, 7.53);
      w = 448 + 113 * jump + 13 * impact(t, 5.71, 0.26);
      y = 243 + 18 * jump;
    } else if (code === 'CITE') {
      const inspect = windowed(t, 3.62, 5.26, 5.78, 6.69);
      w = 460 + 69 * inspect;
      x = 363 - inspect * 32;
      y = 239 + 23 * inspect;
    } else if (code === 'AUTO') {
      w = 453;
      const lean = windowed(t, 2.34, 3.33, 4.61, 5.54);
      c.translate(325, 414);
      c.rotate(0.047 * lean);
      c.translate(-325, -414);
      x = 345 - 8 * lean;
    } else if (code === 'SPEC') {
      w = 487;
    } else if (code === 'SAVE') {
      x = 342;
      y = 234;
      w = 443;
    } else if (code === 'IDEA') {
      x += 11 * phase(t, 2);
      w = 457;
      y = 237;
    } else if (code === 'EDIT') {
      w = 444;
      y = 232;
    } else if (code === 'PLUS') {
      // Quantize the camera and native cels to a 4px cabinet grid.
      if (!bitmapActor) {
        bitmapActor = document.createElement('canvas');
        bitmapActor.width = 126;
        bitmapActor.height = 126;
      }
      const raster = bitmapActor.getContext('2d', { willReadFrequently: true });
      raster.clearRect(0, 0, 126, 126);
      raster.save();
      raster.translate(7, 7);
      raster.scale(112 / 420, 112 / 420);

      HYactors.PLUS(raster, cast, t);
      raster.restore();
      // A limited cabinet palette keeps the red contour, dark lashes, gold
      // notes and cream paper legible even on a small phone.
      const frame = raster.getImageData(0, 0, 126, 126),
        rgba = frame.data;
      for (let j = 0; j < rgba.length; j += 4) {
        const r = rgba[j],
          g = rgba[j + 1],
          b = rgba[j + 2];
        if (rgba[j + 3] < 100) {
          rgba[j + 3] = 0;
          continue;
        }
        const value = palette(r, g, b);
        rgba[j] = value >> 16;
        rgba[j + 1] = (value >> 8) & 255;
        rgba[j + 2] = value & 255;
        rgba[j + 3] = 255;
      }
      raster.putImageData(frame, 0, 0);

      c.imageSmoothingEnabled = false;
      c.drawImage(bitmapActor, 108, -12, 504, 504);
      c.restore();
      return;
    }
    c.translate(x - w / 2, y - w / 2);
    c.scale(w / 420, w / 420);
    HYactors[code](c, cast, t);
    c.restore();
  }
  function stage(c, role, t, small = false) {
    c.save();
    c.beginPath();
    c.rect(0, 0, 720, 514);
    c.clip();
    t %= 8;
    const code = role.code,
      secret = !small && role.hidden !== code && Object.hasOwn(charms, role.hidden) ? role.hidden : null;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    if (code === 'LATE') {
      skyline(c, t, secret);
    } else {
      c.drawImage(scenery(code, small), 0, 0, 720, 514);
      theatres[code][1](c, t);
      if (secret) encore(c, secret, t);
      actor(c, code, t);
      if (code === 'CITE') {
        const shutter = impact(t, 5.73, 0.18);
        if (shutter) rect(c, 0, 0, 720, 514, 'rgba(255,248,220,' + 0.28 * shutter + ')');
      }
      if (code === 'PLUS' && !small) {
        for (let i = 0; i < 514; i += 4) rect(c, 0, i, 720, 1, '#0710393b');
      }
      if (code === 'SAVE') {
        const gap = phase(t, 3);
        if (gap > 0.34) rect(c, 137 + 430 * ease(0.34, 1, gap), 0, 1, 514, '#ffe4bd44');
      }
    }
    if (secret) second(c, role, t);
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
