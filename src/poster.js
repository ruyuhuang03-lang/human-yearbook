const { profile, drawAnimal, duo, codes } = require('./characters.js');
const ink = '#1b1a18',
  paper = '#fff9e8',
  red = '#f4452e';
const styles = ['收藏卡', '工牌', '封面'];
function renderPoster(
  canvas,
  {
    code,
    partner = null,
    variant = 0,
    alternate = false,
    moment = null,
    year,
    demo = false,
    weak = false,
    stat = null,
    collection = false,
    fragment = false,
  },
) {
  const p = profile(code),
    q = partner ? profile(partner) : null,
    color = p.color;
  const line1 = q ? duo(code, partner) : moment || (alternate ? p.alt : p.quote);
  const quote = line1.split('\n');
  const meta = fragment
    ? '片段版 · 暂定'
    : collection
      ? '图鉴'
      : demo
        ? '虚构样本'
        : weak
          ? '暂定类型'
          : '年度类型';
  const name = q ? p.name + ' × ' + q.name : p.name,
    tag = q ? code + ' × ' + partner : code;
  const detail =
    stat && !q
      ? p.trait + '相关 ' + stat.hits + ' 条  /  共 ' + stat.total + ' 条发言'
      : q
        ? '双人限定  /  HUMAN DUO'
        : '人类使用报告   /   ' + year;
  canvas.width = 1080;
  canvas.height = 1440;
  const c = canvas.getContext('2d');
  c.imageSmoothingQuality = 'high';
  function box(x, y, w, h, fill, r = 0, stroke = 0, edge = ink) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.lineWidth = stroke;
      c.strokeStyle = edge;
      c.stroke();
    }
  }
  function line(x, y, x2, y2, width = 3, col = ink, dash = []) {
    c.beginPath();
    c.setLineDash(dash);
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    c.lineWidth = width;
    c.strokeStyle = col;
    c.stroke();
    c.setLineDash([]);
  }
  function write(str, x, y, size, max, align = 'left', fill = ink, font = 'Z') {
    c.font =
      font === 'A'
        ? '400 ' + size + 'px Anton,Impact,sans-serif'
        : font === 'M'
          ? 'bold ' + size + 'px "Courier New",monospace'
          : '900 ' + size + 'px Display,"PingFang SC",sans-serif';
    c.fillStyle = fill;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(str, x, y, max);
  }
  function star(x, y, r, fill = ink, n = 4, ratio = 0.28) {
    c.beginPath();
    for (let i = 0; i < 2 * n; i++) {
      const a = (i * Math.PI) / n,
        s = i % 2 === 0 ? r : r * ratio;
      c.lineTo(x + Math.sin(a) * s, y + Math.cos(a) * s);
    }
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  function bars(x, y, w, h) {
    for (let i = 0; i < w - 10;) {
      let bw = [3, 6, 7, 2, 10, 4, 2][i % 7];
      box(x + i, y, bw, h, ink);
      i += bw + 3 + (i % 5);
    }
  }
  function dots(x, y, w, h, col = ink) {
    c.save();
    c.globalAlpha = 0.2;
    for (let j = 0; j < h; j += 15)
      for (let i = (j % 2) * 7; i < w; i += 15) {
        c.beginPath();
        c.arc(x + i, y + j, 2, 0, Math.PI * 2);
        c.fillStyle = col;
        c.fill();
      }
    c.restore();
  }
  function portrait(y, size) {
    if (q) {
      const offset = variant === 1 ? 202 : 225,
        side = variant === 1 ? 392 : 440;
      drawAnimal(c, code, 540 - offset, y, side);
      drawAnimal(c, partner, 540 + offset, y, side);
    } else drawAnimal(c, code, 540, y, size);
  }
  function speech(y, fill = ink) {
    write(quote[0], 540, y, 60, 898, 'center', fill);
    write(quote[1], 540, y + 80, 60, 898, 'center', fill);
  }
  function robot(x, y, fill = ink, bg = paper) {
    box(x, y, 80, 49, fill, 18);
    box(x + 36, y - 10, 8, 16, fill);
    box(x + 32, y - 20, 16, 16, fill, 9);
    for (const dx of [22, 48]) box(x + dx, y + 12, 10, 24, bg, 6);
  }
  if (variant === 0) {
    box(0, 0, 1080, 1440, color);
    box(30, 30, 1020, 1380, paper, 40, 6);
    robot(70, 79);
    write('人类使用报告', 172, 101, 40, 313);
    write(year ? 'HUMAN YEARBOOK  /  ' + year : 'HUMAN YEARBOOK', 990, 99, 30, 460, 'right', ink, 'M');
    line(65, 155, 1015, 155, 5);
    box(65, 183, 950, 722, color, 28, 5);
    dots(84, 570, 906, 320);
    write(tag, 108, 347, q ? 160 : 218, 720, 'left', ink, 'A');
    if (!q) {
      write('NO.', 965, 243, 38, 100, 'right', ink, 'M');
      write(p.num, 965, 325, 96, 120, 'right', ink, 'A');
    }
    if (!q) {
      star(163, 624, 47);
      star(222, 553, 22);
      star(892, 526, 48);
      star(892, 778, 24);
    }
    portrait(q ? 662 : 623, q ? 450 : 559);
    write(name, 540, 999, q ? 78 : 112, 915, 'center');
    speech(1137);
    line(72, 1297, 1008, 1297, 3, ink, [13, 10]);
    write(meta + '   /   ' + (stat && !q ? detail : 'AGENT 评语存档'), 80, 1351, 30, 692);
    bars(797, 1326, 198, 52);
  } else if (variant === 1) {
    box(0, 0, 1080, 1440, ink);
    dots(5, 5, 1075, 1435, paper);
    box(78, 78, 937, 1310, '#050505', 62);
    box(62, 62, 937, 1310, paper, 62);
    box(62, 62, 937, 210, color, [62, 62, 0, 0]);
    box(415, 105, 240, 35, ink, 18);
    write('人类工牌', 121, 209, 57, 415);
    write('STAFF ID  /  ' + year, 943, 209, 36, 430, 'right', ink, 'M');
    box(110, 313, 841, 487, color, 17, 5);
    dots(126, 327, 814, 450);
    portrait(553, q ? 430 : 466);
    write(tag, 112, 913, 142, 795, 'left', ink, 'A');
    write(name, 113, 1033, 77, 830);
    line(111, 1104, 950, 1104, 4);
    write('“' + quote[0] + quote[1] + '”', 115, 1160, 43, 821);
    write(detail, 116, 1234, 33, 740);
    write('HUMAN YEARBOOK   •   ' + meta, 114, 1304, 30, 635, 'left', ink, 'M');
    bars(767, 1276, 184, 54);
  } else {
    box(0, 0, 1080, 1440, color);
    write('人类使用报告', 51, 77, 44, 400);
    write(year + '  /  ' + meta, 1025, 77, 35, 449, 'right');
    line(47, 125, 1033, 125, 6);
    write(tag, 540, 391, q ? 334 : 399, 996, 'center', ink, 'A');
    dots(24, 604, 1032, 363);
    star(172, 761, 115, paper, 15, 0.78);
    star(926, 687, 50);
    star(120, 900, 45);
    portrait(704, q ? 460 : 669);
    c.save();
    c.translate(540, 1063);
    c.rotate(-0.042);
    box(-565, -82, 1130, 164, ink);
    write(name, 0, 0, 105, 980, 'center', paper);
    c.restore();
    write(quote.join(''), 540, 1234, 55, 967, 'center');
    line(46, 1311, 1034, 1311, 4);
    write(detail, 49, 1365, 32, 670);
    write('HUMAN YEARBOOK', 1034, 1365, 31, 308, 'right', ink, 'M');
  }
  // Small seeded flecks give all three print layouts the same paper finish.
  let seed = 87;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  c.fillStyle = '#2d1d1114';
  for (let i = 0; i < 32000; i++) {
    c.fillRect(rand() * 1080, rand() * 1440, rand() * 2.7, rand() * 1.9);
  }
}

// The complete illustrated roster doubles as a social post.
function rosterPoster(canvas, year) {
  canvas.width = 1440;
  canvas.height = 1800;
  const c = canvas.getContext('2d');
  c.imageSmoothingQuality = 'high';
  function rect(x, y, w, h, fill, stroke = 0, r = 0) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = ink;
      c.lineWidth = stroke;
      c.stroke();
    }
  }
  function txt(s, x, y, size, width, align = 'left', color = ink, font = 'Display') {
    c.fillStyle = color;
    c.font = (font === 'Anton' ? '400 ' : '900 ') + size + 'px ' + font + ',sans-serif';
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(s, x, y, width);
  }
  rect(0, 0, 1440, 1800, paper);
  rect(56, 44, 88, 54, ink, 0, 15);
  rect(96, 29, 8, 18, ink);
  rect(90, 21, 20, 20, ink, 0, 10);
  for (const dx of [78, 110]) rect(dx, 57, 12, 27, paper, 0, 6);
  txt('人类使用报告', 162, 71, 40, 320);
  txt('HUMAN YEARBOOK     /     ' + year, 1382, 72, 39, 580, 'right', ink, 'Anton');
  rect(56, 122, 1328, 5, ink);
  txt('你的 Agent 眼里，', 51, 209, 87, 771);
  txt('你是哪型人类？', 1383, 209, 87, 593, 'right', '#e73825');
  for (let i = 0; i < 9; i++) {
    const p = profile(codes[i]),
      x = 56 + (i % 3) * 450,
      y = 294 + Math.floor(i / 3) * 464;
    rect(x + 5, y + 7, 426, 437, ink, 0, 21);
    rect(x, y, 426, 437, p.color, 4, 21);
    txt(p.code, x + 21, y + 50, 57, 215, 'left', ink, 'Anton');
    txt(p.num, x + 403, y + 39, 29, 60, 'right', ink, 'Anton');
    drawAnimal(c, p.code, x + 215, y + 151, 238);
    txt(p.name, x + 213, y + 298, 46, 392, 'center');
    const lines = p.quote.split('\n');
    txt(lines[0], x + 213, y + 360, 27, 391, 'center');
    txt(lines[1], x + 213, y + 398, 27, 391, 'center');
  }
  rect(55, 1701, 1330, 4, ink);
  txt('今年，轮到 Agent 给你写年报了。', 58, 1748, 32, 825);
  txt('VOL. 01    /    ALL 9 TYPES', 1384, 1746, 33, 390, 'right', ink, 'Anton');
}

module.exports = { renderPoster, rosterPoster };
