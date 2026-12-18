// "The Last Light Upstairs" · 24 bars, D major, 90 bpm. Original score for Human Yearbook.
// Schedule whole bars on the audio clock. Held notes and pickups may cross the bar line.
(() => {
  'use strict';
  const beat = 60 / 90;
  const duration = beat * 4;
  // Bass, then right-hand electric piano voicings. Gm6 borrows a Bb from D minor.
  const voicings = {
    D: [38, 54, 57, 61, 64],
    D6: [38, 54, 57, 59, 64],
    Fs7: [42, 52, 58, 61, 64],
    Bm: [35, 50, 57, 61, 66],
    Am: [45, 55, 59, 60, 64],
    D7: [38, 54, 60, 64, 71],
    G: [43, 54, 57, 59, 62],
    Gm: [43, 52, 58, 62, 69],
    Fsm: [42, 52, 57, 61, 64],
    B7: [35, 51, 57, 61, 66],
    Em: [40, 55, 59, 62, 66],
    A7: [45, 55, 61, 66, 71],
    Ghi: [43, 59, 62, 66, 69],
    AG: [43, 57, 61, 64, 69],
    Fsm9: [42, 57, 61, 64, 68],
    BmHi: [35, 57, 61, 62, 66],
    Asus: [45, 55, 59, 62, 64],
  };

  // Each line is first chord, optional change on beat three, bass pickup,
  // then the melody in triples of (sixteenth, MIDI key, length in sixteenths).
  // The off-beat answers are deliberately shorter than the opening question.
  // prettier-ignore
  const chart = [
    ['D',    '',    40, [1,69,2,  4,76,4,  9,74,2, 12,73,3]],
    ['Fs7',  '',    37, [2,70,2,  5,73,3, 10,70,1, 12,68,2]],
    ['Bm',   '',    44, [0,69,2,  3,66,5, 11,64,1, 12,62,3]],
    ['Am',   'D7',  42, [4,64,2,  6,67,2,  9,66,5]],
    ['G',    '',    45, [1,69,2,  4,76,4,  9,74,2, 12,71,3]],
    ['Gm',   '',    43, [2,70,2,  5,69,5, 12,67,2]],
    ['Fsm',  'B7',  39, [0,66,3,  4,64,2,  6,61,2, 10,63,3, 14,66,1]],
    ['Em',   'A7',  44, [0,64,5, 10,61,2, 12,64,2]],
    // A quieter middle eight, moving the tune down to the piano.
    ['Ghi',  '',    42, [0,62,5,  6,66,3, 12,69,3]],
    ['AG',   '',    43, [2,71,5, 10,69,2, 12,64,3]],
    ['Fsm9', '',    37, [0,61,2,  3,64,2,  6,68,5]],
    ['BmHi', '',    39, [2,66,3,  8,62,2, 10,61,1, 12,59,4]],
    ['Em',   '',    41, [2,59,2,  4,66,4, 10,64,2, 12,62,3]],
    ['Fsm',  'B7',  39, [2,61,2,  4,64,3,  9,63,3, 12,66,3]],
    ['Em',   '',    44, [0,69,3,  4,67,2,  6,66,2, 10,64,5]],
    ['Asus', 'A7',  37, [2,62,2,  5,64,2,  8,61,4]],
    // Return with short high replies and a descending turnaround.
    ['D6',   '',    40, [1,69,2,  4,76,4,  9,74,2, 12,73,2, 14,76,1]],
    ['Fs7',  '',    37, [2,70,2,  5,73,4, 10,70,2, 12,68,2]],
    ['Bm',   '',    44, [0,69,3,  4,66,3,  8,62,2, 11,64,1, 12,66,2]],
    ['Am',   'D7',  42, [2,67,2,  4,71,3,  9,72,2, 12,71,3]],
    ['Ghi',  '',    45, [0,74,5,  7,71,2, 10,69,3, 14,66,2]],
    ['Gm',   '',    43, [0,67,3,  5,70,2,  8,69,5]],
    ['Fsm',  'B7',  39, [0,66,2,  3,64,2,  6,61,2, 10,63,3, 14,66,1]],
    ['Em',   'A7',  37, [0,64,4,  6,62,2,  9,61,3, 14,64,1]],
  ];

  // Make a small reusable instrument bank in memory. No network, media files or timers.
  // Printed first reflections give the keys width while the rhythm stays in the centre.
  const banks = new WeakMap();
  function bank(ctx) {
    if (banks.has(ctx)) return banks.get(ctx);
    const rate = 24000;
    const tau = 2 * Math.PI;
    const { sin, exp } = Math;
    const hz = (m) => 440 * 2 ** ((m - 69) / 12);
    let seed = 519;
    const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;
    function make(root, length, attack, body, pan = 0) {
      const n = Math.ceil(length * rate);
      const sample = ctx.createBuffer(pan ? 2 : 1, n, rate);
      const a = sample.getChannelData(0);
      for (let i = 0; i < n; i++) {
        const t = i / rate;
        const envelope = Math.min(1, t / attack, (length - t) / 0.04);
        a[i] = envelope * body(t, t * tau * hz(root));
      }
      if (pan) {
        const b = sample.getChannelData(1);
        const tap = (i) => (i >= 0 ? a[i] : 0);
        // Iterate backwards to read only dry samples.
        for (let i = n - 1; i >= 0; i--) {
          b[i] =
            a[i] * (1 + pan) + 0.11 * tap(i - 491) + 0.06 * tap(i - 1543) - 0.04 * tap(i - 3121);
          a[i] =
            a[i] * (1 - pan) + 0.09 * tap(i - 769) - 0.07 * tap(i - 1267) + 0.04 * tap(i - 2663);
        }
      }
      return { root, sample };
    }
    const piano = make(
      60,
      3.4,
      0.008,
      (t, p) => {
        const tine = 0.37 * exp(-9 * t) * sin(2.003 * p);
        return (
          (0.77 * sin(p + tine) + 0.22 * sin(1.003 * p)) * exp(-1.7 * t) +
          0.23 * sin(2 * p) * exp(-4 * t) +
          0.065 * sin(4.01 * p) * exp(-10 * t) +
          0.042 * noise() * exp(-190 * t)
        );
      },
      -0.09,
    );
    const bell = make(
      69,
      2.3,
      0.005,
      (t, p) =>
        (0.84 * sin(p) + 0.16 * sin(p * 0.995)) * exp(-2.6 * t) +
        0.23 * sin(2.004 * p) * exp(-6 * t) +
        0.12 * sin(3.97 * p) * exp(-14 * t) +
        0.046 * sin(5.42 * p) * exp(-30 * t),
      0.12,
    );
    const bass = make(40, 2.1, 0.011, (t, p) => {
      p += 0.24 * (1 - exp(-52 * t));
      return (
        0.79 * sin(p) * exp(-2.7 * t) +
        0.44 * sin(2 * p) * exp(-4.3 * t) +
        0.2 * sin(3 * p) * exp(-6.6 * t) +
        0.14 * sin(4.01 * p) * exp(-11 * t)
      );
    });
    const kick = make(
      0,
      0.39,
      0.003,
      (t) =>
        sin(tau * 54 * t + 10 * (1 - exp(-48 * t))) * exp(-14 * t) + 0.08 * noise() * exp(-160 * t),
    );
    let prev = 0;
    const hat = make(0, 0.16, 0.004, (t) => {
      const v = noise(),
        high = v - prev;
      prev = v;
      return high * exp(-44 * t);
    });
    let fast = 0,
      slow = 0;
    const brush = make(0, 0.3, 0.009, (t) => {
      const v = noise();
      fast += (v - fast) * 0.63;
      slow += (v - slow) * 0.22;
      return (fast - slow) * exp(-17 * t) + 0.18 * sin(tau * 179 * t) * exp(-25 * t);
    });
    const rim = make(
      0,
      0.13,
      0.002,
      (t) => (sin(tau * 436 * t) + 0.54 * sin(tau * 658 * t) + 0.35 * noise()) * exp(-68 * t),
    );
    const set = { piano, bell, bass, kick, hat, brush, rim };
    banks.set(ctx, set);
    return set;
  }

  function schedule(ctx, destination, startTime, barIndex) {
    const bar = ((barIndex % chart.length) + chart.length) % chart.length;
    const [a, b, pickup, line] = chart[bar];
    const first = voicings[a],
      second = voicings[b];
    const bridge = bar >= 8 && bar < 16;
    const hush = bar === 15 || bar === 23;
    const { piano, bell, bass, kick, hat, brush, rim } = bank(ctx);
    const swing = (step) => (step * beat) / 4 + [0, 0.016, 0.041, 0.018][step % 4];
    function hit(inst, step, note, vol, length, offset = 0) {
      const at = startTime + swing(step) + offset;
      const source = ctx.createBufferSource(),
        v = ctx.createGain();
      source.buffer = inst.sample;
      source.playbackRate.value = 2 ** ((note - inst.root) / 12);
      source.connect(v);
      v.connect(destination);
      // Leave headroom for notification and animation cues on the other bus.
      const level = vol * 1.33;
      v.gain.value = level;
      source.start(at);
      if (length) {
        const end = at + (length * beat) / 4;
        const release = inst === bass ? 0.085 : 0.31;
        v.gain.setValueAtTime(level, end);
        v.gain.exponentialRampToValueAtTime(0.00001, end + release);
        source.stop(end + release + 0.02);
      }
    }
    function chord(voicing, step, length, vol) {
      for (let i = 1; i < voicing.length; i++)
        hit(piano, step, voicing[i], vol * (1 - i * 0.065), length, 0.007 * i);
    }
    chord(first, 0, second ? 5 : 7, bridge ? 0.028 : 0.035);
    if (second) chord(second, 8, hush ? 4 : 6, 0.033);
    else chord(first, bar % 2 ? 10 : 9, bar % 2 ? 3 : 4, 0.019);
    hit(bass, 0, first[0], 0.137, 5);
    if (bar % 4 === 1) hit(bass, 6, first[0] + 7, 0.078, 1);
    hit(bass, 8, second ? second[0] : first[0] + (bar % 2 ? 0 : 7), 0.109, bar % 2 ? 3 : 4);
    if (!hush) hit(bass, 14, pickup, 0.081, 1.45);
    for (let i = 0; i < line.length; i += 3) {
      const step = line[i],
        pitch = line[i + 1],
        len = line[i + 2];
      const volume = len === 1 ? 0.046 : len === 2 ? 0.071 : 0.092;
      hit(bridge ? piano : bell, step, pitch, volume, len, 0.009);
      if (len >= 3) hit(bell, step, pitch, volume * 0.15, len, beat * 0.75);
    }
    if ([2, 5, 10, 17, 20].includes(bar)) {
      hit(bell, 13, first[4] + 12, 0.026, 1);
      hit(bell, 15, first[3] + 12, 0.021, 2);
    }
    hit(kick, 0, 0, 0.116);
    if (!hush) hit(kick, bar % 4 === 2 ? 7 : 10, 0, 0.077);
    for (const step of [4, 12]) {
      if (hush && step === 12) continue;
      hit(brush, step, 0, 0.088, 0, 0.015);
      if (!bridge || step === 12) hit(rim, step, step === 4 ? 0 : -2, 0.029, 0, 0.011);
    }
    for (let s = 0; s < (hush ? 9 : 16); s += 2) {
      if (bridge && s % 4 === 0) continue;
      hit(hat, s, s % 4 ? 0 : -2, s % 4 ? 0.011 : 0.006, 0, s % 4 ? 0.005 : 0);
    }
  }
  window.HYscore = Object.freeze({ duration, bars: chart.length, schedule });
})();
