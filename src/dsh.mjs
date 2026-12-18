// DeepSeek Harness JSONL profiles only. 'entries' enforces the caller's
// directory and link policy. A cwd recorded in a header is never a read path.
import { join } from 'node:path';

const generation = /^session(?:\.v([1-9]\d*))?\.jsonl(\.zstd)?$/;

export function* sessions(base, entries) {
  const root = join(base, 'sessions');
  for (const group of entries(root)) {
    if (!group.isDirectory() || !(group.name === '_no-cwd' || /^--.+--$/.test(group.name)))
      continue;
    const project = join(root, group.name);
    for (const session of entries(project)) {
      if (!session.isDirectory()) continue;
      const dir = join(project, session.name);
      // Upgrades leave prior generations in place. Never sum those copies.
      let best = -1,
        name;
      for (const file of entries(dir)) {
        if (!file.isFile()) continue;
        const match = generation.exec(file.name);
        if (!match) continue;
        const version = Number(match[1] ?? 0);
        if (version > best || (version === best && match[2])) {
          best = version;
          name = file.name;
        }
      }
      if (name) yield join(dir, name);
    }
  }
}

const count = (n) => Number.isSafeInteger(n) && n >= 0;

// Transcode only direct human text to the shared LogReader row shape.
// The format catalog uses a numeric inherited prefix in v0–1, then a
// tagged boundary in v2–4. A plain end-seed marker means ordinary resume.
export function dshTranscript(coverage) {
  const rows = [];
  let header,
    bytes = 0,
    waitingForCut = false,
    stopped = false;

  function stop(reason) {
    coverage[reason] = (coverage[reason] ?? 0) + 1;
    rows.length = 0;
    stopped = true;
    return false;
  }

  function push(row) {
    if (stopped) return false;
    if (!header) {
      if (row?.type !== 'session') return stop('skippedErrors');
      if (row.origin === 'subagent' || row.delegationDepth > 0) return stop('skippedSubagents');
      if (
        !count(row.version) ||
        row.version > 4 ||
        typeof row.id !== 'string' ||
        !row.id.trim() ||
        row.id.length > 256 ||
        !count(row.delegationDepth ?? 0) ||
        (row.version < 2
          ? !count(row.seedLength ?? 0) || row.isSeeded !== undefined
          : typeof row.isSeeded !== 'boolean' || row.seedLength !== undefined)
      )
        return stop('skippedErrors');
      header = row;
      waitingForCut = row.version >= 2 && row.isSeeded;
      return true;
    }
    if (row.type === 'session') return stop('skippedErrors');
    if (header.isSeeded && row.type === 'session/end-seed' && row.data?.inherited === true) {
      // Fork-of-fork logs may contain multiple tagged cuts. Only the last
      // one separates this session's own messages from inherited history.
      rows.length = 0;
      bytes = 0;
      waitingForCut = false;
      return true;
    }
    if (waitingForCut || (row.surfaceOp !== undefined && row.surfaceOp !== 'append')) return true;
    const steering = header.version === 0 && row.type === 'steering/message';
    if (!steering && row.type !== 'user/message') return true;
    if (header.seedLength) {
      if (!count(row.seq)) return stop('skippedErrors');
      if (row.seq < header.seedLength) return true;
    }
    const data = steering ? (row.data?.message ?? row.data) : row.data;
    // Early v0 prompts can predate the role field. The producer marker
    // remains mandatory even then: injected context also has role "user".
    if (
      data?.source?.kind !== 'user' ||
      !Array.isArray(data.content) ||
      (data.role !== 'user' && !(header.version === 0 && data.role === undefined))
    )
      return true;
    const content = data.content
      .filter((block) => block?.type === 'text' && typeof block.text === 'string')
      .map((block) => block.text)
      .join('\n');
    if (!content.trim()) return true;
    bytes += Buffer.byteLength(content);
    if (bytes > 8 * 1024 * 1024 || rows.length >= 25000) return stop('skippedOversize');
    // DSH uses milliseconds even for early timestamps. Do not let generic
    // seconds detection reinterpret short numbers as recent years.
    const at =
      count(row.time) && row.time <= 8.64e15 ? new Date(row.time).toISOString() : 'invalid';
    rows.push({
      type: 'user',
      timestamp: row.time == null ? undefined : at,
      sessionId: header.id,
      message: { role: 'user', content },
    });
    return true;
  }

  function finish() {
    if (!stopped && (!header || waitingForCut)) stop('skippedErrors');
    const project = !stopped && typeof header.cwd === 'string' ? header.cwd : undefined;
    return { project, rows };
  }

  return { push, finish };
}
