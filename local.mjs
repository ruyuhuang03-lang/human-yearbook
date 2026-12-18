#!/usr/bin/env node
// Read only the requested host's local records. Project identities stay in memory.
import {
  closeSync,
  constants,
  fstatSync,
  lstatSync,
  openSync,
  opendirSync,
  readSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { chunks } from './src/chunks.mjs';
import { sessions as dshSessions, dshTranscript } from './src/dsh.mjs';
import { history } from './src/history.mjs';
import './src/importer.js';
import './src/engine.js';

const help = 'node local.mjs --client codex|claude|dsh --year YYYY [--timezone Area/City]';
class UserError extends Error {}
function options(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    const flag = argv[i],
      value = argv[i + 1];
    if (
      !['--client', '--year', '--timezone'].includes(flag) ||
      !value?.trim() ||
      value.startsWith('--') ||
      args[flag.slice(2)]
    )
      throw new UserError(help);
    args[flag.slice(2)] = value;
  }
  if (!['codex', 'claude', 'dsh'].includes(args.client) || !/^[1-9]\d{3}$/.test(args.year))
    throw new UserError(help);
  args.year = Number(args.year);
  if (args.timezone !== undefined) {
    try {
      args.timezone = Yearbook.canonicalZone(args.timezone);
    } catch {
      throw new UserError(help);
    }
  }
  return args;
}

const MiB = 1024 * 1024;
const limits = {
  files: 50000,
  entries: 200000,
  line: 4 * MiB,
  expanded: 2048 * MiB,
  userBytes: 8 * MiB,
  rows: 25000,
  memoryBytes: 4 * MiB,
  notes: 50000,
  turns: 500000,
  corpus: 96 * MiB,
};
class LimitError extends Error {}
const utf8 = new TextDecoder('utf-8', { fatal: true });
const key = (s) => createHash('sha256').update(s).digest('base64url');
const compressed = (file) => /\.(zst|zstd)$/i.test(file);
const logFile = (name) => /\.jsonl(?:\.zst[d]?)?$/i.test(name);
const id = (v) => (typeof v === 'string' && v.length <= 256 ? v : undefined);
const hidden = (row) => LogReader.isSynthetic(row) || LogReader.isSynthetic(row?.metadata);

function userText(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .map((part) => {
      if (typeof part === 'string') return part;
      return !hidden(part) &&
        ['input_text', 'text'].includes(part?.type) &&
        typeof part.text === 'string'
        ? part.text
        : '';
    })
    .filter(Boolean)
    .join('\n');
}

// Drop oversized rows at the newline without accumulating an entire transcript.
// A damaged header could have been a subagent marker. Never infer ownership in that case.
async function* records(fd, zipped, client, coverage) {
  let parts = [],
    bytes = 0,
    expanded = 0,
    first = true;
  function finish() {
    if (bytes > limits.line) {
      if (first) throw new LimitError();
      coverage.oversizeRows++;
      return;
    }
    if (!bytes) return;
    const buf = parts.length === 1 ? parts[0] : Buffer.concat(parts, bytes);
    // Avoid deserializing large images, tool responses, and model output.
    if (
      !first &&
      bytes > 8192 &&
      !buf.includes('"user"') &&
      !buf.includes('"user_message"') &&
      !buf.includes('"session_meta"') &&
      client !== 'dsh'
    )
      return;
    try {
      const text = utf8.decode(buf).trim();
      if (!text) return;
      const value = JSON.parse(text);
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
      first = false;
      return value;
    } catch {
      if (first || client === 'dsh') throw new Error();
      coverage.badRows++;
    }
  }
  for await (const chunk of chunks(fd, zipped)) {
    expanded += chunk.length;
    if (expanded > limits.expanded) throw new LimitError();
    let start = 0;
    while (start < chunk.length) {
      const end = chunk.indexOf(10, start);
      const segment = chunk.subarray(start, end < 0 ? chunk.length : end);
      bytes += segment.length;
      if (bytes > limits.line) parts = [];
      else if (segment.length) parts.push(segment);
      if (end < 0) break;
      const row = finish();
      if (row) yield row;
      parts = [];
      bytes = 0;
      start = end + 1;
    }
    // Some streaming decoders reuse the chunk buffer on the next read.
    if (parts.length) parts[parts.length - 1] = Buffer.from(parts.at(-1));
  }
  const row = finish();
  if (row) yield row;
}

async function transcript(fd, zipped, client, coverage) {
  const rows = [];
  let bytes = 0,
    project,
    hasHeader = false;
  const before = coverage.badRows;
  const dsh = client === 'dsh' && dshTranscript(coverage);
  function keep(item) {
    const line = JSON.stringify(item);
    bytes += Buffer.byteLength(line);
    if (bytes > limits.userBytes || rows.length >= limits.rows) throw new LimitError();
    rows.push(line);
  }
  for await (const row of records(fd, zipped, client, coverage)) {
    const { type, payload, message } = row;
    if (dsh) {
      if (dsh.push(row) === false) return;
      continue;
    }
    if (client === 'codex' && type === 'session_meta') {
      const source = payload?.source;
      if (
        source?.subagent != null ||
        source?.thread_spawn != null ||
        (typeof source === 'string' && /^subagent\b/i.test(source)) ||
        payload?.agent_role ||
        payload?.agent_nickname
      ) {
        coverage.skippedSubagents++;
        return;
      }
      hasHeader = true;
      project ??= payload?.cwd;
      keep({ type, payload: { id: id(payload?.id) } });
      continue;
    }
    if (hidden(row) || hidden(payload) || hidden(message)) continue;
    const timestamp =
      row.timestamp ??
      row.at ??
      row.created_at ??
      row.create_time ??
      payload?.timestamp ??
      message?.timestamp;
    if (client === 'codex') {
      if (type === 'event_msg' && payload?.type === 'user_message') {
        const text = LogReader.promptText(userText(payload.message));
        if (text) keep({ type, timestamp, payload: { type: 'user_message', message: text } });
      } else if (type === 'response_item' && payload?.role === 'user') {
        const text = LogReader.promptText(userText(payload.content));
        if (text) keep({ type, timestamp, payload: { role: 'user', content: text } });
      }
    } else if (type === 'user' && message?.role === 'user') {
      const content = LogReader.promptText(userText(message.content));
      if (content)
        keep({ type, timestamp, sessionId: id(row.sessionId), message: { role: 'user', content } });
    }
  }
  if (client === 'codex' && !hasHeader && coverage.badRows > before) throw new Error();
  if (dsh) {
    const done = dsh.finish();
    if (!done) return;
    project = done.project;
    done.rows.forEach(keep);
  }
  try {
    const { messages } = LogReader.parse(rows.join('\n'), { format: 'jsonl' });
    coverage.logs++;
    return { messages, project };
  } catch (error) {
    if (error.code !== 'NO_USER_MESSAGES') throw error;
    coverage.emptyLogs++;
  }
}

// Match copies across files, never collapse a genuine repeated turn within one file.
// Suppress recurring long templates, not different questions that share an introduction.
function corpus(coverage, year, timeZone) {
  const candidates = [],
    seen = new Map(),
    repeated = new Map();
  let totalBytes = 0;
  function add(batch, project) {
    const occurrences = new Map();
    const group = typeof project === 'string' && project.trim() ? key(project.trim()) : undefined;
    for (const msg of batch) {
      if (!msg.at) {
        coverage.undated++;
        continue;
      }
      if (/人类使用(?:报告|年报)|\$human-yearbook|\/human-yearbook/i.test(msg.text)) {
        coverage.excludedRequests++;
        continue;
      }
      const text = Yearbook.ownText(msg.text);
      if (!text) {
        coverage.excludedContext++;
        continue;
      }
      const date = Yearbook.parseDate(msg.at, timeZone);
      if (!date) {
        coverage.invalidDates++;
        continue;
      }
      if (date.year !== year) {
        coverage.excludedYears++;
        continue;
      }
      if (msg.session && msg.at !== 'invalid') {
        const moment =
          date.timed && /([Zz]|[+-]\d\d:?\d\d)$/.test(msg.at) ? Date.parse(msg.at) : msg.at;
        const hash = key(JSON.stringify([msg.session, moment, msg.text]));
        const count = (occurrences.get(hash) || 0) + 1;
        occurrences.set(hash, count);
        if (count <= (seen.get(hash) || 0)) {
          coverage.duplicateTurns++;
          continue;
        }
        seen.set(hash, count);
      }
      totalBytes += Buffer.byteLength(msg.text);
      if (totalBytes > limits.corpus || candidates.length >= limits.turns) {
        coverage.truncated = true;
        break;
      }
      const normalized = Yearbook.templateKey(text);
      const template = normalized ? key(normalized) : undefined;
      if (template) {
        if (!repeated.has(template)) repeated.set(template, { sessions: new Set(), count: 0 });
        const t = repeated.get(template);
        if (msg.session) t.sessions.add(msg.session);
        t.count++;
      }
      candidates.push({ ...msg, text, project: group, template });
    }
  }
  function finish() {
    return candidates.filter((msg) => {
      const template = repeated.get(msg.template);
      if (!template || (template.sessions.size < 3 && template.count < 5)) return true;
      coverage.excludedTemplates++;
      return false;
    });
  }
  return { add, finish };
}

async function localSources(client, coverage, year, timeZone) {
  const memories = [],
    inputs = corpus(coverage, year, timeZone);
  let memoryBytes = 0,
    entryCount = 0,
    fileCount = 0;
  const files = new Set();
  function folder(path) {
    try {
      const stat = lstatSync(path);
      if (stat.isSymbolicLink()) {
        coverage.skippedLinks++;
        return false;
      }
      if (!stat.isDirectory()) {
        coverage.skippedErrors++;
        return false;
      }
      return true;
    } catch (error) {
      if (error.code !== 'ENOENT') coverage.skippedErrors++;
      return false;
    }
  }
  function* entries(dir) {
    if (coverage.truncated || !folder(dir)) return;
    let handle;
    try {
      handle = opendirSync(dir);
      let entry;
      while (!coverage.truncated && (entry = handle.readSync())) {
        if (++entryCount > limits.entries) {
          coverage.truncated = true;
          break;
        }
        if (entry.isSymbolicLink()) {
          coverage.skippedLinks++;
          continue;
        }
        yield entry;
      }
    } catch {
      coverage.skippedErrors++;
    } finally {
      handle?.closeSync();
    }
  }
  async function read(path, { memory = false, archive = false, project } = {}) {
    if (coverage.truncated) return;
    let fd;
    try {
      const stat = lstatSync(path, { bigint: true });
      if (stat.isSymbolicLink()) {
        coverage.skippedLinks++;
        return;
      }
      if (!stat.isFile()) return;
      if (++fileCount > limits.files) {
        coverage.truncated = true;
        return;
      }
      const inode = stat.ino ? stat.dev + ':' + stat.ino : path;
      if (files.has(inode)) {
        coverage.skippedDuplicates++;
        return;
      }
      files.add(inode);
      fd = openSync(path, constants.O_RDONLY | (constants.O_NOFOLLOW || 0));
      if (!memory) {
        const zipped = compressed(path);
        if (zipped) coverage.compressedFiles++;
        if (archive) coverage.archiveFiles++;
        const result = await transcript(fd, zipped, client, coverage);
        if (result) inputs.add(result.messages, project ?? result.project);
        return;
      }
      const size = fstatSync(fd).size;
      if (size > limits.memoryBytes - memoryBytes) throw new LimitError();
      const chunk = Buffer.alloc(size);
      let offset = 0;
      while (offset < size) {
        const n = readSync(fd, chunk, offset, size - offset, null);
        if (!n) throw new Error();
        offset += n;
      }
      const notes = LogReader.readMemory(utf8.decode(chunk));
      if (memories.length + notes.length > limits.notes) throw new LimitError();
      for (const note of notes) memories.push(note);
      memoryBytes += size;
      coverage.memoryFiles++;
    } catch (error) {
      if (error instanceof LimitError) coverage.skippedOversize++;
      else if (error.code !== 'ENOENT' || !memory) coverage.skippedErrors++;
    } finally {
      if (fd != null) closeSync(fd);
    }
  }
  function* codexSessions(dir, depth = 0) {
    for (const entry of entries(dir)) {
      const path = join(dir, entry.name);
      if (
        entry.isDirectory() &&
        depth < 3 &&
        (depth === 0 ? /^\d{4}$/ : /^\d{1,2}$/).test(entry.name)
      )
        yield* codexSessions(path, depth + 1);
      else if (entry.isFile() && logFile(entry.name)) yield path;
    }
  }
  const baseFor = (env, name) =>
    process.env[env] ? resolve(process.env[env]) : join(homedir(), name);
  if (client === 'codex') {
    const base = baseFor('CODEX_HOME', '.codex');
    if (folder(base)) {
      const memory = join(base, 'memories');
      if (folder(memory)) {
        await read(join(memory, 'MEMORY.md'), { memory: true });
        await read(join(memory, 'memory_summary.md'), { memory: true });
      }
      for (const file of codexSessions(join(base, 'sessions'))) await read(file);
      for (const file of codexSessions(join(base, 'archived_sessions')))
        await read(file, { archive: true });
    }
  } else if (client === 'claude') {
    const base = baseFor('CLAUDE_CONFIG_DIR', '.claude');
    const projects = join(base, 'projects');
    if (folder(base))
      for (const project of entries(projects)) {
        if (!project.isDirectory()) continue;
        const dir = join(projects, project.name);
        const memory = join(dir, 'memory');
        for (const note of entries(memory)) {
          if (note.isFile() && /^(?:MEMORY|(?:feedback|user|project)[_-].+)\.md$/i.test(note.name))
            await read(join(memory, note.name), { memory: true });
        }
        for (const entry of entries(dir)) {
          if (entry.isFile() && logFile(entry.name) && !/^agent-/i.test(entry.name))
            await read(join(dir, entry.name), { project: project.name });
        }
      }
  } else {
    const dir = join(process.cwd(), '.dsh');
    if (folder(dir)) {
      const memory = join(dir, 'memory');
      for (const entry of entries(memory)) {
        if (entry.isFile() && /\.md$/i.test(entry.name))
          await read(join(memory, entry.name), { memory: true });
      }
    }
    const base = baseFor('DSH_HOME', '.dsh');
    if (folder(base)) for (const file of dshSessions(base, entries)) await read(file);
  }
  return { messages: inputs.finish(), memories };
}

async function analyze(client, year, timeZone) {
  const coverage = {
    client,
    scope: 'current_client_local',
    logs: 0,
    memoryFiles: 0,
    compressedFiles: 0,
    archiveFiles: 0,
    emptyLogs: 0,
    undated: 0,
    invalidDates: 0,
    excludedYears: 0,
    skippedSubagents: 0,
    skippedErrors: 0,
    skippedOversize: 0,
    oversizeRows: 0,
    badRows: 0,
    skippedLinks: 0,
    skippedDuplicates: 0,
    duplicateTurns: 0,
    truncated: false,
    excludedRequests: 0,
    excludedContext: 0,
    excludedTemplates: 0,
  };
  const { messages, memories } = await localSources(client, coverage, year, timeZone);
  const report = Yearbook.analyze({ year, messages, memories, timeZone });
  report.excludedYears = coverage.excludedYears;
  report.invalidDates = coverage.invalidDates;
  const projects = history(messages, year, timeZone);
  const partial =
    coverage.skippedErrors ||
    coverage.skippedOversize ||
    coverage.oversizeRows ||
    coverage.badRows ||
    coverage.skippedLinks ||
    coverage.undated ||
    coverage.truncated ||
    report.invalidDates;
  coverage.status = !report.code ? 'fallback' : partial ? 'partial' : 'ok';
  coverage.reason = !report.total
    ? memories.length
      ? 'memory_only'
      : 'no_dated_messages'
    : !report.code
      ? 'no_signal'
      : null;
  if (!report.code) coverage.next = 'use_visible_conversation';
  return { ...report, projects, coverage };
}

async function run(argv) {
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(help);
    return;
  }
  const { client, year, timezone } = options(argv);
  console.log(JSON.stringify(await analyze(client, year, timezone)));
}
run(process.argv.slice(2)).catch((error) => {
  console.error(
    error instanceof UserError ? error.message : '本地分析未完成，请仅根据当前可见对话生成简版。',
  );
  process.exitCode = 1;
});
