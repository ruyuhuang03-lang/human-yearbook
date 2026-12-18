// Construct a fresh print model. Never spread raw data into the report or echo it in errors.
import people from './characters.js';
import { topics } from './history.mjs';

const { codes, profile } = people;

function record(value, key) {
  if (value === null || typeof value !== 'object' || Array.isArray(value))
    throw new TypeError(key + ' 需要 JSON 对象');
  return value;
}

function integer(value, key, min = 0, max = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < min || value > max)
    throw new RangeError(key + ' 需要 ' + min + ' 至 ' + max + ' 的整数');
  return value;
}

function flag(value, key, fallback) {
  if (value === undefined) return fallback;
  if (typeof value !== 'boolean') throw new TypeError(key + ' 需要布尔值');
  return value;
}

function yearOf(value) {
  if (typeof value === 'string' && /^[1-9]\d{3}$/.test(value)) value = Number(value);
  return integer(value, 'year', 1000, 9999);
}

function line(value, key, width) {
  if (
    typeof value !== 'string' ||
    /[\p{Cc}\p{Cs}\u2028\u2029\ufffe\uffff]/u.test(value) ||
    !value.trim() ||
    Array.from(value.trim()).length > width
  )
    throw new TypeError(key + ' 需要 1 至 ' + width + ' 个字的单行文案');
  return value.trim();
}

function rows(value, key, width, min = 2, max = min) {
  if (!Array.isArray(value) || value.length < min || value.length > max)
    throw new TypeError(key + ' 需要 ' + (min === max ? min : min + ' 至 ' + max) + ' 行文案');
  return Array.from(value, (v, i) => line(v, key + '[' + i + ']', width));
}

function statistics(raw, code) {
  if (!raw || raw.coverage?.status === 'fallback' || raw.total === undefined) return null;
  const total = integer(raw.total, 'stats.total');
  if (!total) return null;
  const source = record(raw.counts ?? {}, 'stats.counts');
  const counts = {};
  for (const c of codes) {
    const fallback = c === 'LATE' ? (raw.nights ?? 0) : 0;
    counts[c] = integer(
      source[c] === undefined ? fallback : source[c],
      'stats.counts.' + c,
      0,
      total,
    );
  }
  const days = integer(
    raw.days === undefined ? 0 : raw.days,
    'stats.days',
    0,
    Math.min(total, 366),
  );
  const nights = integer(
    raw.nights === undefined ? counts.LATE : raw.nights,
    'stats.nights',
    0,
    total,
  );
  if (nights !== counts.LATE) throw new RangeError('stats.nights 和 stats.counts.LATE 应一致');
  // The receipt ranks raw counts. The engine's ranking includes memory weights.
  const ranking = [...codes].sort((a, b) => counts[b] - counts[a]);
  if (!counts[ranking[0]]) return null;
  const weak = flag(raw.weak, 'stats.weak', total < 8 || counts[code] < 3);
  const out = { total, code, counts, days, nights, ranking, weak };
  if (raw.coverage?.status === 'partial') out.partial = true;
  if (raw.sessions !== undefined) out.sessions = integer(raw.sessions, 'stats.sessions', 0, total);
  if (raw.months !== undefined) {
    if (!Array.isArray(raw.months) || raw.months.length !== 12)
      throw new TypeError('stats.months 需要 12 个月');
    const months = Array.from(raw.months, (v) => integer(v, 'stats.months', 0, total));
    if (months.reduce((a, b) => a + b, 0) !== total)
      throw new RangeError('月份之和需等于 stats.total');
    const calendar = raw.projects?.calendar;
    out.months = months.map((turns, i) => {
      const data =
        Array.isArray(calendar) && calendar.find((v) => v?.month === i + 1 && v.turns === turns);
      return { turns, topics: terms(data, turns) };
    });
  }
  if (raw.projects?.count && Array.isArray(raw.projects.highlights)) {
    const projects = raw.projects;
    const count = integer(projects.count, 'projects.count', 1, total);
    const returning = integer(projects.returning, 'projects.returning', 0, count);
    const multiDays = integer(projects.multiDays, 'projects.multiDays', 0, days);
    const busiestDay = integer(projects.busiestDay, 'projects.busiestDay', 1, count);
    const highlights = projects.highlights.slice(0, 8).map((v) => {
      const turns = integer(v?.turns, 'project.turns', 1, total);
      const active = integer(v.days, 'project.days', 1, Math.min(turns, days));
      if (!Array.isArray(v.months) || !v.months.length || v.months.length > Math.min(12, active))
        throw new TypeError('工作区的活跃月份有误');
      const months = Array.from(v.months, (m, i) =>
        integer(m, 'project.months', i ? v.months[i - 1] + 1 : 1, 12),
      );
      if (out.months && months.some((m) => !out.months[m - 1].turns))
        throw new RangeError('工作区月份与总数不符');
      return { turns, days: active, months, topics: terms(v, turns) };
    });
    if (highlights.length > count || highlights.reduce((s, v) => s + v.turns, 0) > total)
      throw new RangeError('工作区统计超出总数');
    out.projects = { count, returning, multiDays, busiestDay, highlights };
  }
  return out;
}

function terms(v, turns) {
  if (!Array.isArray(v?.mentions)) return [];
  return v.mentions
    .filter(
      (m) =>
        typeof m?.topic === 'string' &&
        Object.hasOwn(topics, m.topic) &&
        Number.isSafeInteger(m.count) &&
        m.count >= 2 &&
        m.count <= turns,
    )
    .slice(0, 3)
    .map((m) => topics[m.topic][0]);
}

function minuteMarks(value) {
  if (!Array.isArray(value) || value.length < 2 || value.length > 40)
    throw new TypeError('incident.times 需要 2 至 40 个时间点');
  // Minutes from the first day's midnight. Add 1440 after crossing midnight.
  const first = integer(value[0], 'incident.times[0]', 0, 1439);
  return Array.from(value, (v, i) =>
    integer(v, 'incident.times[' + i + ']', i ? value[i - 1] + 1 : 0, first + 1440),
  );
}

function incident(value) {
  const raw = record(value, 'incident');
  const out = {
    title: line(raw.title, 'incident.title', 16),
    kicker: line(raw.kicker, 'incident.kicker', 26),
    body: rows(raw.body, 'incident.body', 22, 2, raw.times === undefined ? 3 : 2),
    punch: rows(raw.punch, 'incident.punch', 16),
  };
  if (raw.times !== undefined) out.times = minuteMarks(raw.times);
  return out;
}

function scene(value) {
  const raw = record(value, 'scene');
  return {
    title: line(raw.title, 'scene.title', 16),
    turns: rows(raw.turns, 'scene.turns', 22, 3),
    punch: rows(raw.punch, 'scene.punch', 16),
  };
}

export function normalize(input) {
  record(input, '年报输入');
  const raw = input.stats == null ? null : record(input.stats, 'stats');
  const code = input.code ?? raw?.code;
  if (!codes.includes(code)) throw new TypeError('code 需要有效类型 ' + codes.join(' / '));
  const stats = statistics(raw, code);
  const year = yearOf(input.year ?? raw?.year ?? new Date().getFullYear());
  if (stats && raw.year !== undefined && year !== yearOf(raw.year))
    throw new RangeError('year 和 stats.year 应一致');
  const out = {
    code,
    year,
    fragment: flag(input.fragment, 'fragment', false) || !stats,
    spice: integer(input.spice === undefined ? 0 : input.spice, 'spice', 0, 4),
    punch: rows(
      input.punch === undefined ? profile(code).quote.split('\n') : input.punch,
      'punch',
      16,
    ),
    stats,
  };
  const nightDays = input.nightDays ?? (code === 'LATE' ? raw?.nightDays : undefined);
  if (stats && nightDays !== undefined)
    out.nightDays = integer(nightDays, 'nightDays', 0, Math.min(stats.days, stats.nights));
  if (input.overview !== undefined) {
    const v = record(input.overview, 'overview');
    out.overview = {};
    if (v.title !== undefined) out.overview.title = rows(v.title, 'overview.title', 14);
    if (v.close !== undefined) out.overview.close = rows(v.close, 'overview.close', 22);
  }
  if (input.season !== undefined) out.season = rows(input.season, 'season', 20);
  if (input.monthNotes !== undefined) {
    out.monthNotes = {};
    for (const [m, note] of Object.entries(record(input.monthNotes, 'monthNotes'))) {
      if (!/^(?:[1-9]|1[0-2])$/.test(m) || !stats?.months?.[Number(m) - 1]?.turns)
        throw new RangeError('monthNotes 只能填写有发言的月份');
      out.monthNotes[m] = rows(note, 'monthNotes', 20);
    }
  }
  if (input.projectStories !== undefined) {
    const n = stats?.projects?.highlights.length || 0;
    const requested = input.projectStories;
    if (!Array.isArray(requested) || requested.length < 1 || requested.length > Math.min(n, 3))
      throw new RangeError('projectStories 需要选择 1 到 3 个有记录的工作区');
    const used = new Set();
    out.projectStories = requested.map((v) => {
      const index = integer(v?.index, 'projectStories.index', 0, n - 1);
      if (used.has(index)) throw new RangeError('请勿重复选择同一工作区');
      used.add(index);
      return {
        index,
        title: line(v.title, 'projectStories.title', 13),
        line: line(v.line, 'projectStories.line', 23),
      };
    });
  }
  if (input.incident !== undefined) out.incident = incident(input.incident);
  if (input.receipt !== undefined) {
    const v = record(input.receipt, 'receipt');
    out.receipt = {};
    for (const [k, width] of Object.entries({ title: 16, stamp: 8, note: 25, last: 19 })) {
      if (v[k] !== undefined) out.receipt[k] = line(v[k], 'receipt.' + k, width);
    }
  }
  if (input.scene !== undefined) out.scene = scene(input.scene);
  if (input.letter !== undefined) out.letter = rows(input.letter, 'letter', 23, 4, 6);
  if (input.award !== undefined) out.award = line(input.award, 'award', 16);
  if (input.scope !== undefined) out.scope = rows(input.scope, 'scope', 30);
  return out;
}
