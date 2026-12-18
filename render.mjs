// Optional local renderer. The skill ships ready-made cards for hosts without a drawing library.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { codes, setSheet } from './src/characters.js';
import art from './src/poster.js';
const require = createRequire(import.meta.url);
const asset = (name) => fileURLToPath(new URL('./assets/' + name, import.meta.url));
export async function draw(options) {
  const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
  GlobalFonts.registerFromPath(asset('display.woff2'), 'Display');
  GlobalFonts.registerFromPath(asset('anton.woff2'), 'Anton');
  setSheet(await loadImage(asset('cast.png')));
  const canvas = createCanvas(1080, 1440);
  if (options.code === 'ALL') art.rosterPoster(canvas, options.year);
  else art.renderPoster(canvas, options);
  return canvas;
}
async function run() {
  const str = { type: 'string' };
  const { values: v } = parseArgs({
    options: {
      code: str,
      partner: str,
      year: str,
      out: str,
      style: str,
      first: str,
      second: str,
      fragment: { type: 'boolean' },
    },
  });
  if (
    ![...codes, 'ALL'].includes(v.code) ||
    (v.partner && !codes.includes(v.partner)) ||
    !v.out?.endsWith('.png') ||
    !/^\d{4}$/.test(v.year) ||
    !['0', '1', '2'].includes(v.style || '0')
  )
    throw Error();
  if (
    (v.first || v.second) &&
    (!v.first || !v.second || [v.first, v.second].some((s) => [...s].length > 16 || /[\r\n]/.test(s)))
  )
    throw Error();
  const options = {
    code: v.code,
    year: v.year,
    partner: v.partner,
    variant: Number(v.style || 0),
    fragment: !!v.fragment,
    moment: v.first && v.first + '\n' + v.second,
  };
  const canvas = await draw(options);
  writeFileSync(v.out, canvas.toBuffer('image/png'), { flag: 'wx', mode: 0o600 });
  console.log('PNG ready');
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  run().catch((e) => {
    const msg =
      e.code === 'MODULE_NOT_FOUND'
        ? '未装可选绘图库，直接使用 cards/ 中的角色图。'
        : e.code === 'EEXIST'
          ? '请用新的文件名。'
          : '使用 --year YYYY --code EDIT --out card.png，个性评语两行，每行不超过 16 字。';
    console.error(msg);
    process.exitCode = 1;
  });
