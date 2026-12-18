import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { buildReport } from './report.mjs';
const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
function encoder() {
  const scope = { window: {} };
  runInNewContext(read('./motion/gif.js'), scope);
  return scope.window.HYgif;
}
test('GIF encoder writes a looping sequence, including still frames and long runs', () => {
  const gif = encoder().create(64, 56, 8),
    frame = new Uint8ClampedArray(64 * 56 * 4).fill(255);
  for (let i = 0; i < 20; i++) {
    frame[(i - (i % 2)) * 4] = 0;
    gif.add(frame);
  }
  const data = Buffer.from(gif.finish());
  assert.equal(data.subarray(0, 6).toString(), 'GIF89a');
  assert.equal(data.readUInt16LE(6), 64);
  assert.equal(data.readUInt16LE(8), 56);
  assert.ok(data.includes('NETSCAPE2.0'));
  assert.equal(data.at(-1), 59);
  assert.equal(data.toString('latin1').split('\x21\xf9\x04').length - 1, 20);
  assert.throws(() => gif.add(frame));
});
test('animation input rejects broken dimensions and invalid frame lengths', () => {
  const kit = encoder();
  for (const bad of [0, -2, 3.3, 65536, NaN]) assert.throws(() => kit.create(bad, 1, 8));
  assert.throws(() => kit.create(10, 10, 8).add(new Uint8Array(3)));
});
test('the role gallery is independent of personal copy and statistics', () => {
  const html = buildReport({ code: 'LATE', punch: ['PRIVATE_TITLE', 'PRIVATE_LINE'] });
  const script = html.split('<script>')[1].split('</script>')[0];
  assert.doesNotMatch(script, /PRIVATE_TITLE|PRIVATE_LINE|XMLHttpRequest|\bfetch\s*\(/);
  assert.match(script, /prefers-reduced-motion/);
  assert.match(html, /九型放映室/);
  assert.match(html, /data-reels/);
  assert.match(html, /data:image\/png;base64,/);
  assert.match(html, /Human Yearbook 0\.7/);
  assert.ok(html.length < 24 * 1024 * 1024);
  assert.doesNotThrow(() => new Function(script));
});
test(
  'CLI renders a complete eight-second character GIF in offline Chrome',
  { skip: process.env.HY_EXPORT_TEST !== '1' },
  (t) => {
    const dir = mkdtempSync(join(tmpdir(), 'hy-reel-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const source = join(dir, '夜班.html'),
      output = join(dir, '卡片.gif');
    const run = (name, args, input) =>
      spawnSync(process.execPath, [fileURLToPath(new URL('../' + name, import.meta.url)), ...args], {
        input,
        encoding: 'utf8',
        timeout: 95000,
      });
    const render = run('yearbook.mjs', ['--out', source], '{"code":"LATE","fragment":true}');
    assert.equal(render.status, 0, render.stderr);
    const r = run('export.mjs', [source, output]);
    assert.equal(r.status, 0, r.stderr);
    const data = readFileSync(output);
    assert.equal(data.readUInt16LE(6), 420);
    assert.equal(data.readUInt16LE(8), 530);
    assert.equal(data.toString('latin1').split('\x21\xf9\x04').length - 1, 100);
    assert.match(r.stdout, /GIF 420/);
    assert.equal(run('export.mjs', [source, output]).status, 1);
  },
);
