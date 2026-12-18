// Offline export of a trusted, self-contained Human Yearbook file.
// The marker limits accidental misuse. It does not authenticate untrusted HTML.
import { spawnSync } from 'node:child_process';
import {
  accessSync,
  constants,
  existsSync,
  lstatSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

class ExportIssue extends Error {}
const usage = '用法  node export.mjs "年报.html" "年报.png" 或 "角色.gif"';
const MiB = 1024 * 1024;
function chrome() {
  const win = process.platform === 'win32';
  const apps =
    process.platform === 'darwin'
      ? ['/Applications', join(homedir(), 'Applications')].flatMap((root) => [
          join(root, 'Google Chrome.app/Contents/MacOS/Google Chrome'),
          join(root, 'Chromium.app/Contents/MacOS/Chromium'),
        ])
      : win
        ? [process.env.LOCALAPPDATA, process.env.ProgramFiles, process.env['ProgramFiles(x86)']]
            .filter(Boolean)
            .flatMap((root) => [
              join(root, 'Google/Chrome/Application/chrome.exe'),
              join(root, 'Chromium/Application/chrome.exe'),
            ])
        : [];
  const names = win
    ? ['chrome.exe', 'chromium.exe']
    : ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];
  const paths = (process.env.PATH ?? '')
    .split(delimiter)
    .filter(Boolean)
    .flatMap((dir) => names.map((n) => join(dir, n)));
  const choices = process.env.HY_CHROME_PATH
    ? [resolve(process.env.HY_CHROME_PATH)]
    : [...apps, ...paths];
  for (const p of choices) {
    try {
      accessSync(p, constants.X_OK);
      return p;
    } catch {
      /* try another known executable */
    }
  }
  throw new ExportIssue(
    '未找到本机 Chrome 或 Chromium。可以设置 HY_CHROME_PATH，或在年报内直接保存长图。',
  );
}

function checkedHtml(file) {
  let raw;
  try {
    const stat = lstatSync(file);
    if (!stat.isFile() || stat.size > 64 * MiB) throw new Error();
    raw = readFileSync(file, 'utf8');
  } catch {
    throw new ExportIssue('请选择不超过 64 MiB 的本地年报 HTML 文件。');
  }
  const marker =
    /<meta\s+name=["']generator["']\s+content=["']Human Yearbook (?:0\.[34567]|2\.0)["']\s*\/?\s*>/i;
  const header = raw.split(/<\/head\s*>|<body\b/i, 1)[0];
  if (!marker.test(header))
    throw new ExportIssue('该文件缺少 Human Yearbook 年报标识，已取消导出。');
  const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data: blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">`;
  const start = /<head\b[^>]*>/i;
  return start.test(header)
    ? raw.replace(start, '$&' + policy)
    : raw.replace(marker, policy + '$&');
}

function fileFromDOM(output, gif) {
  const body = output.lastIndexOf('<body');
  const text =
    body < 0
      ? null
      : output
          .slice(body)
          .match(
            /^<body\b[^>]*>\s*<pre\b[^>]*\bid=["']hy-out["'][^>]*>([^<]*)<\/pre>\s*<\/body>/i,
          )?.[1]
          ?.trim();
  if (!text || text === 'ERROR')
    throw new ExportIssue('年报没有完成绘制。请打开 HTML 检查内容，或在报告内重新保存。');
  if (!/^[a-zA-Z0-9+/]+={0,2}$/.test(text) || text.length % 4 !== 0)
    throw new ExportIssue('没有生成可用的图片。');
  const png = Buffer.from(text, 'base64');
  if (gif) {
    if (
      png.subarray(0, 6).toString() !== 'GIF89a' ||
      png.at(-1) !== 59 ||
      png.length < 800 ||
      png.readUInt16LE(6) !== 420 ||
      png.readUInt16LE(8) !== 530 ||
      !png.includes('NETSCAPE2.0')
    )
      throw new ExportIssue('角色动图没有完整生成。');
    return png;
  }
  if (
    png.length < 57 ||
    png.subarray(0, 16).toString('hex') !== '89504e470d0a1a0a0000000d49484452' ||
    png.subarray(-12).toString('hex') !== '0000000049454e44ae426082' ||
    !png.readUInt32BE(16) ||
    !png.readUInt32BE(20) ||
    !png.includes('IDAT')
  )
    throw new ExportIssue('图片格式不正确或数据不完整，未创建文件。');
  return png;
}

function run(args) {
  if (args.length === 1 && ['-h', '--help'].includes(args[0])) return console.log(usage);
  if (args.length !== 2 || !/\.html$/i.test(args[0]) || !/\.(?:gif|png)$/i.test(args[1]))
    throw new ExportIssue(usage);
  const [input, target] = args.map((v) => resolve(v)),
    gif = /\.gif$/i.test(target);
  if (existsSync(target)) throw new ExportIssue('目标文件已存在，请另选文件名。');
  const html = checkedHtml(input),
    bin = chrome();
  const root = mkdtempSync(join(tmpdir(), 'hy-export-'));
  try {
    const copy = join(root, 'report.html');
    writeFileSync(copy, html, { flag: 'wx', mode: 0o600 });
    const page = pathToFileURL(copy);
    page.hash = gif ? 'hy-gif' : 'hy-export';
    const result = spawnSync(
      bin,
      [
        '--headless',
        // Large, full-height print canvases may exceed GPU command buffer limits.
        '--disable-gpu',
        '--user-data-dir=' + join(root, 'profile'),
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-extensions',
        '--disable-background-networking',
        '--disable-component-update',
        '--disable-sync',
        '--no-pings',
        '--host-resolver-rules=MAP * ~NOTFOUND',
        '--proxy-server=http://127.0.0.1:9',
        '--dump-dom',
        '--virtual-time-budget=30000',
        page.href,
      ],
      { cwd: root, timeout: 90000, killSignal: 'SIGKILL', maxBuffer: 128 * MiB, windowsHide: true },
    );
    // Some Chrome builds exit 2 during shutdown after writing the complete DOM.
    // Only this shutdown case can proceed to the same strict output validation.
    const lateShutdown =
      result.status === 2 &&
      result.stderr?.includes('Teardown watchdog expired') &&
      result.stdout?.subarray(-128).toString().trimEnd().endsWith('</html>');
    if (result.error || (result.status !== 0 && !lateShutdown))
      throw new ExportIssue(
        '本机浏览器未能完成导出。请检查 Chrome 是否可用，或使用年报内的保存功能。',
      );
    const png = fileFromDOM(result.stdout.toString('utf8'), gif);
    try {
      writeFileSync(target, png, { flag: 'wx', mode: 0o600 });
    } catch (e) {
      throw new ExportIssue(
        e.code === 'EEXIST'
          ? '目标文件已存在，请另选文件名。'
          : '未能写入文件。请检查目标目录、磁盘空间和权限。',
      );
    }
    console.log(
      gif ? 'GIF 420 × 530' : 'PNG ' + png.readUInt32BE(16) + ' × ' + png.readUInt32BE(20),
    );
  } finally {
    try {
      rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
      console.error('浏览器临时目录未及时清理，请检查系统临时目录中的 hy-export 文件夹。');
    }
  }
}

try {
  run(process.argv.slice(2));
} catch (e) {
  console.error(e instanceof ExportIssue ? e.message : '本地导出未完成。');
  process.exitCode = 1;
}
