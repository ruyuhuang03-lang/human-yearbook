/* Yearbook: local, inspectable matching rules. No records leave this function. */
(() => {
  'use strict';
  const codes = Object.freeze([
    'EDIT',
    'AUTO',
    'LATE',
    'PLUS',
    'CITE',
    'SPEC',
    'IDEA',
    'LOVE',
    'SAVE',
  ]);
  const mapCodes = (fn) => Object.fromEntries(codes.map((c) => [c, fn(c)]));
  const zeros = () => mapCodes(() => 0);

  // A text can support several traits, but earns at most one hit per trait.
  const signals = {
    EDIT: /再(?:来|出|做|写|画|给|搞|调|换|试)(?:我|个|一个)?[一1两二三四五几\d]+版|换(?:一|个|一种)?(?:版|种|个说法|个风格)|改(?:回|稿|写|成|为|一下|一点|一点点|一改|得|掉|版|下|几处|几个)|(?:帮我|重新|再|还要|微|小|继续|反复|多次|往回|来回)(?:帮我)?(?:修改|调整|润色|改|优化|精简|缩短)|修改(?:一下|下|稿|意见)|重(?:写|画|做|来|构一下|排)|撤(?:回|销)|回(?:到|退到)(?:上|前|第|原)|还(?:是|原成)(?:用|要|上|前|第|原).{0,6}版|不够.{1,6}(?:再|改)|太(?:长|短)了|\b(?:revise|rewrite|redo|undo|revert|try again|another (?:version|draft)|go back to|make it (?:shorter|longer))\b/i,
    AUTO: /你来设计|你设计|你来定|你定吧|全权交给你|你(?:自己|来)?(?:看着办|看着来|搞定|全权|安排|决定|定吧|做主|自行|自己来)|(?:放手|直接|自行|自主|全权|自动|全自动|一口气|全程)(?:帮我|给我|去|把.{0,15})?(?:做|办|搞|写|改|出|执行|完成|处理|生成|操作|决定|跑|推进|解决|实现|开发|发布|上线|交付|开干)|(?:别|不(?:用|必|需要|要)|无需|无须)(?:再|反复|每次|先)?(?:问|等我|跟我确认|向我确认|确认|请示)|全(?:都|部)?交给你|交给你了|只要结果|自己(?:想办法|决定)|\b(?:just (?:do|ship|implement|fix) it|you decide|go ahead|do it yourself|take care of it|no need to ask|without (?:asking|confirmation)|use your (?:own )?judg[e]?ment)\b/i,
    LATE: /(?:经常|习惯|喜欢|偏好|总是|常常|常在|倾向于)(?:在)?(?:熬夜|深夜|夜里|半夜|凌晨|通宵)|夜猫子|(?:凌晨|深夜|半夜).{0,8}(?:工作|写代码|开工|效率高|办公|在线)|\bnight owl\b|\bwork(?:s|ing)? (?:late at night|after midnight)\b/i,
    PLUS: /顺(?:便|带|手)|(?:还|另外|然后|同时|再|额外|继续|也|能不能|要|想)(?:帮我|给我|多|再|要|得|想|一并|需要|额外|增加)?(?:加(?:上|个|一|入|点|几|些|到|多|两|进)|增加|补充|补上|补个|附上|做(?:一|个)|支持|包含|带上|实现|考虑|拓展|扩展)|再加|追加|加(?:一个|个|一下|上).{0,8}(?:需求|功能|模块|选项|页面)|还有(?:一个|个|一点|件事)|\b(?:while you(?:'re| are) at it|also (?:add|include|support|build|make)|one more (?:thing|feature)|add (?:another|one more)|in addition|by the way)\b/i,
    CITE: /来源|出处|信源|查证|查一下|查一查|查资料|查阅|查找证据|我要证据|核(?:实|对|验|查)|复核|求证|佐证|引用|原文链接|参考文献|交叉验证|验(?:证|算)(?:一下|下|数据|真伪|结果|来源|是否|过|准确)|事实(?:检查|核查)|有(?:什么)?(?:依据|证据)|给(?:我|出)?(?:链接|证据|依据)|联网(?:搜|查)|搜(?:一下|一搜|集资料)|别(?:瞎|乱)?编|\b(?:cite|citations?|fact[- ]?check|verify|sources?|evidence|references?|cross[- ]?check|double[- ]?check|look it up)\b/i,
    SPEC: /(?:偏好|喜欢|首选|保持|偏爱|倾向于)(?:用|使用)?(?:表格|列表|分点|短句|格式|条列|分条)|按(?:照)?(?:以下|这|下面)[一二三四五六七八九十两几\d]+(?:条|点|步)|严格(?:按照?|遵循|执行|限制|控制)|必须(?:要|有|在|包含|用|按|遵守|遵循|满足|保留|符合|是)|(?:按|照|遵循|参考|符合|用|以|统一|规定|固定|以下|下面的?).{0,12}(?:格式|模[板版]|规范|结构|规则|标准|步骤|示例|样式|体例)|(?:输出|返回|整理成|生成|提供|列成|做成|写成|使用|请用|只用|给我)(?:为|的|一份|一个|一张|成|纯|以下|标准|严格)?\s*(?:表格|markdown|json|csv|yaml|xml|html|列表|大纲)|(?:限定|限制|控制|至少|至多|最多|不少于|不(?:要|能|得)?超过|小于|大于|恰好|正好)(?:在|为)?\s*[零一二三四五六七八九十百千万两\d]+\s*(?:个|字|项|条|段|页|分|秒|行|点|列)|\d+\s*字(?:以[内上下]|左右|以内)|(?:具体|格式|输出|如下|详细|以下)要求|要求(?:如下|有|是)|逐条(?:列出|说明|执行)|\b(?:must include|exactly \d+|at (?:most|least) \d+|no more than|in (?:a )?(?:table|markdown|json|csv)|follow (?:this|the) (?:format|template)|return only|output only)\b/i,
    IDEA: /脑(?:暴|洞)|头脑风暴|发散|灵感|点子|创意|奇思妙想|假如|假设(?:我|你|有|一下)|如果(?:我|有|可以|把|让).{0,24}(?:怎么样|会怎样|会不会|怎么办|怎么做|可不可以|能不能)|(?:帮我|一起|想要|请你|再)?想(?:一想|想|一下|出|些|几个|一[些个]|[\d两三四五六七八九十]+个).{0,12}(?:方向|名字|主题|选题|玩法|方案|想法|创意|主意|标题|可能性)|(?:给|列|提供|来)(?:我|出)?(?:一?些|几个|[\d两三四五六七八九十]+(?:种|个|套)).{0,8}(?:方向|方案|想法|主意|可能性)|有什么.{0,8}(?:想法|建议|可能性|玩法)|\b(?:brainstorm(?:ing)?|what if|ideas?|inspiration|creative ways|imagine if)\b/i,
    LOVE: /谢谢|多谢|感谢|辛苦|麻烦你了|拜托啦|太棒|真棒|很棒|好棒|太赞|牛[逼哇啊]|厉害|你真(?:行|好|强|会|聪明)|爱你|很喜欢|干得漂亮|做得(?:好|不错|很|太|真)|给你点赞|好耶|👍|❤|🫶|\b(?:thanks?|thank you|well done|great (?:job|work)|nice work|awesome|amazing|love (?:it|you)|appreciate (?:it|your))\b/i,
    SAVE: /记住|记下来|下次(?:也|还|再|要|请|记得|就|都|直接|沿用)|(?:从今|今|以|之|往)后(?:也|还|都|一律|统一|默认|请|记得|沿用|遵循|优先|固定|继续|按|用)|长期(?:记忆|保存|规则|偏好)|[写存加]入.{0,8}(?:记忆|知识库|规则|偏好|档案)|(?:保[存留]|记录|更新|添加|同步|维护).{0,12}(?:偏好|记忆|规则|习惯|知识库)|永久(?:保存|记忆|保留)|沿用(?:上次|之前|原来|以前)|复用(?:已有|上次|以前|之前|经验)|照旧|\b(?:remember (?:this|that|to|my)|from now on|in future (?:chats|sessions)|next time|save (?:this|my) (?:to|in|preference)|keep (?:this|that) in mind|as (?:before|last time))\b/i,
  };
  // Only count explicit opposites. A different top trait alone is not a contradiction.
  const opposite = {
    EDIT: /一次(?:性)?(?:过|完成|到位|成稿|定稿)|一稿(?:过|定)|(?:不[想要用再]|别|避免|无需|拒绝|讨厌|禁止)(?:再|反复|频繁|来回|多次|重复)?(?:修改|改稿|返工|重写|重做|调整)|\b(?:no (?:more )?(?:edits|revisions)|first draft is final)\b/i,
    AUTO: /(?:先|必须|务必|需要|要|记得|每次都?|请)(?:先|向我|跟我|征得我)?(?:问我|征得|等我|确认|请示)|(?:经我|我|等我)(?:同意|批准|确认|允许)(?:后|了|才|再)|(?:别|不要|不得|禁止|不允许|不能)(?:直接|擅自|自主|自行|自动|全权)(?:做|执行|改|操作|决定|处理|行动|推进)|\b(?:ask me first|wait for (?:my )?(?:approval|confirmation)|ask before)\b/i,
    LATE: /(?:不|别|拒绝|避免|禁止)(?:再|要|能|喜欢|习惯)?(?:熬夜|通宵|在?凌晨|在?半夜|在?深夜)|早睡|(?:只在|限于)白天|\b(?:no late nights?|early to bed|daytime only)\b/i,
    PLUS: /(?:不|别|无需|避免|禁止|拒绝|讨厌)(?:再|要|得|准|随便|想|能)?(?:额外|随意|临时|中途|擅自)?(?:加需求|加功能|追加|增加功能|增加需求|扩展范围|扩大范围|扩需求|顺便)|只做(?:明确|原定|要求|指定)|\b(?:no (?:extra features|scope creep)|stay in scope)\b/i,
    CITE: /(?:不喜欢|不|别|无需|禁止|省略)(?:要|必|用|需要|再)?(?:提供|附上|给出|列出|查|标明)?(?:来源|出处|联网|查证|引用|复核|查资料|核实|核对|参考文献)|\bno (?:sources|citations|references)\b/i,
    SPEC: /格式(?:随意|不限|自由|无所谓)|不(?:要|用|必|需要|限制|限)(?:严格|固定|统一|遵循|套用|指定)?(?:格式|模[板版]|规范|表格)|自由发挥|\b(?:free[- ]?form|no fixed format)\b/i,
    IDEA: /(?:别|不|无需|禁止|避免)(?:要|用|再|必|需要)?(?:脑暴|发散|脑洞|想点子|头脑风暴)|只(?:要|给)(?:我)?一个方案|\b(?:no brainstorming|one solution only)\b/i,
    LOVE: /(?:免去|省去|别|不要|无需|不用|不必)(?:再)?(?:客套|客气|感谢|夸|说谢谢|道谢|寒暄)|\b(?:no pleasantries|skip (?:the )?small talk)\b/i,
    SAVE: /(?:不|别|无需|禁止)(?:必|要|用|得|再|需要)?(?:长期|永久|自动|记录|写入|保存)?(?:记住|保存|留下|记录|写入|记忆|偏好)|仅(?:限|用)本次|只(?:限|在|对)(?:本次|当前)(?:会话|对话)?(?:有效|使用)|\b(?:do not (?:remember|save)|don't (?:remember|save)|this (?:chat|session) only)\b/i,
  };

  // Keep this file standalone for agents that only have access to visible utterances.
  // Marks can identify a semantic equivalent, but never add a date or an absent quote.
  const identity = (value) => (typeof value === 'string' ? value.trim() : '');
  const cleanKey = (value) => value.toLowerCase().replace(/\s+/g, ' ').trim();
  const yearbookRequest =
    /人类使用(?:报告|年报)|(?:^|[\s/$])human-yearbook\b|翻翻今年的对话和记忆|我倒要看看自己是哪一型/i;
  const roster =
    /九命改稿猫|甩手掌柜豚|凌晨包工熊|顺便八爪鱼|出处缉查鸮|条条有狸|脑洞繁殖兔|情绪发薪柴|记忆外包象/g;
  function ownText(value) {
    let s = identity(value);
    if (
      !s ||
      yearbookRequest.test(s) ||
      ((s.startsWith('{') || s.startsWith('[')) &&
        /"(?:code|stats|hiddenCode|punch|messages|role)"\s*:/.test(s)) ||
      new Set(s.match(roster)).size >= 2 ||
      new Set(s.match(/\b(?:EDIT|AUTO|LATE|PLUS|CITE|SPEC|IDEA|LOVE|SAVE)\b/g)).size >= 4 ||
      /^#\s*AGENTS\.md instructions|^Automation:[^\n]*\n\s*Automation ID:|^This session is being continued from a previous conversation/i.test(
        s,
      )
    )
      return '';
    if (s.includes('<')) {
      s = s.replace(
        /<(instructions|user_instructions|heartbeat|system(?:-reminder)?|developer|assistant|tool(?:_result)?|environment_context|codex_delegation|task-notification|subagent_notification|bridge_context|bridge_instructions|quoted_text|blockquote|example|skill)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/gi,
        ' ',
      );
    }
    let fence = '';
    const lines = [];
    for (const raw of s.split(/\r?\n/)) {
      const row = raw.trim();
      if (fence) {
        if (row.startsWith(fence)) fence = '';
        continue;
      }
      if (/^(?:```|~~~)/.test(row)) {
        fence = row.slice(0, 3);
        continue;
      }
      if (
        !row ||
        /^(?:>|(?:assistant|system|developer|tool|bot|AI|机器人|助手|系统|引用原文|引用内容|示例|例句|样例|示例输入|示例输出|Example|Sample|Quote)\s*[:：])/i.test(
          row,
        )
      )
        continue;
      const line = row
        .replace(/「[^「」]*」|『[^『』]*』|“[^“”]*”|‘[^‘’]*’|"[^"]*"|`[^`]*`/g, ' ')
        .replace(/https?:\/\/\S+/gi, ' ')
        .trim();
      if (/[\p{L}\p{N}👍❤🫶]/u.test(line)) lines.push(line);
    }
    return lines.join('\n');
  }

  // Long scheduled instructions can differ by a run number or timestamp.
  // Do not erase short genuine repeats. They still count as turns but vote
  // at most once per day/session, irrespective of message volume.
  function templateKey(text) {
    if (text.length < 180) return '';
    const compact = cleanKey(text).replace(/\d+/g, '#');
    return compact.length >= 115 ? compact : '';
  }

  // Return counters separately. "先问我" is evidence against autonomy.
  // "不用问我" delegates, despite containing the same character sequence.
  const moreNegatives = {
    EDIT: /(?:不用|不要|不必|别|无需|禁止)(?:再|重新|继续)?(?:改|润色|调整|重写|返工|重来|重做|重画)|\b(?:don't|do not|never) (?:edit|revise|rewrite|redo)\b/i,
    AUTO: /(?:别|禁止|不要|不能|不允许)(?:你)?(?:擅自|自己|直接|自行|全权)?(?:做主|作主|决定|看着办|处理|执行|操作|安排)|先征得我的?同意/i,
    PLUS: /(?:不要|别|无需|不必|不用|不能|禁止)(?:顺便|继续|额外|再|随手|擅自)*(?:加|补|扩|增|追加)|\b(?:do not|don't) add\b/i,
    CITE: /(?:无须|不必|不用|不要|禁止|无需|别)(?:再|去|附|加|找|核对|标注|验证|给|查)*(?:核实|来源|证据|依据|链接|查证|搜|查|核对|验证)/,
    SPEC: /(?:不要|不必|不用|无需|别)(?:按|遵照|限制|固定|输出|用|做成).{0,8}(?:表格|模板|格式|结构|JSON|Markdown)/i,
    IDEA: /(?:不要|不用|别|不必|无需)(?:再|继续)?(?:提|想|给|出).{0,6}(?:主意|点子|创意|方案)/,
    LOVE: /(?:不必|不用|无需|不要|别)(?:再|说)?(?:说谢谢|谢谢|感谢|道谢|夸我)/,
    SAVE: /(?:不用|不要|不必|别|无需)(?:再|替我|帮我)?(?:记下来|记得|记住|留存|存入|保存|写入)/,
  };
  function scan(text, memory = false, marks) {
    const parts = text.replace(/\d{16,}/g, '#').split(/[，。！；？,;!?\n]+/);
    const yes = new Set(),
      no = new Set(),
      annotated = new Set();
    for (const c of codes) {
      if (!memory && c === 'LATE') continue;
      for (const part of parts) {
        const delegates =
          c === 'AUTO' &&
          /(?:别|不(?:用|必|需要|要)|无需|无须)(?:再|反复|每次|先)?(?:问我|跟我确认|向我确认|请示|确认)/.test(
            part,
          );
        if (!delegates && (opposite[c].test(part) || moreNegatives[c]?.test(part))) no.add(c);
        else if (signals[c].test(part)) yes.add(c);
        if (yes.has(c) && no.has(c)) break;
      }
    }
    if (Array.isArray(marks)) {
      for (const mark of marks.slice(0, 8)) {
        const c = mark?.code,
          span = identity(mark?.span);
        if (
          !codes.includes(c) ||
          c === 'LATE' ||
          no.has(c) ||
          span.length < 2 ||
          span.length > 96 ||
          !/[\p{L}]/u.test(span) ||
          !text.includes(span)
        )
          continue;
        yes.add(c);
        annotated.add(c);
      }
    }
    return { yes, no, annotated };
  }

  function canonicalZone(value) {
    if (value === undefined) return new Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    if (
      typeof value === 'string' &&
      value.length < 96 &&
      /^[A-Za-z][A-Za-z0-9+./_-]*$/.test(value)
    ) {
      try {
        return new Intl.DateTimeFormat('en', { timeZone: value }).resolvedOptions().timeZone;
      } catch {}
    }
    throw new RangeError('请使用有效的 IANA 时区名');
  }
  const zoneFormats = new Map();
  // Bare dates have no hour. Naive date-times are already local wall times.
  // An instant with a zone is converted once, never by chopping off its offset.
  function parseDate(at, timeZone) {
    const m =
      typeof at === 'string' &&
      /^(\d{4})-(\d\d)-(\d\d)(?:[Tt ]([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?([Zz]|[+-](?:[01]\d|2[0-3]):?[0-5]\d)?)?$/.exec(
        at,
      );
    if (!m) return null;
    const dayCheck = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (dayCheck.getUTCMonth() !== +m[2] - 1 || dayCheck.getUTCDate() !== +m[3]) return null;
    if (!m[5])
      return { year: +m[1], month: +m[2], day: +m[3], night: !!m[4] && +m[4] < 5, timed: !!m[4] };
    const date = new Date(at.replace(' ', 'T'));
    if (!Number.isFinite(date.getTime())) return null;
    if (timeZone !== undefined) {
      if (!zoneFormats.has(timeZone)) {
        const formatter = new Intl.DateTimeFormat('en-US', {
          timeZone: canonicalZone(timeZone),
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
          hour: 'numeric',
          hourCycle: 'h23',
        });
        if (zoneFormats.size >= 8) zoneFormats.clear();
        zoneFormats.set(timeZone, formatter);
      }
      const parts = Object.fromEntries(
        zoneFormats
          .get(timeZone)
          .formatToParts(date)
          .map(({ type, value }) => [type, +value]),
      );
      return {
        year: parts.year,
        month: parts.month,
        day: parts.day,
        night: parts.hour < 5,
        timed: true,
      };
    }
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      night: date.getHours() < 5,
      timed: true,
    };
  }

  function uniqueLeader(values) {
    const max = Math.max(...Object.values(values));
    const leaders = codes.filter((c) => values[c] > 0 && values[c] === max);
    return leaders.length === 1 ? leaders[0] : null;
  }

  // A context is a calendar day × session. For missing metadata use the
  // available axis, or a distinct phrase when neither is available. Cap
  // continuous work to three contexts per date; LATE has one per night.
  function contexts() {
    const keys = new Map();
    return {
      add(day, session, text, mask = 0) {
        const date = day || 0;
        if (!keys.has(date)) keys.set(date, new Map());
        const entries = keys.get(date),
          key = session || (day ? '' : cleanKey(text));
        // Bits remaining after intersection denote traits ALWAYS co-mentioned.
        entries.set(key, (entries.get(key) ?? 511) & mask);
      },
      count(exclude = 0) {
        let n = 0;
        for (const [date, entries] of keys) {
          let matches = 0;
          for (const mask of entries.values()) if (!(mask & exclude)) matches++;
          n += date ? Math.min(matches, 3) : matches;
        }
        return n;
      },
    };
  }
  function bucket() {
    const days = new Set(),
      months = new Set(),
      sessions = new Set(),
      projects = new Set(),
      units = contexts();
    return {
      add(day, session, project, text, mask = 0, night = false) {
        if (day) {
          days.add(day);
          months.add(Math.floor(day / 100));
        }
        if (session) sessions.add(session);
        if (project) projects.add(project);
        units.add(day, night ? '' : session, text, mask);
      },
      summary() {
        return {
          days: days.size,
          months: months.size,
          sessions: sessions.size,
          projects: projects.size,
          units: units.count(),
        };
      },
      independent: (bit) => units.count(bit),
    };
  }

  // Shrink small samples with two pseudo-contexts. LATE uses only days
  // with a clock, discounts missing clock coverage, and never uses night
  // message volume. These are design weights, not population percentiles.
  const axes = { units: 45, days: 20, sessions: 15, months: 12, projects: 8 };
  const nightAxes = { days: 60, months: 18, sessions: 15, projects: 7 };
  const bit = (c) => (c === 'LATE' ? 0 : 1 << codes.indexOf(c));
  function baseScore(code, e, all, dated) {
    const late = code === 'LATE';
    if (!e.units) return 0;
    if (late && (e.days < 2 || e.days / all.days < 0.15 || all.days * 2 < dated)) return 0;
    let weights = 0,
      share = 0;
    for (const [axis, weight] of Object.entries(late ? nightAxes : axes)) {
      if (!all[axis]) continue;
      weights += weight;
      share += (weight * e[axis]) / (all[axis] + 2);
    }
    const reliability = e.units / (e.units + 2);
    const coverage = late ? Math.sqrt(all.days / dated) : 1;
    const opposition = 1 - (0.45 * e.counter) / (e.units + e.counter);
    return 100 * (share / weights) * reliability * coverage * opposition;
  }
  function scoreFor(code, e, scope, days) {
    return Math.round(baseScore(code, e, scope, days) * (100 + e.memoryDelta)) / 100;
  }
  function rank(evidence) {
    return [...codes].sort(
      (a, b) =>
        evidence[b].score - evidence[a].score ||
        evidence[b].units - evidence[a].units ||
        evidence[b].days - evidence[a].days,
    );
  }
  function pick(evidence, total) {
    const ranking = rank(evidence),
      primary = evidence[ranking[0]];
    const code = primary.score > 0 ? ranking[0] : null;
    const weak =
      !code ||
      total < 8 ||
      primary.units < 3 ||
      primary.days < 2 ||
      evidence[ranking[1]].score * 10 >= primary.score * 9;
    const hiddenCode =
      code && total >= 8 && primary.units >= 3 && primary.days >= 2
        ? ranking.slice(1).find((c) => {
            const second = evidence[c];
            return (
              second.score > 0 &&
              second.score * 10 >= primary.score * 3 &&
              second.units >= 3 &&
              second.independent >= 2 &&
              second.days >= 2 &&
              second.counter < second.units
            );
          }) || null
        : null;
    return { code, hiddenCode, ranking, weak };
  }

  function analyze({ messages = [], memories = [], year, timeZone } = {}) {
    const zone = canonicalZone(timeZone);
    const convert = timeZone === undefined ? undefined : zone;
    if (year === undefined) year = parseDate(new Date().toISOString(), convert).year;
    if (!Number.isInteger(year) || year < 1000 || year > 9999)
      throw new RangeError('请传入四位数字年份');
    if (
      typeof messages === 'string' ||
      typeof messages?.[Symbol.iterator] !== 'function' ||
      !Array.isArray(memories)
    )
      throw new TypeError('需要可迭代的消息与记忆数组');

    const counts = zeros(),
      memoryCounts = zeros(),
      memoryAvoidCounts = zeros(),
      annotations = zeros();
    const all = bucket(),
      clock = bucket(),
      positives = mapCodes(bucket),
      counters = mapCodes(contexts);
    const months = Array(12).fill(0),
      timeline = new Map(),
      seen = new Set(),
      templates = new Map();
    let returns = 0,
      finalGap = null,
      praiseGap = null;
    let total = 0,
      dated = 0,
      timed = 0,
      sessioned = 0,
      hits = 0,
      memoryHits = 0;
    let excludedYears = 0,
      invalidDates = 0,
      empty = 0,
      filtered = 0;
    const rows = [];
    for (const msg of messages) {
      if (!identity(msg?.text)) {
        empty++;
        continue;
      }
      const role = msg.role ?? msg.author?.role ?? msg.type;
      if (
        (role != null && !['user', 'human'].includes(role)) ||
        msg.isSynthetic ||
        msg.isMeta ||
        msg.isSidechain ||
        msg.isAutomated ||
        msg.isCompactSummary ||
        [msg, msg.metadata].some(
          (v) =>
            v?.is_hidden || v?.is_visually_hidden_from_conversation || v?.is_user_system_message,
        )
      ) {
        filtered++;
        continue;
      }
      const text = ownText(msg.text);
      if (!text) {
        filtered++;
        continue;
      }
      const at = msg.at,
        date = at == null || at === '' ? undefined : parseDate(at, convert);
      if (date === null) {
        invalidDates++;
        continue;
      }
      if (date && date.year !== year) {
        excludedYears++;
        continue;
      }
      const session = identity(msg.session);
      const key = templateKey(text);
      if (key) {
        if (!templates.has(key)) templates.set(key, { count: 0, sessions: new Set() });
        const current = templates.get(key);
        current.count++;
        if (session) current.sessions.add(session);
      }
      rows.push({ text, at, date, session, project: identity(msg.project), marks: msg.marks, key });
    }
    for (const { text, at, date, session, project, marks, key } of rows) {
      const repetition = templates.get(key);
      if (repetition && (repetition.count >= 5 || repetition.sessions.size >= 3)) {
        filtered++;
        continue;
      }
      const day = date ? date.month * 100 + date.day : 0;
      total++;
      all.add(day, session, project, text);
      if (session) sessioned++;
      const { yes, no, annotated } = scan(text, false, marks);
      if (date) {
        dated++;
        months[date.month - 1]++;
        if (date.timed) {
          timed++;
          clock.add(day, session, project, text);
          if (date.night) yes.add('LATE');
          if (session) {
            if (!timeline.has(session)) timeline.set(session, []);
            const instant = /([Zz]|[+-]\d\d:?\d\d)$/.test(at);
            timeline.get(session).push({
              t: Date.parse(at.replace(' ', 'T') + (instant ? '' : 'Z')),
              instant,
              final: /最后一版|就这版|定稿了|就定了|final (draft|version)/i.test(text),
              praise: yes.has('LOVE'),
              edit: yes.has('EDIT'),
            });
          }
        }
      }
      if (
        yes.has('EDIT') &&
        /改回|还是.{0,4}第[一1]版|还是上一版|退回.{0,4}版|revert to/i.test(text)
      )
        returns++;
      if (yes.size) hits++;
      for (const c of no) counters[c].add(day, session, text);
      for (const c of annotated) annotations[c]++;
      for (const c of yes) counts[c]++;
      // Keep the historical literal receipt but do not award affection for
      // requesting a thank-you letter, or verification for reading source code.
      if (
        yes.has('LOVE') &&
        !annotated.has('LOVE') &&
        !signals.LOVE.test(text.replace(/感谢(?:信|函|词|卡|文案)/g, ''))
      )
        yes.delete('LOVE');
      if (
        yes.has('CITE') &&
        !annotated.has('CITE') &&
        !signals.CITE.test(text.replace(/\bsource (?:files?|code|maps?|directory)\b/gi, ''))
      )
        yes.delete('CITE');
      const mask = [...yes].reduce((v, c) => v | bit(c), 0);
      for (const c of yes) {
        const late = c === 'LATE';
        positives[c].add(day, session, project, text, late ? 0 : mask, late);
      }
    }
    // Compare adjacent turns from one session. Mixed clocks have no defensible elapsed time.
    for (const events of timeline.values()) {
      if (events.some((e) => e.instant !== events[0].instant)) continue;
      events.sort((a, b) => a.t - b.t);
      for (let i = 1; i < events.length; i++) {
        const prev = events[i - 1],
          cur = events[i],
          gap = Math.round((cur.t - prev.t) / 1000);
        if (!cur.edit || gap <= 0 || gap > 86400) continue;
        if (events[i - 2]?.t === prev.t || events[i + 1]?.t === cur.t) continue;
        if (prev.final) finalGap = Math.min(finalGap ?? Infinity, gap);
        if (prev.praise) praiseGap = Math.min(praiseGap ?? Infinity, gap);
      }
    }
    for (const value of memories) {
      const memory = ownText(value),
        key = cleanKey(memory);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const { yes, no } = scan(memory, true);
      if (yes.size) memoryHits++;
      for (const c of yes) memoryCounts[c]++;
      for (const c of no) memoryAvoidCounts[c]++;
    }
    const population = all.summary(),
      timedPopulation = clock.summary();
    const behavior = zeros();
    const evidence = mapCodes((c) => {
      const e = positives[c].summary();
      e.counter = counters[c].count();
      e.annotated = annotations[c];
      const base = baseScore(c, e, c === 'LATE' ? timedPopulation : population, population.days);
      behavior[c] = Math.round(base * 10000);
      e.memoryDelta = 5 * Math.max(-3, Math.min(3, memoryCounts[c] - memoryAvoidCounts[c]));
      e.score = Math.round(base * (100 + e.memoryDelta)) / 100;
      return e;
    });
    // A timestamp and a textual signal are independent. Two phrases that
    // always share the same request do not establish a second habit.
    const leader = rank(evidence)[0],
      primary = bit(leader);
    for (const c of codes) {
      evidence[c].independent =
        c === leader ? evidence[c].units : positives[c].independent(primary);
    }
    const { code, hiddenCode, weak, ranking } = pick(evidence, total);
    const scores = mapCodes((c) => evidence[c].score);
    const memoryCode = uniqueLeader(memoryCounts),
      behaviorCode = uniqueLeader(behavior);
    const memoryRelation = !memoryHits
      ? 'none'
      : !memoryCode || !behaviorCode || evidence[behaviorCode].units < 2
        ? 'uncertain'
        : memoryCode === behaviorCode
          ? 'match'
          : 'different';
    const conflicts = ranking.filter(
      (c) => evidence[c].units >= 2 && memoryAvoidCounts[c] > memoryCounts[c],
    );
    return {
      method: 'evidence-v2',
      year,
      timeZone: zone,
      total,
      dated,
      timed,
      undated: total - dated,
      days: population.days,
      timedDays: timedPopulation.days,
      nights: counts.LATE,
      nightDays: evidence.LATE.days,
      sessioned,
      sessions: population.sessions,
      months,
      empty,
      filtered,
      invalidDates,
      excludedYears,
      counts,
      hits,
      memoryTotal: seen.size,
      memoryHits,
      memoryCounts,
      memoryAvoidCounts,
      behaviorCode,
      memoryCode,
      memoryRelation,
      conflicts,
      population,
      timedPopulation,
      evidence,
      scores,
      ranking,
      code,
      hiddenCode,
      weak,
      returns,
      finalGap,
      praiseGap,
    };
  }

  globalThis.Yearbook = Object.freeze({
    analyze,
    codes,
    parseDate,
    canonicalZone,
    ownText,
    templateKey,
    pick,
    scoreFor,
  });
})();
