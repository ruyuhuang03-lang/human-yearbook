(() => {
  const $ = (s) => document.getElementById(s);
  const state = (window.HYshow = { playing: false });
  const { poster, stage, ready, encode } = window.HYstage;
  const types = window.HYroles,
    owner = window.HYowner;
  if (location.hash === '#hy-export') return;
  if (location.hash === '#hy-gif') {
    const pre = document.createElement('pre');
    pre.id = 'hy-out';
    encode(owner)
      .then((arr) => {
        let s = '';
        for (let i = 0; i < arr.length; i += 8192)
          s += String.fromCharCode(...arr.subarray(i, i + 8192));
        pre.textContent = btoa(s);
      })
      .catch(() => {
        pre.textContent = 'ERROR';
      })
      .finally(() => document.body.replaceChildren(pre));
    return;
  }
  const button = $('stage'),
    canvas = $('theater'),
    art = $('art'),
    pause = $('toggle');
  const cv = canvas.getContext('2d', { alpha: false }),
    card = $('poster').getContext('2d', { alpha: false });
  const gallery = $('studio'),
    actor = $('actor'),
    list = Object.keys(types),
    note = $('gifNote');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let active = false,
    here = true,
    raf = 0,
    clock = 0,
    previous = 0,
    at = 0,
    override = false,
    busy = false;
  let rev = 0,
    url,
    drag = 0;
  const pIcon = pause.innerHTML;
  const playIcon = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 4V20L21 12Z"/></svg>';
  const H = art.viewBox.baseVal.height;
  button.style.top = 25600 / H + '%';
  button.style.height = 51400 / H + '%';
  function title(b, t) {
    b.title = t;
    b.setAttribute('aria-label', t);
  }
  window.HYsound(state);
  function draw() {
    if (!active) return;
    const t = clock % 8;
    if (gallery.open) {
      if (!url && !busy) poster(card, types[actor.value], t);
    } else if (here) {
      cv.setTransform(1.5, 0, 0, 1.5, 0, 0);
      stage(cv, types[owner], t);
      button.hidden = false;
    }
  }
  function visible() {
    if (!active || document.hidden || !state.playing) return false;
    if (gallery.open) return !busy && !url;
    return here && !document.querySelector('dialog[open]');
  }
  function frame(now) {
    raf = 0;
    if (!visible()) {
      previous = 0;
      return;
    }
    if (!previous) previous = now;
    if (now - previous >= 1000 / 31) {
      const old = clock % 8;
      clock = (clock + Math.min(0.14, (now - previous) / 1000)) % 8;
      previous = now;
      const who = gallery.open ? actor.value : owner;
      if (old < 5.53 && clock >= 5.53) state.fx('message', who);
      if (window.HYscore?.cueTimes?.[who]?.some((t) => old < t && clock >= t))
        state.fx('action', who);
      if (types[who].hidden && old < 1.8 && clock >= 1.8) state.fx('cameo', types[who].hidden);
      if (
        Math.floor(clock * 5) !== Math.floor(old * 5) &&
        clock < 1.4 &&
        (gallery.open ? actor.value : owner) === 'LATE'
      )
        state.fx('type');
      draw();
    }
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (!raf && visible()) {
      previous = 0;
      raf = requestAnimationFrame(frame);
    }
  }
  function playing(value) {
    state.playing = value;
    pause.innerHTML = value ? pIcon : playIcon;
    pause.setAttribute('aria-pressed', String(!value));
    title(pause, value ? '暂停动效' : '播放动效');
    document.documentElement.classList.toggle('quiet-mode', !value);
    document.dispatchEvent(new Event('hy-motion'));
    if (value) start();
  }
  document.addEventListener('hy-replay', () => {
    clock = previous = 0;
    here = true;
    if (!reduced.matches) playing(true);
    draw();
    start();
  });
  pause.onclick = () => {
    override = true;
    playing(!state.playing);
  };
  reduced.addEventListener?.('change', (e) => {
    if (!override) playing(!e.matches);
  });
  playing(!reduced.matches);
  new IntersectionObserver(
    (entries) => {
      here = entries[0].isIntersecting;
      if (here) {
        draw();
        start();
      }
    },
    { rootMargin: '36px' },
  ).observe($('chapter-0'));
  document.addEventListener('visibilitychange', start);
  document.querySelectorAll('dialog').forEach((d) => d.addEventListener('close', start));
  button.onclick = () => {
    if (!state.playing) {
      playing(true);
      override = true;
    }
    clock = 5.18;
    draw();
    start();
  };
  ready
    .then(() => {
      active = true;
      document.documentElement.classList.add('has-reels');
      draw();
      start();
    })
    .catch(() => {
      button.hidden = true;
      document.querySelectorAll('button[data-reels]').forEach((b) => (b.hidden = true));
      document.querySelectorAll('.cast-pick').forEach((b) => {
        b.onclick = null;
        b.removeAttribute('tabindex');
        b.removeAttribute('role');
        b.setAttribute('aria-label', types[b.dataset.reels].name);
      });
      if (gallery.open) gallery.close();
    });
  function invalidate() {
    rev++;
    busy = false;
    if (url) URL.revokeObjectURL(url);
    url = undefined;
    $('developed').hidden = true;
    $('developed').removeAttribute('src');
    $('poster').hidden = false;
    $('gifFile').hidden = true;
    $('gifFile').removeAttribute('href');
    $('develop').hidden = false;
    $('develop').disabled = false;
    $('develop').textContent = '保存角色 GIF';
    note.textContent = '角色动图不含个人统计和聊天内容';
  }
  function pick(i) {
    invalidate();
    state.fx('page');
    at = (i + list.length) % list.length;
    actor.value = list[at];
    $('reelCount').textContent = '0' + (at + 1) + ' / 09';
    $('poster').setAttribute('aria-label', types[actor.value].name + ' · 八秒循环');
    clock = 0;
    draw();
    start();
  }
  document.querySelectorAll('[data-reels]').forEach(
    (b) =>
      (b.onclick = () => {
        gallery.showModal();
        pick(list.indexOf(b.dataset.reels || owner));
      }),
  );
  gallery.addEventListener('close', () => {
    invalidate();
    clock = 0;
    draw();
    start();
  });
  actor.onchange = () => pick(list.indexOf(actor.value));
  $('prev').onclick = () => pick(at - 1);
  $('next').onclick = () => pick(at + 1);
  gallery.addEventListener('keydown', (event) => {
    if (event.target === actor) return;
    if (event.key === 'ArrowRight') pick(at + 1);
    if (event.key === 'ArrowLeft') pick(at - 1);
  });
  $('movie').addEventListener(
    'touchstart',
    (e) => {
      drag = e.touches[0].clientX;
    },
    { passive: true },
  );
  $('movie').addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - drag;
      if (Math.abs(dx) > 60) pick(at - Math.sign(dx));
    },
    { passive: true },
  );
  $('develop').onclick = async () => {
    const job = ++rev,
      who = actor.value,
      save = $('develop');
    busy = true;
    save.disabled = true;
    try {
      const result = await encode(
        who,
        (n) => {
          save.textContent = '正在冲印 ' + n + '%';
        },
        () => job !== rev,
      );
      if (!result || rev !== job) return;
      url = URL.createObjectURL(result);
      const a = $('gifFile');
      a.href = url;
      a.download = who + '-' + types[who].name + '.gif';
      a.hidden = false;
      $('developed').src = url;
      $('developed').hidden = false;
      $('poster').hidden = true;
      save.hidden = true;
      if (!matchMedia('(pointer: coarse)').matches) {
        a.click();
        note.textContent = '已生成完整的 8 秒 GIF，可再次下载。';
      } else note.textContent = '动图已生成，长按图片或点下方下载。';
    } catch {
      if (job === rev) {
        note.textContent = '没有完成冲印，请重试。';
        save.disabled = false;
        save.textContent = '重新生成';
      }
    } finally {
      if (job === rev) {
        busy = false;
        start();
      }
    }
  };
})();
