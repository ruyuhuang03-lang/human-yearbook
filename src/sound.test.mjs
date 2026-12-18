import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = (file) => readFileSync(new URL('./motion/' + file + '.js', import.meta.url), 'utf8');

// Keep time and audio local to each test. No speakers, permissions or wall-clock delays.
function player({ blocked = false, missing = false, owner } = {}) {
  const intervals = new Map(),
    delays = new Map(),
    bars = [],
    notes = [],
    state = {};
  let id = 0;
  function timer(map, callback) {
    map.set(++id, callback);
    return id;
  }
  class Events extends EventTarget {
    emit(name) {
      this.dispatchEvent(new Event(name));
    }
  }
  const button = { dataset: {}, setAttribute() {} },
    doc = Object.assign(new Events(), { hidden: false, getElementById: () => button });
  let ctx,
    voices = 0,
    attempts = 0;
  class Context {
    constructor() {
      ctx = this;
      this.sampleRate = 44100;
      this.currentTime = 0;
      this.state = blocked ? 'suspended' : 'running';
      this.destination = {};
    }
    async resume() {
      attempts++;
      if (blocked) throw new Error('gesture required');
      this.state = 'running';
      this.onstatechange();
    }
    async suspend() {
      this.state = 'suspended';
      this.onstatechange();
    }
    createBuffer(count, n, rate) {
      const channels = Array.from({ length: count }, () => new Float32Array(n));
      return { length: n, sampleRate: rate, getChannelData: (i) => channels[i] };
    }
    createGain() {
      const gain = {
        cancelScheduledValues() {},
        setValueAtTime() {},
        linearRampToValueAtTime() {},
        exponentialRampToValueAtTime() {},
      };
      return {
        gain,
        connect() {},
        disconnect() {
          this.disconnected = true;
        },
      };
    }
    createBufferSource() {
      return {
        playbackRate: {},
        connect() {},
        start(t) {
          if (owner) {
            assert.ok(Number.isFinite(t) && t >= 0);
            if (this.buffer) {
              const ratio = this.playbackRate.value ?? 1;
              assert.ok(Number.isFinite(ratio) && ratio > 0);
              notes.push([t, this.buffer.length, ratio]);
            } else notes.push([t, this.type, this.frequency.value]);
          }
          voices++;
        },
        stop() {},
      };
    }
    createOscillator() {
      const frequency = this.createGain().gain;
      frequency.setValueAtTime = (v) => {
        frequency.value = v;
      };
      return { ...this.createBufferSource(), frequency };
    }
    createBiquadFilter() {
      return { frequency: this.createGain().gain, Q: {}, connect() {} };
    }
  }
  const window = Object.assign(new Events(), {
    HYowner: owner,
    AudioContext: missing ? undefined : Context,
  });
  const sandbox = {
    window,
    document: doc,
    setInterval: (f) => timer(intervals, f),
    clearInterval: (f) => intervals.delete(f),
    setTimeout: (f) => timer(delays, f),
    clearTimeout: (f) => delays.delete(f),
  };
  runInNewContext(script('score'), sandbox);
  const score = window.HYscore;
  window.HYscore = {
    ...score,
    schedule(ac, bus, at, index) {
      bars.push({ at, index, bus });
      score.schedule(ac, bus, at, index);
    },
  };
  runInNewContext(script('sound'), sandbox);
  window.HYsound(state);
  return {
    button,
    doc,
    window,
    bars,
    score,
    state,
    intervals,
    notes,
    ctx,
    get voices() {
      return voices;
    },
    get attempts() {
      return attempts;
    },
    allow() {
      blocked = false;
      doc.emit('pointerdown');
    },
    advance(seconds) {
      ctx.currentTime += seconds;
      intervals.forEach((fn) => fn());
    },
    flush() {
      for (const [id, fn] of [...delays]) {
        delays.delete(id);
        fn();
      }
    },
  };
}

test('the score starts automatically and loops on the audio clock without a timer backlog', () => {
  const p = player();
  assert.equal(p.bars.length, 1);
  assert.equal(p.score.bars, 24);
  for (let i = 1; i <= p.score.bars; i++) {
    const n = p.voices;
    p.advance(p.score.duration);
    assert.equal(p.bars.at(-1).index, i % p.score.bars);
    assert.ok(p.voices > n);
  }
  const count = p.bars.length;
  p.advance(120);
  assert.equal(p.bars.length, count + 1);
  assert.ok(p.bars.at(-1).at > p.ctx.currentTime);
});

test('blocked autoplay retries on a gesture, explicit mute survives navigation and replay', async () => {
  const p = player({ blocked: true });
  await Promise.resolve();
  assert.ok(p.attempts > 0);
  assert.equal(p.voices, 0);
  p.allow();
  await Promise.resolve();
  assert.ok(p.voices > 0);
  p.button.onclick();
  p.flush();
  const n = p.voices;
  p.doc.emit('click');
  p.doc.emit('hy-replay');
  p.window.emit('pageshow');
  p.state.fx('message');
  p.advance(10);
  assert.equal(p.voices, n);
  assert.equal(p.intervals.size, 0);
  p.button.onclick();
  await Promise.resolve();
  assert.equal(p.intervals.size, 1);
  assert.equal(p.bars.at(-1).index, 0);
});

test('hide, restore and fast page restoration never leave duplicate or missing loops', () => {
  const p = player();
  p.doc.hidden = true;
  p.doc.emit('visibilitychange');
  p.flush();
  assert.equal(p.ctx.state, 'suspended');
  p.doc.hidden = false;
  p.doc.emit('visibilitychange');
  assert.equal(p.intervals.size, 1);
  p.window.emit('pagehide');
  p.window.emit('pageshow');
  p.flush();
  assert.equal(p.intervals.size, 1);
  assert.equal(p.ctx.state, 'running');
});

test('replay retires the original bus and starts the first bar, effects honor mute', () => {
  const p = player();
  p.advance(p.score.duration);
  const last = p.bars.at(-1);
  assert.notEqual(last.index, 0);
  p.doc.emit('hy-replay');
  p.flush();
  assert.equal(p.bars.at(-1).index, 0);
  assert.notEqual(p.bars.at(-1).bus, last.bus);
  assert.ok(last.bus.disconnected);
  const before = p.voices;
  p.state.fx('seal');
  assert.ok(p.voices > before);
  p.button.onclick();
  const n = p.voices;
  p.advance(1);
  p.state.fx('page');
  assert.equal(p.voices, n);
});

test('no Web Audio support leaves silent controls and a functional replay', () => {
  const p = player({ missing: true });
  p.doc.emit('hy-replay');
  p.state.fx('month');
  assert.equal(p.button.disabled, true);
  assert.equal(p.voices, 0);
});

test('all nine themes have independent arrangements and cues, replay on bar one and stay muted on demand', () => {
  const actors = ['LATE', 'EDIT', 'AUTO', 'PLUS', 'CITE', 'SPEC', 'IDEA', 'LOVE', 'SAVE'];
  const names = new Set(),
    themes = new Set(),
    cues = new Set();
  for (const owner of actors) {
    const p = player({ owner });
    const { title, code, bars, duration, bpm, beats, cueTimes } = p.score;
    assert.equal(code, owner);
    assert.ok(p.button.title.includes(title));
    names.add(title);
    assert.ok(duration * bars > 45 && duration * bars < 80);
    assert.ok(Math.abs(duration - (60 * beats) / bpm) < 1e-6);
    assert.ok(cueTimes[owner].every((t) => t >= 0 && t < 8));
    // Compare instrument samples, pitches and beat-relative positions independently of tempo.
    function fingerprint(at) {
      return JSON.stringify(
        p.notes
          .splice(0)
          .map(([t, ...rest]) => [Number(((t - at) / duration + 1e-9).toFixed(5)), ...rest]),
      );
    }
    const first = fingerprint(p.bars[0].at);
    themes.add(first);
    for (let bar = 1; bar <= bars; bar++) {
      p.advance(duration);
      assert.equal(p.bars.at(-1).index, bar % bars);
      assert.ok(p.notes.length >= 3);
      const events = fingerprint(p.bars.at(-1).at);
      if (bar === bars) assert.equal(events, first);
    }
    for (const kind of [
      'action',
      'message',
      'type',
      'seal',
      'page',
      'month',
      'pop',
      'folder',
      'sun',
      'copy',
      'cameo',
    ]) {
      p.ctx.currentTime += 0.12;
      const now = p.ctx.currentTime;
      p.state.fx(kind, kind === 'month' ? 11 : kind === 'cameo' ? 'LOVE' : owner);
      assert.ok(p.notes.length, owner + ' ' + kind);
      const events = fingerprint(now);
      if (kind === 'message') cues.add(events);
    }
    p.doc.emit('hy-replay');
    assert.equal(p.bars.at(-1).index, 0);
    assert.equal(fingerprint(p.bars.at(-1).at), first);
    p.button.onclick();
    p.ctx.currentTime += 1;
    p.state.fx('action', owner);
    p.state.fx('cameo', 'LATE');
    assert.equal(p.notes.length, 0);
  }
  assert.equal(names.size, actors.length);
  assert.equal(themes.size, actors.length);
  assert.equal(cues.size, actors.length);
});
