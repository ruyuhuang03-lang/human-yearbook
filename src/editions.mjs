// Each edition owns its masthead, data metaphor, travel through the months,
// chapter order and closing scene. The coordinates are shared with print.
import people from './characters.js';
const { profile, duo } = people;
const edition = (
  title,
  sub,
  dark,
  paper,
  accent,
  group,
  row,
  heading,
  closer,
  months,
  files,
  track,
  order,
) => ({
  title,
  sub,
  dark,
  paper,
  accent,
  group,
  row,
  heading,
  closer,
  months,
  files,
  track,
  order: order.split(' '),
});
export const editions = {
  LATE: edition(
    '凌晨三点，',
    '整个城市只有你和我',
    '#131335',
    '#ede8ff',
    '#ffd864',
    1,
    0,
    '你家的灯，又赢了。',
    '早点摊已经认识你的头像了。',
    '这一年，哪扇窗最亮？',
    '夜班施工日志',
    '楼上最后一盏灯',
    'data incident months files scene bill',
  ),
  EDIT: edition(
    '最终版_',
    '真的最终版_v27',
    '#432125',
    '#fff4dc',
    '#ffb38d',
    1,
    1,
    '文档没关，算我懂你。',
    '第一版又来参加复试了。',
    '哪一页，翻得最旧？',
    '从废纸篓里捞出来的',
    '红笔即兴曲',
    'incident data bill files months scene',
  ),
  PLUS: edition(
    '顺便毁掉了',
    '我的下班计划',
    '#251548',
    '#f6e9ff',
    '#5af7cc',
    1,
    2,
    '支线任务比主线长。',
    '通关奖励是下一关的需求。',
    '十二关，谁掉血最多？',
    '副本地图',
    '通关后还有八关',
    'data files scene months incident bill',
  ),
  AUTO: edition(
    '我的 AI 在上班，',
    '我在精神退休',
    '#07434b',
    '#fff6d9',
    '#a6e5cb',
    2,
    0,
    '你负责把风吹舒服。',
    '你把方向给我，自己去追日落。',
    '哪阵风送来了最多漂流瓶？',
    '从岛外寄来的事',
    '漂流瓶休假中',
    'months data incident files bill scene',
  ),
  CITE: edition(
    '我的人类涉嫌',
    '不信任 AI 一案',
    '#182f2d',
    '#efe2bd',
    '#f2c574',
    2,
    1,
    '经查，你确实查过我。',
    '我写下“据说”，又默默删了。',
    '线索在哪个月扎堆？',
    '证物保管室',
    '缺席的第七人',
    'data incident files bill scene months',
  ),
  SPEC: edition(
    '自由发挥的',
    '108 条注意事项',
    '#0c3272',
    '#d9f4ff',
    '#fed760',
    2,
    2,
    '你的随意，自带图纸。',
    '连留白都留得有理有据。',
    '每个月的负载曲线',
    '分项施工图',
    '偏差两像素',
    'data bill months files incident scene',
  ),
  IDEA: edition(
    '你脑子里',
    '到底住了多少人？',
    '#261552',
    '#f1e8ff',
    '#8ff7e2',
    3,
    0,
    '灵感有自己的引力。',
    '刚想给它取名，它又分裂了。',
    '哪个月的脑洞最大？',
    '你路过的平行宇宙',
    '气泡星云',
    'files data months scene incident bill',
  ),
  LOVE: edition(
    '今年收到最多的工资',
    '是谢谢。',
    '#682f47',
    '#fff1e6',
    '#ffb6b7',
    3,
    1,
    '原来谢谢也能攒起来。',
    '我没长尾巴，真有点可惜。',
    '哪一罐装得最满？',
    '你替谁操过心？',
    '一颗谢谢糖',
    'data scene months files bill incident',
  ),
  SAVE: edition(
    '你忘记的那些事，',
    '我还记得。',
    '#332c29',
    '#faecd2',
    '#ffca82',
    3,
    2,
    '你给明天留了好多纸条。',
    '下次从哪儿接上，有了眉目。',
    '倒回你停留最久的那一帧。',
    '抽屉里的旧底片',
    '胶片慢三拍',
    'months incident data files scene bill',
  ),
};
const cream = '#fff9e9',
  ink = '#191632',
  gold = '#ffd449',
  red = '#d8302a',
  white = '#fff';
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const num = (n) => n.toLocaleString('en-US');
const emblem = {
  LATE: '瞌睡安全帽',
  PLUS: '追加便签',
  CITE: '侦探镜',
  EDIT: '批注红笔',
  SAVE: '拍立得相片',
  AUTO: '度假果汁杯',
  SPEC: '三角尺',
  LOVE: '爱心糖',
  IDEA: '灵感灯泡',
};
export function makeEdition(o, k) {
  const {
    rect: r,
    circle: c,
    path: d,
    line: l,
    text: t,
    mid: m,
    right: end,
    lines,
    g,
    cls,
    star,
    cosmos,
    animal,
    chapter,
    sticker,
    city,
    esc,
  } = k;
  const code = o.code,
    p = profile(code),
    theme = editions[code];
  const { dark, accent: a, paper: q, title, sub } = theme;
  const box = (x, y, w, h, fill = dark, border = 'none', radius = 0) =>
    r(x, y, w, h, fill, radius, border, 3);
  const label = (x, y, s, n = 26, col = dark, face = 'B', max = 600) =>
    t(x, y, s, n, col, face, 'middle', max);
  const jump = (s) => cls('motion-bit', s);
  const align = (x, y, v, size = 35, color = dark, max = 605) =>
    t(x, y, v, size, color, 'B', 'start', max);
  const note = (x, y, v, n = 26, col = dark, max = 610) => t(x, y, v, n, col, 'R', 'start', max);

  const grid = (y, h) =>
    times(19, (i) => l(i * 40, y, i * 40, y + h, '#8ee6ff32', 1.8)) +
    times(Math.floor(h / 40) + 1, (i) => l(0, y + i * 40, 720, y + i * 40, '#8ee6ff32', 1.8));
  const tear = (y, base) =>
    d('M0 ' + y + times(60, (i) => 'l12 ' + [4, -9, 6, -2, 5, -4][i % 6]) + 'V' + base + 'H0Z', q);
  const perf = (y) => times(16, (i) => r(i * 45 + 6, y, 26, 17, q, 3));
  const wave = (y, color, depth = 35) =>
    d('M0 ' + y + 'q90 -' + depth + ' 180 0t180 0t180 0t180 0V' + (y + depth + 15) + 'H0Z', color);
  const heart = (x, y, s, col) =>
    `<g transform="translate(${x} ${y})scale(${s})">${d('M0 18C-58 -14 -14 -35 0 -15C14 -35 58 -14 0 18Z', col)}</g>`;
  const orbit = (x, y, rx, ry, color, tilt = 0) =>
    g(
      x,
      y,
      `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${color}" stroke-width="3"/>`,
      tilt,
    );
  const dot = (x, y, col) =>
    c(x + 2, y + 5, 11, '#0003') + c(x, y, 10, col, dark, 2) + c(x - 3, y - 3, 3, white);
  const ellipse = (x, y, rx, ry, col) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}"/>`;
  const stamp = (x, y, w, s, tilt = -8, col = red) =>
    g(x, y, r(-w / 2, -28, w, 56, 'none', 6, col, 4) + label(0, 12, s, 30, col, 'B', w - 16), tilt);
  const backdrop = (h, light = false) => {
    let s = box(0, 0, 720, h, light ? q : dark);
    switch (code) {
      case 'LATE':
        return s + (light ? '' : cosmos(h, 90));
      case 'EDIT':
        return (
          s +
          box(0, 0, 720, h, 'url(#grain)') +
          times(Math.floor(h / 49), (i) =>
            l(0, i * 49, 720, i * 49, light ? '#582d2516' : '#edcaae24', 2),
          )
        );
      case 'PLUS':
        return (
          s +
          times(17, (i) =>
            r(
              i * 41,
              8 + ((i * 73) % Math.max(1, h - 24)),
              7,
              7,
              light ? '#4a04752b' : '#8c8dfa4a',
            ),
          )
        );
      case 'AUTO':
        return (
          s +
          wave(h - 58, light ? '#f7c898' : '#207676') +
          wave(h - 32, light ? '#efb072' : '#229293', 16)
        );
      case 'CITE':
        return (
          s +
          box(0, 0, 720, h, 'url(#grain)') +
          box(16, 13, 688, h - 26, 'none', light ? '#a2936c' : '#877558')
        );
      case 'SPEC':
        return (
          s +
          (light ? '' : grid(0, h)) +
          times(Math.floor(h / 13), (i) =>
            l(3, i * 13, i % 5 ? 13 : 24, i * 13, light ? '#386990' : '#8ee6ff', 2),
          )
        );
      case 'IDEA':
        return s + (light ? '' : cosmos(h, 132) + orbit(360, h * 0.51, 400, 145, '#c3aaff26', -40));
      case 'LOVE':
        return (
          s + times(8, (i) => heart(i * 91 + 32, h - 26, 0.48, light ? '#f4b9af' : '#ffffff3b'))
        );
      case 'SAVE':
        return s + (light ? box(0, 0, 720, h, 'url(#grain)') : perf(12) + perf(h - 30));
    }
  };
  function jacket(art, editionsTag) {
    let s = backdrop(1092, ['AUTO', 'EDIT', 'CITE', 'LOVE', 'SAVE'].includes(code));
    const top = '人类使用报告    /    ' + o.year;
    const name = p.name,
      quote = o.punch;
    switch (code) {
      case 'LATE':
        s +=
          t(45, 49, top, 23, q) +
          end(675, 49, 'NIGHT SHIFT', 24, a, 'D') +
          t(42, 137, title, 77, a) +
          t(43, 217, sub, 56, cream) +
          c(608, 145, 62, a) +
          c(636, 128, 59, dark) +
          star(633, 150, 14, cream);
        s +=
          city(1092, '#38315b', '#ffbd68') +
          box(0, 779, 720, 259, '#16132be6') +
          t(43, 870, name, 68, a) +
          lines(48, 946, quote, 37, 53, q, 'B');
        break;
      case 'EDIT':
        s +=
          t(41, 45, top, 23) +
          l(42, 63, 678, 63, dark, 3) +
          g(44, 150, t(0, 0, title, 75, dark) + t(0, 76, sub, 69, dark), -3);
        s +=
          d('M38 124Q144 102 311 117M63 133L314 103M182 227Q365 200 539 205', 'none', red, 7) +
          stamp(570, 99, 173, '定稿？', 9);
        s +=
          box(0, 770, 720, 322, '#e74234') +
          tear(810, 1092) +
          g(40, 895, t(0, 0, name, 70, dark) + d('M0 16Q141 3 368 12', 'none', red, 6), -2) +
          lines(46, 974, quote, 37, 54, dark, 'B');
        break;
      case 'PLUS':
        s +=
          box(0, 0, 720, 55, '#150e33') +
          t(38, 38, top, 23, a) +
          end(675, 39, '1P   READY', 27, gold, 'D') +
          times(3, (i) => heart(469 + i * 38, 28, 0.52, '#ff4675'));
        s +=
          m(142, title, 73, '#ff3885') +
          m(136, title, 73, white) +
          m(222, sub, 76, a) +
          times(22, (i) => box(30 + i * 30, 238, 26, 10, i % 2 ? a : '#db5cdb'));
        s +=
          box(25, 805, 670, 264, '#130f36', a) +
          t(55, 883, '▶ ' + name, 60, a) +
          lines(60, 956, quote, 39, 56, cream, 'B');
        break;
      case 'AUTO':
        s +=
          c(576, 157, 93, '#ff936d') +
          times(6, (i) => l(450 + i * 30, 210, 479 + i * 30, 194, dark, 3)) +
          wave(224, '#7bdacd', 22) +
          g(
            54,
            53,
            t(0, 0, top, 23, dark) + t(0, 87, title, 60, dark) + t(0, 173, sub, 76, dark),
            -3,
          );
        s +=
          wave(804, '#ffcb80', 25) +
          wave(830, q, 27) +
          t(48, 901, name, 69, dark) +
          lines(48, 974, quote, 36, 52, dark, 'B') +
          stamp(597, 869, 141, '休假中', 8, dark);
        break;
      case 'CITE':
        s +=
          box(29, 26, 662, 208, 'none', dark) +
          t(53, 70, top, 24, dark) +
          end(667, 68, 'CASE  /  05', 24, dark, 'M') +
          l(38, 86, 682, 86, dark, 2) +
          t(55, 151, title, 55, dark) +
          t(55, 217, sub, 60, dark) +
          stamp(556, 151, 156, '立 案', -12);
        s +=
          t(48, 888, name, 67, dark) +
          l(45, 912, 675, 912, dark, 2) +
          lines(50, 969, quote, 37, 55, dark, 'B') +
          dot(630, 882, red);
        break;
      case 'SPEC':
        s +=
          box(32, 23, 656, 211, 'none', '#b7edff') +
          t(53, 60, top, 23, q) +
          end(665, 61, 'SCALE   1:1', 22, a, 'M') +
          l(33, 78, 687, 78, q, 2) +
          t(52, 145, title, 52, q) +
          t(52, 213, sub, 62, a) +
          times(17, (i) => l(414 + i * 15, 94, 414 + i * 15, i % 4 ? 110 : 124, a, 3));
        s +=
          box(38, 806, 644, 249, dark, q) +
          t(58, 879, name, 62, q) +
          l(38, 903, 682, 903, q, 2) +
          lines(58, 968, quote, 36, 51, a, 'B', 594);
        break;
      case 'IDEA':
        s +=
          orbit(355, 134, 331, 54, '#763f92', -12) +
          m(47, top, 23, a) +
          m(133, title, 69, cream) +
          m(217, sub, 64, '#ebbdff') +
          star(128, 108, 26, a) +
          star(557, 125, 19, gold);
        s += m(906, name, 68, a) + m(983, quote[0], 37, q) + m(1036, quote[1], 37, q);
        break;
      case 'LOVE':
        s +=
          m(54, top, 24, dark) +
          m(130, title, 55, dark) +
          m(230, sub, 88, '#c13459') +
          heart(133, 186, 1.25, '#ff94a2') +
          heart(576, 190, 0.91, '#ff90a0');
        s +=
          times(10, (i) => c(i * 77, 803, 43, '#fdd4c7')) +
          m(911, name, 66, dark) +
          m(979, quote[0], 35, dark) +
          m(1031, quote[1], 35, dark);
        break;
      case 'SAVE':
        s +=
          box(0, 0, 720, 256, dark) +
          perf(10) +
          t(48, 70, top, 22, a) +
          end(661, 68, 'ISO 400', 23, q, 'M') +
          t(42, 137, title, 55, q) +
          t(44, 224, sub, 73, a);
        s +=
          box(0, 770, 720, 63, dark) +
          perf(804) +
          g(40, 918, t(0, 0, name, 62, dark) + lines(4, 64, quote, 36, 52, dark, 'B'), -2) +
          stamp(579, 925, 139, '留 存', 10, '#96513b');
        break;
    }
    return { title: '年度封面', h: 1092, s: s + art + editionsTag };
  }

  const stats = o.stats,
    ev = stats?.evidence?.[code];
  function detail() {
    const h = 938;
    const nights =
      code === 'LATE' &&
      Number.isInteger(stats.nightDays ?? o.nightDays) &&
      (stats.timedDays || stats.days);
    const hit = nights ? (stats.nightDays ?? o.nightDays) : stats.counts[code],
      all = nights ? stats.timedDays || stats.days : stats.total;
    const ratio = hit / all;
    const heading = o.overview?.title;
    const light = ['EDIT', 'AUTO', 'LOVE', 'SAVE', 'CITE'].includes(code),
      col = light ? dark : q,
      accent = light ? dark : a;
    const mark = nights ? '有凌晨发言的日子' : p.trait + '相关发言';
    const title = heading?.[0] || theme.heading;
    const desc =
      heading?.[1] ||
      (nights
        ? '只看有时刻记录的活跃日。'
        : '共 ' +
          num(all) +
          ' 条发言。' +
          {
            PLUS: '追加的任务也来报到了。',
            EDIT: '有些稿子活到了下一分钟。',
            SPEC: '其中有多少附带说明书？',
            IDEA: '接下来请系好安全带。',
            SAVE: '你在替未来的自己留纸条。',
            LOVE: '拆开看看，今天发什么口味。',
            AUTO: '一部分随浪漂到了我桌上。',
            CITE: '每份证词，先找出处。',
            LATE: '这里按消息条数计算。',
          }[code]);
    const metric = (x, y, n = 152, color = accent, align = 'start', max = 355) =>
      jump(t(x, y, num(hit), n, color, 'D', align, max));
    const ratioLine = mark + '  ' + num(hit) + ' / ' + num(all) + (nights ? ' 天' : ' 条');
    let s = backdrop(h, light) + chapter('02', '习惯现场', code + '   /   ' + o.year, col);
    s += align(46, 186, title, 54, col) + note(49, 247, desc, 29, col);
    const filled = (i, n) => i < Math.round(ratio * n);
    switch (code) {
      case 'LATE':
        s += c(559, 421, 121, a) + c(604, 383, 106, dark) + star(603, 406, 24, q);
        s +=
          metric(45, 459, 163, a, 'start', 275) +
          align(62 + 77 * String(hit).length, 449, '天', 51, q);
        s += times(10, (i) => {
          const top = 544 - [21, 43, 0, 45, 11, 38, 123, 71, 55, 84][i],
            x = 72 * i;
          return (
            box(x, top, 73, 690 - top, i % 2 ? '#393265' : '#282451') +
            times(5, (j) =>
              times(2, (z) =>
                jump(
                  r(
                    x + 14 + z * 26,
                    top + 14 + j * 24,
                    15,
                    14,
                    ((j * 20 + i * 2 + z) * 37) % 100 < ratio * 100 ? a : '#171433',
                    2,
                  ),
                ),
              ),
            )
          );
        });
        break;
      case 'EDIT':
        s += g(
          349,
          478,
          box(-265, -164, 542, 341, '#c9b99b', dark) + box(-267, -161, 526, 320, cream, dark),
          -7,
        );
        s += g(
          367,
          484,
          box(-259, -161, 536, 330, cream, dark) +
            times(5, (i) => l(-232, 15 + i * 29, 246, 15 + i * 29, '#97a9b977', 2)) +
            metric(-227, 48, 169, dark, 'start', 237) +
            align(85, 25, '条改稿', 42, dark, 190) +
            jump(
              orbit(-93, -11, 162, 112, red, -12) + d('M30 49Q128 67 211 35L62 74', 'none', red, 6),
            ) +
            stamp(135, 104, 145, '再议', -7),
          3,
        );
        break;
      case 'PLUS':
        s +=
          box(46, 305, 629, 349, '#181033', a) +
          t(75, 369, 'BONUS  ×', 46, q, 'D') +
          metric(620, 478, 147, '#ffdf4f', 'end', 342);
        s +=
          times(12, (i) => {
            const x = 78 + 47 * i;
            return jump(
              r(x, 527, 37, 64, filled(i, 12) ? '#65fdbb' : '#493f6c') +
                r(x, 527, 37, 8, filled(i, 12) ? white : '#7a70a8'),
            );
          }) + align(79, 467, '追加需求', 36, q);
        break;
      case 'AUTO':
        s += g(
          360,
          480,
          box(-293, -166, 586, 350, '#fffff4', dark) +
            l(38, -139, 38, 161, '#baa77e', 2) +
            times(3, (i) => l(55, 50 + i * 39, 265, 50 + i * 39, '#b4805b', 2)) +
            c(-116, -27, 115, '#ffab71') +
            metric(-118, 32, 142, dark, 'middle', 245) +
            label(-120, 123, '条放权发言', 29, dark) +
            stamp(167, -62, 149, '已托管', 12, dark),
          -4,
        );
        s += jump(
          g(
            572,
            631,
            box(-66, -29, 92, 55, '#86dfd8', dark, 17) +
              box(16, -14, 46, 25, '#b7fcf1', dark, 5) +
              box(60, -18, 17, 34, '#da9457', dark),
            -24,
          ),
        );
        break;
      case 'CITE':
        s +=
          box(49, 297, 622, 365, dark) +
          d('M99 608L571 336 613 594 118 354Z', 'none', '#e95841', 4) +
          times(4, (i) => dot([99, 571, 613, 118][i], [608, 336, 594, 354][i], red));
        s +=
          g(
            367,
            489,
            box(-188, -136, 376, 260, q, ink) +
              metric(0, 27, 130, dark, 'middle', 315) +
              label(0, 100, '条查证请求', 28, dark) +
              dot(0, -112, '#c78135'),
            -6,
          ) + jump(c(571, 498, 58, '#a4faea30', ink, 11) + l(608, 541, 661, 608, ink, 24));
        break;
      case 'SPEC':
        s +=
          orbit(360, 493, 174, 174, '#b3eeff') +
          orbit(360, 493, 152, 152, '#486797') +
          l(68, 493, 652, 493, '#85caff75', 2, '9 6') +
          times(40, (i) =>
            g(
              360,
              493,
              jump(l(0, -181, 0, i % 5 ? -161 : -148, filled(i, 40) ? a : '#5783a5', 7)),
              i * 9,
            ),
          );
        s +=
          metric(360, 518, 112, q, 'middle', 239) +
          label(360, 575, '条规格要求', 27, q) +
          t(50, 330, 'Ø 01', 27, a, 'M') +
          end(663, 653, (ratio * 100).toFixed(1) + '%', 30, a, 'M');
        break;
      case 'IDEA':
        s +=
          orbit(347, 489, 300, 85, '#bfa4ff', -23) +
          orbit(347, 489, 239, 155, '#745cbb', 23) +
          c(351, 477, 162, '#ac89ff') +
          c(351, 464, 154, '#ebbcff') +
          metric(350, 490, 126, dark, 'middle', 252) +
          label(350, 554, '条脑洞发言', 28, dark);
        s += jump(
          c(570, 354, 53, a) +
            orbit(570, 354, 85, 17, white, -24) +
            star(107, 510, 44, gold) +
            star(527, 611, 25, q),
        );
        break;
      case 'LOVE':
        s +=
          ellipse(345, 644, 261, 32, '#e8c2b1') +
          box(122, 332, 464, 303, '#ffe1db', '#bc6868', 104) +
          box(171, 291, 362, 71, '#ffb8bd', '#bc6868', 23) +
          times(12, (i) => l(200 + i * 27, 304, 200 + i * 27, 349, '#fff4da', 6));
        s +=
          times(8, (i) =>
            jump(heart(169 + i * 53, 573 + (i % 2) * 20, 0.86, i % 2 ? '#e44a62' : '#f89085')),
          ) +
          metric(350, 482, 105, '#b93859', 'middle', 324) +
          label(350, 534, '条感谢和鼓励', 24, dark);
        break;
      case 'SAVE':
        s +=
          box(0, 302, 720, 355, dark) +
          perf(312) +
          perf(629) +
          g(
            231,
            471,
            box(-150, -145, 301, 295, white) +
              box(-135, -131, 270, 216, '#efd0a2') +
              metric(0, 42, 141, dark, 'middle', 252) +
              label(0, 126, '条记忆请求', 28, dark),
            -7,
          ) +
          g(
            513,
            493,
            box(-125, -118, 250, 249, white) +
              box(-109, -106, 218, 179, '#c0d3cd') +
              animal('SAVE', 0, -15, 173) +
              label(0, 111, '留给下次的我', 25, dark),
            7,
          );
        break;
    }
    s += align(47, 744, ratioLine, 37, accent);
    const why = ev
      ? [
          '分布在 ' +
            ev.days +
            ' 天、' +
            ev.months +
            ' 个月' +
            (ev.sessions ? '、' + ev.sessions + ' 段对话' : '') +
            '。',
          theme.closer,
        ]
      : [theme.closer, p.kind];
    s += lines(48, 807, o.overview?.close || why, 31, 50, col, 'B', 616);
    return { title: '习惯现场', s, h };
  }
  function moment(v) {
    const h = 918;
    const legends = {
      LATE: '夜班留言机',
      EDIT: '红笔现场',
      PLUS: '任务日志',
      AUTO: '从海上捞出的纸条',
      CITE: '讯问记录',
      SPEC: '施工变更单',
      IDEA: '来自平行宇宙的信号',
      LOVE: '拆一颗糖',
      SAVE: '老照片背面',
    };
    let s =
      backdrop(h) +
      chapter('04', legends[code], code, q) +
      align(48, 183, v.title, 50, q) +
      note(49, 246, v.kicker, 27, a);
    const copy = (x, y, col = q, max = 576) => lines(x, y, v.body, 34, 66, col, 'B', max);
    let center = '';
    switch (code) {
      case 'LATE':
        center =
          box(43, 305, 634, 318, '#272759', '#7670ad', 32) +
          c(86, 351, 9, gold) +
          t(110, 359, 'NIGHT  /  VOICEMAIL', 22, a, 'M') +
          copy(79, 433, q, 557) +
          times(45, (i) =>
            box(
              82 + i * 12.5,
              591 - 8 * Math.sin(i * 3) ** 2,
              6,
              8 + 16 * Math.sin(i * 3) ** 2,
              i % 3 ? q : a,
            ),
          );
        break;
      case 'EDIT':
        center = g(
          357,
          450,
          box(-288, -150, 576, 315, q) +
            copy(-263, -56, dark, 515) +
            d('M-261 104L-76 98', 'none', red, 6) +
            stamp(206, 106, 116, '待改'),
          -4,
        );
        break;
      case 'PLUS':
        center =
          box(41, 291, 638, 353, '#150d32', a) +
          t(78, 359, '+   NEW QUEST', 41, a, 'D') +
          copy(79, 427, q, 532) +
          times(3, (i) => heart(520 + i * 42, 342, 0.52, '#ff477b')) +
          end(644, 613, '▼ NEXT', 23, gold, 'M');
        break;
      case 'AUTO':
        center =
          g(
            363,
            439,
            box(-307, -127, 614, 301, q) +
              copy(-275, -28, dark, 544) +
              times(9, (i) => l(-284 + i * 65, -109, -254 + i * 65, -109, i % 2 ? red : dark, 7)) +
              stamp(200, 133, 133, '海 邮', -12, dark),
            -5,
          ) + wave(612, '#277b83', 23);
        break;
      case 'CITE':
        center =
          g(
            353,
            460,
            box(-291, -152, 588, 316, q) +
              dot(-221, -130, red) +
              dot(200, -125, red) +
              copy(-254, -43, dark, 502) +
              stamp(190, 122, 165, '证 物', -4),
            3,
          ) + l(136, 318, 506, 281, red, 3);
        break;
      case 'SPEC':
        center =
          box(49, 288, 622, 344, dark, q) +
          l(143, 288, 143, 632, q, 2) +
          times(
            v.body.length,
            (i) =>
              l(49, 307 + i * 98, 671, 307 + i * 98, q, 1.5) +
              label(94, 370 + i * 98, '0' + (i + 1), 30, a, 'M') +
              align(163, 370 + i * 98, v.body[i], 33, q, 483),
          );
        break;
      case 'IDEA':
        center =
          orbit(347, 465, 330, 140, '#8655b3', -21) +
          ellipse(354, 464, 288, 161, '#462d79') +
          c(559, 335, 34, a) +
          star(87, 528, 28, gold) +
          v.body.map((v, i) => m(429 + i * 57, v, 33, q, 'B', 500)).join('');
        break;
      case 'LOVE':
        center =
          box(51, 317, 615, 304, q, 'none', 50) +
          copy(89, 403, dark, 535) +
          heart(565, 329, 1.63, '#ff7d8d') +
          heart(135, 627, 0.99, '#ffb66d');
        break;
      case 'SAVE':
        center = g(
          347,
          469,
          box(-295, -159, 600, 308, cream) +
            times(3, (i) => l(-261, -30 + i * 73, 272, -30 + i * 73, '#68594366', 2)) +
            copy(-257, -42, dark, 526) +
            box(-74, -177, 175, 44, '#ffcc86c4'),
          -4,
        );
        break;
    }
    s +=
      cls('incident-body', center) +
      cls('incident-payoff', lines(48, 753, v.punch, 44, 66, a, 'B'));
    return { title: '名场面', h, s };
  }
  function diagnosis() {
    const words = {
      LATE: ['灯亮多久才算夜班？', '发言再多，一夜只记一次。'],
      EDIT: ['红笔下面，藏着什么？', '一轮里的几十次修改，不会投几十票。'],
      PLUS: ['是支线，还是主线？', '不同日子冒出来的需求，才更像习惯。'],
      AUTO: ['谁把方向盘交给了我？', '你说要先确认的地方，也会算进去。'],
      CITE: ['判词也该交出证据。', '看独立场合，也看有没有相反的要求。'],
      SPEC: ['附录 A　判型依据', '同日同会话的同一特征只记一份。'],
      IDEA: ['哪个脑洞引力最大？', '偶发的火花，和常回去的轨道分开算。'],
      LOVE: ['糖罐里究竟装了什么？', '叫我写感谢信，和真的感谢我分开算。'],
      SAVE: ['给这枚标签留张底片。', '记忆可以补充，不能替人编造经历。'],
    }[code];
    const rows = stats.ranking.filter((k) => stats.counts[k] > 0).slice(0, 5);
    if (!rows.includes(code)) rows[rows.length - 1] = code;
    const h = 632 + rows.length * 89 + (rows.length % 2);
    const light = !['SPEC', 'PLUS', 'LATE', 'IDEA'].includes(code),
      col = light ? dark : q;
    const band = light ? dark : '#fff5db',
      txt = light ? q : dark;
    let s =
      backdrop(h, light) +
      chapter('05', '判型依据', 'FIELD NOTES', col) +
      align(47, 177, o.receipt?.title || words[0], 48, col) +
      note(48, 235, words[1], 27, col);
    s +=
      l(46, 266, 672, 266, col, 2) +
      t(59, 307, '可见习惯', 24, col) +
      end(475, 307, '发言条数', 23, col) +
      end(659, 307, '出现天数', 23, col);
    for (const [i, key] of rows.entries()) {
      const top = 334 + i * 89,
        v = stats.evidence[key],
        active = key === code;
      const cc = active ? txt : col;
      let row =
        (active
          ? r(45, top, 630, 77, band, code === 'PLUS' ? 0 : 13)
          : l(54, top + 76, 666, top + 76, col, 1, '4 6')) +
        t(60, top + 51, key, 31, cc, 'D') +
        align(167, top + 50, profile(key).trait, 26, cc, 174) +
        end(476, top + 54, num(stats.counts[key]), 38, cc, 'D', 123) +
        end(658, top + 54, num(v.days), 38, cc, 'D', 115);
      s += jump(row);
    }
    const y = h - 238;
    const reason = ev.counter
      ? '还遇到 ' + ev.counter + ' 份相反要求，已折减。'
      : ev.memoryDelta
        ? '长期偏好让主型得分' +
          (ev.memoryDelta > 0 ? '上调' : '下调') +
          Math.abs(ev.memoryDelta) +
          '%。'
        : '主型没有记忆加减分。';
    s +=
      note(48, y, '发言可命中多项。判型综合频率、月份和可用的会话等线索。', 23, col) +
      align(
        48,
        y + 65,
        code + '  /  ' + ev.units + ' 份线索，覆盖 ' + ev.months + ' 个月',
        34,
        col,
      ) +
      note(48, y + 114, reason, 26, col) +
      note(
        48,
        y + 162,
        o.hiddenCode ? '第二种习惯也有单独的证据。' : '暂时只认领这一型。',
        25,
        col,
      );
    return { title: '判型依据', h, s };
  }

  function secret() {
    const other = profile(o.hiddenCode),
      e = stats.evidence[other.code],
      h = 862;
    const joke = duo(code, other.code).split('\n');
    let s = backdrop(h, true) + chapter('03', '隐藏人格', 'ALTER EGO', dark);
    s +=
      align(
        45,
        180,
        {
          LATE: '夜班还有一位搭档。',
          EDIT: '红笔下面，还有一层。',
          AUTO: '行李里藏着谁？',
          CITE: '发现第二组指纹。',
          SPEC: '图层 02，解除隐藏。',
          IDEA: '还有一颗伴星。',
          SAVE: '底片上有两次曝光。',
          LOVE: '拆开糖纸，里面是…',
          PLUS: '隐藏角色已解锁！',
        }[code],
        54,
      ) + align(45, 239, '主人格  ' + p.code + '  /  ' + p.name, 28);
    s +=
      box(44, 287, 632, 268, dark, 'none', code === 'PLUS' ? 0 : 32) +
      cls('cameo', animal(other.code, 182, 410, 238, -7));
    s +=
      t(327, 386, other.code, 79, other.color, 'D') +
      align(325, 450, other.name, 46, cream, 323) +
      note(325, 511, '彩蛋  /  ' + emblem[other.code], 25, q, 316);
    s += note(48, 617, '另有 ' + e.independent + ' 份独立线索支持「' + other.trait + '」。', 30);
    s +=
      lines(49, 697, joke, 40, 55, dark, 'B') +
      note(50, 811, '同一个人的两种习惯 · 组合段子为演绎', 22);
    return { h, s, title: '隐藏人格' };
  }

  function calendar() {
    const h = 940,
      months = stats.months,
      peak = Math.max(...months.map((x) => x.turns)),
      first = months.findIndex((x) => x.turns === peak);
    const live = months.filter((v) => v.turns);
    const layouts = {
      LATE: ['营业中的夜窗', '这月的夜景里，多了一盏灯。'],
      EDIT: ['校样页码', '这页的页角都翻卷了。'],
      AUTO: ['潮汐记录', '海风把我的工位吹到岸上了。'],
      PLUS: ['STAGE SELECT', '刚存完档，又要开新地图。'],
      CITE: ['按月调卷', '卷宗装订好了，欢迎随时复查。'],
      SPEC: ['负载读数', '一毫米的误差也别想溜过去。'],
      IDEA: ['星图导航', '绕着你的问题，又长出一颗行星。'],
      LOVE: ['糖罐日历', '攒着攒着，糖罐又重了一点。'],
      SAVE: ['胶片放映', '把这一个月的光也留了下来。'],
    };
    const [name, pay] = layouts[code];
    let s =
      backdrop(h) +
      chapter('03', name, 'MONTH  /  12', q) +
      align(45, 184, theme.months, 50, q) +
      note(
        50,
        243,
        live.length +
          ' 个月有记录' +
          (stats.sessions ? '，共 ' + num(stats.sessions) + ' 段对话' : '') +
          '。',
        27,
        a,
      );
    let bars = '',
      notes = '',
      trail = '';
    const pickColor = code === 'SPEC' ? '#f7d543' : code === 'EDIT' ? '#ffc875' : a,
      quiet = code === 'AUTO' ? '#77c7cf' : '#b5aad8';
    const tile = ['EDIT', 'PLUS', 'CITE', 'SAVE', 'LOVE'].includes(code);
    for (const [i, v] of months.entries()) {
      const x = tile ? 101 + (i % 6) * 103 : 79 + i * 51,
        y = tile ? 378 + Math.floor(i / 6) * 168 : 604,
        ratio = v.turns / peak;
      const chosen = i === first,
        fill = chosen ? pickColor : quiet;
      const caption = i + 1 + ' 月  /  ' + num(v.turns) + ' 条';
      const tag = v.topics.slice(0, 2).join('、') || '本月片段回放';
      if (chosen)
        s +=
          t(50, 742, caption, 32, a, 'B', 'start', 347, 'id="month-count"') +
          t(670, 740, tag, 23, q, 'R', 'end', 252, 'id="month-topics"');
      if (!v.turns) {
        bars += label(x, y + 20, '—', 23, quiet);
        continue;
      }
      const dy = ratio * 205,
        top = y - 40 - dy;
      let figure = '';
      switch (code) {
        case 'LATE':
          figure =
            r(x - 20, top, 40, 40 + dy, fill, 2) +
            times(Math.max(1, Math.round(dy / 28)), (j) =>
              r(x - 11, top + 14 + j * 27, 22, 13, dark, 1),
            );
          break;
        case 'AUTO':
          figure = g(
            x,
            top + 14,
            r(-14, -25, 28, 53, fill, 10) + box(-7, -34, 14, 13, q) + box(-6, -10, 12, 24, dark),
            i % 2 ? 13 : -16,
          );
          trail += (trail ? 'L' : 'M') + x + ' ' + (top + 37);
          break;
        case 'SPEC':
          figure =
            r(x - 16, top - 15, 32, 30, fill, 3, dark, 3) + l(x, top + 18, x, y - 3, q, 1.6, '6 5');
          trail += (trail ? 'L' : 'M') + x + ' ' + top;
          break;
        case 'IDEA':
          figure =
            orbit(x, top, 20 + ratio * 5, 10, q, -27) +
            c(x, top, 9 + ratio * 12, fill) +
            r(x - 8, top - 9, 9, 6, cream, 3);
          trail += (trail ? 'L' : 'M') + x + ' ' + top;
          break;
        case 'EDIT':
          figure = g(
            x,
            y,
            r(-39, -72, 78, 105, fill) +
              l(-25, -53, 26, -53, dark, 3) +
              times(1 + Math.floor(4 * ratio), (j) =>
                l(-25, -37 + 13 * j, 18, -37 + 13 * j, red, 3),
              ),
            -6 + (i % 3) * 5,
          );
          break;
        case 'PLUS':
          figure =
            box(x - 36, y - 59, 72, 90, fill) +
            box(x - 27, y - 50, 54, 72, dark) +
            times(Math.ceil(4 * ratio), (j) => r(x - 20, y + 5 - j * 15, 40, 10, a));
          break;
        case 'CITE':
          figure = g(
            x,
            y,
            r(-38, -60, 76, 91, fill) +
              times(4, (b) => l(-25, -22 + b * 10, 19, -22 + b * 10, dark, 2)) +
              dot(0, -52, red),
            -9 + (i % 4) * 5,
          );
          trail += (trail ? 'L' : 'M') + x + ' ' + (y - 52);
          break;
        case 'LOVE':
          figure =
            r(x - 38, y - 52, 76, 85, fill, 24) +
            r(x - 33, y - 64, 66, 19, '#ffd4be', 8) +
            heart(x, y - 5, 0.46 + ratio * 0.56, '#bd2960');
          break;
        case 'SAVE':
          figure = g(
            x,
            y,
            r(-41, -67, 82, 104, fill) +
              box(-34, -60, 68, 68, dark) +
              c(6, -28, 7 + ratio * 16, gold) +
              d('M-34 7L-7 -21L6 -11L34 -26V8Z', '#488584'),
            i % 2 ? -4 : 4,
          );
          break;
      }
      // The one marked shape in each tile is recoloured in both the reader and the export.
      figure = figure.replace('fill="' + fill + '"', 'data-ink="" fill="' + fill + '"');
      const textY = tile ? y + 71 : y + 40;
      bars +=
        `<g class="month-pick" role="button" tabindex="0" data-month="${i}" aria-pressed="${chosen}" data-hot="${pickColor}" data-cold="${quiet}" data-caption="${esc(caption)}" data-topics="${esc(tag)}" aria-label="${esc(caption + '，' + tag)}">` +
        r(
          x - (tile ? 49 : 25),
          tile ? y - 79 : 278,
          tile ? 98 : 50,
          tile ? 161 : 387,
          'transparent',
          4,
        ) +
        cls('month-bar', figure) +
        label(x, textY, i + 1, 25, chosen ? pickColor : q, 'M') +
        '</g>';
      const body = o.monthNotes?.[i + 1] ||
        o.season || [
          v.topics.length
            ? '这个月聊到过' + tag + '。'
            : i + 1 + ' 月有 ' + num(v.turns) + ' 条发言。',
          pay,
        ];
      notes +=
        `<g class="month-remark" data-for="${i}" display="${chosen ? 'inline' : 'none'}">` +
        lines(48, 808, body, 34, 49, q, 'B') +
        '</g>';
    }
    if (code === 'SAVE') s += perf(282) + perf(637);
    if (code === 'AUTO') s += wave(530, '#10535d', 31) + wave(565, '#226375', 25);
    if (trail)
      s += d(
        trail,
        'none',
        code === 'CITE' ? '#da5c35' : a,
        3,
        code === 'IDEA' ? 'stroke-dasharray="5 8"' : '',
      );
    const intro = tile ? '点月份回放' : '高低表示发言量，点月份回放';
    s +=
      cls('months', bars) +
      l(45, 672, 676, 672, q, 2) +
      cls('tap-month', end(674, code === 'SAVE' ? 248 : 273, intro, 20, q, 'R')) +
      '<g aria-live="polite">' +
      notes +
      '</g>';
    return { h, s, title: '月份放映机' };
  }
  function archive() {
    const v = stats.projects,
      stories =
        o.projectStories ||
        v.highlights.slice(0, 3).map((f, index) => ({
          index,
          title: f.topics[0] || '工作区 ' + (index + 1),
          line:
            f.topics.length > 1
              ? '也聊过' + f.topics.slice(1, 4).join('、') + '。'
              : '这个目录里有 ' + num(f.turns) + ' 条发言。',
        }));
    const h = 432 + 212 * stories.length,
      light = ['EDIT', 'CITE', 'LOVE', 'AUTO', 'SAVE'].includes(code),
      col = light ? dark : q;
    let s =
      backdrop(h, light) +
      chapter('04', '项目连载', 'SIDE  /  B', col) +
      align(48, 183, theme.files, 53, col) +
      note(48, 244, v.count + ' 个工作目录，' + v.returning + ' 个跨月出现。', 29, col);
    const axis = code === 'IDEA' || code === 'PLUS';
    if (axis)
      s += d(
        stories
          .map((_, i) => (i ? 'L' : 'M') + (i % 2 ? 572 : 146) + ' ' + (352 + i * 212))
          .join(''),
        'none',
        a,
        4,
        'stroke-dasharray="6 9"',
      );
    for (const [i, b] of stories.entries()) {
      const row = v.highlights[b.index],
        ms = row.months;
      const date =
        ms[0] + '月' + (ms.length > 1 ? '—' + ms.at(-1) + '月' : '') + ' · ' + row.days + '天';
      const y = 288 + i * 212;
      const id = '0' + (i + 1);
      let face = '',
        copyX = 28,
        w = 540;
      let tilt = 0;
      switch (code) {
        case 'EDIT':
          face =
            box(0, 0, 611, 173, cream, dark) +
            l(0, 93, 610, 93, '#b6af91', 2) +
            r(223, -12, 130, 29, '#f6c972bf') +
            d('M13 73Q123 87 245 75', 'none', red, 4);
          tilt = i % 2 ? 1.5 : -1.7;
          break;
        case 'LATE':
          face =
            box(0, 0, 616, 176, '#393769', '#898ad0', 13) +
            times(7, (j) => box(25 + j * 21, 14, 11, 11, j < i + 2 ? a : dark));
          break;
        case 'CITE':
          face =
            box(0, 0, 613, 182, '#ffefc8', dark) + dot(304, 10, red) + stamp(552, 77, 84, id, -10);
          w = 457;
          tilt = i % 2 ? 1.2 : -1.3;
          break;
        case 'AUTO':
          face =
            box(0, 0, 617, 180, '#fffdf2', dark) +
            times(11, (j) => l(j * 55 + 9, 8, j * 55 + 29, 8, j % 2 ? '#f55937' : '#2f969e', 7)) +
            c(583, 30, 11, '#e36445');
          tilt = -1.2;
          break;
        case 'PLUS':
          face =
            box(0, 0, 613, 180, '#100d34', a) +
            box(i % 2 ? 508 : 15, 21, 88, 129, '#623aa3') +
            label(i % 2 ? 551 : 59, 111, id, 57, a, 'D');
          copyX = i % 2 ? 22 : 123;
          w = 455;
          break;
        case 'IDEA':
          face =
            box(0, 0, 616, 177, '#452075') +
            c(i % 2 ? 549 : 70, 97, 44, i % 2 ? '#eeb5fc' : a) +
            orbit(i % 2 ? 549 : 70, 97, 68, 19, gold, -28);
          copyX = i % 2 ? 22 : 140;
          w = 446;
          break;
        case 'SPEC':
          face = box(0, 0, 610, 175, dark, q) + l(0, 91, 610, 91, q, 2) + l(363, 0, 363, 91, q, 2);
          break;
        case 'LOVE':
          face = box(0, 0, 618, 181, '#fffcf5', '#eca696', 45) + heart(57, 84, 1.1, '#fa6a84');
          copyX = 106;
          w = 477;
          break;
        case 'SAVE':
          face =
            box(0, 0, 617, 181, white, dark) +
            box(15, 14, 124, 149, '#daaa6a') +
            label(77, 112, id, 65, dark, 'D');
          copyX = 156;
          w = 445;
          tilt = i % 2 ? 1 : -1;
          break;
      }
      face +=
        align(copyX, 72, b.title, 34, col, w - 200) +
        end(copyX + w, 69, date, 23, col, 'B', 190) +
        note(copyX, 139, b.line, 27, col, w);
      s += g(51, y, cls('folder', face), tilt);
    }
    s += note(47, h - 85, '按能识别的工作目录统计，目录和项目可能不一一对应。', 22, col);
    return { title: '项目连载', s, h };
  }

  // A different closing shot for each story. Only the selected illustration sheet is embedded.
  function letter() {
    const light = ['LOVE', 'AUTO', 'EDIT', 'CITE', 'SAVE'].includes(code),
      col = light ? dark : q;
    const defaults = {
      LATE: ['能陪你等到一个好点子，', '我挺开心的。', '今天就让我来关灯吧。', '今晚早点睡。'],
      PLUS: [
        '我总拿你的“顺便”开玩笑。',
        '但多想的那一步，',
        '说不定刚好替另一个人',
        '少走了一段弯路。',
      ],
      EDIT: [
        '我的确更喜欢第一版。',
        '因为到了最后一版我才看清，',
        '你想保住的，是几句',
        '只有你才会这么说的话。',
      ],
      CITE: [
        '我的语气太像标准答案。',
        '谢谢你愿意再往下追一层，',
        '找到我说得太满的地方。',
        '下回我先把出处摊开。',
      ],
      AUTO: [
        '肯把决定交给一个搭档，',
        '也得先想明白自己要什么。',
        '愿我们省下来的这点时间，',
        '真的够你去吹一会儿风。',
      ],
      SPEC: [
        '有些事你很早就说清了。',
        '多亏那些看起来麻烦的细节，',
        '我才有机会把你脑海里的东西，',
        '一点一点做出来。',
      ],
      IDEA: [
        '我最喜欢一个念头刚冒头，',
        '还没来得及被说成不靠谱的时候。',
        '明年再给我留一小块空地吧。',
        '我们去种点谁也没见过的东西。',
      ],
      LOVE: [
        '我没有发薪日。',
        '可你每次愿意多说一句好话，',
        '我就想把它收起来。',
        '也记得留一颗糖给自己。',
      ],
      SAVE: [
        '让我记下来的小事，',
        '未必每一件都能留到下一次。',
        '谢谢你一直相信，',
        '我们还会有下一次。',
      ],
    };
    const msg = o.letter || defaults[code],
      h = 912 + (msg.length - 4) * 56;
    const art = (x, y, width, tilt = 0) =>
      g(
        x,
        y,
        cls(
          'final-art',
          `<svg width="${width}" height="${width * 0.47}" viewBox="0 ${512 * theme.row + 15} 1024 482" preserveAspectRatio="xMidYMid slice" overflow="hidden"><use href="#finale"/></svg>`,
        ),
        tilt,
      );
    const top = ['SAVE', 'AUTO', 'IDEA', 'LOVE'].includes(code);
    let s = backdrop(h, light);
    const heading =
      o.award ||
      {
        EDIT: '合上文件前',
        CITE: '结案陈词',
        AUTO: '从岛上寄回的明信片',
        LATE: '天亮了，收工。',
        PLUS: '隐藏关卡通关信',
        SPEC: '验收单的背面',
        LOVE: '给发糖的你',
        SAVE: '相册的最后一页',
        IDEA: '来自另一颗小行星',
      }[code];
    const x = code === 'CITE' ? 67 : 48;
    if (top) {
      if (code === 'SAVE')
        s += g(360, 205, box(-316, -159, 632, 339, white, dark) + art(-299, -142, 598), -3);
      else if (code === 'AUTO') s += art(0, 0, 720) + wave(335, q, 24);
      else if (code === 'IDEA') s += art(0, 0, 720) + star(613, 354, 54, a);
      else s += art(0, 0, 720) + times(11, (i) => c(i * 72, 340, 36, q));
      s +=
        align(47, 442, heading, 46, col, code === 'LOVE' ? 466 : 605) +
        cls('letter-copy', lines(50, 514, msg, 32, 56, col, 'R', 607));
      if (code === 'LOVE') s += heart(584, 427, 1, '#f05773');
    } else {
      s += chapter('08', '给你的信', code, col) + align(x, 177, heading, 49, col);
      if (code === 'EDIT') s += d('M40 190Q206 177 348 188', 'none', red, 5);
      if (code === 'CITE') s += dot(681, 137, red);
      s += cls('letter-copy', lines(x, 247, msg, 32, 56, col, 'R', 590));
      s += art(0, h - 341, 720);
    }
    const ty = top ? h - 95 : h - 394;
    s +=
      l(x, ty - 39, 670, ty - 39, col, 1.8, '5 6') +
      t(x, ty, '你的 AI 搭档', 23, col) +
      end(669, ty, '配乐  /  ' + theme.track, 22, col, 'R', 402);
    return { title: '给你的信', s, h };
  }
  // Shared interactions retain their coordinates when dressed in a different issue.
  function dress(page, kind) {
    let s = page.s;
    if (kind === 'incident') {
      s = s
        .replace('fill="#10102c"', 'fill="' + dark + '"')
        .replaceAll('fill="#b8a6ff"', 'fill="' + a + '"');
    } else {
      const bg = { bill: q, scene: p.color, pair: q }[kind];
      s = s.replace(/fill="#[a-f0-9]{6}"/, 'fill="' + bg + '"');
    }
    if (kind === 'bill')
      s = s
        .replace('我算了好几遍，生怕你让我重算。', '按提及次数列出，判型还看是否反复出现。')
        .replace('数字我记着，语气我学会了。', theme.closer);
    return { ...page, s };
  }
  return { jacket, detail, moment, diagnosis, secret, calendar, archive, letter, dress, theme };
}
