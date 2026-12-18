(() => {
  if (location.hash === '#hy-gif') return;
  const $ = (id) => document.getElementById(id);
  const art = $('art'),
    buttons = [...document.querySelectorAll('[data-jump]')];
  const pages = [...art.querySelectorAll('.section')],
    prompt = $('promptText');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const sticky = () =>
    getComputedStyle($('tools')).position === 'sticky' ? $('tools').offsetHeight : 0;
  let toastID;
  function say(s) {
    clearTimeout(toastID);
    $('toast').textContent = s;
    toastID = setTimeout(() => ($('toast').textContent = ''), 3600);
  }
  async function canvas(node = art) {
    await document.fonts.ready;
    const img = new Image();
    // Reuse the original night illustration for print. The other eight stages have
    // procedural backgrounds, so paint their resting pose once at export resolution.
    let output = node;
    if (node === art && window.HYowner !== 'LATE') {
      try {
        await HYstage.ready;
        const frame = document.createElement('canvas');
        frame.width = 1080;
        frame.height = 771;
        const ctx = frame.getContext('2d');
        ctx.scale(1.5, 1.5);
        HYstage.stage(ctx, HYroles[HYowner], 0);
        const still = document.createElementNS('http://www.w3.org/2000/svg', 'image');
        still.setAttribute('width', '720');
        still.setAttribute('height', '514');
        still.setAttribute('y', '256');
        still.setAttribute('href', frame.toDataURL('image/png'));
        output = art.cloneNode(true);
        output.querySelector('#artwork').replaceChildren(still);
        frame.width = 0;
      } catch {
        output = art;
      }
    }
    const svg = new XMLSerializer().serializeToString(output);
    const src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = src;
      });
      const out = document.createElement('canvas');
      out.width = Number(node.getAttribute('width'));
      out.height = Number(node.getAttribute('height'));
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#fff7e4';
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(img, 0, 0, out.width, out.height);
      if (node === art) {
        try {
          await HYstage.ready;
          HYlineup.print(ctx, out.width / art.viewBox.baseVal.width);
        } catch {
          // Keep the nine SVG portraits when the animation assets are unavailable.
        }
      }
      return out;
    } finally {
      URL.revokeObjectURL(src);
    }
  }
  if (location.hash === '#hy-export') {
    const result = document.createElement('pre');
    result.id = 'hy-out';
    canvas()
      .then((out) => {
        result.textContent = out.toDataURL('image/png').split(',')[1] || 'ERROR';
      })
      .catch(() => {
        result.textContent = 'ERROR';
      })
      .finally(() => document.body.replaceChildren(result));
    return;
  }
  const choices = [...art.querySelectorAll('.month-pick')];
  const initialMonth = choices.find((item) => item.getAttribute('aria-pressed') === 'true');
  let imageURL;
  function discardPrint() {
    if (imageURL) URL.revokeObjectURL(imageURL);
    imageURL = undefined;
    $('download').removeAttribute('href');
    $('picture').removeAttribute('src');
  }
  for (const [index, choice] of choices.entries()) {
    const select = (event) => {
      discardPrint();
      for (const item of choices) {
        const on = item === choice;
        item.setAttribute('aria-pressed', String(on));
        item.querySelector('.month-bar rect').setAttribute('fill', on ? '#ffd449' : '#b8a6ff');
        item.querySelector('text').setAttribute('fill', on ? '#ffd449' : '#fff7e4');
      }
      $('month-count').textContent = choice.dataset.caption;
      $('month-topics').textContent = choice.dataset.topics;
      for (const note of art.querySelectorAll('.month-remark')) {
        note.setAttribute('display', note.dataset.for === choice.dataset.month ? 'inline' : 'none');
      }
      if (event?.type !== 'reset-month') window.HYshow.fx('month', Number(choice.dataset.month));
    };
    choice.addEventListener('reset-month', select);
    choice.addEventListener('click', select);
    choice.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select();
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const target =
          choices[(index + (e.key === 'ArrowRight' ? 1 : -1) + choices.length) % choices.length];
        target.focus();
        target.dispatchEvent(new Event('click'));
      }
    });
  }
  let last = -1;
  function update() {
    const box = art.getBoundingClientRect(),
      scale = box.width / 720;
    let active = 0;
    for (let i = 0; i < pages.length; i++) {
      const y = box.top + Number(pages[i].dataset.offset) * scale;
      if (y < innerHeight * 0.42) active = i;
      if (y <= innerHeight * 0.85 && y > -box.height) pages[i].classList.add('seen');
    }
    if (box.bottom <= innerHeight + 5) active = pages.length - 1;
    if (active !== last) {
      buttons.forEach((b) => {
        if (Number(b.dataset.jump) === active) b.setAttribute('aria-current', 'location');
        else b.removeAttribute('aria-current');
      });
      $('counter').textContent = String(active + 1).padStart(2, '0');
      $('part').textContent = pages[active].getAttribute('aria-label');
      last = active;
    }
    const p = Math.max(
      0,
      Math.min(1, (sticky() - box.top) / Math.max(1, box.height - innerHeight + sticky())),
    );
    $('progress').style.transform = 'scaleX(' + p + ')';
  }
  function goto(i) {
    const top =
      i === 0
        ? 0
        : scrollY +
          art.getBoundingClientRect().top +
          (Number(pages[i].dataset.offset) * art.clientWidth) / 720 -
          sticky();
    window.scrollTo({ top, behavior: reduced.matches ? 'instant' : 'smooth' });
  }
  buttons.forEach((b) => (b.onclick = () => goto(Number(b.dataset.jump))));
  $('replay').onclick = () => {
    say('');
    initialMonth?.dispatchEvent(new Event('reset-month'));
    pages.forEach((p) => p.classList.remove('seen'));
    if (/^#chapter-/.test(location.hash)) {
      try {
        history.replaceState(history.state, '', '#chapter-0');
      } catch {}
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.dispatchEvent(new Event('hy-replay'));
    update();
    const cover = pages[0];
    cover.setAttribute('tabindex', '-1');
    cover.focus({ preventScroll: true });
  };
  let waiting = false;
  const frame = () => {
    if (!waiting) {
      waiting = true;
      requestAnimationFrame(() => {
        waiting = false;
        update();
      });
    }
  };
  addEventListener('scroll', frame, { passive: true });
  addEventListener('resize', frame);
  update();
  function showCode() {
    say('');
    if (!$('code').open) $('code').showModal();
  }
  $('promptBtn').onclick = showCode;
  art.querySelectorAll('[role="button"]:not(.month-pick)').forEach((item) => {
    item.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        item.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    });
  });
  document.querySelectorAll('dialog').forEach((d) =>
    d.addEventListener('click', (e) => {
      if (e.target.closest('.closeBtn')) d.close();
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        d.close();
    }),
  );
  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(prompt.value);
      ok = true;
    } catch {
      showCode();
      prompt.focus();
      prompt.select();
      prompt.setSelectionRange(0, prompt.value.length);
      try {
        ok = document.execCommand('copy');
      } catch {}
    }
    if (ok) {
      $('code').close();
      window.HYshow.fx('copy');
      say('已复制！发给你的 Agent，看看它怎么说。');
    } else $('hint').textContent = '已选中下方口令，请长按文字复制。';
  }
  document.querySelectorAll('[data-copy]').forEach((b) => (b.onclick = copy));
  async function pngURL(node) {
    const out = await canvas(node);
    const blob = await new Promise((res, rej) =>
      out.toBlob((v) => (v ? res(v) : rej(new Error())), 'image/png'),
    );
    out.width = 0;
    return URL.createObjectURL(blob);
  }
  let version = 0;
  async function snap() {
    const other = $('other').value,
      ticket = ++version;
    const source = $('duo-' + other)
      .content.querySelector('svg')
      .cloneNode(true);
    const defs = art.querySelector('defs').cloneNode(true);
    defs.querySelector('#night')?.remove();
    source.prepend(art.querySelector('style').cloneNode(true), defs);
    const take = $('take'),
      picture = $('duo');
    take.removeAttribute('href');
    picture.style.opacity = 0.35;
    $('pairInfo').textContent = '正在拍照…';
    try {
      const url = await pngURL(source);
      if (ticket !== version) {
        URL.revokeObjectURL(url);
        return;
      }
      if (picture.src) URL.revokeObjectURL(picture.src);
      picture.src = take.href = url;
      picture.style.opacity = 1;
      take.download = take.dataset.owner + '-' + other + '-双人合照.png';
      $('pairInfo').textContent = matchMedia('(pointer:coarse)').matches
        ? '长按图片也能保存。'
        : '合照只带角色、搭档评语和项目地址。';
    } catch {
      if (ticket === version) $('pairInfo').textContent = '合照没有洗出来，请用浏览器重新打开。';
    }
  }
  $('meet').onclick = () => {
    say('');
    $('pair').showModal();
    snap();
  };
  $('other').onchange = snap;
  const saves = [...document.querySelectorAll('[data-save]')];
  async function save() {
    saves.forEach((b) => (b.disabled = true));
    try {
      if (!imageURL) {
        say('正在印制整份长图…');
        imageURL = await pngURL(art);
        $('download').href = imageURL;
        $('picture').src = imageURL;
      }
      if (matchMedia('(pointer:coarse)').matches || !('download' in $('download'))) {
        say('');
        $('preview').showModal();
      } else {
        $('download').click();
        say('已生成整张 PNG 长图，请查看下载。');
      }
    } catch {
      say('未能保存长图，请用 Chrome 或 Safari 打开完整的 HTML 再试。');
    } finally {
      saves.forEach((b) => (b.disabled = false));
    }
  }
  saves.forEach((b) => (b.onclick = save));
})();
