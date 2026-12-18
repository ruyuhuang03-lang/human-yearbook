// The score and foley share a single context. No playback during image exports.
(() => {
  window.HYsound = (state) => {
    const audio = document.getElementById('audio');
    const Audio = window.AudioContext || window.webkitAudioContext;
    const score = window.HYscore;
    let ctx,
      output,
      music,
      fx,
      noise,
      tick,
      bar = 0,
      next = 0;
    let enabled = true,
      asleep = false,
      sleepTimer,
      lastEffect = -1;
    const wanted = () => enabled && !asleep && !document.hidden;
    const sounding = () => wanted() && ctx?.state === 'running';
    function display() {
      const mode = !Audio ? 'missing' : !enabled ? 'muted' : sounding() ? 'on' : 'pending';
      audio.dataset.sound = mode;
      audio.disabled = mode === 'missing';
      audio.setAttribute('aria-pressed', String(mode === 'on'));
      audio.title = {
        on: '关闭音乐和音效',
        muted: '开启音乐和音效',
        pending: '轻点开启配乐',
        missing: '当前浏览器不支持音频',
      }[mode];
      audio.setAttribute('aria-label', audio.title);
    }
    function ramp(node, level, seconds) {
      const g = node.gain,
        t = ctx.currentTime;
      if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t);
      else {
        const current = g.value;
        g.cancelScheduledValues(t);
        g.setValueAtTime(current, t);
      }
      g.linearRampToValueAtTime(level, t + seconds);
    }
    function schedule() {
      if (!sounding()) return;
      // Schedule on the audio clock. A delayed timer must never replay a backlog.
      if (next <= ctx.currentTime) next = ctx.currentTime + 0.12;
      while (next < ctx.currentTime + 0.42) {
        score.schedule(ctx, music, next, bar);
        next += score.duration;
        bar = (bar + 1) % score.bars;
      }
    }
    function bus() {
      const gain = ctx.createGain();
      gain.connect(output);
      return gain;
    }
    function transport() {
      display();
      if (!ctx) return;
      if (sounding()) {
        if (!tick) {
          ramp(output, 0.82, 0.15);
          schedule();
          tick = setInterval(schedule, 105);
        }
      } else {
        clearInterval(tick);
        tick = undefined;
        if (ctx.state === 'running') {
          ramp(output, 0, 0.035);
          clearTimeout(sleepTimer);
          sleepTimer = setTimeout(() => {
            if (!wanted() && ctx.state === 'running') ctx.suspend().catch(() => {});
          }, 65);
        }
      }
    }
    function start() {
      if (!Audio || !wanted()) {
        display();
        return;
      }
      clearTimeout(sleepTimer);
      try {
        if (!ctx) {
          ctx = new Audio();
          output = ctx.createGain();
          output.gain.value = 0;
          output.connect(ctx.destination);
          music = bus();
          fx = bus();
          noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.32), ctx.sampleRate);
          const samples = noise.getChannelData(0);
          let seed = 691;
          for (let i = 0; i < samples.length; i++) {
            seed = (1664525 * seed + 1013904223) >>> 0;
            samples[i] = seed / 2147483648 - 1;
          }
          ctx.onstatechange = transport;
        }
        if (ctx.state !== 'running') ctx.resume().then(transport, display);
        transport();
      } catch {
        display();
      }
    }
    // The first real interaction resumes a blocked start. A deliberate mute is sticky.
    function unlock(e) {
      if (!enabled || sounding() || e.target?.closest?.('#audio')) return;
      start();
    }
    for (const name of ['pointerdown', 'touchend', 'click', 'keydown']) {
      document.addEventListener(name, unlock, { capture: true, passive: true });
    }
    audio.onclick = () => {
      if (sounding()) {
        enabled = false;
        transport();
      } else {
        enabled = true;
        start();
      }
    };
    document.addEventListener('visibilitychange', () => (wanted() ? start() : transport()));
    window.addEventListener('pagehide', () => {
      asleep = true;
      transport();
    });
    window.addEventListener('pageshow', () => {
      asleep = false;
      if (wanted()) start();
    });
    document.addEventListener('hy-replay', () => {
      if (!ctx) return;
      const old = [music, fx];
      for (const node of old) ramp(node, 0, 0.032);
      setTimeout(() => old.forEach((node) => node.disconnect()), 75);
      music = bus();
      fx = bus();
      bar = next = 0;
      lastEffect = -1;
      if (wanted()) {
        start();
        schedule();
      }
    });

    // Short filtered paper swishes, wooden taps and pitched accents in D.
    function hit(source, t, length, level, attack, via) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(level, t + attack);
      gain.gain.exponentialRampToValueAtTime(0.00001, t + length);
      (via || source).connect(gain);
      gain.connect(fx);
      source.start(t);
      source.stop(t + length + 0.005);
    }
    function tone(hz, length, delay, level, end = hz, type = 'sine') {
      const t = ctx.currentTime + 0.008 + delay;
      const voice = ctx.createOscillator();
      voice.type = type;
      voice.frequency.setValueAtTime(hz, t);
      voice.frequency.exponentialRampToValueAtTime(end, t + length);
      hit(voice, t, length, level, 0.006);
    }
    function rustle(hz, end, len, volume, delay = 0, attack = 0.006) {
      const t = ctx.currentTime + 0.008 + delay;
      const source = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter();
      source.buffer = noise;
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(hz, t);
      filter.frequency.exponentialRampToValueAtTime(end, t + len);
      filter.Q.value = 1;
      source.connect(filter);
      hit(source, t, len, volume, attack, filter);
    }
    state.fx = (kind, index = 0) => {
      if (!sounding() || !fx || ctx.currentTime - lastEffect < 0.05) return;
      lastEffect = ctx.currentTime;
      if (kind === 'type') {
        rustle(2850, 760, 0.061, 0.077);
        tone(390, 0.066, 0, 0.047, 152, 'triangle');
      } else if (kind === 'page') {
        rustle(620, 3400, 0.24, 0.088, 0, 0.07);
        rustle(2750, 440, 0.15, 0.049, 0.088, 0.02);
      } else if (kind === 'seal') {
        tone(170, 0.24, 0, 0.16, 48, 'triangle');
        rustle(1000, 400, 0.155, 0.25);
        tone(460, 0.09, 0.009, 0.047, 136);
      } else if (kind === 'month') {
        const f =
          [
            293.665, 329.63, 369.99, 440, 493.88, 587.33, 659.26, 739.99, 880, 987.77, 1174.66,
            1318.5,
          ][index] || 587;
        tone(f, 0.39, 0, 0.067);
        tone(f * 2, 0.116, 0.009, 0.014);
      } else if (kind === 'sun') {
        [293.665, 440, 587.33, 739.99, 880].forEach((f, i) => tone(f, 1.4, i * 0.122, 0.04));
      } else if (kind === 'message' || kind === 'copy') {
        tone(kind === 'message' ? 659.26 : 587.33, 0.32, 0, 0.051);
        tone(kind === 'message' ? 987.77 : 880, 0.44, 0.085, 0.043);
      } else if (kind === 'folder') {
        rustle(1850, 720, 0.145, 0.088, 0, 0.02);
        tone(233, 0.079, 0.058, 0.035, 113, 'triangle');
      } else if (kind === 'pop') {
        tone(349, 0.135, 0, 0.051, 698);
      }
    };
    start();
  };
})();
