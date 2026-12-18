// Rebuild nine offline reports from nine synthetic, non-personal biographies.
// This module is never imported by the personal-report command.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { order, storyFor } from './fiction.mjs';
import { buildReport } from '../src/report.mjs';
import { editions } from '../src/editions.mjs';
import people from '../src/characters.js';

export function indexPage() {
  const tabs = order
    .map((code, j) => {
      const { color, name } = people.profile(code);
      return `<button data-id="${code}" style="--tone:${color}" aria-pressed="${!j}" title="${editions[code].title + editions[code].sub}"><b>${code}</b>${name}</button>`;
    })
    .join('');
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>人类使用报告 2.0 · 九场首映</title>
  <style>
    *{box-sizing:border-box}html,body{margin:0;height:100%;background:#121021;color:#fff5e2;font:14px system-ui,-apple-system,"PingFang SC",sans-serif}
    body{display:flex;flex-direction:column;color-scheme:dark}header{display:flex;align-items:center;padding:9px 14px;gap:17px;border-bottom:1px solid #ffffff18}
    strong{letter-spacing:.05em;white-space:nowrap;line-height:1.5}strong small{display:block;letter-spacing:.12em;font-size:10px;color:#c2b8db}
    nav{flex:1;display:flex;align-items:stretch;gap:6px;overflow:auto;scrollbar-width:none}
    button{font:inherit;font-size:12px;background:none;border:1px solid #fff2;color:#eee;border-radius:9px;letter-spacing:.02em;text-align:left;padding:4px 11px 6px;flex:1;white-space:nowrap;cursor:pointer}
    button b{display:block;letter-spacing:.07em;color:var(--tone);font-size:13px}
    button[aria-pressed=true]{background:var(--tone);color:#16132e;font-weight:700}button[aria-pressed=true] b{color:inherit}
    button:hover{border-color:var(--tone)}
    iframe{flex:1;border:0;min-height:0;width:100%}
    @media(max-width:850px){header{gap:8px;padding:7px 8px}strong{font-size:12px}strong small{font-size:9px;letter-spacing:0}button{font-size:11px;padding:3px 8px}}
  </style><header><strong>九场首映 <small>2.0　虚构样报</small></strong><nav aria-label="左右滑动切换年报">${tabs}</nav></header>
  <script>
    const tabs=[...document.querySelectorAll('button')];
    function play(){
      const el=tabs.find(t=>t.dataset.id===location.hash.slice(1))||tabs[0];
      tabs.forEach(t=>t.setAttribute('aria-pressed',t===el));
      el.scrollIntoView({inline:'center',block:'nearest'});
      // Discard the old browsing context (including its AudioContext) before starting the next film.
      document.querySelector('iframe')?.remove();
      const frame=document.createElement('iframe');frame.title=el.textContent;frame.allow='autoplay; clipboard-write';frame.src=el.dataset.id+'.html';
      document.body.appendChild(frame);
    }
    tabs.forEach(t=>t.onclick=()=>{if(location.hash==='#'+t.dataset.id)play();else location.hash=t.dataset.id});
    addEventListener('hashchange',play);play();
  </script></html>`;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length !== 3) throw Error('node examples/showcase.mjs <新的输出目录>');
  const dest = resolve(process.argv[2]);
  mkdirSync(dest);
  for (const expected of order) {
    const input = storyFor(expected);
    console.log(
      expected,
      input.stats.hiddenCode || '—',
      input.stats.total,
      input.stats.sessions,
      input.stats.days,
    );
    writeFileSync(join(dest, expected + '.html'), buildReport(input), { flag: 'wx', mode: 0o600 });
  }
  writeFileSync(join(dest, 'index.html'), indexPage(), { flag: 'wx', mode: 0o600 });
}
