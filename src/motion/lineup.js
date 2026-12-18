// A single set of thumbnail canvases moves between the invitation and copy dialog.
// Keep HTML overlays out of the printable SVG, just like the animated cover.
(() => {
  if (location.hash === '#hy-gif') return;
  const group = document.getElementById('lineup');
  const offset = Number(group.closest('.section').dataset.offset);
  const faces = [...group.querySelectorAll('.cast-frame')].map((rect, index) => ({
    role: HYroles[rect.parentNode.querySelector('.cast-pick').dataset.reels],
    x: rect.x.baseVal.value,
    y: offset + rect.y.baseVal.value,
    width: rect.width.baseVal.value,
    height: rect.height.baseVal.value,
    phase: (index * 1.7 + 1.1) % 8,
  }));
  function draw(context, face, time, width, height) {
    context.save();
    context.scale(width / 720, height / 514);
    HYstage.stage(context, face.role, (time + face.phase) % 8, true);
    context.restore();
  }
  window.HYlineup = {
    print(context, scale) {
      for (const face of faces) {
        context.save();
        context.translate(face.x * scale, face.y * scale);
        draw(context, face, 0, face.width * scale, face.height * scale);
        context.restore();
      }
    },
  };
  if (location.hash === '#hy-export') return;
  const sheet = document.getElementById('art');
  const dialog = document.getElementById('code');
  const preview = document.getElementById('castPreview');
  const view = sheet.viewBox.baseVal;
  const tiles = faces.map((face) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'cast-tile';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = 300;
    canvas.height = 214;
    const style = canvas.style;
    style.left = (face.x / view.width) * 100 + '%';
    style.top = (face.y / view.height) * 100 + '%';
    style.width = (face.width / view.width) * 100 + '%';
    style.height = (face.height / view.height) * 100 + '%';
    return { canvas, context: canvas.getContext('2d', { alpha: false }), face };
  });
  let ready = false,
    onscreen = false,
    timer = 0,
    time = 0,
    last = 0;
  function paint() {
    for (const { face, canvas, context } of tiles)
      draw(context, face, time, canvas.width, canvas.height);
  }
  function sync() {
    cancelAnimationFrame(timer);
    last = 0;
    if (!ready || document.hidden) return;
    if (!dialog.open && (!onscreen || document.querySelector('dialog[open]'))) return;
    const parent = dialog.open ? preview : sheet.parentNode;
    for (const { canvas } of tiles) if (canvas.parentNode !== parent) parent.append(canvas);
    paint();
    if (HYshow.playing) timer = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!last) last = now;
    // Twelve frames per second for nine simultaneous performances.
    if (now - last >= 1000 / 12) {
      time = (time + Math.min(0.25, (now - last) / 1000)) % 8;
      last = now;
      paint();
    }
    timer = requestAnimationFrame(tick);
  }
  new IntersectionObserver(
    ([entry]) => {
      onscreen = entry.isIntersecting;
      sync();
    },
    { rootMargin: '90px' },
  ).observe(document.getElementById('lineup-view'));
  const observer = new MutationObserver(sync);
  document
    .querySelectorAll('dialog')
    .forEach((d) => observer.observe(d, { attributes: true, attributeFilter: ['open'] }));
  document.addEventListener('hy-motion', sync);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('hy-replay', () => {
    time = 0;
    sync();
  });
  HYstage.ready
    .then(() => {
      ready = true;
      sync();
    })
    .catch(() => {});
})();
