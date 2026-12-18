import { writeFileSync } from 'node:fs';
import { buildReport } from './src/report.mjs';
async function main(args) {
  const usage = '用法  node yearbook.mjs --out 年报.html < examples/demo.json';
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) return console.log(usage);
  if (args.length !== 2 || args[0] !== '--out' || !args[1].toLowerCase().endsWith('.html'))
    throw new TypeError(usage);
  const parts = [];
  let length = 0;
  for await (const chunk of process.stdin) {
    length += chunk.length;
    if (length > 256 * 1024) throw new TypeError('输入过长。只需要聚合数字和脱敏文案。');
    parts.push(chunk);
  }
  let data;
  try {
    data = JSON.parse(Buffer.concat(parts).toString('utf8'));
  } catch {
    throw new TypeError('请通过标准输入提供一个年报 JSON 对象。');
  }
  const html = buildReport(data);
  writeFileSync(args[1], html, { flag: 'wx', mode: 0o600 });
  console.log('已生成独立 HTML，可在报告里保存整张长图。');
}
main(process.argv.slice(2)).catch((e) => {
  console.error(
    e.code === 'EEXIST'
      ? '目标文件已存在，请使用新文件名。'
      : e instanceof TypeError || e instanceof RangeError
        ? e.message
        : '年报生成失败，请检查素材和交付目录。',
  );
  process.exitCode = 1;
});
