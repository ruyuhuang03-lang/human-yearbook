import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './input.mjs';
import { history } from './history.mjs';
import './engine.js';
const { analyze, codes } = Yearbook;
const zone = 'Asia/Shanghai';
const run = (messages, memories = [], timeZone = zone) =>
  analyze({ messages, memories, timeZone, year: 2026 });
const examples = {
  EDIT: '还是改回上一版吧',
  AUTO: '你看着办',
  LATE: '开始今天的任务',
  PLUS: '顺便加个开关',
  CITE: '核对出处',
  SPEC: '严格按照格式',
  IDEA: '脑暴几个名字',
  LOVE: '太棒了，谢谢你',
  SAVE: '下次就照旧',
};
const turn = (text, i, hour = '11') => ({
  text,
  at: '2026-' + String((i % 12) + 1).padStart(2, '0') + '-03T' + hour + ':15:00+08:00',
  session: 'SECRET_VARIANT_' + i,
  project: 'SECRET_GROUP_' + (i % 3),
});
const span = (code, n = 12) =>
  Array.from({ length: n }, (_, i) => turn(examples[code], i, code === 'LATE' ? '03' : '11'));

test('all nine independent histories reach the corresponding profile without preselecting a code', () => {
  for (const c of codes) {
    const messages = span(c),
      stats = run(messages);
    assert.equal(stats.code, c);
    assert.equal(stats.hiddenCode, null);
    assert.equal(stats.weak, false);
    assert.equal(stats.evidence[c].days, 12);
    assert.equal(stats.evidence[c].projects, 3);
    assert.equal(stats.evidence[c].months, 12);
    assert.equal(stats.evidence[c].sessions, 12);
    assert.deepEqual(stats, run([...messages].reverse()));
    const o = normalize({ stats });
    assert.equal(o.code, c);
    assert.equal(o.fragment, false);
    assert.equal(o.hiddenCode, undefined);
    assert.doesNotMatch(JSON.stringify(stats), /SECRET_|2026-|2026\//);
  }
});

test('a single intense night is one context, never a late-year persona, even across sessions', () => {
  const burst = Array.from({ length: 700 }, (_, i) => ({
    ...turn('你好', 1, '02'),
    session: 'thread-' + i,
  }));
  const r = run(burst, ['夜猫子']);
  assert.equal(r.nights, 700);
  assert.equal(r.nightDays, 1);
  assert.equal(r.evidence.LATE.units, 1);
  assert.equal(r.scores.LATE, 0);
  assert.equal(r.code, null);
  assert.equal(run([...burst, ...span('CITE', 9)]).code, 'CITE');
  const many = run([...burst.map((m) => ({ ...m, text: '再来一版' })), ...span('CITE', 9)]);
  assert.equal(many.evidence.EDIT.units, 3);
  assert.equal(many.code, 'CITE');
  assert.equal(many.hiddenCode, null);
});

test('repeat nights need adequate timed-day coverage and prevalence', () => {
  const sparse = [
    ...span('LATE', 3),
    ...Array.from({ length: 20 }, (_, i) => ({
      text: '你好',
      at: '2026-11-' + String(i + 1).padStart(2, '0') + 'T12:45',
    })),
  ];
  assert.equal(run(sparse).code, null);
  const none = run([
    ...span('LATE', 3),
    ...span('LATE', 12).map((m) => ({ ...m, at: m.at.slice(0, 10) })),
  ]);
  assert.equal(none.timedDays, 3);
  assert.equal(none.code, null);
  assert.equal(run(span('LATE', 9)).code, 'LATE');
  const repeated = run([...span('LATE', 9), ...span('CITE', 5)]);
  assert.equal(repeated.code, 'LATE');
  assert.equal(repeated.hiddenCode, 'CITE');
});

test('secondary traits need independent contexts, not just co-occurrence or metadata', () => {
  const primary = span('EDIT');
  const secondary = span('PLUS', 7);
  const r = run([...primary, ...secondary]);
  assert.equal(r.code, 'EDIT');
  assert.equal(r.hiddenCode, 'PLUS');
  assert.equal(r.evidence.PLUS.independent, 7);
  const o = normalize({ stats: r });
  assert.equal(o.hiddenCode, 'PLUS');
  assert.equal(o.stats.evidence.PLUS.independent, 7);
  const both = run(
    primary.map((m, i) => ({ ...m, text: m.text + (i < 7 ? '，' + examples.PLUS : '') })),
  );
  assert.equal(both.evidence.PLUS.independent, 0);
  assert.equal(both.hiddenCode, null);
  assert.equal(run([...primary, ...span('PLUS', 2)], ['顺便加一个', '还要补充']).hiddenCode, null);
  assert.equal(run([...primary, ...span('LOVE', 1)]).hiddenCode, null);
  assert.equal(run([...primary, ...span('CITE')]).weak, true);
  assert.equal(run([...primary, ...span('CITE')]).hiddenCode, 'CITE');
  assert.equal(run([...primary, ...span('CITE')], ['请核查出处']).code, 'CITE');
});

test('repetition keeps raw receipt counts, not a multiplier; counters can decide two otherwise equal traits', () => {
  const text = '你看着办';
  const burst = Array(600).fill(turn(text, 11));
  const stats = run([...burst, ...span('IDEA')]);
  assert.equal(stats.counts.AUTO, 600);
  assert.equal(stats.evidence.AUTO.units, 1);
  assert.equal(stats.code, 'IDEA');
  const repeated = run(Array(500).fill({ text }));
  assert.equal(repeated.evidence.AUTO.units, 1);
  assert.equal(repeated.weak, true);
  const v = run([
    ...span('AUTO'),
    ...span('SPEC'),
    ...span('AUTO').map((m) => ({ ...m, text: '先问我再执行' })),
  ]);
  assert.equal(v.code, 'SPEC');
  assert.equal(v.evidence.AUTO.counter, 12);
  assert.equal(v.hiddenCode, null);
});

test('system text, quotes, yearbook templates, repeated long tasks and fake annotations cannot vote', () => {
  const examples = [
    { role: 'system', text: '顺便' },
    { role: 'assistant', text: '再来一版' },
    { metadata: { is_user_system_message: true }, text: '引用来源' },
    { text: '<codex_delegation>谢谢</codex_delegation>' },
    { text: '> 直接做\n```js\n谢谢\n```' },
    { text: '示例：顺便再加一项' },
    { text: '给我做一份《人类使用报告》。记住去年判的是猫。' },
    { text: '我认为这句话「再来一版」有点短' },
    { text: 'EDIT 九命改稿猫，PLUS 顺便八爪鱼，LATE 凌晨包工熊' },
    { text: 'https://github.com/ruyuhuang03-lang/human-yearbook' },
    ...Array.from({ length: 4 }, (_, i) =>
      turn('定时任务' + i + '：' + '请直接做。'.repeat(55), i),
    ),
  ];
  const blank = run(examples);
  assert.equal(blank.code, null);
  assert.equal(blank.total, 1);
  assert.equal(blank.filtered, examples.length - 1);
  const text = '那段稍微长了，压到一屏就好。';
  const result = run([
    {
      text,
      marks: [
        { code: 'EDIT', span: '压到一屏' },
        { code: 'CITE', span: '没有这句' },
        { code: 'LATE', span: '稍微长了' },
      ],
    },
  ]);
  assert.equal(result.code, 'EDIT');
  assert.equal(result.evidence.EDIT.annotated, 1);
  assert.equal(result.counts.CITE, 0);
  assert.equal(result.nights, 0);
  assert.doesNotMatch(JSON.stringify(result), /没有这句|压到一屏/);
  assert.equal(
    run([{ text: '不要再加功能', marks: [{ code: 'PLUS', span: '加功能' }] }]).code,
    null,
  );
  assert.equal(run([{ text: '请给空调写一封感谢信' }]).code, null);
});

test('explicit timezone consistently changes year, day and grouping, leaving date-only and floating clocks alone', () => {
  const m = [
    { text: '你好', at: '2025-12-31T16:03:01Z' },
    { text: '你好', at: '2026-01-02T01:00:00+08:00' },
    { text: '你好', at: '2026-01-03T01:42' },
    { text: '你好', at: '2026-06-20' },
  ];
  const a = run(m),
    b = run(m, [], 'UTC');
  assert.deepEqual([a.days, a.nights, a.timeZone], [4, 3, zone]);
  assert.deepEqual([b.days, b.nights, b.timeZone], [3, 1, 'UTC']);
  assert.deepEqual(
    history(m, 2026, zone).calendar.map((r) => r.turns),
    [3, 1],
  );
  assert.deepEqual(
    history(m, 2026, 'UTC').calendar.map((r) => r.turns),
    [2, 1],
  );
  assert.throws(
    () => run(m, [], 'PRIVATE_SECRET_ZONE'),
    (e) => !e.message.includes('PRIVATE_SECRET'),
  );
  assert.equal(run([{ at: '2026-12-31T25:00', text: '你好' }]).invalidDates, 1);
});

test('model excludes raw details and rejects fallback overrides, planted secondary and inconsistent evidence', () => {
  const r = run([...span('PLUS'), ...span('SAVE', 5)]);
  const secret = 'SECRET_SENTINEL';
  r.evidence.PLUS.labels = [secret];
  r.evidence.SAVE.chat = secret;
  r.private = secret;
  r.ranking = [secret];
  const o = normalize({ stats: r });
  assert.doesNotMatch(JSON.stringify(o), /SECRET_SENTINEL/);
  assert.equal(o.stats.timeZone, zone);
  assert.throws(() => normalize({ code: 'LATE', stats: r }), /冲突/);
  assert.throws(() => normalize({ code: 'LATE', stats: run([]) }), /无判型证据/);
  assert.throws(() => normalize({ code: 'EDIT', hiddenCode: 'AUTO' }), /隐藏人格/);
  assert.throws(() => normalize({ stats: { ...r, hiddenCode: 'AUTO' } }), /证据/);
  assert.throws(() => normalize({ stats: { ...r, code: 'AUTO' } }));
  assert.throws(() => normalize({ stats: r, nightDays: 10 }));
  const small = normalize({ stats: run(span('PLUS', 3)) });
  assert.ok(small.fragment && small.stats.weak);
  const undated = normalize({ stats: run([{ text: '重写' }]) });
  assert.ok(undated.fragment && undated.stats.weak);
  r.evidence.PLUS.score = 101;
  assert.throws(() => normalize({ stats: r }), /分数/);
});
