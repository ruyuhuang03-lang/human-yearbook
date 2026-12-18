// Nine original scores for Human Yearbook.
// LATE · "The Last Light Upstairs" · 24 bars, D major, 90 bpm.
// Schedule whole bars on the audio clock. Held notes and pickups may cross the bar line.
(() => {
  'use strict';
  const beat = 60 / 90;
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
    // Cache additional timbres only as needed. Keep all percussion and ambience
    // deterministic so a replay is identical, even when an intro was skipped.
    const set = { piano, bell, bass, kick, hat, brush, rim };
    const lazy = (name, synth) => {
      let buffer;
      Object.defineProperty(set, name, { get: () => buffer || (buffer = synth()) });
    };
    lazy('felt', () =>
      make(
        65,
        3.8,
        0.009,
        (t, p) => {
          const w = p + 0.11 * sin(5 * t) + 0.026 * sin(34 * t);
          return (
            (0.59 * sin(w) + 0.34 * sin(w * 1.0026)) * exp(-1.48 * t) +
            0.32 * sin(2.001 * w) * exp(-2.2 * t) +
            0.16 * sin(3.004 * w) * exp(-3.8 * t) +
            0.07 * sin(4.007 * w) * exp(-5.8 * t) +
            0.035 * noise() * exp(-96 * t)
          );
        },
        -0.08,
      ),
    );
    // A soft, reedy odd-harmonic lead with a breath, a short scoop and late vibrato.
    lazy('reed', () =>
      make(
        67,
        2.6,
        0.036,
        (t, p) => {
          const w = p - 1.96 * (1 - exp(-41 * t)) + 0.16 * sin(32 * t) * Math.min(1, t * 2);
          return (
            (0.68 * sin(w) + 0.086 * sin(w * 2) + 0.181 * sin(3 * w) + 0.048 * sin(w * 5)) *
              exp(-1.03 * t) +
            0.035 * noise() * exp(-28 * t)
          );
        },
        0.08,
      ),
    );
    lazy('mute', () =>
      make(
        63,
        2.76,
        0.022,
        (t, p) => {
          const w = p + 0.22 * sin(29 * t) - 1.51 * (1 - exp(-26 * t));
          const swell = 0.5 + 0.5 * sin(14 * t);
          return (
            (0.61 * sin(w) +
              0.295 * sin(2 * w) +
              (0.078 + 0.058 * swell) * sin(3 * w) +
              0.079 * sin(4 * w) * exp(-4.2 * t)) *
              exp(-1.61 * t) +
            0.035 * noise() * exp(-31 * t)
          );
        },
        0.115,
      ),
    );
    function guitar(steel) {
      return make(
        61,
        2.9,
        0.004,
        (t, p) => {
          p += 0.49 * (1 - exp(-35 * t));
          // Moving the plucking point up the string brightens the chord attacks.
          return (
            0.8 * sin(p) * exp(-2.8 * t) +
            0.39 * sin(p * 2.001) * exp(-3.8 * t) +
            0.21 * sin(p * 3.004) * exp(-5 * t) +
            0.064 * sin(p * 5.011) * exp(-9 * t) +
            (steel
              ? 0.115 * sin(p * 6.018) * exp(-5 * t) + 0.095 * sin(1.006 * p) * exp(-1.7 * t)
              : 0) +
            (steel ? 0.11 : 0.065) * noise() * exp(-168 * t)
          );
        },
        -0.12,
      );
    }
    lazy('nylon', () => guitar(false));
    lazy('steel', () => guitar(true));
    lazy('box', () =>
      make(
        76,
        2.16,
        0.003,
        (t, p) =>
          (0.75 * sin(p) + 0.17 * sin(1.005 * p)) * exp(-2.25 * t) +
          0.196 * sin(2.743 * p) * exp(-9 * t) +
          0.084 * sin(5.38 * p) * exp(-29 * t) +
          0.086 * noise() * exp(-109 * t),
        0.15,
      ),
    );
    lazy('mallet', () =>
      make(
        64,
        1.4,
        0.0035,
        (t, p) =>
          0.9 * sin(p) * exp(-5.7 * t) +
          0.34 * sin(4.03 * p) * exp(-30 * t) +
          0.18 * sin(10.25 * p) * exp(-67 * t) +
          0.072 * noise() * exp(-93 * t),
        -0.13,
      ),
    );
    lazy('pad', () =>
      make(
        60,
        5.2,
        0.33,
        (t, p) =>
          (0.51 * sin(p) +
            0.28 * sin(1.0041 * p) +
            0.19 * sin(0.994 * p) +
            0.136 * sin(2 * p + 1.39 * sin(2 * t)) +
            0.08 * sin(3.011 * p)) *
          exp(-0.38 * t),
        0.1,
      ),
    );
    lazy('air', () =>
      make(
        72,
        3.45,
        0.061,
        (t, p) => {
          const phase = p + 0.27 * sin(24 * t);
          return (
            (0.63 * sin(phase) +
              0.29 * sin(phase * 1.003) +
              0.08 * sin(phase * 2.002) +
              0.17 * sin(3 * phase) * exp(-5 * t)) *
            exp(-1.33 * t)
          );
        },
        -0.12,
      ),
    );
    // Band-limited alternatives to raw square waves. The chip lead and its
    // quarter-duty answer sit on opposite sides, over a centred triangle bass.
    lazy('pulse', () =>
      make(
        71,
        1.8,
        0.005,
        (t, p) =>
          (0.82 * sin(p) +
            0.25 * sin(3 * p) +
            0.135 * sin(5 * p) +
            0.087 * sin(7 * p) +
            0.06 * sin(9 * p)) *
          (0.71 + 0.29 * exp(-23 * t)),
        0.045,
      ),
    );
    lazy('narrow', () =>
      make(
        66,
        1.8,
        0.005,
        (t, p) =>
          (0.77 * sin(p) +
            0.41 * sin(2 * p) +
            0.23 * sin(3 * p) -
            0.14 * sin(5 * p) -
            0.09 * sin(6 * p)) *
          (0.62 + 0.38 * exp(-26 * t)),
        -0.085,
      ),
    );
    lazy('triangle', () =>
      make(
        42,
        2.2,
        0.009,
        (t, p) =>
          (0.86 * sin(p) - 0.096 * sin(3 * p) + 0.037 * sin(5 * p) - 0.017 * sin(7 * p)) *
          exp(-0.95 * t),
      ),
    );
    lazy('fm', () =>
      make(
        64,
        1.78,
        0.005,
        (t, p) => sin(p + (1.78 * exp(-18 * t) + 0.19) * sin(p * 2.994)) * exp(-4.2 * t),
        0.11,
      ),
    );
    lazy('click', () =>
      make(0, 0.096, 0.001, (t) => (sin(2.2 * tau * 480 * t) + 0.28 * noise()) * exp(-91 * t)),
    );
    function surroundings(waves) {
      let lp = 0,
        slow = 0;
      return make(
        0,
        5.7,
        0.4,
        (t) => {
          const w = sin((Math.PI * t) / 5.7) ** 2;
          lp += (noise() - lp) * (0.045 + (waves ? 0.19 : 0.055) * w);
          slow += (lp - slow) * 0.012;
          const rumble = waves ? 0 : 0.07 * sin(tau * (96 * t + 7 * sin(0.83 * t)));
          return (lp - slow + rumble) * w * (1 + 0.2 * sin(5 * t));
        },
        -0.07,
      );
    }
    lazy('city', () => surroundings(false));
    lazy('ocean', () => surroundings(true));
    lazy('film', () => {
      let pop = 0,
        low = 0;
      return make(0, 4.5, 0.11, (t) => {
        const v = noise();
        low += 0.18 * (v - low);
        if (Math.abs(v) > 0.99983) pop = v;
        pop *= 0.835;
        const rotor =
          (0.07 * sin(47 * tau * t) + 0.04 * sin(102 * tau * t)) * (0.9 + 0.34 * sin(18 * tau * t));
        return (0.34 * low + 0.9 * pop + rotor) * Math.min(1, (4.5 - t) * 3);
      });
    });
    lazy('bird', () =>
      make(
        0,
        0.62,
        0.018,
        (t) => sin(tau * (1460 * t - 38 * sin(14 * t) + 5 * sin(71 * t))) * exp(-7.9 * t),
        0.21,
      ),
    );
    banks.set(ctx, set);
    return set;
  }

  function night(ctx, destination, startTime, barIndex) {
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
    if (bar % 2 === 0) hit(bank(ctx).city, 0, 0, 0.043);
    if (bar === 19 || bar === 22) {
      hit(bank(ctx).bird, 3, 0, 0.015);
      hit(bank(ctx).bird, 5, 2, 0.013);
    }
  }
  // Eight companion scores. Each line is two arrays: [bass, four chord tones],
  // then [onset, pitch, length] triples for a lead phrase. The grid varies by
  // metre. Longer forms revisit the head in a new register or instrumentation.
  // prettier-ignore
  const films = {
    LATE: ['楼上最后一盏灯', 90, 4, 4, 24, 62, []],
    // F, swung eighths on a triplet grid. ii–V answers the red pencil.
    EDIT: ['红笔即兴曲', 116, 4, 3, 24, 65, [
      [[41,57,60,62,67],[0,69,2, 2,72,1, 3,74,2, 6,72,1, 8,69,1, 9,67,2]],
      [[38,54,60,64,69],[2,66,1, 3,69,1, 5,72,3, 9,69,2]],
      [[43,53,58,62,69],[0,65,2, 2,67,1, 3,70,2, 6,74,3, 11,72,1]],
      [[36,52,58,62,69],[0,70,1, 2,69,1, 3,67,4, 9,64,2]],
      [[41,57,60,62,67],[0,69,2, 2,72,1, 3,74,3, 8,77,1, 9,76,2]],
      [[45,55,61,65,69],[2,76,1, 3,73,2, 6,70,1, 8,69,2, 11,67,1]],
      [[38,53,57,60,64],[0,65,2, 2,64,1, 3,65,2, 6,69,1, 8,65,3]],
      [[36,52,58,62,67],[0,64,2, 2,62,1, 3,60,2, 9,64,1, 11,67,1]],
      [[46,53,57,62,65],[0,65,5, 6,69,2, 8,72,1, 9,74,2]],
      [[34,53,56,62,65],[2,74,1, 3,72,2, 6,68,4]],
      [[33,52,55,60,64],[0,67,3, 3,64,2, 6,60,2, 8,62,1, 9,64,2]],
      [[38,54,57,60,64],[2,66,1, 3,69,3, 8,67,1, 9,66,1, 11,64,1]],
      [[43,53,58,62,65],[0,62,2, 2,65,1, 3,69,2, 6,70,3]],
      [[37,53,59,63,68],[2,68,1, 3,65,2, 6,63,2, 9,61,1]],
      [[36,53,57,60,65],[0,60,2, 2,65,1, 3,69,1, 5,72,1, 6,69,3]],
      [[36,52,58,62,69],[0,67,2, 3,64,2, 6,60,2, 11,67,1]],
    ]],
    // A split-duty chip duet. The eight-bar boss room changes to A minor.
    PLUS: ['通关后还有八关', 136, 4, 4, 32, 60, [
      [[36,55,60,64,67],[0,72,2, 3,72,1, 4,76,2, 6,79,2, 9,76,1,10,74,1,12,72,3]],
      [[43,55,59,62,67],[0,71,2, 2,74,2, 5,79,2, 8,74,1,10,71,2, 14,67,2]],
      [[45,57,60,64,69],[0,69,2, 3,72,1, 4,76,3, 8,79,2, 10,76,1,12,72,2, 14,69,1]],
      [[41,53,57,60,65],[0,72,3, 4,69,2, 7,65,1, 8,67,2, 11,69,1,12,72,2, 15,74,1]],
      [[36,55,60,64,67],[0,76,2, 3,76,1, 4,79,2, 6,81,1, 8,79,2,10,76,2,12,72,3]],
      [[40,52,55,59,64],[0,71,2, 2,76,2, 4,74,1, 6,71,2, 8,67,3,12,64,2]],
      [[41,53,57,60,65],[0,65,2, 3,69,1, 4,72,2, 6,77,2, 8,76,3,12,72,3]],
      [[43,55,59,62,65],[0,74,3, 4,71,3, 8,67,2, 12,67,1,13,71,1,14,74,1,15,77,1]],
      [[45,52,57,60,64],[0,69,3, 4,72,1, 6,76,2, 8,74,2, 11,72,1,12,69,3]],
      [[40,52,56,59,62],[0,68,2, 3,71,1, 4,76,3, 8,74,2, 11,71,1,12,68,2]],
      [[41,53,57,60,65],[0,69,1, 2,69,1, 3,72,1, 4,77,3, 8,76,1,10,72,1,12,69,3]],
      [[43,55,59,62,67],[0,67,2, 2,71,2, 4,74,2, 6,79,2, 8,77,2,10,74,1,12,71,3]],
      [[45,52,57,60,64],[0,69,1, 2,72,2, 4,76,2, 7,79,1, 8,81,3, 12,76,3]],
      [[41,53,57,60,65],[0,77,2, 3,76,1, 4,72,2, 6,69,1, 8,65,3,12,69,2]],
      [[38,53,57,60,65],[0,74,2, 3,72,1, 4,69,2, 7,65,1, 8,62,2, 10,65,2,12,69,2]],
      [[43,55,59,62,65],[0,71,2, 2,74,2, 4,79,3, 10,67,1,12,71,1,14,74,1]],
    ]],
    // Nylon-string bossa in Bb. Anticipated chords answer the bass alternation.
    AUTO: ['漂流瓶休假中', 98, 4, 4, 24, 58, [
      [[34,53,57,62,65],[2,65,3, 5,69,2, 7,72,4, 12,70,3]],
      [[43,53,59,62,69],[1,71,2, 4,69,4, 10,67,2, 13,65,2]],
      [[36,51,58,62,67],[0,63,6, 7,62,2, 10,60,4]],
      [[41,51,57,62,67],[3,62,2, 6,65,3, 11,69,4]],
      [[38,53,57,60,65],[2,65,3, 5,69,2, 7,72,4, 12,76,3]],
      [[37,53,59,63,68],[0,75,3, 4,72,3, 9,68,4]],
      [[36,51,58,62,67],[0,67,6, 7,65,2, 10,63,3]],
      [[41,51,57,62,67],[0,62,4, 6,60,3, 12,57,2, 15,60,1]],
      [[39,55,58,62,65],[0,67,4, 6,70,5, 12,74,3]],
      [[39,54,58,60,65],[0,72,3, 4,70,4, 10,66,5]],
      [[38,53,57,60,65],[0,65,3, 3,69,2, 6,72,6, 14,69,2]],
      [[43,53,59,62,68],[0,68,4, 6,67,3, 11,65,3]],
      [[36,51,55,58,62],[1,63,2, 4,67,5, 10,70,3]],
      [[41,51,57,62,67],[3,69,4, 9,67,3, 12,65,2]],
      [[34,55,60,62,65],[0,62,5, 7,60,3, 10,58,5]],
      [[41,51,57,62,67],[1,57,2, 4,60,4, 11,63,2, 14,65,1]],
    ]],
    // E minor, the bass follows a suspect down a chromatic staircase.
    CITE: ['缺席的第七人', 84, 4, 3, 24, 64, [
      [[40,55,59,64,66],[0,64,2, 3,67,2, 5,66,1, 6,64,3]],
      [[39,55,59,63,66],[2,59,1, 3,63,1, 6,66,2, 8,67,1, 9,66,2]],
      [[38,55,59,62,66],[0,64,4, 5,62,1, 6,59,4]],
      [[37,55,59,61,64],[2,55,1, 3,57,2, 6,61,2, 9,64,1]],
      [[36,52,55,59,64],[0,67,2, 3,71,2, 5,69,1, 6,67,3]],
      [[33,52,57,60,64],[0,64,2, 3,60,2, 6,57,4]],
      [[42,52,57,60,66],[2,57,1, 3,60,2, 6,64,2, 8,66,2]],
      [[35,51,57,60,66],[0,63,3, 3,60,1, 6,59,3]],
      [[43,54,59,62,67],[0,71,4, 6,67,2, 8,66,1, 9,62,2]],
      [[42,52,58,61,64],[0,61,2, 2,64,1, 3,66,2, 6,70,3]],
      [[35,54,57,62,66],[0,71,3, 5,69,1, 6,66,4]],
      [[40,56,59,62,65],[0,65,2, 3,62,1, 6,59,3, 11,56,1]],
      [[33,55,60,64,67],[0,57,2, 2,60,1, 3,64,2, 6,67,3]],
      [[36,52,55,58,64],[0,70,3, 5,67,1, 6,64,4]],
      [[35,52,57,59,66],[0,66,2, 3,64,4, 9,59,2]],
      [[35,51,57,60,66],[0,60,2, 2,59,1, 3,57,2, 6,54,1, 9,51,2]],
    ]],
    // Five quarter notes grouped 3 + 2. The two ticks at 12 and 13 are a caliper.
    SPEC: ['偏差两像素', 112, 5, 4, 20, 62, [
      [[38,50,57,62,65],[0,74,2, 4,69,2, 8,65,2, 12,64,1, 13,65,1, 16,62,2]],
      [[38,50,57,60,64],[0,74,2, 4,69,2, 8,64,2, 12,60,1, 13,62,1, 16,64,2]],
      [[43,55,59,62,69],[0,74,2, 4,71,2, 8,67,2, 12,69,1, 13,71,1, 16,62,2]],
      [[36,52,55,60,62],[0,72,2, 4,67,2, 8,64,2, 12,62,1, 13,64,1]],
      [[41,53,57,60,64],[0,69,2, 3,72,2, 6,76,2, 9,77,2, 12,76,2, 16,72,2]],
      [[40,52,55,59,62],[0,67,2, 3,71,2, 6,74,2, 9,76,2, 12,74,2, 16,71,2]],
      [[45,52,57,60,64],[0,64,2, 3,69,2, 6,72,2, 9,76,2, 12,72,2, 16,69,2]],
      [[38,53,57,62,64],[0,65,2, 4,64,2, 8,62,6, 16,57,2]],
      [[43,55,59,62,69],[2,71,2, 6,67,2, 10,62,2, 14,69,2, 18,71,2]],
      [[45,57,61,64,67],[2,73,2, 6,69,2, 10,64,2, 14,67,2, 18,69,2]],
    ]],
    // A slow Lydian arc. The reflected glints land three eighths after the lead.
    IDEA: ['气泡星云', 72, 4, 4, 16, 63, [
      [[44,55,60,63,67],[0,75,6, 7,79,3, 11,74,5]],
      [[43,55,58,62,65],[0,70,7, 10,67,3, 13,65,2]],
      [[36,55,58,63,67],[0,63,5, 6,67,3, 9,74,5]],
      [[34,53,58,60,65],[0,72,8, 12,70,3]],
      [[44,55,60,63,67],[0,75,5, 6,79,3, 10,82,4]],
      [[46,53,58,62,67],[1,79,3, 5,77,3, 8,74,6]],
      [[39,55,58,62,67],[0,75,7, 9,70,2, 12,67,3]],
      [[41,55,60,63,68],[0,68,6, 9,67,3, 12,65,3]],
      [[36,55,60,63,70],[0,67,6, 8,72,4, 13,75,2]],
      [[32,55,60,63,67],[0,79,5, 7,77,3, 11,75,3]],
      [[39,55,58,62,67],[0,74,4, 6,70,6, 13,67,2]],
      [[34,53,58,60,65],[0,65,9, 13,70,2]],
      [[41,56,60,63,67],[0,72,4, 5,75,4, 11,79,3]],
      [[46,58,62,65,68],[0,80,4, 6,77,3, 10,74,4]],
      [[39,55,58,62,67],[0,75,8, 10,70,2, 13,67,2]],
      [[39,55,60,63,65],[0,65,6, 8,63,5]],
    ]],
    // Rocking two-beat 6/8. A thank-you note answered, two bars later, by a tiny music box.
    LOVE: ['一颗谢谢糖', 74, 2, 3, 32, 67, [
      [[43,55,59,62,67],[0,71,2, 2,69,1, 3,67,2, 5,69,1]],
      [[42,54,57,62,66],[0,69,3, 3,62,2]],
      [[40,55,59,62,64],[0,67,2, 2,69,1, 3,71,2, 5,74,1]],
      [[35,54,59,62,66],[0,74,3, 3,71,2]],
      [[36,55,60,64,67],[0,72,2, 2,71,1, 3,67,3]],
      [[43,55,59,62,67],[0,71,2, 2,69,1, 3,67,2]],
      [[45,57,60,64,67],[0,64,2, 2,67,1, 3,69,3]],
      [[38,54,57,60,62],[0,66,3, 3,62,2]],
      [[36,55,60,64,67],[0,64,2, 2,67,1, 3,72,2, 5,76,1]],
      [[38,54,57,60,62],[0,74,3, 3,69,3]],
      [[35,54,59,62,66],[0,71,2, 2,74,1, 3,78,2, 5,76,1]],
      [[40,55,59,62,64],[0,76,3, 3,71,2]],
      [[45,57,60,64,67],[0,72,2, 2,71,1, 3,69,2]],
      [[38,54,57,60,62],[0,66,2, 2,62,1, 3,69,2]],
      [[43,55,59,62,67],[0,67,4, 4,69,1, 5,71,1]],
      [[43,55,59,62,67],[0,67,5]],
    ]],
    // A piano waltz. Chromatic inner counterline on the second reel.
    SAVE: ['胶片慢三拍', 78, 3, 4, 24, 60, [
      [[36,52,55,59,62],[0,64,5, 6,67,2, 8,72,4]],
      [[35,50,55,59,62],[0,71,7, 8,67,3]],
      [[33,52,57,60,64],[0,69,4, 4,67,3, 8,64,4]],
      [[31,52,55,59,64],[0,62,2, 2,64,2, 4,59,6]],
      [[41,53,57,60,64],[0,60,4, 4,64,2, 6,65,2, 8,69,4]],
      [[41,53,56,60,62],[0,68,5, 6,65,2, 8,62,4]],
      [[43,52,55,60,64],[0,64,5, 6,60,2, 8,55,3]],
      [[43,53,55,59,62],[0,59,6, 8,62,3]],
      [[45,57,60,64,69],[0,72,6, 6,69,2, 8,64,3]],
      [[44,56,59,62,64],[0,71,5, 6,68,2, 8,64,3]],
      [[43,55,60,64,67],[0,67,4, 4,64,3, 8,60,3]],
      [[42,54,57,60,62],[0,62,7, 8,66,3]],
      [[41,53,57,62,65],[0,65,4, 4,69,2, 6,72,2, 8,74,4]],
      [[40,52,55,60,64],[0,76,5, 6,72,2, 8,67,3]],
      [[38,53,57,60,64],[0,65,4, 4,62,4, 8,60,3]],
      [[43,53,55,59,62],[0,59,7, 8,55,3]],
    ]],
  };
  const code = Object.hasOwn(films, window.HYowner) ? window.HYowner : 'LATE';
  const [title, bpm, beats, division, bars, tonic, sheet] = films[code];
  const unit = 60 / bpm / division;
  const duration = beats * division * unit;

  function arrange(ctx, destination, time, bar) {
    const instruments = bank(ctx);
    const pos = bar % sheet.length;
    const [notes, line] = sheet[pos];
    const root = notes[0],
      next = sheet[((bar + 1) % bars) % sheet.length][0][0];
    const returnTrip = bar >= sheet.length;
    const bridge = pos >= sheet.length / 2;
    const last = bar === bars - 1,
      turn = bar % 8 === 7;
    function play(name, step, midi, level, ticks, release = 0.22, slip = 0) {
      const inst = instruments[name],
        src = ctx.createBufferSource(),
        v = ctx.createGain();
      const at = time + unit * step + slip;
      src.buffer = inst.sample;
      src.playbackRate.value = 2 ** ((midi - inst.root) / 12);
      src.connect(v);
      v.connect(destination);
      v.gain.value = level;
      src.start(at);
      if (ticks) {
        const off = at + ticks * unit;
        v.gain.setValueAtTime(level, off);
        v.gain.exponentialRampToValueAtTime(0.00001, off + release);
        src.stop(off + release + 0.015);
      }
    }
    const stack = (voice, step, level, length, roll = 0.007, release = 0.22) => {
      for (let i = 1; i < 5; i++)
        play(voice, step, notes[i], level * (1 - i * 0.045), length, release, (i - 1) * roll);
    };
    function melody(
      voice,
      level,
      { shift = 0, gate = 0.95, tail = 0.24, answer = 0, timing = 0 } = {},
    ) {
      for (let i = 0; i < line.length; i += 3) {
        const step = line[i],
          pitch = line[i + 1] + shift,
          length = line[i + 2];
        const vol = level * (length === 1 ? 0.75 : step === 0 ? 1 : 0.91);
        play(voice, step, pitch, vol, length * gate, tail, timing);
        if (answer) {
          play(voice, step + answer, pitch, vol * 0.26, length * gate, tail);
          if (length > 2) play(voice, step + answer * 2, pitch, vol * 0.095, length * gate, tail);
        }
      }
    }
    const thump = (step, note, vol, len) => play('bass', step, note, vol, len, 0.094);
    const drum = (voice, step, gain, pitch = 0) => play(voice, step, pitch, gain);
    switch (code) {
      case 'EDIT': {
        // The last word at the end of the head is struck out. Everybody rests.
        const short = turn && !bridge;
        melody(bridge ? 'piano' : 'reed', bridge ? 0.144 : 0.115, { gate: 0.88, timing: 0.018 });
        if (returnTrip && !short) {
          play('bell', 6, notes[4] + 12, 0.034, 2);
          play('bell', 8, notes[3] + 12, 0.029, 2);
        }
        // Four walking quarters on the upright. Approach the next root by a semitone.
        thump(0, root, 0.16, 2.6);
        thump(
          3,
          root + (notes.includes(root + 15) || notes.includes(root + 27) ? 3 : 4),
          0.116,
          2.4,
        );
        if (!short) {
          thump(6, root + 7, 0.132, 2.55);
          thump(9, next + (next >= root + 6 ? -1 : 1), 0.124, 2.4);
        }
        stack('felt', bar % 2 ? 0 : 2, 0.043, 2.3);
        if (!short) stack('felt', bar % 2 ? 5 : 8, 0.036, 1.8);
        drum('kick', 0, 0.078);
        for (const s of short ? [0, 3] : [0, 3, 5, 6, 9, 11])
          drum('hat', s, s % 3 ? 0.013 : 0.018, s % 3 ? -5 : -2);
        drum('brush', 3, 0.11, -1);
        if (!short) drum('brush', 9, 0.124, -4);
        if (short) drum('rim', 4, 0.068);
        break;
      }
      case 'PLUS': {
        // Square-channel lead, arpeggio, triangle bass and a noise channel.
        const stage = Math.floor(bar / 8);
        melody(stage === 1 || stage === 2 ? 'narrow' : 'pulse', 0.071, {
          gate: stage === 1 ? 0.72 : 0.84,
          tail: 0.04,
        });
        if (stage === 3 || stage === 1)
          for (const s of [2, 6, 10, 14]) play('pulse', s, notes[3], 0.023, 1.4, 0.04);
        const keys = bridge ? [1, 3, 4, 3, 2, 3, 4, 2] : [1, 2, 3, 4, 3, 2, 3, 2];
        for (let s = 0; s < (turn ? 8 : 16); s++) {
          if (stage === 0 && s % 2 === 0) continue;
          play('narrow', s, notes[keys[s % 8]], s % 2 ? 0.027 : 0.019, 0.76, 0.024);
        }
        for (const s of turn ? [0, 4, 8] : [0, 3, 6, 8, 11, 14])
          play(
            'triangle',
            s,
            root + ([6, 11].includes(s) ? 7 : 0),
            0.109,
            s === 0 ? 2.8 : 1.6,
            0.041,
          );
        for (const s of [0, 6, 8]) drum('kick', s, 0.142, 2);
        for (const s of [4, 12]) drum('brush', s, 0.134, 4);
        for (let i = 2; i < 16; i += 4) drum('hat', i, 0.018, 4);
        if (turn) for (const s of [12, 13, 14, 15]) drum('hat', s, 0.021, s - 17);
        break;
      }
      case 'AUTO': {
        melody(bridge ? 'nylon' : 'air', bridge ? 0.143 : 0.116, { timing: 0.018, tail: 0.34 });
        const down = bar % 2 === 0;
        // Alternating root and fifth, with the two-bar partido alto syncopation above.
        thump(0, root, 0.139, 5.4);
        thump(6, root, 0.072, 0.9);
        thump(8, root + (root > 38 ? -5 : 7), 0.145, 5.2);
        if (!turn) thump(14, root, 0.08, 1.2);
        for (const s of down ? [0, 3, 6, 10, 12] : [2, 4, 8, 11, 14])
          stack(
            bridge ? 'piano' : 'nylon',
            s,
            s % 4 ? 0.036 : 0.045,
            s % 4 ? 1.4 : 2.4,
            0.011,
            0.128,
          );
        for (const s of down ? [0, 6, 12] : [4, 10]) drum('rim', s, 0.036, -5);
        for (let i = 0; i < 16; i += 2) drum('hat', i, i % 4 ? 0.011 : 0.006, -7);
        for (const s of [0, 8]) drum('kick', s, 0.071, 2);
        if (returnTrip && !turn) {
          play('bell', 12, notes[3] + 12, 0.029, 1.3);
          play('bell', 14, notes[4] + 12, 0.024, 2.6);
        }
        if (down) drum('ocean', 0, 0.039, 0);
        break;
      }
      case 'CITE': {
        melody(bridge ? 'mallet' : 'mute', bridge ? 0.154 : 0.148, {
          gate: 0.81,
          tail: 0.29,
          timing: 0.013,
        });
        if (!bridge) {
          play('mallet', 2, notes[3] + 12, 0.055, 1.8);
          play('mallet', 8, notes[2] + 12, 0.039, 1.3);
        }
        thump(0, root, 0.168, 4.5);
        thump(5, root + 12, 0.084, 0.87);
        if (!turn) {
          thump(6, root + 7, 0.133, 2.6);
          thump(9, next + 1, 0.123, 2.8);
        }
        // A distant echo of each minor chord, then stabs between melody notes.
        stack('pad', 0, 0.028, 7.5, 0.01, 1.35);
        if (!turn) stack('felt', bar % 2 ? 5 : 8, 0.047, 1, 0.005, 0.21);
        if (returnTrip) {
          play('mallet', 3, notes[3] + 12, 0.066, 1.6);
          play('mallet', 5, notes[2] + 12, 0.046, 1.3);
        }
        drum('kick', 0, 0.075, -4);
        drum('brush', 3, 0.118, -7);
        if (!turn) {
          drum('brush', 9, 0.092, -5);
          drum('rim', 11, 0.042, -5);
          for (const s of [2, 5, 8, 11]) drum('hat', s, 0.008, -6);
        }
        break;
      }
      case 'SPEC': {
        melody('fm', 0.091, { gate: 0.73, tail: 0.12 });
        const shift = returnTrip ? 1 : 0;
        for (const s of [0, 6, 12, 16]) {
          play('triangle', s, root + (s === 6 ? 7 : 0), 0.107, 3, 0.082);
          if (!bridge || s === 0 || s === 12) drum('kick', s, 0.135);
        }
        for (let i = 0; i < 5; i++) {
          drum('click', i * 4, i === 0 || i === 3 ? 0.045 : 0.026, i === 0 ? 1 : -6);
          if (i !== 4 || !last)
            play('mallet', i * 4 + 2, notes[((i + shift) % 4) + 1], 0.071, 1.25, 0.11);
        }
        if (bridge) stack('pad', 0, 0.029, 13, 0.005, 1.35);
        if (returnTrip) {
          for (const s of [1, 5, 9, 13, 17]) drum('hat', s, 0.012, -1);
          for (const s of [4, 16]) drum('brush', s, 0.093, 3);
        }
        if (last) drum('rim', 18, 0.057, 2);
        break;
      }
      case 'IDEA': {
        stack('pad', 0, 0.065, 14, 0.036, 1.42);
        play('triangle', 0, root, 0.104, 10, 1.71);
        melody('air', 0.104, { tail: 0.7, answer: 6 });
        const pattern = bridge ? [1, 4, 3, 2, 1, 3, 2, 4] : [1, 2, 3, 4, 3, 2, 4, 3];
        for (let i = 0; i < 8; i++) {
          const n = notes[pattern[i]] + (i === 6 ? 12 : 0);
          play('bell', i * 2, n, 0.044, 2, 0.74);
          play('bell', i * 2 + 3, n, 0.018, 2, 0.67);
        }
        if (bridge && !turn) {
          for (const s of [0, 8]) drum('kick', s, 0.092, -4);
          for (const s of [4, 12]) drum('brush', s, 0.066, -9);
          play('fm', 14, notes[2] + 12, 0.046, 1.5, 0.34);
        }
        break;
      }
      case 'LOVE': {
        melody(bridge ? 'steel' : 'felt', bridge ? 0.154 : 0.132, { timing: 0.012, tail: 0.33 });
        thump(0, root, 0.12, 2.3);
        if (!turn) thump(3, root + (root > 38 ? -5 : 7), 0.088, 1.67);
        const finger = [1, 2, 3, 4, 3, 2];
        for (let i = 0; i < 6; i++)
          play(
            bridge ? 'felt' : 'steel',
            i,
            notes[finger[i]],
            i === 0 ? 0.067 : 0.052,
            1.63,
            0.29,
            0.007 * i,
          );
        if (bar % 4 === 1 || returnTrip) {
          if (returnTrip && bridge) melody('box', 0.045, { shift: 12, tail: 0.34 });
          else {
            play('box', 3, notes[3] + 12, 0.048, 2);
            play('box', 5, notes[4] + 12, 0.042, 2);
          }
        }
        if (returnTrip || bar % 2) drum('brush', 3, 0.054, -4);
        if (returnTrip) stack('nylon', 0, 0.022, 3, 0.013, 0.33);
        break;
      }
      case 'SAVE': {
        melody('felt', 0.142, { timing: 0.017, tail: 0.59 });
        play('felt', 0, root, 0.093, 6, 1.25);
        play('felt', 0, root + 12, 0.056, 5, 0.74, 0.016);
        if (!last) {
          stack('felt', 4, 0.036, 2.2, 0.012, 0.52);
          stack('felt', 8, 0.027, 2.4, 0.011, 0.49);
        }
        if (bridge || returnTrip) stack('pad', 0, 0.026, 10, 0.014, 1.25);
        if (returnTrip && !turn) play('bell', 8, notes[2] + 12, 0.035, 3, 0.76, 0.028);
        // Slow the projector by a semitone on alternate bars.
        drum('film', 0, 0.022, bar % 2 ? -1 : 0);
        break;
      }
    }
  }
  function schedule(ctx, destination, time, index) {
    const bar = ((index % bars) + bars) % bars;
    if (code === 'LATE') night(ctx, destination, time, bar);
    else arrange(ctx, destination, time, bar);
  }
  // Seconds on the eight-second character timeline in player.js.
  const cueTimes = Object.freeze({
    LATE: [],
    EDIT: [0.98, 1.64],
    PLUS: [0.74, 4.15],
    AUTO: [0.96, 4.23],
    CITE: [1.18],
    SPEC: [2.67, 6.65],
    IDEA: [1.02, 2.96],
    LOVE: [1, 3],
    SAVE: [2.8],
  });
  window.HYscore = Object.freeze({
    cueTimes,
    code,
    title,
    bpm,
    beats,
    bars,
    tonic,
    duration,
    schedule,
  });
})();
