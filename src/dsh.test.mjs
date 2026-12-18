import test from 'node:test';
import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';
import { dshTranscript, sessions } from './dsh.mjs';
import './importer.js';

// An in-memory tree models the Dirents supplied by local.mjs.
test('DSH selects one canonical generation per session, across cwd groups only', () => {
  const base = resolve('FAKE_DSH_HOME');
  const root = join(base, 'sessions');
  const dir = (name) => ({ name, isDirectory: () => true, isFile: () => false });
  const file = (name) => ({ name, isDirectory: () => false, isFile: () => true });
  const project = join(root, '--work--');
  const other = join(root, '_no-cwd');
  const tree = new Map([
    [root, [dir('--work--'), dir('_no-cwd'), dir('artifacts'), file('session.jsonl')]],
    [project, [dir('one'), dir('two'), file('session.jsonl')]],
    [
      join(project, 'one'),
      [
        file('session.v3.jsonl'),
        file('session.jsonl'),
        file('session.v2.jsonl.zstd'),
        file('session.v04.jsonl'),
        dir('session.v4.jsonl'),
        file('session.v4.jsonl.tmp'),
      ],
    ],
    [join(project, 'two'), [file('session.jsonl.zstd'), file('session.v0.jsonl')]],
    [other, [dir('three')]],
    [join(other, 'three'), [file('session.v10.jsonl.zstd'), file('session.v9.jsonl')]],
  ]);
  const entries = (path) => {
    assert.ok(tree.has(path));
    return tree.get(path);
  };
  assert.deepEqual(
    [...sessions(base, entries)],
    [
      join(project, 'one', 'session.v3.jsonl'),
      join(project, 'two', 'session.jsonl.zstd'),
      join(other, 'three', 'session.v10.jsonl.zstd'),
    ],
  );
});

const header = {
  type: 'session',
  version: 4,
  id: 'fake-id',
  cwd: '/invented',
  isSeeded: false,
  delegationDepth: 0,
  createdAt: Date.UTC(2026, 0, 1),
};
const text = (value) => ({ type: 'text', text: value });
const prompt = (seq, value = '重写', kind = 'user') => ({
  type: 'user/message',
  seq,
  time: Date.UTC(2026, 5, 2, 11, seq),
  surfaceOp: 'append',
  data: { role: 'user', source: { kind }, content: [text(value)] },
});
const cut = { type: 'session/end-seed', data: { inherited: true } };

function read(...rows) {
  const coverage = {};
  const input = dshTranscript(coverage);
  for (const row of rows) if (!input.push(row)) break;
  return { ...input.finish(), coverage };
}

test('DSH only forwards human text and absolute event times to LogReader', () => {
  const user = prompt(1);
  user.data.content.push({ type: 'file', text: 'ignore' }, text('谢谢'));
  const { rows, project, coverage } = read(
    header,
    user,
    prompt(2, 'ignore', 'plugin'),
    prompt(3, 'ignore', 'goal'),
    { ...prompt(4), type: 'tool/result' },
    { ...prompt(5), type: 'assistant/message' },
    { ...prompt(6), surfaceOp: { op: 'replace' } },
    { ...prompt(7), data: { role: 'user', content: [text('ignore')] } },
  );
  assert.deepEqual(coverage, {});
  assert.equal(project, '/invented');
  const jsonl = rows.map((row) => JSON.stringify(row)).join('\n');
  assert.deepEqual(LogReader.parse(jsonl, { format: 'jsonl' }).messages, [
    { at: '2026-06-02T11:01:00.000Z', session: 'fake-id', text: '重写\n谢谢' },
  ]);
});

test('DSH drops inherited prefixes, not ordinary resume history or side-chat input', () => {
  const side = { ...header, isSeeded: true, origin: 'side', parentSession: 'other' };
  const result = read(
    side,
    prompt(0),
    cut,
    prompt(2),
    cut,
    prompt(4, '核对'),
    { type: 'session/end-seed', data: {} },
    prompt(6, '改回'),
  );
  assert.deepEqual(
    result.rows.map((row) => row.message.content),
    ['核对', '改回'],
  );
  assert.deepEqual(read(side, prompt(0)).coverage, { skippedErrors: 1 });
  const old = { type: 'session', id: 'v0', version: 0, seedLength: 2 };
  const steer = { ...prompt(3, '想想'), type: 'steering/message' };
  const legacy = read(old, prompt(1), prompt(2, '重来'), {
    ...steer,
    data: { message: steer.data },
  });
  assert.deepEqual(
    legacy.rows.map((row) => row.message.content),
    ['重来', '想想'],
  );
});

test('DSH rejects malformed headers, unsupported versions and delegated work', () => {
  for (const first of [prompt(0), { ...header, version: 5 }, { ...header, id: '' }]) {
    assert.deepEqual(read(first, prompt(1)).coverage, { skippedErrors: 1 });
  }
  for (const extra of [{ origin: 'subagent' }, { delegationDepth: 1 }]) {
    const result = read({ ...header, ...extra }, prompt(0));
    assert.deepEqual(result.coverage, { skippedSubagents: 1 });
    assert.equal(result.rows.length, 0);
  }
});

test('DSH drops the whole file if UTF-8 bytes or eligible row count exceeds its budget', () => {
  for (const [copies, value] of [
    [8, '字'.repeat(350000)],
    [25001, 'a'],
  ]) {
    const input = prompt(1, value);
    const result = read(header, ...Array(copies).fill(input));
    assert.deepEqual(result.coverage, { skippedOversize: 1 });
    assert.equal(result.rows.length, 0);
  }
});
