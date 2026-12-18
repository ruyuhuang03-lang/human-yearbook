import { test } from 'node:test';
import assert from 'node:assert/strict';
import people from './characters.js';
import { normalize } from './input.mjs';

const stats = {
  year: 2024,
  code: 'EDIT',
  total: 42,
  counts: { AUTO: 8, EDIT: 7, LATE: 2, LOVE: 2 },
  days: 15,
  nights: 2,
  weak: true,
  ranking: ['EDIT', 'AUTO'],
};
const incident = {
  title: '定稿纪念日',
  kicker: '当晚的最后两版',
  times: [1435, 1439, 1444],
  body: ['你说再看一眼。', '我把文件又打开了。'],
  punch: ['看着看着，', '第二天到了。'],
};
const scene = {
  title: '修辞现场',
  turns: ['短一点。', '一句？', '加两句背景。'],
  punch: ['每删一个字，', '都要写两句理由。'],
};

test('rebuilds a privacy-safe model, ignoring raw records, private metadata and supplied ranking', () => {
  const secret = 'private-field-sentinel';
  const input = JSON.parse(
    JSON.stringify({
      stats: {
        ...stats,
        counts: { ...stats.counts, history: secret, constructor: secret },
        memories: [secret],
        ranking: [secret],
        coverage: { status: 'partial', localPath: secret },
      },
      messages: [secret],
      nightDays: 1,
      spice: 4,
      overview: { title: ['这一年，', '你又改了。'], history: secret },
      incident: { ...incident, notes: secret },
      receipt: { stamp: '已核对', customer: secret },
      scene: { ...scene, id: secret },
      award: '反复推敲奖',
      letter: ['谢谢你', '在我想偷懒时', '坚持说', '再看一眼。'],
      scope: ['仅基于可见记录。', '娱乐用。'],
      ['__proto__']: { code: secret },
    }),
  );
  const original = structuredClone(input);
  const o = normalize(input);
  assert.deepEqual(input, original);
  assert.equal(JSON.stringify(o).includes(secret), false);
  assert.equal(o.fragment, false);
  assert.equal(o.year, 2024);
  assert.equal(o.nightDays, 1);
  assert.equal(o.code, 'EDIT');
  assert.deepEqual(o.stats.ranking.slice(0, 4), ['AUTO', 'EDIT', 'LATE', 'LOVE']);
  assert.deepEqual(Object.keys(o.stats.counts), people.codes);
  assert.equal(o.stats.counts.IDEA, 0);
  assert.deepEqual(o.overview, { title: input.overview.title });
  assert.deepEqual(o.receipt, { stamp: input.receipt.stamp });
  assert.deepEqual(o.incident, incident);
  assert.deepEqual(o.scene, scene);
  assert.notEqual(o.letter, input.letter);
  assert.notEqual(o.incident.times, input.incident.times);
});

test('every profile has a printable two-line default and no statistics are fabricated', () => {
  for (const code of people.codes) {
    const o = normalize({ code, year: '2025', fragment: false });
    assert.deepEqual(o, {
      code,
      year: 2025,
      fragment: true,
      spice: 0,
      stats: null,
      punch: people.profile(code).quote.split('\n'),
    });
  }
});

test('empty or fallback aggregates force fragment mode, explicit type cannot replace evidence', () => {
  for (const raw of [
    null,
    {},
    { total: 0 },
    { total: 3, counts: {} },
    { ...stats, coverage: { status: 'fallback' } },
  ]) {
    const o = normalize({ code: 'PLUS', fragment: false, stats: raw });
    assert.equal(o.fragment, true);
    assert.equal(o.stats, null);
  }
  assert.throws(() => normalize({ code: 'AUTO', stats }), /冲突/);
  const o = normalize({ code: 'EDIT', stats });
  assert.equal(o.code, 'EDIT');
  assert.equal(o.stats.code, 'EDIT');
  assert.equal(normalize({ stats, fragment: true }).fragment, true);
  assert.equal(normalize({ stats: { code: 'LATE', total: 4, nights: 4 } }).stats.counts.LATE, 4);
});

test('invalid fields are rejected without leaking their contents', () => {
  for (const input of [
    null,
    [],
    {},
    { code: '__proto__' },
    { code: 'toString' },
    ...[
      { year: 999 },
      { year: '2024年' },
      { year: 2025 },
      { spice: 5 },
      { spice: -1 },
      { spice: '4' },
      { fragment: 'false' },
      { nightDays: 3 },
      { nightDays: -1 },
      { stats: { ...stats, total: 0.5 } },
      { stats: { ...stats, days: 43 } },
      { stats: { ...stats, nights: 1 } },
      { stats: { ...stats, counts: { AUTO: -2 } } },
      { stats: { ...stats, counts: { LOVE: 43 } } },
      { stats: { ...stats, weak: {} } },
      { stats: { ...stats, counts: [] } },
      { punch: ['缺下一行'] },
      { award: '  ' },
      { award: '字'.repeat(17) },
      { scope: ['一', '两\n三'] },
      { award: '\u0000' },
      { award: '\ud800' },
      { overview: { title: ['太'.repeat(15), '长'] } },
      { receipt: { stamp: '字'.repeat(9) } },
      { incident: {} },
      { scene: { ...scene, turns: ['一', '二'] } },
      { letter: Array(3).fill('字') },
      { letter: Array(7).fill('字') },
      { scope: ['一', '二', '三'] },
    ].map((overrides) => ({ stats, ...overrides })),
  ])
    assert.throws(() => normalize(input));
  for (const input of [{ code: 'private-field' }, { stats, punch: ['一', 'private-field\n'] }])
    assert.throws(
      () => normalize(input),
      (err) => !err.message.includes('private-field'),
    );
  assert.equal(normalize({ stats, award: '🐈'.repeat(16) }).award, '🐈'.repeat(16));
});

test('timeline accepts minutes across midnight, enforces order, range, cardinality and captions', () => {
  for (const times of [[0, 1440], [1439, 1440], Array.from({ length: 40 }, (_, i) => i)]) {
    assert.deepEqual(normalize({ stats, incident: { ...incident, times } }).incident.times, times);
  }
  for (const times of [
    null,
    [],
    [0],
    [10, 10],
    [1, 0],
    [0, 0.5],
    [0, '3'],
    [-1, 0],
    [0, 1441],
    [1440, 1441],
    Array.from({ length: 41 }, (_, i) => i),
  ]) {
    assert.throws(() => normalize({ stats, incident: { ...incident, times } }), /incident.times/);
  }
  const body = ['一', '二', '三'];
  assert.throws(() => normalize({ stats, incident: { ...incident, body } }), /incident.body/);
  const untimed = { ...incident, times: undefined, body };
  assert.deepEqual(normalize({ stats, incident: untimed }).incident.body, body);
});
