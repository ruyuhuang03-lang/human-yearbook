// Four short performances for the second half of the yearbook cast.
// Coordinates within each rig are in the original illustration's pixel grid.
(() => {
  'use strict';
  const pi = Math.PI,
    ink = '#110e0d',
    gold = '#ffcd12',
    paper = '#fff0d4';
  const paths = new Map();
  const path = (s) => (typeof s !== 'string' ? s : paths.get(s) || paths.set(s, new Path2D(s)).get(s));
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
  const ramp = (t, a, b) => ease((t - a) / (b - a));
  const hold = (t, a, b, c, d) => ramp(t, a, b) - ramp(t, c, d);
  const pop = (t, c, w) => ease(1 - Math.abs(t - c) / w);
  const phase = (t, n = 1, o = 0) => Math.sin((t * pi * n) / 4 + o);
  const blink = (t, ...beats) => Math.max(0, ...beats.map((b) => pop(t, b, 0.108)));
  const rot = (c, x, y, r) => {
    c.translate(x, y);
    c.rotate(r);
    c.translate(-x, -y);
  };
  function paint(c, p, color, line, w = 3.8) {
    if (color) {
      c.fillStyle = color;
      c.fill(p);
    }
    if (line) {
      c.strokeStyle = line;
      c.lineWidth = w;
      c.stroke(p);
    }
  }
  function shape(c, s, color, line, w) {
    paint(c, path(s), color, line, w);
  }
  function ellipse(c, x, y, rx, ry, color, line, w, angle = 0) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, angle, 0, 2 * pi);
    paint(c, p, color, line, w);
  }
  function stroke(c, pts, color = ink, w = 3) {
    const p = new Path2D();
    p.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]);
    paint(c, p, null, color, w);
  }
  function layer(c, alpha, fn) {
    if (alpha <= 0.001) return;
    c.save();
    c.globalAlpha *= clamp(alpha);
    fn();
    c.restore();
  }
  function clip(c, p, fn) {
    c.save();
    c.clip(path(p));
    fn();
    c.restore();
  }
  function rig(c, sheet, sx, sy, s, x, y) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    return (p) => clip(c, p, () => c.drawImage(sheet, -sx, -sy));
  }
  function grain(c, p, x, y, w, h, n, color = 'rgba(33,13,13,.34)') {
    clip(c, p, () => {
      let seed = 137;
      const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
      const dots = new Path2D();
      for (let i = 0; i < n; i++) {
        const cx = x + w * rand(),
          cy = y + h * rand(),
          r = 0.22 + rand() * 0.79;
        dots.moveTo(cx + r, cy);
        dots.ellipse(cx, cy, r, r * 1.25, 0.41, 0, pi * 2);
      }
      paint(c, dots, color);
    });
  }
  function star(c, x, y, r, angle = 0, color = gold) {
    if (r < 0.7) return;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(r / 16, r / 16);
    shape(c, 'M0 -19 Q2 -3 15 0 Q2 2 0 19 Q-3 3 -15 0 Q-2 -3 0 -19Z', color, ink, 2.5);
    c.restore();
  }
  function rays(c, x, y, angle, count, size) {
    if (size <= 0) return;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    for (let i = 0; i < count; i++) {
      const a = (i - (count - 1) / 2) * 0.48;
      const r = size * (i % 2 ? 0.75 : 1);
      stroke(
        c,
        [Math.cos(a) * 10, Math.sin(a) * 10, Math.cos(a) * (10 + r), Math.sin(a) * (10 + r)],
        ink,
        5,
      );
    }
    c.restore();
  }

  // SPEC. The left elbow stays on the board. The wrist carries the pencil
  // along the ruler, comes back to inspect the gap, then marks the correction.
  const paw =
    'M66 264 C65 242 80 223 98 220 Q116 218 137 236 Q155 250 156 271 Q158 287 142 284 Q142 296 124 296 Q114 305 103 298 Q87 287 75 279 Q66 275 66 264Z';
  function SPEC(c, sheet, t) {
    const part = rig(c, sheet, 834, 431, 0.91, 23, 38);
    const first = ramp(t, 1, 2.46),
      reset = ramp(t, 2.96, 3.82),
      second = ramp(t, 4.16, 5.48);
    const check = ramp(t, 5.94, 6.12),
      tick = ramp(t, 6.12, 6.54),
      end = ramp(t, 6.96, 7.92);
    const slide = first - reset + second - end,
      look = phase(t, 3) * 2.2 + slide * 8 - 5;
    const alarm = pop(t, 5.74, 0.28),
      closed = blink(t, 0.56, 3.14, 6.92);
    c.save();
    rot(c, 340, 169, 0.04 * phase(t, 3) + 0.053 * alarm);
    part('M280 92 Q291 24 367 22 Q440 54 415 139 L356 235 L316 206 L334 143Z');
    c.restore();
    part('M-14 0 H270 L290 88 Q369 102 355 190 L367 180 L355 227 L425 195 V390 H-14Z');
    // Replace the contact area under the lifted wrist with the same drafting grid.
    const blue = 'M57 254 L106 240 L160 246 L169 277 L155 303 L87 308 L50 279Z';
    shape(c, blue, '#175ce5');
    grain(c, blue, 56, 242, 110, 67, 120);
    clip(c, blue, () => {
      for (let i = 0; i < 8; i++) stroke(c, [47 + i * 19, 240, 23 + i * 19, 307], '#85aefe', 1.2);
      for (let j = 0; j < 4; j++) stroke(c, [58, 243 + 18 * j, 156, 254 + 18 * j], '#a2c5ff', 1);
    });
    shape(c, 'M104 287 L124 268 L185 247 L185 287 L176 298Z', '#f9cd06');
    stroke(c, [106, 291, 133, 267, 183, 248], ink, 5.8);
    stroke(c, [104, 290, 185, 302], ink, 6);
    for (let i = 0; i < 4; i++)
      stroke(c, [119 + 18 * i, 291 + i * 2.8, 122 + 18 * i, (i % 2 ? 279 : 284) + i * 2.8], ink, 1.6);
    const fur =
      'M32 211 Q52 176 90 201 L126 227 Q143 243 149 252 Q125 257 97 250 Q76 260 54 264 Q35 264 32 243Z';
    shape(c, fur, '#e67b39');
    grain(c, fur, 30, 186, 135, 81, 195);
    stroke(c, [52, 263, 84, 255, 100, 250, 133, 250, 151, 251], ink, 5);
    stroke(c, [79, 192, 101, 218, 130, 238, 147, 242, 168, 243], ink, 5.2);
    // Eyes track the point beneath the rims.
    for (const [x, y, a] of [
      [151, 155, 0.19],
      [250, 132, -0.6],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      ellipse(c, 0, 0, 25.5, 24.2, '#ffe7c7');
      ellipse(c, 1, 2, 21, 18, '#ffe8ca');
      const lid = 1 - closed * 0.96;
      clip(c, 'M-20 1 H20 V21 H-20Z', () => {
        ellipse(c, look * 0.78, 2 + alarm * 2, 10, Math.max(0.1, (10 + alarm * 4) * lid), ink);
        if (lid > 0.3) ellipse(c, look * 0.78 + 3, 4, 1.7, 1.9, paper);
      });
      stroke(c, [-15, 1 - alarm * 10, 11, 1 - alarm * 10, 17, 0.3 - alarm * 10], ink, 3.6);
      c.restore();
    }
    const flash = hold(t, 5.45, 5.57, 5.91, 6);
    layer(c, flash, () => {
      for (const [x, y] of [
        [151, 155],
        [250, 132],
      ]) {
        c.save();
        c.translate(x, y);
        c.rotate(-0.2);
        const q = new Path2D();
        q.arc(0, 0, 27.5, 0, 2 * pi);
        c.clip(q);
        c.translate((ramp(t, 5.44, 5.97) - 0.5) * 85, 0);
        shape(c, 'M-27 39 L4 -40 H16 L-15 39ZM-10 40 L20 -40 H24 L-6 40Z', '#fffefaed');
        c.restore();
      }
    });
    rays(c, 74, 51, -2.05, 3, alarm * 25);
    const off = 1 - ramp(t, 7.1, 7.86),
      drawn = first;
    layer(c, off, () => {
      if (first > 0) stroke(c, [145, 304, 145 + 88 * drawn, 304 + 13.2 * drawn], '#faffdb', 3.6);
      if (second > 0) stroke(c, [145, 312, 145 + 88 * second, 312 + 13.2 * second], '#ffdf24', 3.3);
      if (check > 0) stroke(c, [233, 325, 233 + 11 * check, 325 + 13 * check], '#ffe320', 6);
      if (tick > 0) stroke(c, [244, 338, 244 + 21 * tick, 338 - 21 * tick], '#ffe320', 6);
    });
    const X = 145 + 88 * slide + 11 * check + 21 * tick - 32 * end;
    const Y =
      304 +
      13.2 * slide +
      8 * (second - end) +
      13 * check -
      21 * tick +
      8 * end -
      17 * hold(t, 2.7, 3, 3.73, 4.13) -
      6 * pop(t, 0.76, 0.31) -
      18 * hold(t, 6.62, 6.95, 7.63, 7.99);
    const angle =
      phase(t, 3) * 0.025 -
      0.23 * hold(t, 2.66, 2.94, 3.79, 4.1) +
      0.15 * pop(t, 5.75, 0.28) +
      0.11 * tick -
      0.11 * end;
    const wx = X - 37 * Math.cos(angle) + 46 * Math.sin(angle),
      wy = Y - 37 * Math.sin(angle) - 46 * Math.cos(angle);
    const arm = new Path2D();
    arm.moveTo(30, 233);
    arm.bezierCurveTo(32, 264, 51, 264, wx - 16, wy + 26);
    arm.quadraticCurveTo(wx + 8, wy, wx - 14, wy - 33);
    arm.bezierCurveTo(91, 225, 82, 203, 82, 190);
    paint(c, arm, '#ec803c', ink, 6.4);
    const patch = 'M23 203 Q44 168 72 179 L84 195 L86 212 Q62 248 30 239Z';
    shape(c, patch, '#ed803a');
    grain(c, patch, 25, 175, 60, 71, 78);
    grain(c, arm, 29, 193, wx - 17, 111, Math.floor((wx - 10) * 1.27));
    for (let j = 0; j < 6; j++) {
      const u = j / 6,
        x = 45 + (wx - 90) * u,
        y = 236 + (wy - 246) * u;
      stroke(c, [x, y, x - 1, y + 3 + (j % 3)], '#69351d', 1.5);
    }
    c.save();
    c.translate(X, Y);
    c.rotate(angle);
    shape(c, 'M0 0 L-20 -9 L-96 -105 Q-98 -113 -82 -118 L-6 -22Z', '#f63c26', ink, 4);
    stroke(c, [-13, -19, -81, -105], '#ff9873', 3);
    shape(c, 'M0 0 L-20 -9 L-15 -16 L-10 -15 L-6 -22Z', '#ffd29b', ink, 2);
    shape(c, 'M0 0 L-8 -4 L-3 -9Z', ink);
    shape(c, 'M-88 -94 L-74 -107 L-82 -118 Q-89 -120 -96 -106Z', '#fff0ce', ink, 2.5);
    c.restore();
    c.save();
    c.translate(wx - 110, wy - 259);
    rot(c, 110, 259, angle);
    part(paw);
    c.restore();
    star(c, 266, 318, 11 * pop(t, 6.65, 0.29));
    star(c, 293, 306, 7 * pop(t, 6.83, 0.28));
    c.restore();
  }

  // IDEA. Ears trail each landing. The raised fist and lamp pivot at the
  // shoulder. On the third spark a whole clutch of ideas escapes.
  const earBack = 'M168 126 Q136 96 81 73 C48 58 56 -14 121 5 Q181 22 204 109 L187 144Z';
  const earFront = 'M165 121 Q93 59 42 73 C-11 79 -7 166 54 162 L120 154Z';
  const footLeft = 'M126 374 Q113 406 92 400 C18 362 45 308 98 341 L101 331 L115 346Z';
  const footRight = 'M260 395 Q290 385 306 366 C351 356 354 416 306 412 L265 411Z';
  const armLeft = 'M172 262 L128 257 L119 243 Q98 225 73 247 C52 299 120 301 157 300 L174 292Z';
  const lampArm =
    'M280 129 C211 97 238 8 301 14 C356 15 371 77 329 112 L328 122 Q367 146 328 180 L320 183 L304 217 L316 224 L306 245 L271 278 L256 253 L298 194 L277 162Z';
  const rabbit =
    'M83 184 Q93 160 109 152 L123 148 L144 124 L154 119 L168 116 L194 104 L224 110 Q262 101 276 147 L277 160 Q313 185 288 227 L276 244 L280 305 Q306 305 323 352 Q298 390 250 405 L227 396 L227 381 Q186 369 157 378 Q134 399 120 385 Q132 369 96 338 L85 316 Q104 301 145 300 L167 284 L153 264 L122 256 L99 234 L77 237Z';
  function lampGlow(c, x, y, power) {
    if (power < 0.01) return;
    const r = 52 + power * 48,
      g = c.createRadialGradient(x, y, 6, x, y, r);
    g.addColorStop(0, 'rgba(255,251,194,' + Math.min(1, power * 0.83) + ')');
    g.addColorStop(0.52, 'rgba(255,209,38,' + Math.min(1, power * 0.36) + ')');
    g.addColorStop(1, 'rgba(255,197,31,0)');
    ellipse(c, x, y, r, r, g);
  }
  function ideaSeed(c, x, y, r, angle) {
    if (r < 0.5) return;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(r / 18, r / 18);
    shape(c, 'M-8 16 C-8 7 -16 6 -16 -3 A16 16 0 1 1 16 -3 C16 6 7 7 8 16Z', gold, ink, 3.7);
    shape(c, 'M-8 13 L8 13 L7 21 Q0 29 -7 21Z', '#fff7df', ink, 3.1);
    stroke(c, [-6, 17, 6, 16], ink, 1.5);
    stroke(c, [-2, 11, -5, 1, 0, 3, 4, 0, 2, 11], ink, 2);
    ellipse(c, -6, -9, 4, 3, paper, null, 0, -0.65);
    c.restore();
  }
  function IDEA(c, sheet, t) {
    const part = rig(c, sheet, 0, 834, 0.838, 46, 66);
    const jump = (start, end, height) => {
      const f = clamp((t - start) / (end - start));
      return 4 * f * (1 - f) * height;
    };
    const lift = jump(0.7, 1.53, 25) + jump(2.57, 3.52, 37) + jump(5.55, 6.68, 56);
    const land =
      pop(t, 0.6, 0.24) +
      pop(t, 1.6, 0.21) +
      pop(t, 2.5, 0.26) +
      pop(t, 3.61, 0.24) +
      pop(t, 5.42, 0.37) +
      pop(t, 6.78, 0.24);
    const wind = hold(t, 3.75, 5.3, 5.55, 6.05);
    const zap = pop(t, 1.02, 0.39) + pop(t, 2.96, 0.49) + pop(t, 5.82, 0.62);
    const closed = blink(t, 0.54, 1.76, 3.7, 5.37, 6.79);
    const swing = phase(t, 4) * 0.05 + phase(t, 7) * 0.03;
    const lampAngle = 0.035 + swing + wind * 0.17 - zap * 0.084 + 0.052 * land;
    c.translate(3 * phase(t, 3), -lift + land * 6 - 1.7 * phase(t, 4));
    c.save();
    rot(c, 168, 126, swing * 0.8 - (0.11 * lift) / 56 + 0.108 * land + wind * 0.13);
    part(earBack);
    c.restore();
    c.save();
    rot(c, 127, 144, swing + (0.17 * lift) / 56 - 0.13 * land - 0.09 * wind);
    part(earFront);
    c.restore();
    c.save();
    rot(c, 265, 259, lampAngle);
    // The bulb is behind the curved cheek, but its fingers sit in front.
    const power = 0.49 + phase(t, 5) * 0.12 + wind * (0.57 + phase(t, 29) * 0.22) + zap * 0.58;
    lampGlow(c, 297, 69, power);
    c.save();
    c.translate(297, 69);
    for (let j = 0; j < 10; j++) {
      const a = -2.75 + j * 0.416,
        l = 8 + power * (9 + phase(t, 9, j) * 6);
      const x = Math.cos(a),
        y = Math.sin(a);
      if (j === 0 || j === 1 || j > 2) {
        const line = [x * 61, y * 61, x * (61 + l), y * (61 + l)];
        stroke(c, line, '#ffcf19', 9);
        stroke(c, line, ink, 4.5);
      }
    }
    c.restore();
    shape(c, 'M249 252 Q281 219 286 178 L314 171 Q302 236 266 274Z', paper, ink, 5.4);
    part(lampArm);
    layer(c, 0.33 * power, () => ellipse(c, 297, 69, 44, 44, '#fff28d'));
    layer(c, 0.61 * zap, () => ellipse(c, 297, 69, 37, 37, '#fffee8'));
    c.restore();
    // Running feet and the free arm swing in counterphase.
    c.save();
    rot(c, 110, 362, (-0.29 * lift) / 56 - 0.09 * phase(t, 4));
    part(footLeft);
    c.restore();
    c.save();
    rot(c, 288, 382, (0.27 * lift) / 56 + 0.06 * phase(t, 4));
    part(footRight);
    c.restore();
    c.save();
    rot(c, 167, 284, -0.17 * phase(t, 4) + (0.25 * lift) / 56 - 0.22 * land);
    shape(c, 'M183 276 L144 259 L136 290 L171 302Z', paper, ink, 5);
    part(armLeft);
    c.restore();
    shape(c, 'M103 161 Q140 131 174 116 L202 157 L107 178Z', paper);
    part(rabbit);
    for (const [x, y, rx, ry, a] of [
      [168, 179, 33, 34, 0.35],
      [244, 145, 25, 29, -0.4],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      const sclera = new Path2D();
      sclera.ellipse(0, 0, rx, ry, 0, 0, 2 * pi);
      paint(c, sclera, '#fff0d7');
      clip(c, sclera, () => {
        const px = 8 + phase(t, 3) * 2 + wind * 4,
          py = -6 + phase(t, 2) * 2.4;
        const h = Math.max(0.1, 1 - closed);
        ellipse(c, px, py, rx * 0.54, ry * 0.62 * h, ink);
        if (h > 0.4) {
          ellipse(c, px + 1, py - 9, 7.6, 8.5, '#fffdf4');
          ellipse(c, px + 10, py + 2, 2.6, 2.8, '#fffdf4');
        }
        if (closed > 0.2) shape(c, 'M-32 2 Q-5 -13 30 -1', null, ink, closed * 4.3);
      });
      c.restore();
    }
    // A new idea appears in the bulb and then splits into three.
    star(c, 59, 196, 9 * zap, 0.15);
    star(c, 42, 218, 6 * zap, -0.3);
    c.restore();
    const sparkBurst = (start, end, dx, dy, base) => {
      const p = clamp((t - start) / (end - start));
      if (p === 0 || p === 1) return;
      const q = 1 - (1 - p) ** 2,
        x = 295 + dx * q,
        y = 107 + dy * q - 162 * p * (1 - p);
      const w = ramp(p, 0, 0.16) * (1 - ramp(p, 0.69, 1));
      star(c, x + 17, y + 8, w * 6, p * 3);
      ideaSeed(c, x, y, base * w, Math.sin(pi * 2 * p) * 0.34 + (dx < 0 ? -0.27 : 0.35));
    };
    sparkBurst(2.9, 3.94, 77, 32, 14);
    sparkBurst(5.58, 7.13, -226, -25, 21);
    sparkBurst(5.79, 7.58, 91, -9, 18);
    sparkBurst(6.03, 7.8, -106, -31, 16);
  }

  // LOVE. Two small squeezes and one enormous one. The wrists close around
  // the lobes before the heart springs back, with a delayed kick in the tail.
  const loveHead =
    'M80 230 Q46 215 48 178 L54 129 L65 114 L53 35 L202 27 L226 -3 H317 L331 86 Q378 112 348 167 L303 191 L252 216 L208 212 L163 224 L116 238Z';
  const loveTail = 'M90 224 C25 215 -13 292 9 340 Q22 374 92 382 L81 349 L97 312 L82 276 L85 247Z';
  const loveHeart =
    'M114 251 C103 179 180 142 244 204 C301 130 386 170 369 250 Q364 297 255 376 Q141 320 114 251Z';
  const heartInk =
    'M116 239 C101 199 169 135 244 203 C289 118 365 169 366 186 Q339 185 330 214 Q327 245 362 257 Q365 278 330 301 L290 348 L251 378 L208 352 L186 317 L153 301 Q186 277 167 244 Q150 220 116 239Z';
  const loveLeft = 'M107 243 C144 209 196 253 167 286 Q145 308 111 300 Q89 285 93 258Z';
  const loveRight = 'M360 187 A32 33 0 1 1 359.9 187Z';
  function miniHeart(c, x, y, angle, size) {
    if (size < 1) return;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size / 17, size / 17);
    shape(c, 'M0 15 Q-25 -2 -14 -12 Q-7 -18 0 -9 Q7 -18 14 -12 Q25 -2 0 15Z', '#f73529', ink, 3.5);
    ellipse(c, -8, -8, 3.6, 2.3, '#ffbab1', null, 0, -0.6);
    c.restore();
  }
  function LOVE(c, sheet, t) {
    const part = rig(c, sheet, 400, 834, 0.884, 30, 35);
    const beat =
      pop(t, 1, 0.32) +
      0.68 * pop(t, 1.46, 0.23) +
      0.95 * pop(t, 3, 0.35) +
      0.6 * pop(t, 3.47, 0.27) +
      1.2 * pop(t, 5.74, 0.48) +
      0.76 * pop(t, 6.34, 0.38);
    const hug =
      hold(t, 0.31, 0.87, 1.6, 2.12) + hold(t, 2.46, 2.95, 3.62, 4.21) + hold(t, 4.75, 5.47, 6.76, 7.58);
    const big = hold(t, 4.88, 5.45, 6.71, 7.48),
      wag = 0.092 * phase(t, 13) + 0.115 * big * phase(t, 22);
    const tilt = 0.057 * phase(t, 3) - 0.048 * hug;
    c.save();
    rot(c, 82, 336, wag);
    part(loveTail);
    c.restore();
    // Under the prop: seat, tummy and shoulders.
    shape(c, 'M101 217 Q75 252 84 317 L247 379 L354 334 Q361 258 325 177Z', '#ef9b23', ink, 7);
    shape(c, 'M144 295 L317 314 L301 381 L121 377Z', ink);
    shape(
      c,
      'M88 322 Q71 355 91 376 Q151 404 199 389 Q264 382 316 393 L355 333 L276 301 L125 302Z',
      ink,
    );
    grain(c, 'M101 217 Q75 252 84 317 L247 379 L354 334 Q361 258 325 177Z', 80, 224, 266, 141, 625);
    c.save();
    c.translate(1.6 * phase(t, 2), 3 * hug - 3 * beat);
    rot(c, 214, 208, tilt);
    part(loveHead);
    layer(c, 0.24 * hug + 0.23 * big, () => {
      ellipse(c, 125, 146, 27, 15, '#f94737', null, 0, -0.38);
      ellipse(c, 294, 109, 23, 15, '#f94737', null, 0, -0.22);
    });
    if (beat > 0.08) {
      rays(c, 342, 79, -0.53, 3, beat * 18);
      rays(c, 58, 129, 3.45, 2, beat * 15);
    }
    c.restore();
    c.save();
    c.translate(-7 * hug, -14 * hug - 7 * big - 2 * phase(t, 2) - 3 * beat);
    rot(c, 235, 259, 0.026 * phase(t, 3) + 0.038 * hug);
    c.translate(234, 258);
    const pulse = 1 + 0.03 * beat + 0.01 * big;
    c.scale(pulse, pulse);
    c.translate(-234, -258);
    shape(c, loveHeart, '#fb3126', ink, 8);
    clip(c, loveHeart, () => part(heartInk));
    grain(c, loveHeart, 115, 155, 267, 216, 490, '#700a1021');
    shape(c, loveHeart, null, ink, 5);
    const grip = 14 * hug + 4 * big - 4 * beat;
    // Sleeves follow the paws inward. The visible wrists stay connected.
    const left = new Path2D();
    left.moveTo(92, 237);
    left.bezierCurveTo(60, 283, 105, 308, 136 + grip, 296);
    left.lineTo(145 + grip, 251);
    left.quadraticCurveTo(103, 223, 93, 237);
    paint(c, left, '#ffae2c', ink, 5);
    grain(c, left, 79, 232, 92, 76, 137);
    stroke(c, [90, 257, 86, 264], ink, 1.5);
    stroke(c, [97, 254, 94, 260], ink, 1.4);
    c.save();
    c.translate(grip, -5 * hug);
    rot(c, 120, 267, 0.096 * hug);
    part(loveLeft);
    c.restore();
    const right = new Path2D();
    right.ellipse(361 - grip * 0.33, 221, 29 + grip * 0.17, 29, -0.1, 0, pi * 2);
    paint(c, right, '#ffae2c', ink, 5);
    grain(c, right, 322, 189, 74, 73, 102);
    c.save();
    c.translate(-grip * 0.9, 8 * hug);
    rot(c, 363, 221, -0.2 * hug);
    shape(
      c,
      'M373 196 Q351 192 340 201 Q322 225 348 246 Q374 263 391 236 Q403 205 373 196Z',
      paper,
      ink,
      5,
    );
    clip(c, 'M362 190 C403 190 404 247 366 252 C321 252 326 191 362 190Z', () => part(loveRight));
    c.restore();
    c.restore();
    // Toes in front of the heart.
    part('M87 344 Q92 302 129 307 Q182 303 200 339 Q223 406 164 412 L73 392 Z');
    part('M275 378 Q301 310 343 300 Q391 295 397 331 Q399 417 310 403Z');
    function send(start, end, dx, dy, size) {
      const p = clamp((t - start) / (end - start));
      if (p === 0 || p === 1) return;
      const s = 1 - (1 - p) ** 2,
        rx = 224 + dx * s + Math.sin(p * pi * 3) * 10,
        ry = 188 + dy * s;
      const z = ramp(p, 0, 0.16) * (1 - ramp(p, 0.7, 1));
      miniHeart(c, rx, ry, 0.22 * phase(t, 5) + dx * 0.0016, size * z);
      star(c, rx - 17, ry - 14, z * 6, p * 3);
    }
    send(0.94, 2.32, 153, -151, 13);
    send(2.94, 4.5, -169, -157, 15);
    send(5.53, 7.1, 140, -155, 23);
    send(5.72, 7.58, -164, -143, 21);
    send(6.02, 7.82, -48, -194, 16);
    star(c, 71, 37, 11 * pop(t, 5.73, 0.43), 0.1);
    star(c, 321, 24, 10 * pop(t, 6.28, 0.43), 0.2);
    c.restore();
  }

  // SAVE. Two joined cubic arcs form a tapered, prehensile trunk.
  // The paper and the tip share the same anchor while it is being inspected.
  const lilac = '#aabbf2';
  function trunk(c, v) {
    const knots = [];
    for (let k = 0; k < 2; k++) {
      const [a, b, m, d] = v.slice(k * 3, k * 3 + 4);
      for (let i = k ? 1 : 0; i <= 28; i++) {
        const u = i / 28,
          f = 1 - u,
          z = (k + u) / 2;
        const value = (j) => a[j] * f ** 3 + 3 * b[j] * f * f * u + 3 * m[j] * f * u * u + d[j] * u ** 3;
        const deriv = (j) => (b[j] - a[j]) * f * f + 2 * (m[j] - b[j]) * u * f + (d[j] - m[j]) * u * u;
        const x = value(0),
          y = value(1),
          phi = Math.atan2(deriv(1), deriv(0));
        const r = 18 + 7.4 * Math.sin(pi * z) - 5.6 * z ** 4;
        knots.push({ x, y, phi, r, dx: r * Math.sin(phi), dy: -r * Math.cos(phi) });
      }
    }
    const first = knots[0],
      last = knots[knots.length - 1],
      tube = new Path2D();
    tube.moveTo(first.x + first.dx, first.y + first.dy);
    for (const { x, y, dx, dy } of knots) tube.lineTo(x + dx, y + dy);
    tube.arc(last.x, last.y, last.r, last.phi - pi / 2, last.phi + pi / 2);
    for (let i = knots.length - 1; i >= 6; i--) {
      const { x, y, dx, dy } = knots[i];
      tube.lineTo(x - dx, y - dy);
    }
    paint(c, tube, lilac, ink, 6.3);
    grain(c, tube, 209, 38, 194, 223, 585, 'rgba(14,11,37,.36)');
    clip(c, tube, () => {
      const shadow = new Path2D();
      shadow.moveTo(first.x - first.dx, first.y - first.dy);
      for (const { x, y, dx, dy } of knots) shadow.lineTo(x - dx, y - dy);
      paint(c, shadow, null, '#59659c48', 11.6);
      for (const i of [5, 10, 16, 22, 29, 37, 46, 53]) {
        const { x, y, phi, r } = knots[i];
        c.save();
        c.translate(x, y);
        c.rotate(phi);
        c.translate(0, -r);
        const h = i > 22 ? 5 : 12;
        const fold = new Path2D();
        fold.moveTo(0, 0);
        fold.quadraticCurveTo(-5, 8, -3, h + 4);
        fold.quadraticCurveTo(-1, 7, 2.2, 0);
        paint(c, fold, ink);
        c.restore();
      }
    });
    c.save();
    c.translate(last.x, last.y);
    c.rotate(last.phi);
    shape(c, 'M7 -10 Q0 -11 -3 -4', null, ink, 3.4);
    ellipse(c, 6, 4, 3.6, 1.8, ink, null, 0, -0.25);
    c.restore();
  }
  function fileCard(c, x, y, r, color, mark = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    shape(c, 'M-67 -3 L-11 -3 L4 11 L4 87 L-66 87Z', paper, ink, 4.7);
    shape(c, 'M-11 -3 L-10 11 L4 11Z', color, ink, 3);
    shape(c, 'M-57 8 L-25 8 L-25 17 L-57 17Z', color, ink, 1.6);
    stroke(c, [-56, 29, -10, 28], ink, 2.5);
    stroke(c, [-56, 38, -24, 37], ink, 2);
    stroke(c, [-56, 47, -34, 46], ink, 2.2);
    stroke(c, [-56, 69, -34, 68], ink, 1.6);
    if (mark > 0) {
      c.save();
      c.translate(-17, 63);
      c.scale(mark, mark);
      ellipse(c, 0, 0, 11, 11, '#fff4c5', '#f23124', 3);
      stroke(c, [-6, 0, -1, 5, 6, -5], '#e63320', 2.8);
      c.restore();
    }
    c.restore();
  }
  function SAVE(c, sheet, t) {
    const part = rig(c, sheet, 820, 834, 0.884, 20, 29);
    const grab = hold(t, 0.57, 1.38, 4.38, 5.13),
      lift = hold(t, 1.47, 2.42, 3.35, 4.31);
    const sneeze = hold(t, 5.28, 5.68, 5.89, 6.63),
      wince = pop(t, 5.7, 0.27);
    const blinked = blink(t, 0.62, 2.9, 4.43, 5.8, 7.01);
    const read = hold(t, 2.4, 2.79, 3.06, 3.59),
      flap = phase(t, 5) * 0.022 - wince * 0.124;
    c.save();
    rot(c, 281, 61, flap);
    const ear = 'M251 47 C274 -4 337 -10 371 37 Q459 91 409 142 Q369 171 298 134Z';
    shape(c, ear, '#f2a0ae', ink, 6);
    grain(c, ear, 271, 15, 153, 146, 288);
    part('M252 26 Q319 -21 383 37 Q454 83 418 138 Q398 167 373 151 Q368 104 308 99 L278 72Z');
    c.restore();
    part(
      'M-6 8 L227 -8 Q285 9 318 101 L272 99 L251 120 L229 130 L245 155 L247 233 L342 255 L401 241 L418 266 L418 411 H13Z',
    );
    const face = 'M212 127 Q232 109 267 106 L268 95 Q300 91 306 100 Q319 140 294 169 L260 173 L219 151Z';
    shape(c, face, lilac);
    grain(c, face, 206, 99, 113, 80, 148);
    shape(c, 'M213 145 Q222 157 250 160', null, ink, 3.2);
    for (const [x, y, k] of [
      [195, 123, 1],
      [266, 90, 0.89],
    ]) {
      ellipse(c, x, y, 16, 19, lilac, null, 0, -0.39);
      const ex = x + 1 + 4 * lift - wince * 2,
        ey = y + 1 - 5 * lift + 1.3 * phase(t, 3);
      const h = Math.max(0.05, 1 - blinked);
      ellipse(c, ex, ey, k * 13, h * k * 16.5, ink, null, 0, -0.31);
      if (h > 0.38) ellipse(c, ex + 3.6, ey - 6, 3.2, 3.6, '#fffdee');
      else stroke(c, [ex - 10, ey + 1, ex, ey - 3, ex + 10, ey - 1], ink, 3);
    }
    const back = 'M202 166 L351 150 L382 153 L381 166 L392 166 L382 198 L208 218Z';
    shape(c, back, '#ffdd63', ink, 4.7);
    shape(c, 'M213 175 L389 166 L375 205 L206 207Z', paper, ink, 4);
    stroke(c, [226, 177, 359, 162], ink, 1.8);
    stroke(c, [349, 177, 379, 175], ink, 2);
    const unroll = ramp(lift, 0, 0.55),
      raise = ramp(lift, 0.5, 1),
      bend = Math.sin(unroll * pi);
    const x = 280 + 7 * grab + 85 * unroll - 8 * raise + 4 * read + 13 * sneeze + 3 * phase(t, 3);
    const y =
      227 - 45 * grab + 12 * unroll + 54 * bend - 129 * raise - 3 * read - 9 * sneeze + 3 * phase(t, 4);
    const index = hold(t, 0.82, 1.43, 4.41, 4.93);
    const showCards = () =>
      clip(c, 'M185 -8 H430 V186 L265 193 L250 179 L184 189Z', () => {
        if (index > 0)
          fileCard(
            c,
            x,
            y + 23 * (1 - index),
            -0.12 + lift * 0.21 - read * 0.19,
            '#f36045',
            ramp(t, 2.64, 2.77),
          );
        for (let i = 0; i < 3; i++) {
          const p = clamp((t - 5.43 - i * 0.09) / (1.15 + i * 0.19));
          if (!p || p === 1) continue;
          const h = 4 * p * (1 - p);
          fileCard(
            c,
            290 + (i - 1) * 58 * h,
            190 - (79 + i * 18) * h,
            (i - 1) * 0.28 * h + Math.sin(p * 2 * pi) * 0.08,
            ['#f55335', '#88bdce', '#80c876'][i],
            1,
          );
        }
      });
    if (index > 0) showCards();
    const tab = 'M194 194 L269 184 L274 192 L399 184 L376 245 L228 259 L227 269 L196 255Z';
    shape(c, tab, gold, ink, 5.3);
    grain(c, tab, 194, 187, 209, 81, 264, '#75442350');
    part('M184 190 L268 179 L275 189 L253 219 L254 247 L229 253 L220 270 L187 246Z');
    part('M197 272 L228 255 L401 243 V315 L197 331Z');
    part('M97 249 L154 230 Q237 242 218 288 Q206 323 136 305Z');
    const a = [314 - 33 * unroll + 13 * raise - 17 * bend, 109 + 47 * unroll - 10 * raise - 9 * bend];
    const b = [342 - 39 * unroll + 22 * raise, 158 + 12 * unroll - 15 * raise - 16 * bend];
    trunk(c, [
      [230, 140],
      [254, 122 + 7 * unroll + 6 * raise],
      a,
      b,
      [2 * b[0] - a[0], 2 * b[1] - a[1]],
      [
        307 + 53 * unroll + 15 * raise + 35 * bend * Math.cos(unroll * 2.7),
        257 - 39 * grab - 8 * unroll - 84 * raise,
      ],
      [x, y],
    ]);
    if (t > 5.4) showCards();
    star(c, 311, 53, 14 * pop(t, 2.8, 0.35), 0.1);
    star(c, 377, 113, 9 * pop(t, 3.02, 0.27), -0.1);
    rays(c, 149, 29, -2.17, 3, 24 * wince);
    c.restore();
  }
  Object.assign(window.HYactors, { SPEC, IDEA, LOVE, SAVE });
})();
