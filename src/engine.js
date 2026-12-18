/* Yearbook: local, inspectable matching rules. No records leave this function. */
(() => {
  'use strict';
  const codes = Object.freeze(['EDIT', 'AUTO', 'LATE', 'PLUS', 'CITE', 'SPEC', 'IDEA', 'LOVE', 'SAVE']);
  const mapCodes = (fn) => Object.fromEntries(codes.map((c) => [c, fn(c)]));
  const zeros = () => mapCodes(() => 0);

  // A text can support several traits, but earns at most one hit per trait.
  const signals = {
    EDIT: /再(?:来|出|做|写|画|给|搞|调|换|试)(?:我|个|一个)?[一1两二三四五几\d]+版|换(?:一|个|一种)?(?:版|种|个说法|个风格)|改(?:回|稿|写|成|为|一下|一点|一点点|一改|得|掉|版|下|几处|几个)|(?:帮我|重新|再|还要|微|小|继续|反复|多次|往回|来回)(?:帮我)?(?:修改|调整|润色|改|优化|精简|缩短)|修改(?:一下|下|稿|意见)|重(?:写|画|做|来|构一下|排)|撤(?:回|销)|回(?:到|退到)(?:上|前|第|原)|还(?:是|原成)(?:用|要|上|前|第|原).{0,6}版|不够.{1,6}(?:再|改)|太(?:长|短)了|\b(?:revise|rewrite|redo|undo|revert|try again|another (?:version|draft)|go back to|make it (?:shorter|longer))\b/i,
    AUTO: /你来设计|你设计|你来定|你定吧|你(?:自己|来)?(?:看着办|看着来|搞定|全权|安排|决定|定吧|做主|自行|自己来)|(?:放手|直接|自行|自主|全权|自动|全自动|一口气|全程)(?:帮我|给我|去|把.{0,15})?(?:做|办|搞|写|改|出|执行|完成|处理|生成|操作|决定|跑|推进|解决|实现|开发|发布|上线|交付|开干)|(?:别|不(?:用|必|需要|要)|无需|无须)(?:再|反复|每次|先)?(?:问|等我|跟我确认|向我确认|确认|请示)|全(?:都|部)?交给你|交给你了|只要结果|自己(?:想办法|决定)|\b(?:just (?:do|ship|implement|fix) it|you decide|go ahead|do it yourself|take care of it|no need to ask|without (?:asking|confirmation)|use your (?:own )?judg[e]?ment)\b/i,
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

  function scan(text, counts, avoid) {
    const parts = text.split(/[，。！；？,;!?\n]+/);
    let matched = false;
    for (const c of codes) {
      if (!avoid && c === 'LATE') continue;
      let yes = false,
        no = false;
      for (const part of parts) {
        // “不要问我” expresses delegation even though it contains “要问我”.
        const skipAsk =
          c === 'AUTO' &&
          /(?:别|不(?:用|必|需要|要)|无需|无须)(?:再|反复|每次|先)?(?:问我|跟我确认|向我确认|请示|确认)/.test(
            part,
          );
        if (!skipAsk && opposite[c].test(part)) no = true;
        else if (signals[c].test(part)) yes = true;
        if (yes && (!avoid || no)) break;
      }
      if (yes) {
        counts[c]++;
        matched = true;
      }
      if (no && avoid) avoid[c]++;
    }
    return matched;
  }

  // Date-only inputs have no hour. Convert instants with a timezone to device local time.
  function parseDate(at) {
    const m =
      typeof at === 'string' &&
      /^(\d{4})-(\d\d)-(\d\d)(?:[Tt ]([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:[Zz]|[+-]\d\d:?\d\d)?)?$/.exec(
        at,
      );
    if (!m) return null;
    const dayCheck = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (dayCheck.getUTCMonth() !== +m[2] - 1 || dayCheck.getUTCDate() !== +m[3]) return null;
    if (!m[4]) return { year: +m[1], month: +m[2], day: +m[3], night: false, timed: false };
    const date = new Date(at.replace(' ', 'T'));
    if (!Number.isFinite(date.getTime())) return null;
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      night: date.getHours() < 5,
      timed: true,
    };
  }

  function uniqueLeader(values) {
    const leaders = codes.filter(
      (c) => values[c] > 0 && values[c] === Math.max(...Object.values(values)),
    );
    return leaders.length === 1 ? leaders[0] : null;
  }

  function analyze({ messages = [], memories = [], year = new Date().getFullYear() } = {}) {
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
      memoryAvoidCounts = zeros();
    const dates = new Set(),
      nightDates = new Set(),
      ids = new Set(),
      seen = new Set();
    const months = Array(12).fill(0);
    const timeline = new Map();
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
      empty = 0;
    for (const msg of messages) {
      if (typeof msg?.text !== 'string' || !msg.text.trim()) {
        empty++;
        continue;
      }
      let night = false;
      if (msg.at != null && msg.at !== '') {
        const date = parseDate(msg.at);
        if (!date) {
          invalidDates++;
          continue;
        }
        if (date.year !== year) {
          excludedYears++;
          continue;
        }
        dated++;
        months[date.month - 1]++;
        dates.add(date.month * 100 + date.day);
        if (date.timed) timed++;
        if (date.night) {
          nightDates.add(date.month * 100 + date.day);
          counts.LATE++;
          night = true;
        }
        if (date.timed && typeof msg.session === 'string' && msg.session.trim()) {
          if (!timeline.has(msg.session)) timeline.set(msg.session, []);
          timeline.get(msg.session).push({
            t: Date.parse(msg.at.replace(' ', 'T')),
            final: /最后一版|就这版|定稿了|就定了|final (draft|version)/i.test(msg.text),
            praise: signals.LOVE.test(msg.text),
            edit: signals.EDIT.test(msg.text) && !opposite.EDIT.test(msg.text),
          });
        }
      }
      if (typeof msg.session === 'string' && msg.session.trim()) {
        ids.add(msg.session.trim());
        sessioned++;
      }
      total++;
      if (/改回|还是.{0,4}第[一1]版|还是上一版|退回.{0,4}版|revert to/i.test(msg.text)) returns++;
      if (scan(msg.text, counts, null) || night) hits++;
    }
    // Compare consecutive timed user turns in one session. Only durations leave the engine.
    for (const events of timeline.values()) {
      events.sort((a, b) => a.t - b.t);
      for (let i = 1; i < events.length; i++) {
        const prev = events[i - 1],
          cur = events[i],
          gap = Math.round((cur.t - prev.t) / 1000);
        if (!cur.edit || gap <= 0 || gap > 86400) continue;
        if (prev.final) finalGap = Math.min(finalGap ?? Infinity, gap);
        if (prev.praise) praiseGap = Math.min(praiseGap ?? Infinity, gap);
      }
    }
    for (const memory of memories) {
      if (typeof memory !== 'string') continue;
      const key = memory.trim().toLowerCase().replace(/\s+/g, ' ');
      if (!key || seen.has(key)) continue;
      seen.add(key);
      if (scan(memory, memoryCounts, memoryAvoidCounts)) memoryHits++;
    }

    // Integer hundredths prevent rounding from changing tie-breaks.
    const points = mapCodes(
      (c) => counts[c] * (100 + 5 * Math.max(-3, Math.min(3, memoryCounts[c] - memoryAvoidCounts[c]))),
    );
    const scores = mapCodes((c) => points[c] / 100);
    const ranking = [...codes].sort((a, b) => points[b] - points[a] || counts[b] - counts[a]);
    const code = counts[ranking[0]] > 0 ? ranking[0] : null;
    const weak = !code || total < 8 || counts[code] < 3 || points[ranking[1]] * 10 >= points[code] * 9;
    const memoryCode = uniqueLeader(memoryCounts),
      behaviorCode = uniqueLeader(counts);
    const memoryRelation = !memoryHits
      ? 'none'
      : !memoryCode || !behaviorCode || counts[behaviorCode] < 2
        ? 'uncertain'
        : memoryCode === behaviorCode
          ? 'match'
          : 'different';
    const conflicts = ranking.filter((c) => counts[c] >= 2 && memoryAvoidCounts[c] > memoryCounts[c]);
    return {
      year,
      total,
      dated,
      timed,
      undated: total - dated,
      days: dates.size,
      nights: counts.LATE,
      nightDays: nightDates.size,
      sessioned,
      sessions: ids.size,
      months,
      empty,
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
      scores,
      ranking,
      code,
      weak,
      returns,
      finalGap,
      praiseGap,
    };
  }

  globalThis.Yearbook = Object.freeze({ analyze, codes, parseDate });
})();
