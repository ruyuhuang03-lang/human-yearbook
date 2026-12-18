'use strict';
// Standalone, fixed public copy. Only the public repository and a generic request.
const QRCode = require('qrcode');
const fs = require('node:fs');
const path = require('node:path');
const repo = 'https://github.com/ruyuhuang03-lang/human-yearbook';
const lines = [
  '按这个项目的 SKILL.md，翻翻今年的旧账，',
  '给我做份有声动画版《人类使用报告》。',
  '嘴损点，别上传聊天记录。',
];
const text = [...lines, repo].join('\n');
const qr = QRCode.create([{ data: text, mode: 'byte' }], {
  errorCorrectionLevel: 'M',
  version: 10,
});
const size = qr.modules.size;
const rows = Array.from({ length: size }, (_, i) =>
  qr.modules.data.slice(i * size, (i + 1) * size).join(''),
);
const width = size + 8;
const runs = rows.flatMap((row, y) =>
  Array.from(
    row.matchAll(/1+/g),
    (match) =>
      'M' +
      (4 + match.index) +
      ' ' +
      (4 + y) +
      'h' +
      match[0].length +
      'v1H' +
      (4 + match.index) +
      'z',
  ),
);
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
  width +
  ' ' +
  width +
  '" width="' +
  width * 6 +
  '" height="' +
  width * 6 +
  '" shape-rendering="crispEdges" role="img" aria-label="扫码复制人类使用报告口令"><path fill="#fff" d="M0 0h' +
  width +
  'v' +
  width +
  'H0z"/><path fill="#000" d="' +
  runs.join('') +
  '"/></svg>\n';
fs.writeFileSync(
  path.join(__dirname, 'invite.json'),
  JSON.stringify({ text, repo, lines, size, rows }, null, 2) + '\n',
);
fs.writeFileSync(path.join(__dirname, 'invite.svg'), svg);
console.log(
  'bytes, version, mask pattern, matrix side:',
  Buffer.byteLength(text),
  qr.version,
  qr.maskPattern,
  size,
);
