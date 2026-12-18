import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import people from './characters.js';
import { normalize } from './input.mjs';
import { buildReport } from './report.mjs';
import { history } from './history.mjs';
import { chapters, invite, partnerCards } from './story.mjs';
import './engine.js';
const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url)));
const demo = read('../examples/demo.json');

test('public example is consistent with the fictional messages, including the five-minute gap', () => {
  process.env.TZ = 'Asia/Shanghai';
  const s = Yearbook.analyze({ year: demo.year, ...read('sample.json') });
  for (const k of ['counts', 'total', 'days', 'nights', 'months', 'sessions'])
    assert.deepEqual(s[k], demo.stats[k]);
  const { calendar, ...groups } = history(read('sample.json').messages, demo.year);
  assert.deepEqual(groups, demo.stats.projects);
  assert.equal(calendar.length, 12);
  assert.equal(s.finalGap, 300);
  assert.equal(s.code, demo.code);
  assert.equal(s.returns, 8);
  assert.equal(s.memoryRelation, 'different');
});
test('every cover can produce fragments, nine pairing cards and an animated nine-role invitation', () => {
  for (const c of people.codes) {
    const o = normalize({ year: 2026, code: c });
    const pages = chapters(o);
    assert.deepEqual(
      pages.map((p) => p.title),
      ['年度封面', '搭子图鉴', '给你的信', '邀请朋友'],
    );
    assert.ok(pages.every((p) => p.offset % 2 === 0 && p.h % 2 === 0));
    assert.ok(pages[0].s.includes(people.profile(c).name));
    assert.match(pages[0].s, /对话片段/);
    assert.ok(pages.at(-1).s.includes('立马开测'));
    const ending = pages.at(-1).s;
    assert.ok(ending.includes(invite.repo));
    assert.deepEqual(
      [...ending.matchAll(/data-reels="([A-Z]+)"/g)].map((m) => m[1]),
      people.codes,
    );
    assert.equal((ending.match(/class="cast-frame"/g) || []).length, 9);
    assert.doesNotMatch(ending, /扫码|二维码|别上传/);
    const pairs = partnerCards(c);
    assert.equal(pairs.match(/<template id="duo-/g).length, 9);
    assert.doesNotMatch(pairs, /扫码|二维码|invite\.svg/);
    assert.equal(pairs.split(invite.repo).length - 1, 9);
    for (const partner of people.codes) {
      assert.ok(pairs.includes('duo-' + partner));
      for (const line of people.duo(c, partner).split('\n')) assert.ok(pairs.includes(line));
    }
  }
  assert.equal(invite.repo, 'https://github.com/ruyuhuang03-lang/human-yearbook');
  assert.equal(invite.text, [...invite.lines, invite.repo].join('\n'));
  assert.doesNotMatch(invite.lines.join(''), /https?:|www\.|[?&]id=/i);
  assert.match(invite.text, /SKILL\.md[^]*人类使用报告/);
  assert.match(invite.text, /对话和记忆[^]*哪一型/);
  assert.doesNotMatch(invite.text, /上传|扫码|二维码/);
  assert.ok(readFileSync(new URL('../README.md', import.meta.url), 'utf8').includes(invite.text));
});
test('only approved fields enter the offline document and visible strings are escaped', () => {
  const hidden = 'USER_RECORD_NOT_FOR_EXPORT';
  const html = buildReport({
    ...demo,
    code: 'LATE',
    punch: ['</text><script>', '<&$>'],
    notes: hidden,
    stats: { ...demo.stats, messages: [hidden], coverage: { path: hidden } },
  });
  assert.ok(!html.includes(hidden));
  assert.match(html, /&lt;\/text&gt;&lt;script&gt;/);
  assert.equal(html.match(/<script>/g).length, 1);
  assert.equal(html.match(/class="section"/g).length, 10);
  assert.equal(html.match(/class="month-pick"/g).length, 12);
  assert.equal(html.match(/class="folder"/g).length, 3);
  assert.match(html, />10  \/  轮到你了</);
  assert.doesNotMatch(html, />010  \/  /);
  assert.ok(html.includes('id="night"'));
  assert.ok(html.includes('font/woff2;base64,'));
  assert.ok(html.includes("default-src 'none'"));
  assert.ok(html.includes(invite.text));
  assert.ok(html.includes('castPreview') && html.includes('window.HYlineup'));
  assert.ok(!html.includes('扫码') && !html.includes('二维码'));
  assert.deepEqual(
    [...html.matchAll(/(?:src|href)="(https?:[^"]+)"/gi)].map((m) => m[1]),
    [invite.repo],
  );
  assert.ok(html.includes('id="replay"') && html.includes('重看一遍'));
  assert.ok(html.includes('window.HYscore') && html.includes('window.HYsound'));
  assert.ok(!/\b(?:NaN|undefined)\b/.test(html.match(/<svg[^>]+id="art".*?<\/main>/s)[0]));
});
test('CLI refuses to overwrite a personal file or echo malformed content', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'hy-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, '片段.html');
  const run = (input) =>
    spawnSync(
      process.execPath,
      [fileURLToPath(new URL('../yearbook.mjs', import.meta.url)), '--out', file],
      { input, encoding: 'utf8' },
    );
  const broken = run('USER_PRIVATE');
  assert.notEqual(broken.status, 0);
  assert.doesNotMatch(broken.stderr, /USER_PRIVATE/);
  assert.equal(run('{"code":"IDEA"}').status, 0);
  const result = run('{"code":"LATE"}');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /已存在/);
  const html = readFileSync(file, 'utf8');
  assert.match(html, /脑洞繁殖兔 · 片段版/);
  assert.doesNotMatch(html, /id="night"|年度对账单/);
});
test(
  'export of a full report fits the 1080px canvas including all nine invitation portraits',
  { skip: process.env.HY_EXPORT_TEST !== '1' },
  (t) => {
    const dir = mkdtempSync(join(tmpdir(), 'hy-integration-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const file = join(dir, '年报.html'),
      png = join(dir, '年报.png');
    const cli = (name, args, input) =>
      spawnSync(
        process.execPath,
        [fileURLToPath(new URL('../' + name, import.meta.url)), ...args],
        {
          input,
          encoding: 'utf8',
          timeout: 100000,
        },
      );
    let result = cli('yearbook.mjs', ['--out', file], JSON.stringify(demo));
    assert.equal(result.status, 0, result.stderr);
    result = cli('export.mjs', [file, png]);
    assert.equal(result.status, 0, result.stderr);
    const bytes = readFileSync(png);
    assert.equal(bytes.readUInt32BE(16), 1080);
    const h = chapters(normalize(demo)).reduce((n, p) => n + p.h, 0);
    assert.equal(bytes.readUInt32BE(20), h * 1.5);
  },
);

test('month and project scenes allow only whitelisted aggregate data and explicitly written copy', () => {
  const variant = structuredClone(demo);
  const secret = 'PRIVATE_FIELD_DO_NOT_EXPORT';
  const p = variant.stats.projects;
  p.highlights[0].path = secret;
  p.highlights[0].mentions = [
    { topic: secret, count: 2 },
    { topic: '__proto__', count: 2 },
  ];
  p.calendar = [
    {
      month: 1,
      turns: 3,
      mentions: [
        { topic: secret, count: 2 },
        { topic: 'games', count: 2 },
      ],
    },
  ];
  const html = buildReport(variant);
  assert.ok(!html.includes(secret));
  assert.match(html, /游戏玩法/);
  assert.match(html, /橘猫安排了监督岗/);
  assert.doesNotMatch(html.split('<script>')[1], /橘猫安排了监督岗/);
  variant.stats.months[11] = 0;
  assert.throws(() => normalize(variant), /stats.total/);
  assert.throws(
    () => normalize({ ...demo, projectStories: [demo.projectStories[0], demo.projectStories[0]] }),
    /重复/,
  );
  assert.throws(() => normalize({ ...demo, monthNotes: { 13: ['错误', '月份'] } }), /月份/);
  const old = normalize({
    code: 'LATE',
    stats: { total: 6, nights: 3, months: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6] },
  });
  assert.ok(!chapters(old).some((v) => v.title === '月份放映机'));
  const fragment = normalize({ ...demo, fragment: true });
  assert.ok(!chapters(fragment).some((v) => ['月份放映机', '项目连载'].includes(v.title)));
});
