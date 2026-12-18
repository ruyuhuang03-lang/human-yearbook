// Local coordinates follow the original illustrations, including transparent gutters.
(() => {
  'use strict';
  const ink = '#100c0c',
    cream = '#fff4de',
    gold = '#ffd333',
    red = '#ff4736',
    white = '#fffdfa';
  const TAU = 2 * Math.PI;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
  const rise = (t, start, end) => smooth((t - start) / (end - start));
  const pulse = (t, a, b, c, d) => rise(t, a, b) - rise(t, c, d);
  const beat = (t, center, duration) =>
    pulse(t, center - duration, center - 0.025, center + 0.025, center + duration);
  const paths = new Map();
  function shape(d) {
    if (typeof d !== 'string') return d;
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    return paths.get(d);
  }
  function paint(c, sheet, box, cx, cy, size) {
    c.save();
    c.translate(210, 210);
    c.scale(size, size);
    c.translate(-cx, -cy);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const [sx, sy, w, h] = box;
    function layer(fn) {
      c.save();
      fn();
      c.restore();
    }
    function turn(x, y, r, fn, dx = 0, dy = 0, z = 1) {
      layer(() => {
        c.translate(x + dx, y + dy);
        c.rotate(r);
        c.scale(z, z);
        c.translate(-x, -y);
        fn();
      });
    }
    function draw(p, fill, edge, weight = 4) {
      const a = shape(p);
      if (fill) {
        c.fillStyle = fill;
        c.fill(a);
      }
      if (edge) {
        c.lineWidth = weight;
        c.strokeStyle = edge;
        c.stroke(a);
      }
    }
    function line(p, color = ink, weight = 4) {
      draw(p, null, color, weight);
    }
    function oval(x, y, rx, ry, fill = ink, edge, width = 4, angle = 0) {
      const a = new Path2D();
      a.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), angle, 0, TAU);
      draw(a, fill, edge, width);
      return a;
    }
    function clip(p, fn) {
      layer(() => {
        c.clip(shape(p));
        fn();
      });
    }
    function original() {
      c.drawImage(sheet, sx, sy, w, h, 0, 0, w, h);
    }
    function still(holes) {
      const a = new Path2D();
      a.rect(0, 0, w, h);
      for (const p of holes) a.addPath(shape(p));
      layer(() => {
        c.clip(a, 'evenodd');
        original();
      });
    }
    function part(p) {
      clip(p, original);
    }
    function alpha(a, fn) {
      if (a > 0)
        layer(() => {
          c.globalAlpha *= clamp(a);
          fn();
        });
    }
    function shine(x, y, r, color = white, angle = 0.13) {
      if (r < 0.25) return;
      turn(
        0,
        0,
        angle,
        () =>
          draw(
            'M0 -1.3 Q.15 -.12 .96 0 Q.12 .12 0 1.3 Q-.12 .12 -.96 0 Q-.15 -.12 0 -1.3',
            color,
            ink,
            2.8 / r,
          ),
        x,
        y,
        r,
      );
    }
    function burst(x, y, a, k = 1, color = ink) {
      if (k < 0.02) return;
      turn(0, 0, a, () => line('M9 -10 L22 -21 M16 0 L35 0 M9 10 L22 21', color, 4.7), x, y, k);
    }
    // Irregular flecks echo the dry brush texture on small replacement pieces.
    function flecks(d, x, y, w, h, count, color = ink, a = 0.2) {
      clip(d, () =>
        alpha(a, () => {
          for (let i = 1; i <= count; i++) {
            const xx = x + (w * ((i * 127.85) % 79)) / 79,
              yy = y + (h * ((i * i * 3.39) % 67)) / 67;
            oval(xx, yy, 0.45 + (i % 4) * 0.27, 0.65 + (i % 3) * 0.63, color, null, 0, i * 0.84);
          }
        }),
      );
    }
    return {
      layer,
      turn,
      draw,
      line,
      oval,
      clip,
      original,
      still,
      part,
      alpha,
      shine,
      burst,
      flecks,
      end: () => c.restore(),
    };
  }

  // The pencil and both paws are one rigid grip. Solve the wrist position from
  // the nib's path so the ink appears precisely at the tip, including the upstroke.
  function EDIT(ctx, sheet, time) {
    const t = time % 8;
    const { turn, draw, line, oval, clip, still, part, alpha, shine, burst, flecks, end } = paint(
      ctx,
      sheet,
      [0, 0, 415, 415],
      201,
      199,
      0.863,
    );
    const grip =
      'M327 75 L406 6 L380 104 L318 196 Q356 203 346 239 Q340 261 307 261 L279 253 L228 344 L208 394 Q207 400 173 377 Q134 369 150 350 L183 291 Q158 289 165 275 Q172 236 214 236 L222 236 Z';
    const tail = 'M22 296 L8 244 L58 224 Q87 222 83 271 L60 289 L48 286 L29 299Z';
    const flight = pulse(t, 0.12, 0.75, 2.41, 3.41),
      repeat = pulse(t, 4.99, 5.7, 6.98, 7.86);
    const one = t < 4,
      live = one ? flight : repeat;
    const enter = one ? rise(t, 0.12, 0.75) : rise(t, 4.99, 5.7);
    const exit = one ? rise(t, 2.41, 3.41) : rise(t, 6.98, 7.86);
    const arrive = one ? rise(t, 0.36, 0.96) : rise(t, 5.32, 5.96);
    const leave = one ? rise(t, 2.05, 2.65) : rise(t, 6.73, 7.28);
    const work = arrive - leave;
    const a = one ? rise(t, 0.96, 1.33) : rise(t, 5.96, 6.22);
    const b = one ? rise(t, 1.38, 1.61) : rise(t, 6.24, 6.44);
    const f = one ? rise(t, 1.61, 2.0) : rise(t, 6.44, 6.72);
    // Toss the reviewed sheet aside, then receive the exact same request.
    const px = 363 - 282 * (1 - enter) - 252 * exit;
    const py = 6 + 89 * (1 - enter) + 244 * exit - 22 * Math.sin(Math.PI * exit);
    function memo() {
      alpha(live * 2, () =>
        turn(
          0,
          0,
          -0.76 * (1 - enter) + 2.7 * exit,
          () => {
            draw('M-48 -32 Q-6 -36 34 -32 L50 -15 L46 35 Q4 30 -46 35 Z', cream, ink, 5);
            draw('M34 -32 L33 -14 L50 -15Z', '#e1c7ac', ink, 3);
            line('M-35 -15 L20 -16 M-34 -2 L34 -3 M-33 10 L24 11 M-34 22 L4 22', '#9b7a68', 3.3);
            if (a > 0) line(new Path2D('M-17 -16L' + (-17 + 34 * a) + ' ' + (-16 + 32 * a)), red, 7);
            if (f > 0) line(new Path2D('M17 -16L' + (17 - 34 * f) + ' ' + (-16 + 32 * f)), red, 7);
          },
          px,
          py,
          0.58 + 0.42 * live,
        ),
      );
    }
    // Restore the paper stack and the jacket behind the movable grip.
    draw('M151 310 L257 288 L295 311 L272 361 L203 387 L117 376Z', cream, ink, 6);
    line('M156 327 L258 337 M155 340 L233 363 L276 348 M150 351 L234 378 L276 358', ink, 5);
    draw('M164 267L222 170L301 219L324 241L284 275L246 297L167 303Z', ink);
    draw('M196 208L247 161L297 190L238 270L197 267Z', '#ef3926', ink, 5);
    draw('M196 227 Q205 246 200 266 L198 286 Q228 296 244 278 L257 238Z', cream, ink, 5);
    const wag = -0.2 * Math.sin((TAU * t) / 2) - 0.21 * beat(t, 5.65, 0.47);
    turn(61, 279, wag, () => part(tail));
    const hole =
      'M317 74 L406 0 L414 216 L369 194 Q385 264 308 268 L277 256 L227 346 L211 399 L143 359 L179 292 Q160 292 163 274 Q173 232 213 234 L216 226Z';
    draw('M273 263 Q363 275 330 210 Q311 171 280 179 L244 229Z', cream, ink, 8);
    draw(
      'M235 177 L309 72 L322 90 L319 109 L334 117 L324 123 L339 146 L318 143 L327 155 L311 152 L304 180 L293 177 L284 186 L280 179 L265 188 L257 181 Z',
      '#fff3e3',
      ink,
      5,
    );
    line('M268 130 Q336 122 384 146 M263 138 Q330 132 368 166', ink, 3);
    still([hole, tail]);
    draw('M160 288 Q153 259 180 242 Q202 229 225 243 L225 277 Q212 307 173 286Z', '#fff2e0', ink, 4);
    draw(
      'M134 360 L174 307 L208 322 L225 364 L217 381 L207 378 L205 389 L177 377 L177 386 L172 390 L151 384Z',
      cream,
      ink,
      4,
    );
    line(
      'M144 348 L186 361 L215 346 M151 336 L186 350 L212 344 M159 326 L195 339 M166 316 L191 326',
      ink,
      3,
    );
    line('M170 373 L195 385 M168 385 L196 371', red, 3);
    // Half-lidded eyes track the page, then hold a long deadpan blink.
    const blink = Math.max(
      beat(t, 2.8, 0.16),
      beat(t, 4.35, 0.2),
      beat(t, 5.64, 0.1),
      beat(t, 7.31, 0.18),
    );
    const gaze = live * 1.05 - 0.87 * pulse(t, 2.55, 2.9, 3.6, 4.0);
    function eye(x, y, width, angle) {
      turn(
        0,
        0,
        angle,
        () => {
          const lid = 'M-39 0 Q0 -2 39 0 C36 38 -34 39 -39 0Z';
          draw(lid, '#fff4e5', ink, 4);
          clip(lid, () => {
            oval(4 + 16 * gaze, 1 + 6 * (1 - live), 12, 12, ink);
            if (blink > 0) {
              const cap = new Path2D();
              cap.rect(-43, -4, 86, blink * 39 + 4);
              draw(cap, '#feecd6');
              line(new Path2D('M-39 0 Q-4 ' + blink * 56 + ' 39 0'), ink, 5);
            }
          });
          line('M-44 0 Q-7 -1 39 0', ink, 5.3);
        },
        x,
        y,
        width / 78,
      );
    }
    draw(
      'M315 85 L319 99 L336 114 L321 114 L327 128 L313 126 L305 142 L286 146 L278 131Z',
      '#fff2e0',
      ink,
      4,
    );
    eye(161, 117, 80, -0.38);
    eye(257, 97, 68, -0.064);
    const d = beat(t, 5.76, 0.28);
    burst(127, 50, -1.72, d);
    shine(38, 290, 13 * (0.5 - 0.5 * Math.cos((TAU * t) / 2)), gold, 0.15);
    if (live > 0) memo();
    // Source nib is at (400,14). The root of the arm has a 12° arc.
    const nx = 400 + work * (346 + 34 * a - 34 * f - 400);
    const ny = 14 + work * (-10 + 32 * (a - b + f) - 14) - 5 * Math.sin(Math.PI * b);
    const r = (nx - 400) * 0.00355 + 0.018 * Math.sin((TAU * t) / 4) * (1 - work);
    turn(
      400,
      14,
      r,
      () => {
        part(grip);
        oval(177, 376, 34, 10, ink, null, 0, 0.42);
      },
      nx - 400,
      ny - 14,
    );
    burst(326, 5, -2.45, beat(t, 2.08, 0.21) + beat(t, 6.78, 0.2));
    end();
  }

  // An iced drink, a gentle foot swing, and a single suspicious look over the shades.
  function AUTO(ctx, sheet, time) {
    const t = time % 8;
    const { turn, draw, line, oval, clip, still, part, alpha, shine, burst, flecks, end } = paint(
      ctx,
      sheet,
      [415, 0, 417, 415],
      211,
      213,
      0.912,
    );
    const leg =
      'M216 283 Q251 236 284 243 Q316 249 342 276 Q377 252 397 267 L388 295 Q370 334 341 327 L322 319 L280 301 L261 322Z';
    const cut = 'M301 259 L345 272 L393 248 L410 302 L361 344 L306 311 L292 298Z';
    const glasses =
      'M94 103 Q142 65 198 58 L225 58 Q270 35 310 45 L300 85 Q261 84 240 80 L217 69 Q221 108 186 115 Q134 125 127 95 L97 112Z';
    const umbrella = 'M317 122 L374 99 L408 157 L389 153 Q372 136 359 143 L339 139Z';
    const hand =
      'M87 226 Q109 191 143 206 C192 214 180 274 163 268 Q157 276 149 270 Q142 274 133 258 Q120 244 96 253 Z';
    const sip = pulse(t, 0.55, 0.96, 2.15, 2.6) + pulse(t, 3.8, 4.23, 5.13, 5.54);
    const look = pulse(t, 5.51, 5.83, 6.72, 7.17);
    const toe = Math.sin((TAU * t) / 2);
    const kick = 0.05 - 0.087 * (toe + 1) - 0.115 * sip + 0.095 * look - 0.18 * beat(t, 5.52, 0.22);
    const wave = beat(t, 3.15, 0.48) + pulse(t, 5.68, 6.05, 6.54, 7.1);
    // Underlapping chair, leg, and sunlit fur.
    draw('M307 273L346 304L362 355L335 348L304 321Z', ink);
    draw('M321 295 L340 311 L361 349 L353 355 L325 314Z', '#dd963c', ink, 6);
    draw('M275 275Q331 262 322 342L269 331Z', '#f8b678', ink, 6);
    still([
      cut,
      'M319 121L380 91L416 160L388 154L359 140L324 139Z',
      'M211 58L308 3L319 56L300 91L211 77Z',
    ]);
    // Close the mouth and subtly scallop the cheek while drawing through the straw.
    turn(
      280,
      158,
      0,
      () => {
        const cheek = 'M252 167 Q284 137 299 148 Q310 153 302 166 Q290 184 240 178Z';
        draw(cheek, '#bb7950');
        flecks(cheek, 240, 140, 65, 38, 90, '#5c3727', 0.2);
        line('M279 150 Q293 158 267 170 M278 159L292 160', ink, 3.8);
        line('M269 155 Q257 157 255 163 M263 149L252 152', '#854c36', 2.8);
      },
      0,
      0,
      0.001 + 0.999 * sip,
    );
    // The raised paw moves from the elbow; the wooden arm rest stays put.
    {
      const rest = 'M98 214 Q133 190 163 216 Q199 252 162 277 L144 286 L126 250 L105 241 Z';
      draw(rest, '#fab878');
      flecks(rest, 90, 201, 98, 88, 92, ink, 0.2);
      draw('M102 257L147 251L132 272L131 292L115 274 L95 275 Z', ink);
      draw('M84 255 Q94 255 126 249 Q138 251 134 265 L85 268', '#da8c34', ink, 4);
      turn(100, 236, -0.58 * wave - 0.13 * wave * Math.sin(t * 14), () => {
        draw(
          'M86 250 Q101 259 117 252 Q127 250 135 261 Q148 281 165 268 Q175 266 172 245L136 218L95 226Z',
          '#faaf69',
          ink,
          5,
        );
        part(hand);
        line('M128 255 Q134 274 147 272 Q157 275 161 268 Q170 268 172 256', ink, 4);
      });
    }
    draw('M267 318 Q281 285 317 310 L314 298 L281 292Z', ink);
    turn(267, 279, kick, () => part(leg));
    // Mixed drink. Bubbles are clipped inside the bowl and then continue along
    // the green straw; replenishment happens when the waiter gets waved over.
    const level = rise(t, 0.61, 2.26) * 0.45 + rise(t, 3.84, 5.22) * 0.55 - rise(t, 6.59, 7.54);
    const bowl =
      'M315 180 L325 180 L347 193 L355 195 Q365 230 337 234 Q306 234 313 205 Q319 192 315 180 Z';
    clip(bowl, () => {
      draw(bowl, '#fff0d7');
      turn(
        0,
        0,
        0.055 * Math.sin(t * TAU) * sip,
        () => {
          const drink = 'M-28 0 C-14 -4 1 5 26 0 L30 62 L-29 62Z';
          draw(drink, '#ffb500');
          flecks(drink, -24, 0, 53, 50, 120, '#c43c12', 0.47);
          line('M-23 -1 Q-6 1 21 -1', '#fa7715', 3);
        },
        335,
        191 + 32 * level,
      );
      for (let i = 0; i < 5; i++) {
        const f = (t * 0.875 + i * 0.21) % 1;
        const x = 327 + i * 6 + 2 * Math.sin(6 * f + i);
        oval(x, 237 - f * 42, 1.95, 2.35, cream, '#e98218', 0.9);
      }
      line('M318 203Q313 218 322 224', white, 3);
    });
    const straw = 'M288 158L315 162Q320 162 325 181L333 200';
    line(straw, ink, 9);
    line(straw, '#588054', 4.5);
    alpha(sip, () => {
      const pip = new Path2D(straw);
      ctx.save();
      ctx.lineWidth = 4;
      ctx.setLineDash([6, 13]);
      ctx.lineDashOffset = t * 69;
      ctx.strokeStyle = '#ffe25a';
      ctx.stroke(pip);
      ctx.restore();
    });
    const fan = 0.082 * Math.sin((TAU * t) / 2) - 0.21 * beat(t, 5.8, 0.37);
    turn(359, 151, fan, () => {
      line('M358 154L369 117', ink, 4);
      part(umbrella);
    });
    // The glasses slide down the nose to reveal two sidelong eyes.
    const lenses = pulse(t, 5.42, 5.85, 6.69, 7.28);
    const lensMask =
      'M126 93 Q167 56 208 62 Q217 97 194 106 Q150 126 126 93Z M226 65 Q272 40 298 49 L292 75 Q237 82 226 65Z';
    {
      const brow =
        'M106 92 Q178 45 219 57 L250 69 Q293 71 307 90 L281 90 L257 86 L227 90 L216 101 Q189 131 140 115 L114 106Z';
      draw(brow, '#fab878');
      flecks(brow, 116, 57, 170, 59, 190, '#72401d', 0.19);
      line('M215 55 Q244 65 275 72 Q302 77 308 91', ink, 6);
      clip('M121 82 L190 55L260 72 L270 104L129 115Z', () =>
        alpha(lenses, () => {
          oval(171, 82, 21, 14, cream, ink, 4, -0.24);
          oval(242, 70, 16, 10, cream, ink, 3, -0.16);
          const shift = 7 * pulse(t, 5.89, 6.13, 6.41, 6.86);
          oval(175 + shift, 80, 7, 8);
          oval(244 + shift, 70, 5, 6);
          line('M148 80 Q159 69 190 66 M225 71 L258 62', ink, 5);
        }),
      );
    }
    turn(
      108,
      101,
      0.14 * lenses,
      () => {
        part(glasses);
        clip(lensMask, () => {
          for (const u of [t - 0.11, t - 3.15, t - 7.2]) {
            if (u <= 0 || u > 0.78) continue;
            turn(
              0,
              0,
              0.44,
              () => {
                line('M0 -48L0 48', cream, 9);
                line('M13 -48 L13 48', white, 3);
              },
              90 + 316 * u,
              72,
            );
          }
        });
      },
      0,
      12 * lenses,
    );
    shine(290, 48, 17 * beat(t, 0.6, 0.29) + 17 * beat(t, 3.75, 0.23) + 15 * beat(t, 7.78, 0.22));
    burst(298, 35, -1.05, beat(t, 5.86, 0.34));
    burst(371, 246, -0.86, 0.7 * beat(t, 1.66, 0.32) + 0.7 * beat(t, 4.54, 0.3));
    end();
  }

  // Each tentacle has a different beat. The last sticky misses its target.
  function PLUS(ctx, sheet, time) {
    const t = time % 8;
    const { turn, draw, line, oval, clip, still, part, alpha, shine, burst, flecks, end } = paint(
      ctx,
      sheet,
      [0, 415, 420, 403],
      207,
      198,
      0.87,
    );
    const arm = 'M0 43 L114 45 L110 75 L90 143 Q108 161 120 193 L122 217 L85 202 L4 179Z';
    const cup =
      'M265 0 L397 3 L401 119 L353 143 L329 171 Q310 215 291 207 L274 193 L296 141 L318 117 L300 112 L292 97 L298 89 L279 76 L274 53Z';
    const mugCut =
      'M275 0L411 0L419 181L386 189L370 181L360 171L350 175L335 189L319 202L302 209L284 206L275 187L302 123L293 106L288 89L270 68 Z';
    const press = 'M8 192 L106 199 L120 208 L118 231 L62 241 L14 239Z';
    const jaw = 'M12 214Q17 195 56 201L113 201Q120 205 118 224L112 228L33 238L10 234Z';
    const invoices =
      'M237 336 L272 286 L281 246 L322 248 L407 238 L412 338 Q355 398 272 403 L210 383 L209 334Z';
    const focus = pulse(t, 0.1, 0.45, 1.46, 1.75) + pulse(t, 3.58, 3.85, 4.8, 5.08);
    const sip = pulse(t, 1.56, 2.04, 2.65, 3.2) + pulse(t, 5.14, 5.47, 5.82, 6.25);
    const staple =
      beat(t, 0.74, 0.21) +
      beat(t, 1.31, 0.22) +
      beat(t, 4.15, 0.21) +
      beat(t, 4.68, 0.22) +
      beat(t, 7.54, 0.21);
    const shake = beat(t, 5.95, 0.22) + beat(t, 6.38, 0.18);
    const flutter = Math.sin((t * TAU) / 2);
    // Redraw only the roots which the moving arms can uncover.
    const skin = '#fc4936';
    const back = 'M136 248 L248 222 L329 249 L323 307 Q264 329 209 350L170 325Z';
    draw(back, ink);
    const right = 'M269 185 Q276 165 290 149 L321 172 Q312 216 284 209L268 197Z';
    draw(right, skin, ink, 6);
    const left = 'M58 164 Q83 125 117 195 L132 219 L96 226 L80 195Z';
    draw(left, skin, ink, 6);
    draw('M246 127 Q272 78 264 68 Q302 100 292 156 L282 180Z', skin, ink, 5);
    draw('M267 268 Q296 233 366 245 L331 276 L298 285Z', skin, ink, 5);
    still([arm, mugCut, press, invoices]);
    line('M338 190 Q353 166 374 191', ink, 6);
    draw('M340 196 Q354 171 373 193L368 204Q365 183 340 196Z', skin);
    draw('M184 268 L196 246 L225 244 L246 312L213 338L184 310Z', skin);
    // Raise a sheaf to the left while the right arm brings the cup to the mouth.
    turn(114, 207, -0.09 + 0.17 * focus - 0.08 * flutter + 0.16 * shake, () => part(arm));
    const tilt = -0.325 * sip + 0.056 * flutter + 0.1 * shake;
    turn(292, 190, tilt, () => {
      part(cup);
      for (let j = 0; j < 3; j++) {
        const p = (t * 0.75 + j / 3) % 1;
        alpha(0.75 * Math.sin(Math.PI * p), () =>
          turn(
            0,
            0,
            j === 1 ? 0.2 : -0.2,
            () => {
              line('M0 9 C8 4 -7 -2 2 -12', ink, 6);
              line('M0 9 C8 4 -7 -2 2 -12', cream, 3);
            },
            313 + j * 11 + 4 * Math.sin(p * TAU),
            31 - p * 43,
          ),
        );
      }
    });
    // The stapler hinge remains fixed on the right. The open jaws meet on impact.
    draw('M20 225L105 216L109 236L21 248Z', ink);
    draw('M17 245 L86 226 L110 230 L32 250Z', cream, ink, 3);
    turn(109, 220, 0.2 - 0.32 * staple, () => part(jaw));
    burst(16, 226, 3.45, staple);
    // Tilt the stack from the base of the lowest arm.
    turn(222, 329, 0.04 * flutter - 0.09 * staple + 0.055 * sip - 0.13 * shake, () => {
      part(invoices);
      line('M279 269 L284 244 Q331 251 378 248', ink, 5);
    });
    // The tie swings just behind the stapler impact.
    const tie = 'M211 222 L232 304 L210 332 L188 306Z';
    turn(212, 236, 0.13 * flutter - 0.18 * staple + 0.23 * shake, () => {
      draw(tie, '#2672ef', ink, 5);
      flecks(tie, 187, 244, 45, 87, 90, ink, 0.21);
    });
    part('M187 217 L236 214L233 243L202 249L188 231Z');
    const blink = Math.max(
      beat(t, 1.5, 0.14),
      beat(t, 3.12, 0.15),
      beat(t, 5.64, 0.15),
      beat(t, 7.12, 0.12),
    );
    const track = 12 - 21 * focus - 12 * shake;
    function eye(x, y, angle) {
      turn(
        0,
        0,
        angle,
        () => {
          const lid = 'M-31 0L32 0 C30 47 -31 45 -31 0Z';
          draw(lid, '#fff3de', ink, 5);
          clip(lid, () => {
            oval(track, 4 + 8 * focus - 6 * sip, 8, 10);
            if (blink > 0) {
              const cap = new Path2D();
              cap.rect(-36, -2, 72, 32 * blink + 2);
              draw(cap, skin);
            }
          });
          line('M-34 0L32 0', ink, 5.2);
        },
        x,
        y,
      );
    }
    eye(174, 159, -0.18);
    eye(246, 145, -0.17);
    const lift = rise(t, 4.68, 5.62),
      drop = rise(t, 6.47, 7.4);
    const travel = lift - drop;
    {
      // The note flies in a shallow arc and sticks across the eye.
      const arc = Math.sin(Math.PI * travel);
      turn(
        0,
        0,
        -0.25 + 0.11 * travel + arc * (drop ? 1 : -1),
        () => {
          const paper = 'M-24 -24 L25 -22 L24 18 L15 27 L-23 24Z';
          draw(paper, gold, ink, 4.4);
          draw('M14 27 L14 16 L24 18Z', '#ee9134', ink, 2.5);
          flecks(paper, -22, -22, 43, 44, 20, ink, 0.2);
          line('M-12 -10 L12 -10 M-13 -1 L5 0', '#d89412', 2.7);
        },
        385 - 138 * travel + 9 * shake,
        158 - 120 * arc + 1 * travel + 6 * shake,
        1 + 0.26 * travel,
      );
      burst(253, 112, -1.1, beat(t, 5.65, 0.26));
    }
    // Bottom memo flutters and catches the reflected glint of the stapler.
    turn(57, 348, -0.1 * staple - 0.04 * flutter, () => part('M28 330 L86 340 L65 384 L19 370Z'));
    shine(42, 213 - 14 * (1 - staple), 13 * beat(t, 1.06, 0.31) + 12 * beat(t, 4.44, 0.21));
    end();
  }

  // A sleuth follows the paper trail. The glass pivots in its owner's grip;
  // its interior switches to a magnified crop of the same evidence sheet.
  function CITE(ctx, sheet, time) {
    const t = time % 8;
    const { turn, draw, line, oval, clip, still, part, alpha, shine, burst, flecks, end } = paint(
      ctx,
      sheet,
      [420, 415, 395, 403],
      198,
      204,
      0.891,
    );
    const scan = pulse(t, 0.28, 0.98, 1.57, 2.43);
    const fly = rise(t, 2.56, 3.6),
      fall = rise(t, 6.79, 7.92);
    const page = fly - fall;
    const seek = rise(t, 3.4, 4.32) - rise(t, 6.26, 7.16);
    const peer = pulse(t, 4.22, 5.5, 5.84, 6.33);
    const found = beat(t, 5.71, 0.43);
    const gaze = -9 * scan - 20 * page + 6 * Math.sin((t * TAU) / 2);
    const blink = Math.max(
      beat(t, 1.7, 0.14),
      beat(t, 3.2, 0.16),
      beat(t, 5.74, 0.14),
      beat(t, 7.55, 0.12),
    );
    const lens = new Path2D();
    lens.arc(291, 159, 89, 0, TAU);
    const paw =
      'M275 236 L305 237 L302 260 Q343 263 324 322 Q313 357 264 344 Q250 332 257 321 Q247 301 260 294 Q247 265 275 262Z';
    // The hat brim and far cheek continue behind the magnifier.
    const top = 'M202 45 Q261 36 282 85 L311 117 L274 144 L188 144Z';
    clip(top, () => {
      ctx.translate(359, 0);
      ctx.scale(-1, 1);
      part('M0 10 L181 10 L181 160 L0 160Z');
    });
    const far =
      'M172 124 Q260 122 283 99 L320 109 L308 115 L339 138 L328 137 L345 165 L334 162 L346 192 L338 187 L343 216 L329 208 L325 240 L274 257 L199 252Z';
    draw(far, '#c89062', ink, 6);
    flecks(far, 177, 102, 171, 155, 417, ink, 0.43);
    draw(
      'M183 205 Q196 149 285 119 L275 133 L302 116 L297 128 Q336 164 302 213 L312 210 Q302 237 260 244 L275 246 L226 258 L176 249Z',
      '#ffedc3',
    );
    // Fill the shoulder so no stationary wrist remains once the arm turns.
    const cape = 'M207 259 Q302 216 337 271 L313 353 L244 343 L208 301Z';
    draw(cape, '#a24b2b', ink, 6);
    clip(cape, () => {
      ctx.translate(380, 0);
      ctx.scale(-1, 1);
      part('M35 228 L171 228 L171 352 L35 352Z');
    });
    const hole =
      'M262 239Q162 213 215 107 Q255 45 336 68 Q412 113 377 206 Q363 230 311 252 L309 257 Q341 271 326 325 Q307 365 259 345 Q245 330 250 320 Q242 307 253 295 Q245 266 270 260 L271 245Z';

    still([hole]);
    // Continue the tartan behind the glass where the original ends.
    const flap = 'M242 97 Q264 83 258 53 Q280 62 290 100 Q268 111 229 116Z';
    draw(flap, '#b34c29');
    flecks(flap, 229, 63, 61, 53, 118, ink, 0.24);
    clip(flap, () => {
      line('M246 69L286 66 M249 79L289 76 M252 97L289 91 M264 68L286 109', '#e4874c', 2);
      line('M247 88L286 82 M252 55Q274 79 276 103', ink, 1.4);
    });
    line('M239 40 Q278 54 292 100 Q281 112 228 118 M215 89 Q254 88 274 97', ink, 5);
    line('M285 243 Q314 253 336 236 M316 243 Q348 280 319 335', ink, 5);
    function eye(x, y, scale, flip) {
      turn(
        0,
        0,
        0,
        () => {
          const lid = flip
            ? 'M-44 11 Q-13 -7 36 -23 C69 31 -13 77 -44 11Z'
            : 'M-33 -22 Q11 -11 45 8 C30 68 -60 48 -33 -22Z';
          draw(lid, '#ffedc4', ink, 6);
          clip(lid, () => {
            oval(6 + gaze, 1 + 19 * page, 18, 19);
            oval(11 + gaze, -5 + 19 * page, 3.3, 3.3, cream);
            if (blink) {
              const cap = new Path2D();
              cap.rect(-58, -40, 121, blink * 92);
              draw(cap, '#d9a275');
            }
          });
          if (flip) line('M-49 14 Q-5 -13 37 -23', ink, 6);
          else line('M-36 -24 Q6 -12 48 8', ink, 6);
        },
        x,
        y,
        scale,
      );
    }
    eye(136, 183, 1, false);
    eye(255, 180, 0.93, true);
    const px = 130 - 98 * (1 - fly) - 68 * fall;
    const py = 237 + 110 * (1 - fly) + 112 * fall;
    function evidence() {
      turn(
        0,
        0,
        0.1 - 0.42 * (1 - fly) + 0.8 * fall,
        () => {
          const paper = 'M-74 -57 L57 -62 L78 -37 L78 61 L-74 62 Z';
          draw(paper, '#fff6e1', ink, 6);
          draw('M57 -61 L55 -36 L77 -37Z', '#e2bd8f', ink, 4);
          line(
            'M-54 -36 L19 -38 M-55 -22 L51 -25 M-54 -8 L-25 -9 M-56 6 L-26 4 M-52 20 L1 18 M-52 36 L47 33',
            '#453028',
            4.2,
          );
          // A single ink pawprint resolves into evidence under the lens.
          oval(22, 2, 8, 6, ink, null, 0, -0.32);
          for (const [dx, dy, r] of [
            [-10, -5, 2.7],
            [-6, -10, 3.2],
            [0, -12, 3.1],
            [7, -9, 2.7],
          ])
            oval(22 + dx, 2 + dy, r, r * 1.2);
          const ring = rise(t, 5.47, 5.89);
          if (ring) {
            const tracer = new Path2D();
            tracer.ellipse(20, -1, 20, 18, -0.41, -0.9, -0.9 + TAU * 1.04 * ring);
            line(tracer, red, 3.7);
          }
          flecks(paper, -71, -56, 146, 117, 95, '#a4744d', 0.28);
        },
        px,
        py,
        0.49 + 0.51 * page,
      );
    }
    if (page > 0) alpha(2.1 * page, evidence);
    // Stabilize the grip near the elbow, then translate the whole assembly as
    // the arm reaches toward the paper. The optical axis is its actual center.
    const angle = -0.27 * scan - 0.75 * seek + 0.085 * Math.sin((TAU * t) / 4);
    const mx = 293 - 30 * scan - 142 * seek - 8 * peer + 5 * found + 4 * Math.sin((t * TAU) / 4);
    const my = 159 + 8 * scan + 67 * seek + 9 * peer + 3 * Math.sin((t * TAU) / 2);
    const mag = 1 + 0.066 * scan + 0.055 * seek + 0.078 * found;
    turn(
      291,
      159,
      angle,
      () => {
        line('M291 227L291 310', ink, 29);
        line('M291 237L291 279', '#888583', 15);
        part(paw);
        part(lens);
        const rim = new Path2D();
        rim.arc(291, 159, 86, 0, TAU);
        line(rim, ink, 5);
      },
      mx - 291,
      my - 159,
      mag,
    );
    turn(
      0,
      0,
      0,
      () => {
        const interior = oval(0, 0, 70, 69, '#ffedc2', ink, 4);
        clip(interior, () => {
          flecks(interior, -65, -69, 134, 135, 100, '#966641', 0.23);
          turn(0, 0, 0, () => {
            const enlarged = 'M-69 20 Q-10 -20 43 -37 C85 46 6 86 -55 54 L-75 36Z';
            draw(enlarged, '#ffedc2', ink, 5);
            clip(enlarged, () => {
              oval(-8 + gaze, -4 + page * 28, 30, 31);
              oval(1 + gaze, -7 + page * 28, 5.5, 5.5, cream);
              if (blink > 0) {
                const cap = new Path2D();
                cap.rect(-74, -72, 148, 140 * blink);
                draw(cap, '#e6b883');
              }
            });
            line('M-72 25 Q-8 -22 45 -38', ink, 7);
          });
        });
      },
      mx,
      my,
      mag,
    );
    if (seek > 0) {
      const view = new Path2D();
      view.arc(mx, my, 69 * mag, 0, TAU);
      clip(view, () => alpha(rise(seek, 0.29, 0.74), () => turn(mx, my, 0, evidence, 0, 0, 2.55)));
    }
    turn(
      0,
      0,
      0,
      () => {
        line('M-59 -23 Q-49 -47 -25 -57', white, 6);
        line('M-21 -59L-15 -61', white, 4);
        line('M46 46 Q57 35 61 24', cream, 3);
        const arc = new Path2D();
        arc.arc(0, 0, 69.5, 0, TAU);
        line(arc, ink, 4.5);
      },
      mx,
      my,
      mag,
    );
    shine(
      mx + 56 * mag,
      my - 54 * mag,
      15 * beat(t, 1.18, 0.34) + 18 * found + 14 * beat(t, 7.36, 0.28),
    );
    burst(318, 80, -0.75, beat(t, 5.76, 0.38));
    end();
  }

  Object.assign(window.HYactors, { EDIT, AUTO, PLUS, CITE });
})();
