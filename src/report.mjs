import { editions } from './editions.mjs';
import { readFileSync } from 'node:fs';
import { normalize } from './input.mjs';
import { art, chapters, esc, invite, partnerCards } from './story.mjs';
import people from './characters.js';
const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const icon = (d) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  d +
  '"/></svg>';
const down = icon('M12 2v14m-5-5 5 5 5-5M4 15v5q0 1 2 1h12q2 0 2-1v-5');
const copy = icon(
  'M9 8H19Q21 8 21 10V19Q21 21 19 21H10Q8 21 8 19V10Q8 8 9 8 M15 4V3H4Q3 3 3 5V15H4',
);
const replay = icon('M3 11a9 9 0 1 1 2 7M3 4v7h7');
const mark =
  '<svg viewBox="0 0 42 33" fill="currentColor" aria-hidden="true"><path d="M19 4h4v8h-4z"/><circle cx="21" cy="4" r="4"/><rect x="4" y="10" width="34" height="22" rx="7"/><path d="M0 17h42v9H0z"/><path d="M13 16h4v10h-4zM25 16h4v10h-4z" fill="#191637"/></svg>';
function picture(id, name) {
  return (
    '<img hidden id="' +
    id +
    '" alt="" src="data:image/png;base64,' +
    readFileSync(new URL('../assets/' + name + '.png', import.meta.url)).toString('base64') +
    '">'
  );
}
const pause = icon('M8 5V19M16 5V19');
const volume = icon('M4 10h3l5-5v14l-5-5H4zM16 9q3 3 0 6M19 6q6 6 0 12');
const film = icon('M3 5h18v14H3ZM7 5V19M17 5V19M3 10H7M3 14H7M17 10H21M17 14H21');
function cabinet(code) {
  return (
    '<dialog id="studio" aria-labelledby="reelsTitle"><div class="dialogTitle"><strong id="reelsTitle">九型放映室</strong><span id="reelCount">01 / 09</span><button class="closeBtn">关闭</button></div>' +
    '<div id="movie"><canvas id="poster" width="840" height="1060" aria-label="动态角色卡"></canvas><img hidden id="developed" alt="保存这张角色动图"></div>' +
    '<div class="reel-controls"><button id="prev" aria-label="上一只">←</button><select id="actor" aria-label="选择想看的角色">' +
    people.codes
      .map(
        (c) =>
          '<option ' +
          (code === c ? 'selected ' : '') +
          'value="' +
          c +
          '">' +
          c +
          ' · ' +
          people.profile(c).name +
          '</option>',
      )
      .join('') +
    '</select><button id="next" aria-label="下一只">→</button></div>' +
    '<p id="gifNote" role="status">角色动图不含个人统计和聊天内容</p><button id="develop" class="action primary">保存角色 GIF</button><a class="action primary" hidden id="gifFile" download>下载 GIF</a></dialog>'
  );
}
export function buildReport(input) {
  const o = normalize(input);
  const pages = chapters(o);
  const theme = editions[o.code];
  const roles = Object.fromEntries(
    people.codes.map((code) => {
      const { name, color, num, quote } = people.profile(code);
      return [
        code,
        {
          code,
          name,
          color,
          num,
          ...(code === o.code && o.hiddenCode ? { hidden: o.hiddenCode } : {}),
          quote: quote.split('\n'),
        },
      ];
    }),
  );
  const scripts = [
    'gif',
    'raccoon',
    'act-a',
    'act-b',
    'stage',
    'score',
    'sound',
    'player',
    'lineup',
    'chapters',
  ]
    .map((name) => read('motion/' + name + '.js'))
    .join('\n;\n');
  const boot =
    'window.HYactors={};window.HYroles=' +
    JSON.stringify(roles).replaceAll('<', '\\u003c') +
    ';window.HYowner=' +
    JSON.stringify(o.code) +
    ';';
  const name = people.profile(o.code).name;
  const nav = pages
    .map(
      ({ title }, i) =>
        '<button data-jump="' +
        i +
        '"><span>' +
        String(i + 1).padStart(2, '0') +
        '</span>' +
        title +
        '</button>',
    )
    .join('');
  const credits = ['Noto', 'Anton']
    .map((f) => read('../assets/' + f + '-OFL.txt'))
    .join('\n')
    .replaceAll('--', '—');
  return [
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">',
    '<meta name="generator" content="Human Yearbook 2.0">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';img-src data: blob:;font-src data:;base-uri 'none';form-action 'none'\">",
    '<meta name="theme-color" content="' + theme.dark + '">',
    '<title>' +
      o.year +
      ' 人类使用报告 · ' +
      o.code +
      ' ' +
      name +
      (o.fragment ? ' · 片段版' : '') +
      '</title>',
    '<style>' +
      read('reader.css') +
      read('motion/show.css') +
      read('motion/edition.css') +
      '</style>',
    '<!--' +
      credits +
      '--></head><body data-theme="' +
      o.code +
      '" style="--base:' +
      theme.dark +
      ';--gold:' +
      theme.accent +
      '">',
    '<div id="horizon" aria-hidden="true"></div>',
    '<div id="progress"  aria-hidden="true"></div>',
    '<header><div class="brand">' +
      mark +
      'HUMAN<br>YEARBOOK</div><small>' +
      o.year +
      (o.fragment ? ' 对话片段' : ' 人类使用报告') +
      '</small><small class="track">♫ ' +
      theme.track +
      '</small><nav aria-label="年报目录">' +
      nav +
      '</nav></header>',
    '<div class="actions" id="tools"><div id="readout"><b id="counter">01</b> / ' +
      String(pages.length).padStart(2, '0') +
      ' <span class="full" id="part">年度封面</span></div>',
    '<div class="switches"><button id="toggle" title="暂停动效" aria-label="暂停动效">' +
      pause +
      '</button><button id="audio" aria-label="轻点开启配乐" title="轻点开启配乐" aria-pressed="false" data-sound="pending">' +
      volume +
      '<span aria-hidden="true" class="audio-tip">轻点开启配乐</span></button></div>',
    '<button class="action primary" data-save>' +
      down +
      '<span class="full">保存长图</span><span class="compact">长图</span></button>',
    '<button class="action" data-reels>' +
      film +
      '<span class="full">角色动图</span><span class="compact">动图</span></button>',
    '<button id="promptBtn">' +
      copy +
      '<span class="full">邀请朋友测</span><span class="compact">测一测</span></button></div>',
    '<main aria-label="年报">' +
      art(o, pages) +
      '<button id="stage" hidden aria-label="点一下，看看新消息"><canvas width="1080" height="771" id="theater"></canvas><svg viewBox="0 256 720 514" aria-hidden="true"><use href="#editions"/></svg><span class="pat"><i></i>戳一下</span></button></main>',
    '<footer><button class="action primary" id="replay" data-jump="0">' +
      replay +
      '重看一遍</button><button class="action" data-save>' +
      down +
      '保存整张长图</button><button class="partner" data-reels>九型放映室 · 领走你的动图 ↗</button><button class="partner" id="meet">朋友测完了？来张双人合照 ↗</button></footer>',
    '<dialog id="code" aria-labelledby="codeTitle"><h2 id="codeTitle">你的 AI 会把你画成哪一只？</h2><p id="hint">复制这段话，发给你常用的 Agent。</p>',
    '<div id="castPreview" aria-hidden="true"></div><textarea readonly aria-label="通用口令" id="promptText">' +
      esc(invite.text) +
      '</textarea>',
    '<button class="action primary" data-copy>' +
      copy +
      '复制口令，立马开测</button><button class="action closeBtn">关闭</button></dialog>',
    '<dialog id="preview" aria-label="年报长图预览"><div><p>长按图片保存</p><a class="action primary" id="download" download="' +
      o.year +
      '-' +
      o.code +
      '-人类使用报告.png">下载</a><button class="closeBtn">关闭</button></div><img id="picture" alt="完整年报长图"></dialog>',
    '<dialog id="pair" aria-labelledby="pairTitle"><div class="dialogTitle"><label id="pairTitle" for="other">朋友的类型</label><select id="other">' +
      people.codes
        .map(
          (c) =>
            '<option value="' +
            c +
            '"' +
            (c === (o.code === 'PLUS' ? 'EDIT' : 'PLUS') ? ' selected' : '') +
            '>' +
            c +
            ' · ' +
            people.profile(c).name +
            '</option>',
        )
        .join('') +
      '</select><button class="closeBtn">关闭</button></div>',
    '<img id="duo" alt="双人合照"><p id="pairInfo">正在拍照…</p><a class="action primary" id="take" download data-owner="' +
      o.code +
      '">保存合照</a></dialog>',
    cabinet(o.code),
    picture('citySource', 'moon-city'),
    o.code === 'LATE' ? '' : picture('inkSource', 'night-shift'),
    partnerCards(o.code),
    '<div role="status"  id="toast"></div>',
    '<script>' + boot + scripts + ';\n' + read('reader.js') + '</script></body></html>',
  ].join('\n');
}
