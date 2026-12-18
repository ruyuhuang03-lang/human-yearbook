// Scroll choreography is kept outside #art. Serialization always captures the complete print.
(() => {
  if (/^#hy-(export|gif)$/.test(location.hash)) return;
  const root = document.documentElement,
    show = window.HYshow;
  const sections = [...document.querySelectorAll('#art .section')];
  const all = (node, selector) => [...node.querySelectorAll(selector)];
  const pending = new Set(),
    timers = new Set();
  function later(fn, delay) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (show.playing && !document.hidden) fn();
    }, delay);
    timers.add(id);
  }
  function move(el, steps, delay = 0, duration = 460, easing = 'cubic-bezier(.19,.83,.27,1)') {
    if (!el || !show.playing || !el.animate) return;
    const a = el.animate(steps, { duration, delay, easing, fill: 'backwards' });
    pending.add(a);
    a.onfinish = a.oncancel = () => pending.delete(a);
  }
  function enter(el, delay, x = 0, y = 22, duration = 490) {
    move(
      el,
      [
        { opacity: 0, transform: 'translate(' + x + 'px,' + y + 'px)' },
        { opacity: 1, transform: 'translate(0,0)' },
      ],
      delay,
      duration,
    );
  }
  function bloom(el, delay, angle = 0) {
    move(
      el,
      [
        { opacity: 0, transform: 'scale(.5) rotate(' + angle + 'deg)' },
        { opacity: 1, transform: 'scale(1.1) rotate(-3deg)', offset: 0.66 },
        { opacity: 1, transform: 'scale(1) rotate(0deg)' },
      ],
      delay,
      530,
    );
  }
  function animate(s) {
    const pick = (sel) => s.querySelector(sel);
    const cue = (kind, delay) =>
      later(() => {
        const r = s.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight && !document.querySelector('dialog[open]'))
          show.fx(kind);
      }, delay);
    const many = (sel) => all(s, sel);
    if (s === sections[0]) {
      bloom(pick('#editions > g:last-child'), 260, -22);
      return;
    }

    // Entry choreography is clipped to the active chapter. Never bake it into a print.
    const theme = window.HYowner;
    const reveal = {
      LATE: [
        { opacity: 0, filter: 'brightness(.4)' },
        { opacity: 1, filter: 'brightness(1)' },
      ],
      EDIT: [
        { clipPath: 'polygon(0 0,100% 0,100% 1%,71% 3%,32% 0%,0 2%)' },
        { clipPath: 'polygon(0 0,100% 0,100% 100%,71% 100%,32% 100%,0 100%)' },
      ],
      PLUS: [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }],
      AUTO: [
        { opacity: 0, transform: 'translate(-16px,37px) rotate(-4deg)' },
        { opacity: 1, transform: 'translate(0,0) rotate(0deg)' },
      ],
      CITE: [{ clipPath: 'circle(0% at 28% 40%)' }, { clipPath: 'circle(120% at 28% 40%)' }],
      SPEC: [{ clipPath: 'inset(48% 0)' }, { clipPath: 'inset(0)' }],
      IDEA: [
        { opacity: 0, transform: 'scale(.55) rotate(-13deg)' },
        { opacity: 1, transform: 'scale(1) rotate(0deg)' },
      ],
      LOVE: [
        { opacity: 0, transform: 'scale(.75)' },
        { opacity: 1, transform: 'scale(1.06)', offset: 0.7 },
        { transform: 'scale(1)' },
      ],
      SAVE: [
        { clipPath: 'inset(0 0 97% 0)', opacity: 0.2 },
        { clipPath: 'inset(0)', opacity: 1 },
      ],
    }[theme];
    const ease =
      theme === 'PLUS' ? 'steps(12,end)' : theme === 'SAVE' ? 'steps(20,end)' : undefined;
    if (reveal) {
      for (const [i, el] of many('.motion-bit,.cameo,.final-art').entries())
        move(el, reveal, Math.min(i * 43, 700) + 90, theme === 'LATE' ? 1100 : 770, ease);
      // These hosts have no geometry transform of their own.
      for (const el of many(':scope>.months,:scope>.incident-body,:scope>.scene-payoff'))
        move(el, reveal, 35, 560, ease);
    }
    if (pick('.cameo')) later(() => show.fx('cameo', window.HYroles[theme].hidden), 305);
    if (pick('.beat, .letter-copy, .months,.motion-bit,.incident-body')) cue('page', 120);
    if (pick('.companion')) cue('pop', 300);
    // Chapter rule and display headline.
    const head = many(':scope > text');
    many('.month-bar').forEach((bar, i) =>
      move(bar, [{ transform: 'scaleY(.04)' }, { transform: 'scaleY(1)' }], 150 + i * 85, 535),
    );
    many('.folder').forEach((f, i) => {
      enter(f, 200 + i * 240, i % 2 ? 35 : -35, 12, 490);
      cue('folder', 310 + i * 240);
    });
    if (pick('.underline')) {
      move(
        pick('.underline'),
        [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }],
        370,
        620,
      );
      const lights = many('.pop');
      lights.forEach((p, i) => bloom(p, 440 + i * Math.min(108, 1050 / lights.length), 24));
    }
    if (pick('.beat')) {
      const bars = many('.beat rect'),
        gap = Number(pick('.beat').dataset.gap);
      const step = Math.min(128, 930 / bars.length);
      bars.forEach((bar, i) =>
        move(
          bar,
          [
            { transform: 'scaleY(.02)', opacity: 0 },
            { transform: 'scaleY(1)', opacity: 1 },
          ],
          240 + i * step + (i >= gap ? 535 : 0),
          290,
        ),
      );
      enter(pick('.rest'), 330 + gap * step, -4, 8);
      enter(pick('.incident-body'), 630 + bars.length * step, 0, 18);
      enter(pick('.incident-payoff'), 1030 + bars.length * step, 0, 22);
    }
    if (pick('.tape')) {
      move(
        pick('.tape'),
        [{ clipPath: 'inset(-4% -4% 102% -4%)' }, { clipPath: 'inset(-4% -4% -4% -4%)' }],
        130,
        755,
        'steps(29,end)',
      );
      many('.meter').forEach((m, i) =>
        move(m, [{ transform: 'scaleX(.01)' }, { transform: 'scaleX(1)' }], 415 + 74 * i, 440),
      );
      if (pick('.stamp')) {
        move(
          pick('.stamp'),
          [
            { opacity: 0, transform: 'scale(2) rotate(13deg)' },
            { opacity: 1, transform: 'scale(.91)', offset: 0.55 },
            { opacity: 1, transform: 'scale(1.04)', offset: 0.77 },
            { opacity: 1, transform: 'scale(1)' },
          ],
          1080,
          380,
          'ease-out',
        );
        cue('seal', 1270);
      }
      enter(head.at(-1), 1210);
    }
    if (pick('.line-human')) {
      many('.line-human,.line-bot').forEach((el, i) => {
        enter(el, 220 + i * 435, i % 2 ? -36 : 36, 8, 390);
        cue('type', 270 + i * 435);
      });
      enter(pick('.scene-payoff'), 1550);
    }
    many('.companion').forEach((el, i) => bloom(el, 230 + i * 224, i % 2 ? -23 : 25));
    if (pick('.letter-copy')) {
      many('.letter-copy text').forEach((el, i) => enter(el, 200 + i * 260, 0, 16, 660));
      many('.sunrise').forEach((el) =>
        move(el, [{ opacity: 0 }, { opacity: 1 }], 450, 2510, 'ease-in-out'),
      );
      move(
        pick('.daysun'),
        [{ transform: 'translateY(145px)' }, { transform: 'translateY(0)' }],
        670,
        2100,
      );
      cue('sun', 1360);
    }
  }
  function stop() {
    timers.forEach(clearTimeout);
    timers.clear();
    pending.forEach((a) => a.cancel());
    pending.clear();
  }
  document.addEventListener('hy-motion', () => {
    if (!show.playing) stop();
  });
  // Trigger on the action itself, so a short glimpse of the chapter title never spends its animation.
  const anchors = sections.map(
    (s) =>
      s.querySelector(
        '.motion-bit,.cameo,.underline,.months,.folder,.beat,.incident-body,.tape,.line-human,.companion,.letter-copy',
      ) || s,
  );
  const observer = new IntersectionObserver(
    (changes) => {
      for (const entry of changes) {
        if (!entry.isIntersecting) continue;
        const s = sections[anchors.indexOf(entry.target)];
        if (show.playing && entry.boundingClientRect.top >= -25) animate(s);
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '-18px 0px -42px 0px' },
  );
  anchors.forEach((item) => observer.observe(item));
  document.querySelectorAll('nav [data-jump]').forEach((b) =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.jump);
      if (!show.playing) return;
      const r = anchors[i].getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) animate(sections[i]);
      else observer.observe(anchors[i]);
    }),
  );
  document.addEventListener('hy-replay', () => {
    stop();
    observer.disconnect();
    observer.takeRecords();
    anchors.forEach((item) => observer.observe(item));
  });
  const shades = [
    '#403276',
    '#46335d',
    '#26264e',
    '#234d51',
    '#202453',
    '#432e73',
    '#5d383f',
    '#3a305c',
    '#6f3b5d',
    '#3d2963',
  ];
  const nav = document.querySelector('nav');
  new MutationObserver(() => {
    const idx = Number(nav.querySelector('[aria-current]')?.dataset.jump || 0);
    root.style.setProperty('--halo', shades[idx % shades.length]);
    document.body.classList.toggle('morning', idx >= sections.length - 2);
  }).observe(nav, { attributes: true, attributeFilter: ['aria-current'], subtree: true });
})();
