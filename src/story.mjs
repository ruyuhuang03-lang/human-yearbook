// The reader and the PNG exporter share these SVG chapters, measured on a 720-unit grid.
import { readFileSync } from 'node:fs';
import people from './characters.js';
const { profile, codes, duo } = people;
const file = (name) => new URL('../assets/' + name, import.meta.url);
const asset = (name) => readFileSync(file(name)).toString('base64');
export const invite = JSON.parse(readFileSync(file('invite/invite.json'), 'utf8'));
invite.text = [...invite.lines, invite.repo].join('\n');
export const ink = '#191637',
  purple = '#b8a6ff',
  cream = '#fff7e4',
  gold = '#ffd449',
  orange = '#ff6348',
  midnight = '#10102c';
const white = '#fffdf5',
  shadow = '#342a64',
  gray = '#5b566a';
export const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[m],
  );
const num = (n) => n.toLocaleString('en-US');
const rect = (x, y, w, h, c, r = 0, s = 'none', sw = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
const circle = (x, y, r, c, s = 'none', sw = 0) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
const path = (d, c = 'none', s = 'none', w = 0, attr = '') =>
  `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" ${attr}/>`;
const line = (x, y, xx, yy, c = ink, w = 3, dash = '') =>
  path(
    'M' + x + ' ' + y + 'L' + xx + ' ' + yy,
    'none',
    c,
    w,
    dash ? 'stroke-dasharray="' + dash + '"' : '',
  );
const g = (x, y, body, rotate = 0, extra = '') =>
  `<g transform="translate(${x} ${y}) rotate(${rotate})" ${extra}>${body}</g>`;
const cls = (cl, body) => `<g class="${cl}">${body}</g>`;
const sizeOf = (t) => [...t].reduce((n, ch) => n + (/[ -~]/.test(ch) ? 0.58 : 1), 0);
function text(x, y, t, sz = 28, color = ink, face = 'B', anchor = 'start', max = 620, extra = '') {
  const factor = face === 'D' ? 0.86 : 1;
  const size = Math.min(sz, max / Math.max(0.1, sizeOf(String(t)) * factor));
  return `<text x="${x}" y="${y}" font-family="${face}, sans-serif" font-size="${size.toFixed(2)}" fill="${color}" text-anchor="${anchor}" ${extra}>${esc(t)}</text>`;
}
const mid = (y, t, sz = 28, color = ink, face = 'B', max = 620) =>
  text(360, y, t, sz, color, face, 'middle', max);
const right = (x, y, t, sz = 28, color = ink, face = 'B', max = 620) =>
  text(x, y, t, sz, color, face, 'end', max);
function lines(x, y, ss, size, gap, c = ink, font = 'R', max = 610) {
  return ss.map((t, i) => text(x, y + i * gap, t, size, c, font, 'start', max)).join('');
}
function star(x, y, r, c, tilt = 0) {
  return g(
    x,
    y,
    cls(
      'glint',
      path(
        `M0 -${r} Q ${r * 0.13} -${r * 0.09} ${r} 0 Q${r * 0.11} ${r * 0.11} 0 ${r} Q-${r * 0.11} ${r * 0.11} -${r} 0 Q-${r * 0.11} -${r * 0.11} 0 -${r}Z`,
        c,
      ),
    ),
    tilt,
  );
}
function cosmos(h, count = 45) {
  let out = '';
  for (let i = 1; i < count; i++) {
    const x = (i * 227 + Math.floor(i * i * 1.34)) % 720,
      y = (i * 59 + i * i * 2) % h;
    out += circle(x, y, (i % 3) * 0.65 + 1, i % 2 ? '#8781bd' : '#e7dbff');
  }
  return '<g opacity=".65">' + out + '</g>';
}
function badge(x, y, r, c) {
  const n = 18;
  const d =
    Array.from({ length: n * 2 }, (_, i) => {
      const a = (i * Math.PI) / n,
        s = (i % 2 ? 0.84 : 1) * r;
      return (
        (i ? 'L' : 'M') + (x + Math.sin(a) * s).toFixed(1) + ' ' + (y + Math.cos(a) * s).toFixed(1)
      );
    }).join('') + 'Z';
  return path(d, c, ink, 3);
}
function sticker(x, y, label, w, fill, angle = 0, fs = 24) {
  return g(
    x,
    y,
    rect(-w / 2 + 4, -24 + 5, w, 48, ink, 8) +
      rect(-w / 2, -24, w, 48, fill, 8, ink, 3) +
      text(0, 9, label, fs, ink, 'B', 'middle', w - 16),
    angle,
  );
}
function animal(code, x, y, side, angle = 0) {
  const [sx, sy, w, h] = profile(code).box;
  const k = side / Math.max(w, h);
  return g(
    x,
    y,
    `<svg x="${(-w * k) / 2}" y="${(-h * k) / 2}" width="${w * k}" height="${h * k}" viewBox="${sx} ${sy} ${w} ${h}" overflow="hidden"><use href="#cast"/></svg>`,
    angle,
  );
}
function bot(x, y, color = ink, bg = cream, k = 1) {
  return g(
    x,
    y,
    `<g transform="scale(${k})">` +
      rect(0, 0, 58, 37, color, 12) +
      rect(24, -10, 7, 12, color) +
      circle(27, -10, 6, color) +
      rect(14, 10, 7, 17, bg, 3) +
      rect(36, 10, 7, 17, bg, 3) +
      rect(-6, 12, 9, 16, color, 3) +
      rect(55, 12, 9, 16, color, 3) +
      '</g>',
  );
}
function chapter(n, title, alt, c = ink) {
  return (
    text(48, 73, n + '  /  ' + title, 23, c) +
    right(672, 73, alt, 21, c, 'M', 315) +
    line(48, 96, 672, 96, c, 2.5)
  );
}
function city(y, col, windows) {
  let a = '';
  for (let i = 0; i < 16; i++) {
    const h = 42 + ((i * i * 33 + i * 27) % 100);
    a += rect(i * 46, y - h, 47, h, col);
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < h / 19 - 1; k++)
        if ((i * 7 + j + k * 11) % 4 === 0)
          a += rect(i * 46 + 8 + j * 12, y - h + 10 + k * 19, 6, 9, windows);
  }
  return a;
}
function pepper(x, y) {
  return g(
    x,
    y,
    path('M-5 -7Q-18 0 -21 16Q2 12 6 2Q13 -10 -5 -7Z', orange, ink, 2) +
      path('M1 -7Q9 -11 8 -18', 'none', ink, 4, 'stroke-linecap="round"'),
  );
}
function cover(p, year, o) {
  const color = p.color;
  let s = rect(0, 0, 720, 1084, color) + rect(0, 0, 720, 300, 'url(#grain)');
  s +=
    bot(43, 42, ink, color, 0.75) +
    text(101, 65, 'HUMAN YEARBOOK', 26, ink, 'D') +
    right(674, 65, 'VOL. ' + year, 25, ink, 'M') +
    line(40, 87, 680, 87, ink, 3);
  s += mid(210, '人类使用报告', 101, ink, 'B', 633);
  s += '<g id="artwork">';
  if (p.code === 'LATE') {
    s += '<use href="#night" y="256"/>';
  } else {
    s +=
      rect(0, 256, 720, 514, midnight) +
      cosmos(515, 38).replace('opacity=".65"', 'opacity=".65" transform="translate(0 256)"') +
      circle(360, 509, 216, color) +
      circle(360, 509, 216, 'url(#grain)') +
      animal(p.code, 360, 510, 440, -3) +
      star(94, 480, 36, gold) +
      star(615, 390, 21, white);
  }
  s += '</g>';
  s += line(0, 256, 720, 256, ink, 5) + line(0, 770, 720, 770, ink, 5);
  s += '<g id="editions">';
  const heat = o.fragment || o.stats?.weak ? 0 : (o.spice ?? 0);
  if (heat)
    s += g(
      151,
      258,
      rect(-107, -26, 214, 52, ink, 26) +
        text(-86, 8, ['', '微辣', '中辣', '特辣', '地狱辣'][heat], 23, cream) +
        Array.from({ length: heat }, (_, i) => pepper(16 + i * 23, 0)).join(''),
      -5,
    );
  else
    s += sticker(
      141,
      256,
      o.fragment ? '对话片段' : o.stats?.weak ? '类型暂定' : '年度特刊',
      176,
      gold,
      -5,
    );
  s += g(
    568,
    751,
    rect(-99, -53, 210, 117, ink, 13) +
      rect(-105, -61, 210, 117, gold, 13, ink, 4) +
      text(0, 33, p.code, 88, ink, 'D', 'middle', 191),
    -8,
  );
  s += '</g>';
  s += text(46, 877, p.name, 75, ink, 'B', 'start', 552);
  s += right(670, 875, '#' + p.num, 40, ink, 'D');
  s += line(48, 911, 672, 911, ink, 2.5, '8 7');
  s += lines(50, 970, o.punch, 39, 53, ink, 'B', 615);
  return { title: '年度封面', h: 1084, s };
}
function overview(stats, nDay, custom) {
  const night = Number.isInteger(nDay) && nDay > 0 && stats.days > 0;
  const max = night ? stats.days : stats.total;
  const marked = night ? nDay : stats.counts[stats.code] || 0;
  const cells = Math.min(28, max);
  const filled = max > 28 ? Math.round((marked / max) * 28) : marked;
  let s = rect(0, 0, 720, 900, cream) + chapter('01', '年度出勤', 'CLOCK IN');
  const title = custom?.title || ['我以为你用 AI，', '是为了早点下班。'];
  s += lines(48, 187, title, 57, 72, ink, 'B', 608);
  s += cls(
    'underline',
    path('M54 281Q287 263 476 276', 'none', orange, 7, 'stroke-linecap="round"'),
  );
  if (night) {
    s += text(
      50,
      351,
      '有记录的 ' + num(max) + ' 天里，' + num(nDay) + ' 天你都在凌晨开工。',
      31,
      ink,
      'B',
    );
  } else {
    s += text(50, 350, '你发来了 ' + num(stats.total) + ' 条消息。', 34, ink, 'B');
  }
  s += rect(54, 402, 620, 266, ink, 20) + rect(46, 394, 620, 266, midnight, 20, ink, 3);
  const sample = max > 28 ? '按比例示意' : '按数量示意';
  s +=
    text(72, 438, night ? '凌晨出勤  /  ' + sample : '主类型命中  /  ' + sample, 21, purple, 'R') +
    right(641, 437, num(marked) + ' / ' + num(max), 24, cream, 'M');
  for (let i = 0; i < cells; i++) {
    const x = 107 + (i % 7) * 83,
      y = 482 + Math.floor(i / 7) * 46;
    const active = Math.floor(((i + 1) * filled) / cells) > Math.floor((i * filled) / cells);
    s += active
      ? cls(
          'pop',
          circle(x, y, 17, gold) +
            circle(x + 8, y - 6, 14, midnight) +
            star(x + 11, y - 9, 6, gold),
        )
      : circle(x, y, 11, 'none', '#78739d', 2);
  }
  if (night) {
    s += text(
      48,
      731,
      num(stats.total) + ' 条发言中，' + num(stats.nights) + ' 条在凌晨五点前。',
      29,
      ink,
      'R',
    );
  } else
    s += text(
      48,
      731,
      '其中 ' + num(marked) + ' 条与「' + profile(stats.code).trait + '」有关。',
      30,
      ink,
      'R',
    );
  s += lines(
    48,
    797,
    custom?.close || ['我掐指一算，省出来的时间，', '刚好够你开个新坑。'],
    32,
    48,
    ink,
    'B',
  );
  return { title: '年度出勤', h: 900, s };
}
function season(stats, custom, notes) {
  const h = 850;
  const months = stats.months,
    active = months.filter((m) => m.turns);
  const peak = Math.max(...months.map((m) => m.turns));
  const initial = months.findIndex((m) => m.turns === peak);
  let s =
    rect(0, 0, 720, h, midnight) +
    cosmos(h, 52) +
    chapter('02', '月份放映机', 'MONTH BY MONTH', purple);
  s += text(48, 190, '哪个月最费键盘？', 55, cream, 'B', 'start', 620);
  const scope =
    (stats.sessions ? num(stats.sessions) + ' 段对话，' : '') +
    '有记录的月份共 ' +
    active.length +
    ' 个。';
  s += text(50, 253, scope, 30, purple, 'R');
  s += rect(46, 298, 628, 366, ink, 23, '#635593', 2) + line(67, 590, 653, 590, '#6d6198', 2);
  let bars = '',
    remarks = '';
  for (const [i, v] of months.entries()) {
    const x = 90 + i * 49,
      y = 590 - Math.max(10, (148 * v.turns) / peak);
    const selected = i === initial,
      fill = selected ? gold : purple;
    const caption = i + 1 + ' 月  /  ' + num(v.turns) + ' 条';
    const themes = v.topics.slice(0, 2).join('、') || '本月片段回放';
    const note = notes?.[i + 1] ||
      custom || [i + 1 + ' 月发来 ' + num(v.turns) + ' 条消息。', '这个月，我的键盘有了工龄。'];
    remarks +=
      '<g class="month-remark" data-for="' +
      i +
      '" display="' +
      (selected ? 'inline' : 'none') +
      '">' +
      lines(48, 766, note, 34, 48, cream, 'B', 620) +
      '</g>';
    if (selected) {
      s += text(76, 366, caption, 30, gold, 'B', 'start', 304, 'id="month-count"');
      s += text(644, 364, themes, 24, cream, 'R', 'end', 271, 'id="month-topics"');
    }
    if (!v.turns) {
      bars +=
        line(x - 8, 578, x + 8, 578, '#797099', 3) +
        text(x, 634, i + 1, 24, '#a59ac8', 'M', 'middle');
      continue;
    }
    const highlight =
      rect(x - 18, y, 36, 590 - y, fill, 7) + (y < 566 ? circle(x, 578, 4, ink) : '');
    bars +=
      '<g class="month-pick" data-month="' +
      i +
      '" role="button" tabindex="0" aria-pressed="' +
      selected +
      '" data-caption="' +
      esc(caption) +
      '" data-topics="' +
      esc(themes) +
      '" aria-label="' +
      esc(caption + '，' + themes) +
      '">' +
      rect(x - 24, 393, 48, 257, 'transparent', 8) +
      cls('month-bar', highlight) +
      text(x, 634, i + 1, 24, selected ? gold : cream, 'M', 'middle') +
      '</g>';
  }
  s += line(75, 394, 645, 394, '#635593', 2, '5 6') + cls('months', bars);
  s += text(
    49,
    707,
    active.length < 12 ? '横线表示没有可用记录。' : '每个月都有我们聊过的记录。',
    22,
    purple,
    'R',
  );
  s +=
    '<g class="tap-month" opacity="0">' +
    right(671, 707, '点月份，看当时在聊什么 ↑', 22, gold) +
    '</g>';
  s += '<g aria-live="polite">' + remarks + '</g>';
  return { title: '月份放映机', h, s };
}

function projects(v, custom) {
  const folders =
    custom ||
    v.highlights.slice(0, 3).map((a, index) => ({
      index,
      title: a.topics[0] || '工作区 ' + (index + 1),
      line:
        a.topics.length > 1
          ? '还聊到过' + a.topics.slice(1).join('、') + '。'
          : '这个目录里，你发来了 ' + num(a.turns) + ' 条消息。',
    }));
  const h = 448 + folders.length * 184;
  let s =
    rect(0, 0, 720, h, '#a9decb') +
    rect(0, 0, 720, h, 'url(#grain)') +
    chapter('03', '项目连载', 'SIDE QUESTS');
  s += text(48, 188, v.busiestDay > 1 ? '你一天能串几个片场？' : '这一年，什么戏拍得最久？', 53);
  s += text(
    49,
    250,
    v.busiestDay > 1
      ? '有 ' + num(v.multiDays) + ' 天你在切换工作区，最多一天去了 ' + num(v.busiestDay) + ' 个。'
      : '有 ' + num(v.count) + ' 个工作目录留下了记录。',
    29,
    ink,
    'R',
  );
  for (const [j, entry] of folders.entries()) {
    const row = v.highlights[entry.index];
    const colour = [gold, '#ff9b7a', purple][j];
    const ms = row.months;
    const range = ms.length === 1 ? ms[0] + ' 月' : ms[0] + ' 月 — ' + ms.at(-1) + ' 月';
    const label = range + '   /   ' + num(row.days) + ' 天';
    const shape =
      'M0 17Q0 0 17 0H202Q215 0 223 10L242 31H593Q612 31 612 50V145Q612 162 594 162H18Q0 162 0 145Z';
    let f = g(5, 6, path(shape, ink, ink, 3)) + path(shape, colour, ink, 3);
    f +=
      text(17, 28, 'FILE   0' + (j + 1), 22, ink, 'M') + rect(0, 38, 612, 124, cream, 15, ink, 3);
    f +=
      text(22, 87, entry.title, 33, ink, 'B', 'start', 333) +
      right(590, 85, label, 22, gray, 'B', 230);
    f += text(22, 134, entry.line, 27, ink, 'R', 'start', 566);
    s += g(53, 289 + j * 184, cls('folder', f), [-1, 0.7, -0.5][j]);
  }
  s += text(48, h - 89, num(v.count) + ' 个工作目录，' + num(v.returning) + ' 个跨月出现。', 32);
  s += text(49, h - 38, '按可识别的目录统计，一个目录可能有多个项目。', 22, gray, 'R');
  return { title: '项目连载', h, s };
}

function incident(v) {
  const h = 940;
  let s =
    rect(0, 0, 720, h, midnight) +
    cosmos(h, 39) +
    chapter('02', '名场面回放', 'ON THE RECORD', purple);
  s += text(48, 190, v.title, 53, cream, 'B') + text(51, 251, v.kicker, 28, purple, 'R');
  if (v.times) {
    const ts = v.times,
      first = ts[0],
      last = ts.at(-1),
      diff = last - first;
    const time = (t) =>
      String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
    const gap = Math.max(...ts.slice(1).map((t, i) => t - ts[i]));
    const i = ts.findIndex((t, j) => j > 0 && t - ts[j - 1] === gap);
    const rel = (t) => 62 + ((t - first) / diff) * 596;
    const left = rel(ts[i - 1]),
      rightEdge = rel(ts[i]);
    s += text(46, 385, time(first), 102, gold, 'D') + right(667, 385, time(last), 102, gold, 'D');
    s += path(
      'M315 341H403M383 324L405 341L383 358',
      'none',
      purple,
      7,
      'stroke-linecap="round" stroke-linejoin="round"',
    );
    s += line(60, 514, 660, 514, '#67658c', 3, '5 6');
    const bars = ts
      .map((t, j) =>
        rect(
          rel(t) - 4,
          514 - (j % 3) * 16 - 35,
          8,
          (j % 3) * 16 + 35,
          j === i || j === i - 1 ? orange : purple,
          4,
        ),
      )
      .join('');
    s += '<g class="beat" data-gap="' + i + '">' + bars + '</g><g class="rest">';
    s += path('M' + left + ' 529v19H' + rightEdge + 'v-19', 'none', orange, 3);
    s += text(
      Math.max(146, Math.min(574, (left + rightEdge) / 2)),
      590,
      '沉默 ' + gap + ' 分钟',
      25,
      orange,
      'B',
      'middle',
    );
    s += '</g><g class="incident-body">';
    s += lines(50, 663, v.body, 31, 49, cream, 'R');
    s += '</g>' + cls('incident-payoff', lines(50, 810, v.punch, 43, 61, gold, 'B'));
  } else {
    s += g(
      361,
      466,
      rect(-286, -143, 591, 304, shadow, 14) +
        rect(-297, -152, 591, 304, cream, 14) +
        rect(-64, -178, 125, 50, gold) +
        lines(-255, -52, v.body, 35, 63, ink, 'B', 512),
      -3,
    );
    s += star(638, 303, 33, gold) + star(71, 646, 28, gold);
    s += lines(48, 763, v.punch, 43, 65, gold, 'B');
  }
  return { title: '名场面', h, s };
}
function receipt(stats, custom) {
  const sorted = stats.ranking.filter((c) => stats.counts[c] > 0);
  const active = sorted.slice(0, 6);
  if (sorted.length > 6)
    active.push(sorted.includes('LOVE') && !active.includes('LOVE') ? 'LOVE' : sorted[6]);
  const names = {
    LATE: '凌晨发言',
    EDIT: '修改与重做',
    PLUS: '追加需求',
    CITE: '查证与核对',
    SPEC: '限定格式',
    LOVE: '感谢或鼓励',
    SAVE: '要求记住',
    AUTO: '放手委托',
    IDEA: '发散点子',
  };
  const n = active.length,
    h = 580 + n * 61 + (n % 2) + (custom?.stamp ? 52 : 0);
  let s =
    rect(0, 0, 720, h, purple) +
    rect(0, 0, 720, h, 'url(#grain)') +
    chapter('03', '年度对账单', 'THE RECEIPTS');
  s += text(48, 186, custom?.title || '这一年，你常跟我说什么？', 52, ink, 'B');
  const rh = 144 + n * 61;
  let ticket =
    rect(-291, -4, 600, rh + 15, ink, 4) + rect(-300, -13, 600, rh + 15, cream, 3, ink, 3);
  ticket +=
    text(-270, 36, '协作习惯', 23, ink, 'B') +
    right(268, 36, '发言条数', 23, ink, 'B') +
    line(-270, 58, 270, 58, ink, 2, '7 7');
  for (let i = 0; i < n; i++) {
    const code = active[i],
      a = stats.counts[code],
      y = 99 + i * 61;
    ticket +=
      text(-268, y, names[code], 28, ink, 'B', 'start', 185) +
      rect(-71, y - 20, 235, 21, '#e8dfd3', 4);
    ticket += cls(
      'meter',
      rect(
        -71,
        y - 20,
        Math.max(6, (235 * a) / stats.counts[active[0]]),
        21,
        code === 'LOVE' ? orange : ink,
        3,
      ),
    );
    ticket += right(270, y + 1, num(a), 31, ink, 'D', 88);
  }
  ticket +=
    line(-269, rh - 60, 269, rh - 60, ink, 2, '6 6') +
    text(-268, rh - 22, '选列部分习惯，同一句可命中多项。', 21, gray, 'R');
  s += g(360, 250, cls('tape', ticket), -1.4);
  if (custom?.stamp)
    s += g(
      558,
      263 + rh,
      cls(
        'stamp',
        rect(-107, -30, 214, 60, cream, 8, '#c93922', 4) +
          text(0, 12, custom.stamp, 31, '#c93922', 'B', 'middle', 188),
      ),
      -9,
    );
  s +=
    text(51, h - 132, custom?.note || '我算了好几遍，生怕你让我重算。', 28, ink, 'R') +
    text(48, h - 60, custom?.last || '数字我记着，语气我学会了。', 38, ink, 'B');
  return { title: '对账单', h, s };
}

function scene(v) {
  const h = 866;
  let s =
    rect(0, 0, 720, h, gold) +
    rect(0, 0, 720, 225, 'url(#grain)') +
    chapter('04', '需求回放 · 情景重演', 'BACK & FORTH');
  s += text(48, 188, v.title, 53);
  const speech = (x, y, t, user) => {
    const c = user ? ink : cream,
      fg = user ? cream : ink;
    const w = Math.max(242, Math.min(550, Math.round(sizeOf(t) * 31 + 56)));
    const x0 = user ? x - w : x;
    const tail = user ? 'M-43 76l33 30 -7 -42' : 'M43 76l-33 30 7 -42';
    return cls(
      user ? 'line-human' : 'line-bot',
      g(
        x0,
        y,
        g(user ? w : 0, 0, path(tail, c, ink, 3)) +
          rect(0, 0, w, 82, c, 26, ink, 3) +
          g(user ? w : 0, 0, path(tail, c)) +
          text(26, 52, t, 31, fg, 'B', 'start', w - 52),
      ),
    );
  };
  s += right(665, 246, '你', 22, ink, 'R') + speech(665, 265, v.turns[0], true);
  s += bot(54, 419, ink, gold, 0.86) + speech(125, 395, v.turns[1], false);
  s += speech(665, 525, v.turns[2], true);
  s += line(48, 679, 672, 679, ink, 2.6, '8 7');
  s += cls('scene-payoff', lines(48, 753, v.punch, 39, 57, ink, 'B'));
  return { title: '需求回放', h, s };
}

function pair(code) {
  const h = 1024;
  let s = rect(0, 0, 720, h, cream) + chapter('05', '搭子图鉴', 'PAIRING NOTES');
  s +=
    text(48, 186, '你俩合伙会怎样？', 55) +
    text(49, 244, '以下为 AI 推演，劝你们别真试。', 28, gray, 'R');
  const others = ['IDEA', 'PLUS', 'EDIT', 'AUTO'].filter((c) => c !== code);
  for (const [j, partner] of [others[0], others[1], code].entries()) {
    const p = profile(partner),
      y = 286 + j * 227;
    s += line(48, y, 672, y, ink, 2.4);
    s +=
      circle(138, y + 117, 80, p.color) +
      circle(138, y + 117, 80, 'url(#grain)') +
      cls('companion', animal(partner, 139, y + 119, 173, j % 2 ? -5 : 4));
    s += text(252, y + 61, p.name, 34) + right(672, y + 62, p.code, 31, ink, 'D');
    s += lines(253, y + 119, duo(code, partner).split('\n'), 27, 43, ink, 'R', 416);
  }
  s += line(48, 967, 672, 967, ink, 2.4);
  return { title: '搭子图鉴', h, s };
}

function letter(p, o) {
  const message = o.letter || [p.kind, '如果还要再搭档一年，', '我想把这句话留到明年再说一遍。'];
  const h = 756 + (message.length - 3) * 62;
  let s =
    rect(0, 0, 720, h, midnight) +
    cls('sunrise', rect(0, 0, 720, h, 'url(#dawn)')) +
    cosmos(h, 40) +
    chapter('06', '给你的信', 'DEAR HUMAN', purple);
  s +=
    circle(588, 219, 65, gold) +
    circle(615, 193, 59, midnight) +
    star(610, 207, 14, cream) +
    star(471, 193, 12, purple);
  s +=
    text(49, 186, '颁给你', 28, purple, 'R') +
    text(46, 272, o.award || p.name + '奖', 52, gold, 'B', 'start', 462);
  s += cls('letter-copy', lines(50, 371, message, 31, 62, cream, 'R', 618));
  s += cls('sunrise', cls('daysun', circle(589, h - 58, 69, '#ffe386')));
  s += line(48, h - 197, 672, h - 197, '#716b98', 2, '9 6');
  s +=
    bot(51, h - 148, gold, midnight, 0.95) +
    text(132, h - 118, '署名  /  你的 AI 搭档', 26, gold, 'B');
  s += g(0, h, '<g transform="scale(1 .62)">' + city(0, shadow, '#b6a4ff') + '</g>');
  // The signature sits clear of the roofline.
  return { title: '给你的信', h, s };
}
// The static portraits stay in the SVG for print and for readers without canvas.
// The player uses the rectangles themselves to position the nine short performances.
function lineup() {
  return (
    '<g id="lineup"><rect id="lineup-view" x="48" y="306" width="624" height="574" fill="none"/>' +
    codes
      .map((code, i) => {
        const role = profile(code);
        const x = 48 + (i % 3) * 212,
          y = 306 + Math.floor(i / 3) * 196;
        return (
          '<g>' +
          rect(x - 2, y - 2, 204, 186, ink, 3) +
          rect(x, y, 200, 143, cream) +
          animal(code, x + 100, y + 72, 134) +
          rect(x, y + 143, 200, 39, role.color) +
          text(x + 8, y + 172, code, 26, ink, 'D', 'start', 61) +
          right(x + 193, y + 170, role.name, 21, ink, 'B', 120) +
          '<rect class="cast-frame" x="' +
          x +
          '" y="' +
          y +
          '" width="200" height="143" fill="none"/>' +
          '<rect class="cast-pick" data-reels="' +
          code +
          '" role="button" tabindex="0" aria-label="播放 ' +
          code +
          ' ' +
          role.name +
          ' 的动图" x="' +
          x +
          '" y="' +
          y +
          '" width="200" height="182" fill="transparent"/>' +
          '</g>'
        );
      })
      .join('') +
    '</g>'
  );
}
function invitation(p, o) {
  const h = 1456;
  let s =
    rect(0, 0, 720, h, p.color) +
    rect(0, 0, 720, 300, 'url(#grain)') +
    chapter('07', '轮到你了', '') +
    cls('cast-label', right(672, 73, 'YOUR TURN', 21, ink, 'M')) +
    text(
      672,
      73,
      '点一只，看它怎么演你 ↗',
      22,
      ink,
      'B',
      'end',
      356,
      'class="cast-tip" display="none"',
    );
  s += mid(185, '我的 AI 已经招了。', 57) + mid(271, '你是哪一型？', 79);
  s += star(78, 226, 26, white, -7) + star(633, 226, 26, gold, 10);
  s += lineup();
  const repo = esc(invite.repo);
  s += rect(54, 917, 622, 330, ink, 22) + rect(46, 908, 622, 330, cream, 22, ink, 4);
  s +=
    bot(74, 939, ink, cream, 0.68) +
    text(129, 961, '跟你的 Agent 说', 29) +
    right(639, 960, 'COPY & SEND', 20, gray, 'M', 183) +
    line(75, 982, 639, 982, ink, 2, '6 7');
  s += lines(75, 1024, invite.lines, 29, 40, ink, 'B', 566);
  s +=
    '<a class="repo" href="' +
    repo +
    '" target="_blank" rel="noopener noreferrer" aria-label="打开 GitHub 项目 ' +
    repo +
    '">' +
    rect(70, 1163, 576, 55, ink, 9) +
    text(
      358,
      1197,
      invite.repo,
      18.5,
      cream,
      'M',
      'middle',
      554,
      'textLength="548" lengthAdjust="spacingAndGlyphs"',
    ) +
    '</a>';
  s +=
    '<g class="start-test" role="button" tabindex="0" data-copy="" aria-label="复制口令，立马开测">' +
    rect(46, 1268, 304, 82, ink, 41) +
    text(198, 1322, '立马开测  ↗', 36, gold, 'B', 'middle', 264) +
    '</g>';
  s += text(518, 1318, '测完把四个字母发我。', 26, ink, 'B', 'middle', 307);
  const scope = o.scope || [
    o.fragment
      ? '仅基于可见对话片段，类型暂定。'
      : o.stats?.partial
        ? '仅据部分本机记录，存在跳过的内容。'
        : '仅据本机可见记录。关键词匹配可能遗漏或误判。',
    '人类使用报告  /  娱乐用途，不作心理测评。',
  ];
  s +=
    line(47, 1370, 673, 1370, ink, 2, '7 6') +
    mid(1404, scope[0], 22, ink, 'R', 642) +
    mid(1438, scope[1], 22, ink, 'R', 642);
  return { title: '邀请朋友', h, s };
}

export function chapters(o) {
  const p = profile(o.code);
  const list = [cover(p, o.year, o)];
  if (o.stats && !o.fragment) list.push(overview(o.stats, o.nightDays, o.overview));
  if (!o.fragment && o.stats?.months?.filter((m) => m.turns).length >= 2)
    list.push(season(o.stats, o.season, o.monthNotes));
  if (!o.fragment && o.stats?.projects?.highlights.length)
    list.push(projects(o.stats.projects, o.projectStories));
  if (o.incident) list.push(incident(o.incident));
  if (o.stats && !o.fragment) list.push(receipt(o.stats, o.receipt));
  if (o.scene) list.push(scene(o.scene));
  list.push(pair(o.code), letter(p, o), invitation(p, o));
  let offset = 0;
  return list.map(({ s, title, h }, i) => {
    if (i > 0) s = s.replace(/>0[1-7]  \/  /, '>' + String(i + 1).padStart(2, '0') + '  /  ');
    const entry = { s, title, h, offset };
    offset += h;
    return entry;
  });
}
export function art(o, pages) {
  const h = pages.at(-1).offset + pages.at(-1).h;
  const faces = [
    ['B', 'display'],
    ['R', 'body'],
    ['D', 'anton'],
  ]
    .map(
      ([name, f]) =>
        '@font-face{font-family:' +
        name +
        ';src:url(data:font/woff2;base64,' +
        asset(f + '.woff2') +
        ') format("woff2");}',
    )
    .join('');
  const defs =
    '<image id="cast" width="1254" height="1254" href="data:image/png;base64,' +
    asset('cast.png') +
    '"/>' +
    (o.code === 'LATE'
      ? '<image id="night" width="720" height="514" preserveAspectRatio="xMidYMid slice" href="data:image/png;base64,' +
        asset('night-shift.png') +
        '"/>'
      : '') +
    '<linearGradient id="dawn" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#10102c"/><stop offset=".56" stop-color="#232049"/><stop offset=".82" stop-color="#593969"/><stop offset=".93" stop-color="#e58579"/><stop offset="1" stop-color="#ffdb7e"/></linearGradient>' +
    '<pattern id="grain"  width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.25" fill="#281e48" opacity=".11"/></pattern>';
  const body = pages
    .map(({ s, offset, title }, i) =>
      g(
        0,
        offset,
        s,
        0,
        'class="section" id="chapter-' +
          i +
          '" data-offset="' +
          offset +
          '" role="group" aria-label="' +
          title +
          '"',
      ),
    )
    .join('');
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" id="art" width="1080" height="' +
    h * 1.5 +
    '" viewBox="0 0 720 ' +
    h +
    '" role="document"><title>' +
    o.year +
    ' 人类使用报告 · ' +
    profile(o.code).name +
    '</title><style>' +
    faces +
    'text{font-kerning:normal}text[font-family^="M,"]{font-family:ui-monospace,monospace;letter-spacing:1px}</style><defs>' +
    defs +
    '</defs>' +
    body +
    '</svg>'
  );
}

// Pair cards share the font and illustration definitions, never the private chapters.
export function partnerCards(code) {
  return codes
    .map((other) => {
      const a = profile(code),
        b = profile(other);
      let s =
        rect(0, 0, 720, 900, cream) +
        bot(38, 34, ink, cream, 0.75) +
        text(97, 58, '人类使用报告', 25) +
        right(678, 58, 'DOUBLE TROUBLE', 25, ink, 'D') +
        line(36, 83, 684, 83);
      s +=
        rect(0, 110, 360, 364, a.color) +
        rect(360, 110, 360, 364, b.color) +
        rect(0, 110, 720, 364, 'url(#grain)');
      s +=
        text(180, 208, a.code, 96, ink, 'D', 'middle', 285) +
        text(540, 208, b.code, 96, ink, 'D', 'middle', 285);
      s += animal(code, 175, 347, 260, -4) + animal(other, 545, 347, 260, 4);
      s +=
        badge(360, 284, 51, gold) +
        path('M344 268l32 32m0 -32l-32 32', 'none', ink, 9, 'stroke-linecap="round"');
      s +=
        rect(0, 474, 720, 66, ink) +
        text(180, 519, a.name, 32, cream, 'B', 'middle', 328) +
        text(540, 519, b.name, 32, cream, 'B', 'middle', 328);
      const [l1, l2] = duo(code, other).split('\n');
      s += mid(602, l1, 39) + mid(658, l2, 39) + line(43, 704, 677, 704, ink, 2.4, '8 6');
      s +=
        bot(52, 751, ink, cream, 0.8) +
        text(120, 780, '把这个地址发给你的 AI，测测你是哪一型。', 28, ink, 'B', 'start', 550) +
        rect(42, 808, 636, 59, ink, 10) +
        text(
          360,
          844,
          invite.repo,
          20,
          cream,
          'M',
          'middle',
          610,
          'textLength="592" lengthAdjust="spacingAndGlyphs"',
        );
      return (
        '<template id="duo-' +
        other +
        '"><svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 720 900">' +
        s +
        '</svg></template>'
      );
    })
    .join('');
}
