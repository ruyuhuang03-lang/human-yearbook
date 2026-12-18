// All client data is fictional. Child processes receive isolated homes and working directories.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = dirname(fileURLToPath(import.meta.url));
function fixture(t, lite = false) {
  const dir = mkdtempSync(join(project, '.local-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = (name) => join(dir, name);
  const cwd = path('workspace'),
    home = path('home');
  mkdirSync(cwd);
  mkdirSync(home);
  const scripts = lite ? path('skill') : project;
  if (lite) {
    mkdirSync(join(scripts, 'src'), { recursive: true });
    for (const name of [
      'local.mjs',
      'src/importer.js',
      'src/engine.js',
      'src/chunks.mjs',
      'src/dsh.mjs',
      'src/history.mjs',
      'vendor/fzstd/index.mjs',
    ]) {
      mkdirSync(dirname(join(scripts, name)), { recursive: true });
      copyFileSync(join(project, name), join(scripts, name));
    }
  }
  const env = { HOME: home, USERPROFILE: home, TZ: 'Asia/Shanghai' };
  if (process.platform === 'win32') env.SystemRoot = process.env.SystemRoot;
  const write = (name, rows) => {
    const output = path(name);
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(
      output,
      Array.isArray(rows) ? rows.map((row) => JSON.stringify(row)).join('\n') : rows,
    );
  };
  const run = (...args) =>
    spawnSync(process.execPath, [join(scripts, 'local.mjs'), ...args], {
      cwd,
      env,
      encoding: 'utf8',
      timeout: 30000,
    });
  const report = (client, ...args) => {
    const result = run('--client', client, '--year', '2026', ...args);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    assert.doesNotMatch(result.stdout, /PRIVATE_|\.jsonl|\.md|workspace|[\\/]home[\\/]/);
    return JSON.parse(result.stdout);
  };
  return { path, write, run, report, env };
}
const now = '2026-06-02T13:05:00+08:00';
const meta = (source) => ({ type: 'session_meta', payload: { id: 'PRIVATE_ID', source } });
const event = (message, timestamp = now) => ({
  timestamp,
  type: 'event_msg',
  payload: { type: 'user_message', message },
});
const item = (text) => ({
  timestamp: now,
  type: 'response_item',
  payload: { role: 'user', content: [{ type: 'input_text', text }] },
});
const claude = (content) => ({
  type: 'user',
  timestamp: now,
  sessionId: 'PRIVATE_C',
  message: { role: 'user', content },
});

test('portable adapter runs with the packaged modules and no node_modules', (t) => {
  const { write, report, run, path } = fixture(t, true);
  write('home/.codex/sessions/main.jsonl', [meta('cli'), event('谢谢 PRIVATE_')]);
  assert.equal(report('codex').code, 'LOVE');
  assert.equal(existsSync(path('workspace/report.html')), false);
});

test('Codex reads only its active root and filters agent logs, duplicates, generated context and undated prompts', (t) => {
  const { write, report, path, env } = fixture(t);
  env.CODEX_HOME = path('alt');
  const dir = 'alt/sessions/2026/06/02/';
  write(dir + 'rollout-one.jsonl', [
    meta('cli'),
    item('# AGENTS.md instructions for PRIVATE_\n<INSTRUCTIONS>感谢</INSTRUCTIONS>'),
    item('<environment_context>谢谢</environment_context>'),
    item('重写 PRIVATE_A'),
    event('重写 PRIVATE_A'),
    event('谢谢', '2025-02-01T00:00:00Z'),
    event('谢谢', null),
    event('谢谢', 'invalid'),
    { type: 'event_msg', payload: { type: 'agent_message', message: '谢谢' } },
  ]);
  write(dir + 'rollout-subagent.jsonl', [
    meta({ subagent: { thread_spawn: { depth: 1 } } }),
    event('谢谢'),
  ]);
  write(dir + 'rollout-empty.jsonl', [meta('cli')]);
  write(dir + 'rollout-broken.jsonl', JSON.stringify(event('谢谢')) + '\nPRIVATE_BAD');
  write('alt/memories/MEMORY.md', '# 偏好\n- 最好一次定稿 PRIVATE_PREF');
  write('alt/memories/other.md', '直接做');
  write('home/.codex/sessions/rollout-other.jsonl', [event('谢谢')]);
  write('home/.claude/projects/app/main.jsonl', [claude('谢谢')]);
  write('workspace/.dsh/memory/preferences.md', '直接做');
  const result = report('codex');
  assert.equal(result.code, 'EDIT');
  assert.equal(result.total, 1);
  assert.equal(result.sessions, 1);
  assert.equal(result.excludedYears, 1);
  assert.equal(result.undated, 0);
  assert.equal(result.invalidDates, 1);
  assert.equal(result.memoryTotal, 1);
  assert.equal(result.memoryAvoidCounts.EDIT, 1);
  assert.equal(result.coverage.client, 'codex');
  assert.equal(result.coverage.status, 'partial');
  assert.equal(result.coverage.logs, 1);
  assert.equal(result.coverage.emptyLogs, 1);
  assert.equal(result.coverage.skippedSubagents, 1);
  assert.equal(result.coverage.skippedErrors, 1);
  assert.equal(result.coverage.undated, 1);
  assert.equal(existsSync(path('workspace/report.html')), false);
});

test('Claude reads main sessions and each project memory index without traversing subagents or other clients', (t) => {
  const { write, report, path } = fixture(t);
  const root = 'home/.claude/projects/';
  write(root + 'a/dialog.jsonl', [
    claude('谢谢 PRIVATE_NOTE'),
    claude([{ type: 'tool_result', content: '重写' }]),
    { ...claude('重写'), isSidechain: true },
    { ...claude('重写'), isMeta: true },
    { ...claude('重写'), type: 'assistant' },
    claude('<command-name>/help</command-name>'),
  ]);
  write(root + 'a/dialog/subagents/agent-foo.jsonl', [claude('重写')]);
  write(root + 'a/agent-old.jsonl', [claude('重写')]);
  write(root + 'a/memory/MEMORY.md', '直接做 PRIVATE_A');
  write(root + 'b/memory/MEMORY.md', '喜欢表格 PRIVATE_B');
  write(root + 'b/memory/other.md', '直接做 PRIVATE_C');
  write('home/.codex/sessions/rollout.jsonl', [event('重写')]);
  const result = report('claude');
  assert.equal(result.total, 1);
  assert.equal(result.code, 'LOVE');
  assert.equal(result.memoryTotal, 2);
  assert.equal(result.coverage.status, 'ok');
  assert.equal(result.coverage.memoryFiles, 2);
  assert.equal(existsSync(path('workspace/report.html')), false);
});

test('DSH only reads current project memory, declines to invent history, and never writes a fallback HTML', (t) => {
  const { write, report, path } = fixture(t);
  write('workspace/.dsh/memory/one.md', '直接做 PRIVATE_DSH');
  write('workspace/.dsh/memory/a/nested.md', '重写');
  write('workspace/.dsh/memory/other.txt', '重写');
  write('workspace/.dsh/unknown.jsonl', [event('重写')]);
  write('home/.dsh/memory/one.md', '重写');
  write('home/.codex/sessions/main.jsonl', [event('重写')]);
  const result = report('dsh');
  assert.equal(result.total, 0);
  assert.equal(result.memoryTotal, 1);
  assert.equal(result.code, null);
  assert.equal(result.coverage.status, 'fallback');
  assert.equal(result.coverage.reason, 'memory_only');
  assert.equal(result.coverage.next, 'use_visible_conversation');
  assert.equal(existsSync(path('workspace/report.html')), false);
});

test('skip links and huge records without dropping valid neighboring turns', (t) => {
  const { write, report, path } = fixture(t);
  write('home/.codex/sessions/main.jsonl', [
    meta('cli'),
    event('重写'),
    { type: 'response_item', payload: { role: 'assistant', content: 'x'.repeat(5 * 1024 * 1024) } },
    event('再来一版'),
  ]);
  if (process.platform !== 'win32') {
    write('outside.jsonl', [event('谢谢')]);
    symlinkSync(path('outside.jsonl'), path('home/.codex/sessions/link.jsonl'));
  }
  const result = report('codex');
  assert.equal(result.total, 2);
  assert.equal(result.coverage.oversizeRows, 1);
  assert.equal(result.coverage.status, 'partial');
  if (process.platform !== 'win32') assert.equal(result.coverage.skippedLinks, 1);
});

test('no source, undated-only, or no signal returns structured fallback and never creates a report', (t) => {
  const { write, report, path } = fixture(t);
  assert.equal(report('codex').coverage.reason, 'no_dated_messages');
  write('home/.codex/sessions/test.jsonl', [event('谢谢', null)]);
  const undated = report('codex');
  assert.equal(undated.total, 0);
  assert.equal(undated.coverage.undated, 1);
  write('home/.codex/sessions/test.jsonl', [event('你好')]);
  const result = report('codex');
  assert.equal(result.code, null);
  assert.equal(result.coverage.reason, 'no_signal');
  assert.equal(existsSync(path('workspace/report.html')), false);
});

test('single client is required, paths cannot be overridden with flags and existing output is preserved', (t) => {
  const { write, run, path } = fixture(t);
  assert.equal(run('--year', '2026').status, 1);
  assert.equal(run('--client', 'claude', '--client', 'codex', '--year', '2026').status, 1);
  assert.equal(run('--client', 'codex', '--year', '2026', '--log', 'PRIVATE').status, 1);
  write('home/.codex/sessions/test.jsonl', [event('谢谢 PRIVATE_PROMPT')]);
  write('workspace/report.html', 'UNCHANGED');
  const result = run('--year', '2026', '--client', 'codex', '--out', 'report.html');
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /--client/);
  assert.doesNotMatch(result.stderr, /PRIVATE/);
  assert.equal(readFileSync(path('workspace/report.html'), 'utf8'), 'UNCHANGED');
});

test('the yearbook prompt does not determine its own result', (t) => {
  const { write, report } = fixture(t);
  write('home/.codex/sessions/test.jsonl', [
    meta('cli'),
    event('给我写人类使用报告，记住，改回，直接做。'),
    event('根据可见聊天和记忆写人类使用年报，选一型吐槽。'),
    event('你设计外形和分类。'),
  ]);
  const r = report('codex');
  assert.equal(r.total, 1);
  assert.equal(r.coverage.excludedRequests, 2);
  assert.equal(r.code, 'AUTO');
});

// A raw-block Zstandard frame. Runs even on a Node 20 installation without native codecs.
function frame(row) {
  const block = Buffer.from(JSON.stringify(row) + '\n');
  assert.ok(block.length < 65536);
  const start = Buffer.from('28b52ffda000000000000000', 'hex');
  start.writeUInt32LE(block.length, 5);
  start.writeUIntLE(block.length * 8 + 1, 9, 3);
  return Buffer.concat([start, block]);
}
const header = (id, cwd) => ({ type: 'session_meta', payload: { id, source: 'cli', cwd } });
test('old compressed log, archive, and live copies across more than 50 sessions retain exact months', (t) => {
  const { write, report } = fixture(t, true);
  const home = 'home/.codex/';
  const first = header('PRIVATE_OLD', 'PRIVATE_A');
  const prompt = event('重写小游戏 PRIVATE_', '2026-01-15T14:15:00+08:00');
  const rows = [first, prompt, prompt, event('检查游戏关卡 PRIVATE_', '2026-03-03T01:02:00+08:00')];
  write(home + 'sessions/2025/12/31/main.jsonl.zst', Buffer.concat(rows.map(frame)));
  write(home + 'archived_sessions/copy.jsonl', rows.slice(0, 3));
  write(
    home + 'archived_sessions/2026/02/another.jsonl.zst',
    Buffer.concat([frame(header('PRIVATE_X', 'PRIVATE_B')), frame(event('谢谢', '2026-02-02'))]),
  );
  for (let i = 0; i < 65; i++)
    write(home + 'sessions/2026/10/05/new' + i + '.jsonl', [
      header('PRIVATE_' + i, 'PRIVATE_' + (i % 2 === 0 ? 'A' : 'B')),
      event('继续', '2026-10-05'),
    ]);
  write(home + 'memories/memory_summary.md', '偏好一次定稿 PRIVATE_');
  const result = report('codex');
  assert.deepEqual(result.months, [2, 1, 1, 0, 0, 0, 0, 0, 0, 65, 0, 0]);
  assert.equal(result.sessions, 67);
  assert.equal(result.coverage.compressedFiles, 2);
  assert.equal(result.coverage.duplicateTurns, 2);
  assert.equal(result.coverage.archiveFiles, 2);
  assert.equal(result.coverage.status, 'ok');
  assert.equal(result.projects.count, 2);
  assert.equal(result.projects.returning, 2);
  assert.equal(result.projects.multiDays, 1);
  assert.equal(result.projects.busiestDay, 2);
  assert.equal(result.projects.highlights[0].mentions[0].topic, 'games');
  assert.equal(result.memoryAvoidCounts.EDIT, 1);
});
test('damaged archives and malformed inner rows disclose gaps, keep other history', (t) => {
  const { write, report } = fixture(t);
  write('home/.codex/sessions/a.jsonl.zst', Buffer.from('PRIVATE_BAD'));
  write(
    'home/.codex/sessions/b.jsonl',
    [meta('cli'), event('核查')].map(JSON.stringify).join('\n') +
      '\n{broken\n' +
      JSON.stringify(event('谢谢')),
  );
  const r = report('codex');
  assert.equal(r.coverage.status, 'partial');
  assert.equal(r.coverage.skippedErrors, 1);
  assert.equal(r.coverage.badRows, 1);
  assert.equal(r.total, 2);
});
test('repeated task descriptions and machine text cannot outvote personal requests', (t) => {
  const { write, report } = fixture(t);
  const repeat = '重写一下，每日定时任务：' + '重新调整。'.repeat(55);
  for (let i = 0; i < 3; i++)
    write('home/.codex/sessions/' + i + '.jsonl', [
      header('PRIVATE_' + i, 'PRIVATE_H'),
      event(repeat + i),
    ]);
  write('home/.codex/sessions/r.jsonl', [
    meta('vscode'),
    ...Array.from({ length: 7 }, (_, i) => event('PRIVATE_abc' + repeat + i)),
    item('<heartbeat>重写</heartbeat>'),
    event('<external_codex_apps_open_page>谢谢</external_codex_apps_open_page>'),
    { ...item('重写'), metadata: { is_user_system_message: true } },
    item('# Files mentioned by the user:\nPRIVATE_\n## My request:\n再加一个游戏关卡'),
    event('继续'),
    event('继续'),
  ]);
  const r = report('codex');
  assert.equal(r.coverage.excludedTemplates, 10);
  assert.equal(r.total, 3);
  assert.equal(r.code, 'PLUS');
});
test('Claude respects a custom profile, session IDs, typed memory files and local year boundaries', (t) => {
  const { write, report, env, path } = fixture(t);
  env.CLAUDE_CONFIG_DIR = path('alternate');
  const base = 'alternate/projects/';
  write(base + 'PRIVATE_X/memory/feedback_example.md', '喜欢表格 PRIVATE_');
  write(base + 'PRIVATE_X/memory/user_preferences.md', '喜欢表格 PRIVATE_');
  write(base + 'PRIVATE_X/a.jsonl', [
    { ...claude('谢谢'), timestamp: '2025-12-31T16:00:00.000Z' },
    { ...claude('继续'), sessionId: 'PRIVATE_2' },
    { ...claude('改回'), timestamp: '2026-12-31T16:00:00.000Z' },
    { ...claude('重写'), isMeta: true },
    claude([{ type: 'text', text: '重写', metadata: { is_hidden: true } }]),
  ]);
  write(base + 'PRIVATE_Y/b.jsonl', [{ ...claude('继续'), sessionId: 'PRIVATE_3' }]);
  write('home/.claude/projects/other/old.jsonl', [claude('再来一版')]);
  const r = report('claude');
  assert.equal(r.total, 3);
  assert.equal(r.sessions, 3);
  assert.equal(r.excludedYears, 1);
  assert.equal(r.counts.EDIT, 0);
  assert.equal(r.projects.count, 2);
  assert.equal(r.coverage.memoryFiles, 2);
  assert.equal(r.memoryTotal, 1);
});
test('DSH reads independent project groups, newest log only, and concatenated compressed frames', (t) => {
  const { write, report, env, path } = fixture(t);
  env.DSH_HOME = path('alternate');
  const home = 'alternate/sessions/';
  for (const x of ['one', 'two']) {
    const dir = home + '--' + x + '--/id/';
    const meta = {
      type: 'session',
      id: 'PRIVATE_' + x,
      version: 4,
      isSeeded: false,
      delegationDepth: 0,
      cwd: 'PRIVATE_' + x,
    };
    const row = {
      type: 'user/message',
      surfaceOp: 'append',
      time: Date.UTC(2026, 1, 2, 10),
      data: {
        role: 'user',
        source: { kind: 'user' },
        content: [{ type: 'text', text: '谢谢 PRIVATE_' }],
      },
    };
    write(dir + 'session.jsonl', [meta, row, row]);
    write(dir + 'session.v4.jsonl.zstd', Buffer.concat([frame(meta), frame(row)]));
  }
  const result = report('dsh');
  assert.equal(result.coverage.status, 'ok');
  assert.equal(result.total, 2);
  assert.equal(result.sessions, 2);
  assert.equal(result.projects.count, 2);
  assert.equal(result.projects.tracked, 2);
  assert.equal(result.code, 'LOVE');
});

test('year, distinct final requests and zone spelling survive corpus cleanup', (t) => {
  const { write, report } = fixture(t);
  const shared = '请结合我给的方案' + '逐条检查。'.repeat(42);
  for (let i = 0; i < 6; i++)
    write('home/.codex/sessions/' + i + '.jsonl', [
      header('PRIVATE_' + i, 'PRIVATE_PROJECT'),
      event(shared, '2025-12-30'),
      event(shared + ['苹果', '梨', '香蕉', '樱桃', '西瓜', '桔子'][i], now),
    ]);
  write('home/.codex/archived_sessions/copy.jsonl', [
    header('PRIVATE_0', 'PRIVATE_PROJECT'),
    event(shared + '苹果', '2026-06-02T05:05:00Z'),
  ]);
  const r = report('codex');
  assert.equal(r.total, 6);
  assert.equal(r.excludedYears, 6);
  assert.equal(r.coverage.duplicateTurns, 1);
  assert.equal(r.coverage.excludedTemplates, 0);
});

test('timezone override covers year filters, project calendar and late-day gate, excluding quote and template noise', (t) => {
  const { write, report, run } = fixture(t, true);
  const rows = [
    header('PRIVATE_TIME', 'PRIVATE_PROJECT'),
    event('继续', '2025-12-31T16:35:00Z'),
    event('继续', '2026-01-01T16:35:00Z'),
    event('> 谢谢'),
    event('```\n再来一版\n```'),
    event('EDIT 九命改稿猫，PLUS 顺便八爪鱼'),
    event('<codex_delegation>直接做</codex_delegation>'),
  ];
  write('home/.codex/sessions/year.jsonl', rows);
  const utc = report('codex', '--timezone', 'UTC');
  const local = report('codex', '--timezone', 'Asia/Shanghai');
  assert.equal(utc.total, 1);
  assert.equal(utc.code, null);
  assert.equal(local.total, 2);
  assert.equal(local.code, 'LATE');
  assert.equal(local.weak, true);
  assert.equal(local.coverage.excludedContext, 3);
  assert.equal(local.projects.calendar[0].turns, 2);
  assert.equal(utc.projects.calendar[0].turns, 1);
  const error = run('--client', 'codex', '--year', '2026', '--timezone', 'PRIVATE_FAILURE');
  assert.equal(error.status, 1);
  assert.doesNotMatch(error.stderr, /PRIVATE_FAILURE/);
});
