// Closed vocabularies: no extracted words, filenames, paths, or project identifiers
// leave the analyzer. Topics describe mentions, not completed or shipped projects.
import './engine.js';

export const topics = Object.freeze({
  games: [
    '游戏玩法',
    /小游戏|游戏|关卡|手柄|玩家|像素风|战斗系统|gameplay|\b(?:games?|unity|godot)\b/i,
  ],
  slides: [
    '演示文稿',
    /幻灯片|演示文稿|讲稿|演示稿|路演|课件|\b(?:pptx?|powerpoint|keynote|slides?|deck)\b/i,
  ],
  data: [
    '数据分析',
    /数据分析|取数|查数|看板|数据表|报表|可视化|透视表|转化率|数据源|数据清洗|数据库|\b(?:sql|analytics|dashboard|dataset|pivot table)\b/i,
  ],
  video: [
    '视频剪辑',
    /视频|分镜|运镜|剪辑|字幕|配音|口播|\b(?:videos?|storyboard|subtitles?|voiceover)\b/i,
  ],
  art: [
    '插画设计',
    /画风|插画|海报|生图|画面|配图|图标|绘本|头像|画一[张幅个]|设计图|插图|\b(?:illustration|artwork|poster|illustrate|draw|logo|mascot)\b/i,
  ],
  web: [
    '网站界面',
    /网站|网页|前端|交互|按钮|界面|小程序|落地页|响应式|\b(?:ui|ux|css|html|website|frontend|web page|landing page)\b/i,
  ],
  notes: [
    '知识整理',
    /知识库|长期记忆|记忆库|双链|笔记库|知识管理|整理笔记|\b(?:obsidian|knowledge base|notion|long.term memory)\b/i,
  ],
  words: [
    '写作编辑',
    /写作|润色|文案|小说|文风|故事|选题|公众号|长文|写[一篇个]*文章|改稿|\b(?:copywriting|novel|story|essay|rewrite|article)\b/i,
  ],
  sheets: [
    '表格公式',
    /表格|公式|工作表|单元格|飞书多维表|\b(?:excel|spreadsheets?|formulas?|sheets?|xlsx)\b/i,
  ],
  agents: [
    '自动化工具',
    /智能体|工作流|自动化|定时任务|插件|技能包|脚本|\b(?:agents?|skills?|automation|workflows?|cron|mcp)\b/i,
  ],
  code: [
    '代码开发',
    /代码|开发|仓库|接口|调试|报错|部署|编译|脚本|构建|\b(?:bug|debug|code|coding|refactor|git|github|python|api|deploy)\b/i,
  ],
  study: [
    '学习备考',
    /备考|知识点|学习计划|讲解|题目|复习|英语|练习题|单词|语法|\b(?:exams?|study|grammar|explain|homework)\b/i,
  ],
  travel: [
    '出行规划',
    /旅行|旅游|机票|行程|酒店|自驾|路线规划|\b(?:trip|itinerary|flight|hotel)\b/i,
  ],
  food: [
    '做饭吃饭',
    /食谱|菜谱|做饭|晚餐|午餐|早餐|下厨|烘焙|\b(?:meal|dinner|recipe|lunch|cooking)\b/i,
  ],
  music: ['音乐创作', /音乐|旋律|编曲|作曲|歌词|和弦|乐谱|\b(?:music|song|lyrics|chords)\b/i],
});
const actions = {
  draft: /想法|点子|构思|方案|原型|草稿|初稿|设计|brainstorm|draft|prototype/i,
  revise: /改回|重写|重做|再改|优化|修改|调整|rewrite|revise|refactor/i,
  check: /验收|核对|核实|测试|检查|复核|验证|查证|\b(?:verify|test|check|review)\b/i,
  publish: /发布|上线|开源|导出|部署|分享|\b(?:deploy|publish|release|export|share)\b/i,
};

function bucket() {
  return {
    turns: 0,
    months: new Set(),
    days: new Set(),
    sessions: new Set(),
    topics: new Map(),
    actions: {},
  };
}
function summarize(b) {
  return {
    turns: b.turns,
    days: b.days.size,
    sessions: b.sessions.size,
    months: [...b.months].sort((a, b) => a - b),
    mentions: [...b.topics]
      .sort(([a, x], [b, y]) => y - x || a.localeCompare(b, 'en'))
      .slice(0, 4)
      .map(([topic, count]) => ({ topic, count })),
    actions: b.actions,
  };
}
function collect(b, date, day, session, hits, verbs) {
  b.turns++;
  b.months.add(date.month);
  b.days.add(day);
  if (session) b.sessions.add(session);
  for (const hit of hits) b.topics.set(hit, (b.topics.get(hit) || 0) + 1);
  for (const v of verbs) b.actions[v] = (b.actions[v] || 0) + 1;
}
export function history(messages, year, timeZone) {
  const groups = new Map(),
    byDay = new Map(),
    byMonth = new Map();
  const rules = Object.entries(topics),
    verbs = Object.entries(actions);
  for (const { at, session, project, text } of messages) {
    const date = Yearbook.parseDate(at, timeZone);
    if (date?.year !== year || !text.trim()) continue;
    const day = date.month * 100 + date.day;
    const hits = rules.filter(([, v]) => v[1].test(text)).map(([k]) => k);
    const matched = verbs.filter(([, re]) => re.test(text)).map(([k]) => k);
    if (!byMonth.has(date.month)) byMonth.set(date.month, bucket());
    collect(byMonth.get(date.month), date, day, session, hits, matched);
    if (!project) continue;
    if (!groups.has(project)) groups.set(project, bucket());
    collect(groups.get(project), date, day, session, hits, matched);
    if (!byDay.has(day)) byDay.set(day, new Set());
    byDay.get(day).add(project);
  }
  const ranked = [...groups.values()]
    .map(summarize)
    .sort(
      (a, b) =>
        b.days - a.days ||
        b.turns - a.turns ||
        a.months[0] - b.months[0] ||
        JSON.stringify(a).localeCompare(JSON.stringify(b), 'en'),
    );
  const breadth = [...byDay.values()].map((v) => v.size);
  return {
    count: groups.size,
    tracked: ranked.reduce((n, v) => n + v.turns, 0),
    returning: ranked.filter((row) => row.months.length >= 2).length,
    multiDays: breadth.filter((n) => n > 1).length,
    busiestDay: Math.max(0, ...breadth),
    highlights: ranked.slice(0, 8),
    calendar: [...byMonth]
      .sort(([a], [b]) => a - b)
      .map(([month, b]) => ({ month, ...summarize(b) })),
  };
}
