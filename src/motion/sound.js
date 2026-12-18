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
      if (Audio && score.title) audio.title += ' · 《' + score.title + '》';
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

    // Short noise and oscillator envelopes for the separate foley bus.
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
    const note = (steps) => 440 * 2 ** ((score.tonic + steps - 69) / 12);
    const ping = (n, delay, level = 0.044, length = 0.33, wave = 'sine') => {
      const f = note(n);
      tone(f, length, delay, level, f, wave);
    };
    function key(delay = 0, metal = false) {
      rustle(metal ? 4100 : 2850, 760, 0.064, metal ? 0.114 : 0.082, delay);
      tone(metal ? 670 : 385, 0.069, delay, 0.052, metal ? 256 : 152, 'triangle');
      if (metal) {
        tone(1800, 0.096, delay + 0.006, 0.023, 1680);
        rustle(1730, 992, 0.047, 0.084, delay + 0.036);
      }
    }
    function swish() {
      rustle(620, 3400, 0.24, 0.091, 0, 0.07);
      rustle(2750, 440, 0.15, 0.061, 0.088, 0.02);
    }
    function stamp() {
      tone(170, 0.24, 0, 0.155, 48, 'triangle');
      rustle(1000, 400, 0.155, 0.25);
      tone(460, 0.09, 0.009, 0.047, 136);
    }
    function bubble(delay, octave = 1) {
      tone(348 * octave, 0.21, delay, 0.061, 842 * octave);
      tone(738 * octave, 0.14, delay + 0.017, 0.023, 1290 * octave);
    }
    function shutter() {
      rustle(3450, 480, 0.111, 0.18, 0.006, 0.009);
      tone(430, 0.092, 0.016, 0.077, 140, 'triangle');
      rustle(4700, 1530, 0.128, 0.13, 0.083, 0.011);
      tone(194, 0.081, 0.091, 0.064, 79, 'triangle');
    }
    function birdSong() {
      for (const delay of [0, 0.137, 0.39]) {
        tone(1320, 0.2, delay, 0.022, 2510);
        tone(1960, 0.13, delay + 0.062, 0.019, 1340);
      }
    }
    // 'action' is a quiet sync point; 'message' is the larger reaction at 5.53s.
    // Cameo and reel cues borrow their guest's timbre, but stay in the owner's key.
    function signature(role, cue) {
      const small = cue === 'action' || cue === 'type' || cue === 'folder';
      switch (role) {
        case 'LATE':
          if (cue === 'page') return swish();
          if (cue === 'seal') return stamp();
          if (small) return key();
          ping(14, 0, 0.053);
          ping(19, 0.09, 0.047, 0.45);
          break;
        case 'EDIT':
          if (cue === 'seal' || cue === 'message') return stamp();
          if (cue === 'page' || cue === 'folder') return swish();
          // The two strokes of a red cross; the softer third stroke rubs it out.
          rustle(1740, 3290, 0.158, 0.12, 0.002, 0.018);
          rustle(2660, 1530, 0.16, 0.115, 0.104, 0.022);
          if (!small) rustle(1750, 860, 0.23, 0.111, 0.24, 0.041);
          break;
        case 'PLUS':
          if (cue === 'message' || cue === 'seal' || cue === 'cameo') {
            [7, 12, 16, 19, 24].forEach((n, i) =>
              ping(n, 0.057 * i, 0.029, i === 4 ? 0.28 : 0.112, 'square'),
            );
          } else {
            ping(12, 0, 0.027, 0.082, 'square');
            ping(19, 0.056, 0.024, 0.19, 'square');
          }
          break;
        case 'AUTO':
          if (cue === 'page') {
            rustle(360, 1340, 0.3, 0.097, 0, 0.13);
            rustle(740, 480, 0.3, 0.093, 0.154, 0.085);
            return;
          }
          // Two ice cubes against the glass, with a slightly inharmonic overtone.
          [0, 0.087].forEach((d, i) => {
            ping(i ? 24 : 19, d, 0.045, 0.24);
            tone(i ? 2234 : 1903, 0.129, d + 0.005, 0.017);
            rustle(3350, 870, 0.113, 0.067, d);
          });
          if (!small) bubble(0.17, 0.72);
          break;
        case 'CITE':
          if (cue === 'message' || cue === 'seal' || cue === 'cameo') return shutter();
          key(0, true);
          if (cue !== 'type') key(0.088, true);
          if (cue === 'page') ping(19, 0.168, 0.041, 0.55);
          break;
        case 'SPEC':
          // Vernier: pawl, short servo glide, detent.
          tone(1040, 0.053, 0, 0.061, 800, 'triangle');
          rustle(3100, 880, 0.054, 0.077, 0.008);
          if (!small) {
            tone(245, 0.213, 0.04, 0.042, 574, 'triangle');
            rustle(1380, 4650, 0.153, 0.071, 0.052, 0.039);
            tone(1510, 0.068, 0.187, 0.055, 980, 'triangle');
          }
          break;
        case 'IDEA':
          bubble(0, 0.92);
          if (!small) {
            bubble(0.098, 1.13);
            bubble(0.203, 1.36);
            rustle(635, 2360, 0.29, 0.081, 0.094, 0.098);
          }
          break;
        case 'LOVE':
          tone(167, 0.22, 0, 0.089, 75);
          tone(154, 0.2, 0.138, 0.067, 67);
          ping(12, 0.032, 0.042, 0.39);
          ping(24, 0.038, 0.016, 0.175);
          if (!small) {
            ping(16, 0.146, 0.036, 0.48);
            ping(19, 0.262, 0.033, 0.72);
          }
          break;
        case 'SAVE':
          // Projector teeth, followed by the hollow stop of the slide tray.
          for (let i = 0; i < (small ? 3 : 6); i++) {
            const d = 0.047 * i;
            rustle(i % 2 ? 980 : 1710, 610, 0.059, 0.123, d);
            tone(280, 0.058, d + 0.005, 0.039, i % 2 ? 99 : 168, 'triangle');
          }
          if (!small) {
            rustle(4180, 476, 0.17, 0.118, 0.273);
            tone(154, 0.156, 0.295, 0.12, 72);
          }
          break;
      }
    }
    state.fx = (kind, index = 0) => {
      if (!sounding() || !fx || ctx.currentTime - lastEffect < 0.05) return;
      lastEffect = ctx.currentTime;
      const role = Object.hasOwn(score.cueTimes, index) ? index : score.code;
      const minor = ['CITE', 'SPEC'].includes(score.code);
      if (kind === 'month') {
        const steps = [0, 2, minor ? 3 : 4, 7, minor ? 10 : 9];
        const n = Number.isInteger(index) && index >= 0 && index < 12 ? index : 5;
        const pitch = steps[n % 5] + 12 * Math.floor(n / 5);
        ping(pitch, 0, 0.064, 0.38, score.code === 'PLUS' ? 'triangle' : 'sine');
        ping(pitch + 12, 0.009, 0.012, 0.11);
      } else if (kind === 'sun') {
        [0, 7, 12, minor ? 15 : 16, 19].forEach((n, i) => ping(n, i * 0.123, 0.04, 1.34));
        if (role === 'LATE') birdSong();
      } else if (kind === 'copy') {
        ping(12, 0, 0.054);
        ping(19, 0.085, 0.044, 0.45);
      } else if (kind === 'pop') {
        bubble(0);
      } else if (['type', 'page', 'seal', 'message', 'folder', 'action', 'cameo'].includes(kind)) {
        signature(role, kind);
      }
    };
    start();
  };
})();
