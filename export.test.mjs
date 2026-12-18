// The Chrome checks are opt-in. Run HY_EXPORT_TEST=1 node --test export.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./export.mjs', import.meta.url));
const live = { skip: process.env.HY_EXPORT_TEST !== '1' };
const html = (body) =>
  '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="generator" content="Human Yearbook 0.3"></head><body>' +
  body +
  '</body></html>';
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'hy-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const input = join(root, '测 试#1.html'),
    output = join(root, '汇 总.png');
  const write = (s) => writeFileSync(input, s);
  const run = (args = [input, output], env = {}) =>
    spawnSync(process.execPath, [cli, ...args], {
      cwd: root,
      env: { ...process.env, ...env },
      timeout: 105000,
      encoding: 'utf8',
    });
  return { root, input, output, write, run };
}

test('requires two local file arguments and the exact generator marker before launching', (t) => {
  const { write, run, output } = fixture(t);
  assert.equal(run(['--help']).status, 0);
  assert.equal(run([]).status, 1);
  for (const source of ['<html>PRIVATE</html>', html('PRIVATE').replace('0.3', '0.8')]) {
    write(source);
    const r = run();
    assert.equal(r.status, 1);
    assert.match(r.stderr, /标识/);
    assert.doesNotMatch(r.stderr, /PRIVATE/);
    assert.equal(existsSync(output), false);
  }
});

test('missing browser leaves source and output untouched, existing output is never overwritten', (t) => {
  const { write, run, root, input, output } = fixture(t);
  const contents = html('PRIVATE_SOURCE');
  write(contents);
  const missing = { HY_CHROME_PATH: join(root, 'not-installed') };
  const result = run(undefined, missing);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /HY_CHROME_PATH/);
  assert.equal(existsSync(output), false);
  writeFileSync(output, 'ORIGINAL_PNG');
  const again = run(undefined, missing);
  assert.equal(again.status, 1);
  assert.match(again.stderr, /已存在/);
  assert.equal(readFileSync(output, 'utf8'), 'ORIGINAL_PNG');
  assert.equal(readFileSync(input, 'utf8'), contents);
});

test('local Chrome executes async hash mode and retains actual canvas dimensions', live, (t) => {
  const { write, run, input, output } = fixture(t);
  const contents = html(`<p>PRIVATE</p><script>
  if(location.hash==='#hy-export')setTimeout(()=>{
    const c=document.createElement('canvas');
    c.width=1080;c.height=8300;
    c.getContext('2d').fillRect(0,0,1080,8300);
    const p=document.createElement('pre');p.id='hy-out';p.textContent=c.toDataURL().split(',')[1];
    document.body.replaceChildren(p);
  },750);
  </script>`);
  write(contents);
  const r = run();
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /1080 × 8300/);
  assert.doesNotMatch(r.stdout + r.stderr, /PRIVATE/);
  const bytes = readFileSync(output);
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16), 1080);
  assert.equal(bytes.readUInt32BE(20), 8300);
  assert.equal(readFileSync(input, 'utf8'), contents);
});

test('failed renderer or invalid bytes cannot create a PNG', live, (t) => {
  const { write, run, output } = fixture(t);
  for (const body of ['<pre id="hy-out">ERROR</pre>', '<pre id="hy-out">YWJjZA==</pre>']) {
    write(html(body));
    const r = run();
    assert.equal(r.status, 1);
    assert.equal(existsSync(output), false);
  }
});
