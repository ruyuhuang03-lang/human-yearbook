import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { order, storyFor, fiction } from '../examples/fiction.mjs';
import { indexPage } from '../examples/showcase.mjs';
import { normalize } from './input.mjs';
import { chapters, invite } from './story.mjs';
import { editions } from './editions.mjs';
import { buildReport } from './report.mjs';

test('nine portable editions start from behavior and keep public scenes separate from personal records', () => {
  const tracks = new Set(),
    orders = new Set(),
    art = new Set(),
    mus = readFileSync(new URL('motion/score.js', import.meta.url), 'utf8');
  let pairs = 0;
  for (const id of order) {
    const sample = fiction(id),
      input = storyFor(id);
    assert.equal(input.code, undefined);
    assert.equal(input.hiddenCode, undefined);
    const o = normalize(input),
      pages = chapters(o);
    assert.equal(o.code, id);
    assert.equal(o.fragment, false);
    assert.equal(
      Yearbook.analyze({
        messages: sample.messages.toReversed(),
        memories: sample.memories,
        year: o.year,
        timeZone: 'Asia/Shanghai',
      }).code,
      id,
    );
    assert.ok(pages[0].s.includes(editions[id].title));
    assert.ok(pages.at(-2).s.includes('#finale'));
    assert.ok(pages.at(-1).s.includes(invite.repo));
    assert.ok(pages.every((p) => p.offset % 2 === 0 && p.h % 2 === 0));
    const testPage = pages.find((p) => p.title === '月份放映机');
    assert.equal(
      (testPage.s.match(/class="month-pick"/g) || []).length,
      input.stats.months.filter(Boolean).length,
    );
    assert.equal(
      (testPage.s.match(/data-ink=/g) || []).length,
      input.stats.months.filter(Boolean).length,
    );
    assert.equal(pages.filter((p) => p.title === '隐藏人格').length, o.hiddenCode ? 1 : 0);
    if (o.hiddenCode) pairs++;
    assert.ok(pages.some((p) => p.title === '搭子图鉴'));
    const { group, row, track } = editions[id];
    art.add(group + '-' + row);
    orders.add(pages.map((p) => p.title).join('/'));
    const sheet = readFileSync(new URL('../assets/finale-' + group + '.png', import.meta.url));
    assert.equal(sheet.readUInt32BE(16), 1024);
    assert.equal(sheet.readUInt32BE(20), 1536);
    const ctx = { window: { HYowner: id } };
    runInNewContext(mus, ctx);
    assert.equal(ctx.window.HYscore.title, track);
    tracks.add(track);
    input.stats.note = 'DO_NOT_RENDER';
    const html = buildReport(input);
    assert.match(html, /Human Yearbook 2\.0/);
    assert.ok(html.includes(invite.text));
    assert.equal(html.includes('"hidden":"' + o.hiddenCode + '"'), !!o.hiddenCode);
    assert.doesNotMatch(html, /DO_NOT_RENDER|\/FICTION\/|<script src=|<iframe|二维码|别上传/);
    assert.ok(Buffer.byteLength(html) < 24 * 1024 * 1024);
    assert.equal([...html.matchAll(/(?:src|href)="(https?:[^"]+)"/g)].length, 1);
  }
  assert.equal(tracks.size, 9);
  assert.equal(orders.size, 9);
  assert.equal(art.size, 9);
  assert(pairs > 0 && pairs < 9);
});
test('story selection, embedded copy, fragment behavior and gallery are scoped', () => {
  const t = storyFor('LATE');
  delete t.incident;
  delete t.scene;
  delete t.projectStories;
  delete t.stats.projects;
  const list = chapters(normalize(t)).map((p) => p.title);
  assert.ok(!list.includes('名场面') && !list.includes('项目连载'));
  assert.throws(() => normalize({ ...t, code: 'PLUS' }));
  assert.throws(() => normalize({ ...t, hiddenCode: 'CITE' }));
  const small = Yearbook.analyze({
    year: 2026,
    messages: [{ at: '2026-12-08T10:00', text: '帮我重写这个标题' }],
  });
  assert.equal(normalize({ stats: small }).fragment, true);
  const doc = indexPage();
  assert.equal((doc.match(/data-id=/g) || []).length, 9);
  assert.ok(doc.includes("querySelector('iframe')?.remove()"));
});
