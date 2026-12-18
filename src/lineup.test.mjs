import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import people from './characters.js';
import { normalize } from './input.mjs';
import { chapters } from './story.mjs';

const script = readFileSync(new URL('./motion/lineup.js', import.meta.url), 'utf8');

// Use the actual invitation geometry. Record stage calls instead of rasterizing pixels.
function lineup(hash = '') {
  const page = chapters(normalize({ code: 'EDIT' })).at(-1);
  const frames = [
    ...page.s.matchAll(/<rect class="cast-frame"([^>]+)>[^]*?data-reels="(\w+)"/g),
  ].map(([, attrs, reels]) => {
    const pick = { dataset: { reels } };
    const rect = { parentNode: { querySelector: (s) => (s === '.cast-pick' ? pick : null) } };
    for (const [, key, value] of attrs.matchAll(/(x|y|width|height)="([\d.]+)"/g))
      rect[key] = { baseVal: { value: Number(value) } };
    return rect;
  });
  const framesDue = new Set(),
    calls = [],
    tiles = [];
  const context = { save() {}, restore() {}, scale() {} };
  const container = () => ({
    append(tile) {
      tile.parentNode = this;
    },
  });
  const nodes = {
    'lineup-view': {},
    code: {},
    castPreview: container(),
    art: {
      parentNode: container(),
      viewBox: { baseVal: { width: 720, height: page.offset + page.h } },
    },
    lineup: {
      closest: () => ({ dataset: page }),
      querySelectorAll: (s) => (s === '.cast-frame' ? frames : []),
    },
  };
  const document = Object.assign(new EventTarget(), {
    getElementById: (id) => nodes[id],
    querySelector: () => (nodes.code.open ? nodes.code : null),
    querySelectorAll: () => [nodes.code],
    createElement() {
      const tile = { style: {}, setAttribute() {}, getContext: () => context };
      tiles.push(tile);
      return tile;
    },
  });
  class Observer {
    constructor(callback) {
      this.notify = callback;
    }
    observe(target) {
      target.notify = this.notify;
    }
  }
  const window = {},
    HYshow = { playing: false };
  runInNewContext(script, {
    document,
    window,
    location: { hash },
    HYshow,
    HYroles: Object.fromEntries(people.codes.map((code) => [code, { code }])),
    HYstage: { ready: Promise.resolve(), stage: (_, role, time) => calls.push([role.code, time]) },
    IntersectionObserver: Observer,
    MutationObserver: Observer,
    requestAnimationFrame: (fn) => {
      framesDue.add(fn);
      return fn;
    },
    cancelAnimationFrame: (fn) => framesDue.delete(fn),
  });
  return { document, window, nodes, HYshow, framesDue, calls, tiles, context, page, frames };
}

test('nine roles hold still with motion disabled, advance, replay and stop offscreen', async () => {
  const { document, nodes, HYshow, framesDue, calls, tiles } = lineup();
  await Promise.resolve();
  const visible = (isIntersecting) => nodes['lineup-view'].notify([{ isIntersecting }]);
  assert.equal(calls.length, 0);
  visible(true);
  const initial = calls.splice(0);
  assert.deepEqual(
    initial.map(([code]) => code),
    people.codes,
  );
  assert.equal(framesDue.size, 0);
  HYshow.playing = true;
  document.dispatchEvent(new Event('hy-motion'));
  calls.length = 0;
  for (const now of [10, 25, 110]) {
    assert.equal(framesDue.size, 1);
    const [tick] = framesDue;
    framesDue.delete(tick);
    tick(now);
  }
  assert.equal(calls.length, 9);
  calls.splice(0).forEach(([, t], i) => assert.notEqual(t, initial[i][1]));
  document.dispatchEvent(new Event('hy-replay'));
  assert.deepEqual(calls.splice(0), initial);
  visible(false);
  assert.equal(framesDue.size, 0);
  nodes.code.open = true;
  nodes.code.notify();
  assert.equal(tiles.length, 9);
  assert.ok(tiles.every((tile) => tile.parentNode === nodes.castPreview));
  assert.equal(framesDue.size, 1);
  nodes.code.open = false;
  nodes.code.notify();
  assert.equal(framesDue.size, 0);
  visible(true);
  assert.ok(tiles.every((tile) => tile.parentNode === nodes.art.parentNode));
  HYshow.playing = false;
  document.dispatchEvent(new Event('hy-motion'));
  assert.equal(framesDue.size, 0);
});

test('PNG mode draws all nine stills at the invitation offset without starting playback', () => {
  const { window, calls, context, page, frames, tiles } = lineup('#hy-export');
  const positions = [];
  window.HYlineup.print({ ...context, translate: (x, y) => positions.push([x, y]) }, 1.5);
  assert.deepEqual(
    calls.map(([code]) => code),
    people.codes,
  );
  assert.deepEqual(
    positions,
    frames.map(({ x, y }) => [x.baseVal.value * 1.5, (page.offset + y.baseVal.value) * 1.5]),
  );
  assert.equal(tiles.length, 0);
});
