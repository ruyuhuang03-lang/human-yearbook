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

// The renderer consumes aggregate evidence only. Recompute the winner and
// secondary gate here, ignoring caller-supplied rankings, labels and free text.
function evidenceModel(raw, out) {
  const { total, days, nights, sessions, counts } = out;
  out.method = 'evidence-v2';
  out.timeZone = Yearbook.canonicalZone(line(raw.timeZone, 'stats.timeZone', 95));
  out.timedDays = integer(raw.timedDays, 'stats.timedDays', 0, days);
  out.nightDays = integer(raw.nightDays, 'stats.nightDays', 0, Math.min(out.timedDays, nights));
  const population = (source, active) => {
    const p = record(source, '统计范围');
    if (p.days !== active) throw new RangeError('统计范围与活跃天数不符');
    return {
      days: active,
      months: integer(p.months, '活跃月份', 0, Math.min(active, 12)),
      sessions: integer(p.sessions, '会话数', 0, sessions ?? total),
      projects: integer(p.projects, '项目组数', 0, total),
      units: integer(p.units, '上下文数', active, total),
    };
  };
  const all = population(raw.population, days),
    clock = population(raw.timedPopulation, out.timedDays);
  if (
    Object.keys(clock).some((k) => clock[k] > all[k]) ||
    all.months !== out.months?.filter((m) => m.turns > 0).length ||
    all.sessions !== sessions
  )
    throw new RangeError('活跃范围与月度或会话统计不符');
  out.population = all;
  out.timedPopulation = clock;
  const inputs = record(raw.evidence, 'stats.evidence');
  out.evidence = {};
  for (const c of codes) {
    const v = record(inputs[c], 'stats.evidence.' + c);
    const scope = c === 'LATE' ? clock : all;
    const e = {};
    for (const k of ['units', 'days', 'months', 'sessions', 'projects'])
      e[k] = integer(v[k], 'evidence.' + k, 0, Math.min(scope[k], counts[c]));
    if (
      e.days > e.units ||
      e.months > e.days ||
      (c === 'LATE' && (e.days !== out.nightDays || e.units !== e.days))
    )
      throw new RangeError('特征的日期、月份或单位数有误');
    e.counter = integer(v.counter, '反向线索', 0, all.units);
    e.independent = integer(v.independent, '独立线索', 0, e.units);
    e.annotated = integer(v.annotated, '标注条数', 0, counts[c]);
    e.memoryDelta = integer(v.memoryDelta, '记忆修正', -15, 15);
    if (e.memoryDelta % 5 !== 0) throw new RangeError('记忆修正以 5 为单位');
    e.score = Yearbook.scoreFor(c, e, scope, days);
    if (e.score !== v.score) throw new RangeError('特征分数与统计范围不符');
    out.evidence[c] = e;
  }
  const result = Yearbook.pick(out.evidence, total);
  if (result.code !== out.code || result.hiddenCode !== (raw.hiddenCode ?? null))
    throw new RangeError('人格代码与统计证据不符，请原样使用聚合结果');
  out.weak = out.weak || result.weak;
  if (result.hiddenCode) out.hiddenCode = result.hiddenCode;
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
    const undated =
      raw.method === 'evidence-v2' ? integer(raw.undated, 'stats.undated', 0, total) : 0;
    if (months.reduce((a, b) => a + b, 0) + undated !== total)
      throw new RangeError('月份和无日期发言之和需等于 stats.total');
    const calendar = raw.projects?.calendar;
    out.months = months.map((turns, i) => {
      const data =
        Array.isArray(calendar) && calendar.find((v) => v?.month === i + 1 && v.turns === turns);
      return { turns, topics: terms(data, turns) };
    });
  }
  if (raw.method === 'evidence-v2') evidenceModel(raw, out);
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
  if (raw?.code === null) throw new RangeError('无判型证据，请用可核实的对话片段或待认领短卡');
  const code = raw?.coverage?.status === 'fallback' ? input.code : (raw?.code ?? input.code);
  if (!codes.includes(code)) throw new TypeError('code 需要有效类型 ' + codes.join(' / '));
  const stats = statistics(raw, code);
  if (stats && input.code !== undefined && code !== input.code)
    throw new RangeError('code 与 stats.code 冲突，请沿用统计结果');
  if (stats && !stats.counts[code]) throw new RangeError('主人格需要对应行为线索');
  if (raw?.method === 'evidence-v2' && (!stats || !raw.code))
    throw new RangeError('请传入有效统计结果');
  if (
    (input.hiddenCode != null && input.hiddenCode !== stats?.hiddenCode) ||
    (raw?.hiddenCode != null && raw.hiddenCode !== stats?.hiddenCode)
  )
    throw new RangeError('隐藏人格需要独立证据');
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
  if (stats?.method === 'evidence-v2') {
    if (stats.total < 8 || stats.months.filter((m) => m.turns > 0).length < 2) out.fragment = true;
    if (stats.hiddenCode) out.hiddenCode = stats.hiddenCode;
    if (input.nightDays !== undefined && input.nightDays !== stats.nightDays)
      throw new RangeError('nightDays 与统计不符');
  }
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
