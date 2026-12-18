'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
process.env.TZ = 'Asia/Shanghai';
require('./engine.js');
const { analyze, codes } = globalThis.Yearbook;
const run = (messages = [], memories = [], year = 2026) =>
  analyze({
    year,
    memories,
    messages: messages.map((m) => (typeof m === 'string' ? { text: m } : m)),
  });

test('nine codes, per-message counting, multilingual matching', () => {
  const inputs = {
    EDIT: ['再来一版。重写，改回第一版。', 'Please revise the draft.'],
    AUTO: ['你看着办，直接做，不用问我。', 'Just do it, you decide.'],
    LATE: [
      { text: '在吗', at: '2026-12-15T01:00' },
      { text: 'Hi', at: '2026-04-01T04:59:59+08:00' },
    ],
    PLUS: ['顺手给我加个设置页。', 'While you are at it, also add dark mode.'],
    CITE: ['请核实一下出处，给出链接。', 'Verify the sources.'],
    SPEC: ['请按以下格式输出，最多 300 字。', 'Follow the template and return only JSON.'],
    IDEA: ['帮我想几个方向，脑暴一下。', 'What if we brainstorm ideas?'],
    LOVE: ['太棒了，谢谢你！辛苦啦。', 'Thank you, great job.'],
    SAVE: ['请记住，以后都这么做。', 'Remember this next time.'],
  };
  for (const c of codes) {
    const r = run(inputs[c]);
    assert.equal(r.code, c, c);
    assert.equal(r.counts[c], 2);
    assert.equal(r.hits, 2);
    assert.equal(r.weak, true);
    assert.deepEqual(r.ranking.slice().sort(), [...codes].sort());
  }
  const multi = run(['谢谢谢谢，再来一版，顺便给我核查来源。']);
  assert.deepEqual(
    [multi.hits, multi.counts.LOVE, multi.counts.EDIT, multi.counts.PLUS, multi.counts.CITE],
    [1, 1, 1, 1, 1],
  );
});

test('calendar boundaries, unknown hours, excluded rows, sessions', () => {
  const r = run([
    { text: '1', at: '2025-12-31T16:00:00Z', session: 's1' },
    { text: '2', at: '2026-01-01T05:00:00+08:00', session: 's1' },
    { text: '3', at: '2026-12-31', session: 's2' },
    { text: '4', at: '2026-12-31T18:00:00Z' },
    { text: '5', at: '2026-02-29' },
    { text: '6', at: 'invalid' },
    { text: '7', at: '2026-09-32' },
    '无日期',
    null,
    ' ',
  ]);
  assert.deepEqual(r.months, [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
  assert.deepEqual(
    [r.total, r.undated, r.dated, r.timed, r.days, r.nights, r.sessions, r.sessioned],
    [4, 1, 3, 2, 2, 1, 2, 3],
  );
  assert.deepEqual([r.empty, r.invalidDates, r.excludedYears], [2, 3, 1]);
  assert.equal(run([{ text: '闰年', at: '2024-02-29' }], [], 2024).days, 1);
  assert.throws(() => run([], [], 0), RangeError);
});

test('no usable signal means no persona, even with matching memories', () => {
  for (const sample of [[], ['你好', '1+1 等于几？', '分析深夜工作的影响']]) {
    const r = run(sample, ['记住我的设置']);
    assert.equal(r.code, null);
    assert.equal(r.weak, true);
    assert.equal(r.memoryCode, 'SAVE');
    assert.equal(r.memoryRelation, 'uncertain');
  }
  assert.equal(run(['不要反复修改', '不要熬夜', '不需要查资料', '禁止发散']).code, null);
});

test('memories adjust close results but are capped, deduplicated and never substitute for behavior', () => {
  const days = (text) =>
    Array.from({ length: 6 }, (_, i) => ({
      text,
      at: '2026-0' + (i + 1) + '-01',
      session: 's' + i,
    }));
  const auto = days('直接做'),
    edit = days('再来一版');
  const r = run(
    [...auto, ...edit],
    ['你看着办', '  你看着办  ', 'You decide', 'YOU decide', '', '不用问我', '直接做'],
  );
  assert.equal(r.code, 'AUTO');
  assert.equal(r.memoryTotal, 4);
  assert.equal(r.memoryCounts.AUTO, 4);
  assert.equal(r.evidence.AUTO.memoryDelta, 15);
  assert.ok(Math.abs(r.scores.AUTO - run([...auto, ...edit]).scores.AUTO * 1.15) < 0.01);
  assert.equal(r.behaviorCode, null);
  assert.equal(r.memoryRelation, 'uncertain');
  const conflict = run([...auto, ...edit.slice(0, 3)], ['请先问我', '我确认后再操作', '经常改稿']);
  assert.equal(conflict.code, 'AUTO');
  assert.deepEqual(conflict.conflicts, ['AUTO']);
  assert.equal(conflict.memoryRelation, 'different');
  assert.equal(conflict.evidence.AUTO.memoryDelta, -10);
  assert.ok(
    Math.abs(conflict.scores.AUTO - run([...auto, ...edit.slice(0, 3)]).scores.AUTO * 0.9) < 0.01,
  );
  assert.equal(conflict.weak, false);
  assert.equal(run(auto, ['不用问我']).memoryRelation, 'match');
  assert.equal(run(edit).memoryRelation, 'none');
  assert.equal(run(['再来一版', '谢谢']).weak, true);
});

test('opposite preferences are distinguished from mere differences', () => {
  const prefs = [
    '偏好一次定稿',
    '凡事先问我',
    '不要熬夜',
    '不要加需求',
    '不用提供来源',
    '格式随意',
    '不要发散',
    '不用客套',
    '请不要记住我的偏好',
  ];
  const r = run([], prefs);
  for (const c of codes) assert.equal(r.memoryAvoidCounts[c], 1, c);
  assert.equal(r.memoryHits, 0);
  assert.deepEqual(r.conflicts, []);
});

test('summary is deterministic, does not include original text, dates or session identifiers', () => {
  const sample = Object.freeze({
    text: '谢谢 SAMPLE_ONLY',
    at: '2026-09-12',
    session: 'SESSION_ONLY',
  });
  const one = run([sample], ['MEMORY_ONLY']);
  assert.doesNotMatch(JSON.stringify(one), /SAMPLE_ONLY|SESSION_ONLY|MEMORY_ONLY|2026-09-12/);
  assert.deepEqual(one, run([sample], ['MEMORY_ONLY']));
  assert.deepEqual(one, JSON.parse(JSON.stringify(one)));
});

test('negative phrasing of automatic action does not invert the memory', () => {
  for (const text of ['不需要问我直接做', '不要问我，直接执行', '不用先问我', '无需确认']) {
    const r = run([text], [text]);
    assert.equal(r.code, 'AUTO');
    assert.equal(r.memoryAvoidCounts.AUTO, 0);
    assert.equal(r.memoryCounts.AUTO, 1);
  }
});

test('comic timing uses sorted adjacent turns in one session, returns no message body', () => {
  const msg = (text, minute, session = 'a') => ({
    text,
    session,
    at: '2026-01-05T11:' + minute + ':00Z',
  });
  const r = run([
    msg('再来一版', '08'),
    msg('最后一版', '03'),
    msg('改回第一版', '04', 'b'),
    msg('辛苦了', '09'),
    msg('再改一下', '11'),
  ]);
  assert.deepEqual([r.finalGap, r.praiseGap, r.returns], [300, 120, 1]);
  assert.equal(run([msg('最后一版', '03'), msg('改回第一版', '04', 'b')]).finalGap, null);
});

test('distinct nights count calendar days, without releasing the dates', () => {
  const a = run(
    ['2026-04-01T00:02', '2026-04-01T01:00', '2026-04-02T04:59', '2026-04-03T05:00'].map((at) => ({
      at,
      text: '开工',
    })),
  );
  assert.deepEqual([a.nights, a.nightDays, a.days], [3, 2, 3]);
  assert.doesNotMatch(JSON.stringify(a), /2026-04-/);
});
