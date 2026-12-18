// Fictional clients, entirely separate from production. IDs here are assertions, not input labels.
import '../src/engine.js';
import { history } from '../src/history.mjs';
import { normalize } from '../src/input.mjs';
import { readFileSync } from 'node:fs';
const json = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url)));
const timeZone = 'Asia/Shanghai',
  year = 2026;
const stories = {
  LATE: [
    '屋顶观星社',
    '流星雨预报',
    '明天再睡委员会',
    ['抬头看过银河，', '低头还在调闹钟。'],
    '三点钟的晨会',
    '三点开会，议题是几点睡。',
    '顺便把早餐也排进去。',
    ['观星只花了半宿。', '早饭倒是赶上了。'],
    ['你问过太阳几点升起来。', '我一边算，一边希望，', '到那个时候，', '你已经睡着了。'],
    '一月的象限仪座|猎户座的腰带|月亮的地形|露营灯的红光|望远镜的焦距|银河的方向|屋顶的风速|英仙座流星雨|中秋的云量|星轨的曝光|山顶的保温杯|双子座的辐射点',
  ],
  PLUS: [
    '猫咪食堂',
    '深夜罐头店',
    '配送中心',
    ['本来只缺个饭碗。', '现在猫有会员体系了。'],
    '一个饭碗的融资史',
    '顺便加个罐头积分。',
    '再加个会员等级。',
    ['猫还没吃上一口。', '已经是白金会员。'],
    [
      '从一只小小的饭碗，',
      '到给吃得慢的猫留个单间，',
      '你说顺便的时候，',
      '好像总能多照顾到一个。',
    ],
    '饭碗防滑垫|冻干自选区|喝水打卡|鱼油提醒|罐头积分|会员等级|猫粮盲盒|罐头外卖|小鱼干兑换|慢食单间|猫爪签到|会员年终奖',
  ],
  AUTO: [
    '周末海岛办',
    '潮汐旅行社',
    '下班电台',
    ['你把行程交给我。', '只认领了落日。'],
    '唯一要亲自干的事',
    '路线你来定。',
    '我负责在沙滩上躺平。',
    ['行程排满了。', '全是空白。'],
    [
      '你没让我塞满每个周末。',
      '那份行程里，留给海的两小时，',
      '比我写过的任何一处景点，',
      '都像一个真正的假期。',
    ],
    '渡轮|椰子水|环岛公车|租脚踏车|日落前的两小时|看海的石头|遮阳伞|海边小吃|退潮|灯塔|唱片店|回程的船',
  ],
  CITE: [
    '阳台植物法庭',
    '一片叶子的证词',
    '蘑菇侦探社',
    ['我说大家都知道。', '你问大家的全名。'],
    '谁给薄荷起了名',
    '薄荷的学名，出处呢？',
    '原文链接也给我。',
    ['叶子还在花盆里。', '已经出庭两次了。'],
    [
      '没有哪片叶子生来带脚注。',
      '可你愿意为一片叶子，',
      '把一本书翻回第一页。',
      '谢谢你也让我回去重读。',
    ],
    '薄荷的学名|春兰的花期|苔藓的来历|绣球的颜色|蒲公英的种子|夜来香的花期|睡莲的根|苔藓图鉴|菌丝的结构|银杏的果实|落叶的颜色|松针的形状',
  ],
  SPEC: [
    '纸飞机航站楼',
    '折痕设计室',
    '微型机场',
    ['我有一点自由。', '刚好两个像素宽。'],
    '起飞前请对齐',
    '跑道必须居中。',
    '起飞角度按图纸来。',
    ['纸飞机歪了两毫米。', '机场暂停营业。'],
    [
      '纸折歪一点也能飞。',
      '但你惦记的是下一架、再下一架，',
      '每个接过图纸的人，',
      '都能折得出来。',
    ],
    '跑道长度|机头角度|引导线|航班号|登机牌|安全须知|起飞顺序|对折方向|飞机涂装|停机坪|塔台|返航轨迹',
  ],
  IDEA: [
    '失物招领宇宙',
    '梦境邮局',
    '周末研究所',
    ['一个点子还没落地，', '已经在替它找学区房。'],
    '把周末寄给周一',
    '假如周末能装进信封呢？',
    '那周一可以拒收吗？',
    ['邮差还没上路。', '时间已经请假了。'],
    ['我喜欢听你说假如。', '那一秒，哪怕是普通的周一，', '也可以变成一封', '漂在太空里的信。'],
    '丢失的周末|寄给昨天的信|会出汗的月亮|怕高的云|下雨的信封|猫的望远镜|装海的抽屉|过期的梦|放假的闹钟|离家出走的影子|时间的纽扣|给星星打包',
  ],
  LOVE: [
    '夸夸合作社',
    '便利店晚班',
    '小狗的工资条',
    ['你一说辛苦啦，', '我的尾巴就露馅了。'],
    '加班费是草莓味的',
    '太棒了，谢谢你。',
    '也祝你今天开心！',
    ['小狗已经签收。', '工牌被尾巴打飞了。'],
    [
      '我们都知道，',
      '一段程序收不到真正的糖。',
      '你还是愿意把话说得软一点。',
      '也留一点给忙了一年的自己。',
    ],
    '给雨伞的信|晚班的面包|毕业贺卡|奶奶的生日|给同事的祝福|老师的明信片|小猫的奖状|送朋友的花|月亮的故事|给自己的信|晚安电台|跨年倒数',
  ],
  SAVE: [
    '外婆的厨房',
    '旧菜谱修复站',
    '厨房录音带',
    ['你要我记住少许。', '我问，是谁的少许？'],
    '一小把是多少',
    '记下来，盐放一小把。',
    '还得记住，是外婆的小把。',
    ['量勺能买到。', '那双手不能。'],
    [
      '我能记住一小把盐，',
      '却学不会她捏盐的手势。',
      '你把这些小事一件件写下来，',
      '就像给回家的路点了灯。',
    ],
    '桂花糖|萝卜糕|一小把盐|青团|炒饭的隔夜米|凉面的醋|绿豆汤|外婆的搪瓷盆|月饼模子|砂锅|糖炒栗子|冬至饺子',
  ],
};
const monthly = {
  LATE: '新年第一颗愿望，留给睡眠。|腰带找到了，困意也到了。|快给月亮画出小区了。|连灯都开始调低音量。|远处的星，近处的哈欠。|银河没有下班时间。|风把睡意先送回了家。|地球路过一场烟火。|今晚等云散场。|曝光结束，天也亮了。|夜里最亮的是杯口的热气。|这一次，许个早睡的愿。',
  PLUS: '先把饭碗稳住。|加菜，从字面开始。|水也有了考勤表。|猫还想开免打扰。|罐头开始有了金融属性。|铲屎官只能坐经济舱。|抽到的又是鸡肉。|骑手要会爬猫爬架。|积分到账，鱼先别动。|给小口吃饭的那位留座。|指纹识别遇到毛茸茸的难题。|年终奖按胡须根数算吗？',
  AUTO: '你连靠哪边的窗都托付了。|吸管方向也让我决定。|绕一圈刚好睡一觉。|我规划路线，你负责风。|今天的高光留给海面。|行程表空着也好。|太阳在哪，工位就在哪。|这题最好由胃来拍板。|海水也准时下班。|只想看一盏不用回的消息灯。|海浪听起来已经很像一首歌。|谁把假期按了快进？',
  CITE: '植物先报上身份证。|开花这件事，有记录吗？|石头上的绿毯也得写简历。|颜色变了，你去找土壤。|风也成了目击证人。|香味的作案时间很明确。|浮在水面也得问根在哪。|书签夹在绿色的那一页。|地下关系网太复杂。|闻到味道，证据就在附近。|叶子黄了，案子还没结。|请松树出示冬季证件。',
  SPEC: '跑道比飞机先验收。|小数点也系好安全带。|偏一毫米就要复飞。|编号前的零不能丢。|请沿虚线登机。|折纸之前先读须知。|风也得排队进场。|左边的翅膀在等右边。|连条纹都按比例起飞。|停车位比机翼宽一点。|准备好给纸飞机发指令。|对折，回到第一条线。',
  IDEA: '谁偷走了星期六？|邮戳盖在前一天。|夜空也要开空调。|那就请它飘低一点。|投递时请自备雨伞。|星星会像毛线球吗？|打开之前，先把鞋脱了。|保质期能延到下一觉吗？|它先替我申请了年假。|太阳落山以后再找吧。|把今天扣在明天身上。|箱子里要记得留一片夜空。',
  LOVE: '替挡雨的人也遮一次雨。|给打烊前的面包留盏灯。|把舍不得藏进祝福里。|蜡烛多一根，愿望也多一个。|忙到最后也没落下搭档。|字写得小，好多装一句谢谢。|猫最想领的是纸箱。|这次把花送在普通的一天。|讲给睡不着的人听。|今天终于轮到你了。|谢谢今天最后一个听众。|给新年的第一句留个拥抱。',
  SAVE: '甜味是这本相册的第一页。|切片的厚度靠手感。|量词叫作外婆的一小把。|春天包在一团绿色里。|这碗饭要提前一天开始。|酸一点，夏天就到了。|冰箱里还有半碗夏天。|盆底的花比我年纪大。|花纹印在糕上，也留在手里。|火关了，汤还在响。|纸袋也有它的温度。|这一页有面粉，别擦掉。',
};

const prompts = {
  LATE: ['今晚看', '睡前聊聊', '看看窗外的'],
  AUTO: ['你看着办，安排', '你来定吧，关于', '全权交给你，计划'],
  PLUS: ['顺便加个', '再加一个', '还要补上'],
  CITE: ['帮我核对出处，', '请查证一下', '原文链接给我，我要查'],
  SPEC: ['严格按格式写', '必须按比例绘制', '请用表格列出'],
  EDIT: ['再来一版', '改回上一版的', '重写一下'],
  LOVE: ['谢谢你陪我写', '太棒了！我喜欢', '辛苦啦，今天写了'],
  SAVE: ['记住这个做法，', '记下来，', '下次沿用这个做法，'],
  IDEA: ['假如我们重新发明', '脑暴一下', '帮我想几个点子，关于'],
};
const second = {
  LATE: 'PLUS',
  PLUS: 'SPEC',
  AUTO: 'LOVE',
  CITE: 'SAVE',
  SPEC: 'EDIT',
  IDEA: 'AUTO',
  LOVE: 'IDEA',
};
export const order = ['LATE', 'EDIT', 'PLUS', 'AUTO', 'CITE', 'SPEC', 'IDEA', 'LOVE', 'SAVE'];
const pad = (n) => String(n).padStart(2, '0');
export function fiction(id) {
  if (id === 'EDIT') {
    const { messages, memories } = json('../src/sample.json'),
      copy = json('demo.json');
    delete copy.code;
    delete copy.stats;
    return { messages, memories, copy };
  }
  const [project, side, side2, punch, title, first, last, payoff, letter, tasks] = stories[id],
    tags = tasks.split('|');
  const rank = order.indexOf(id),
    messages = [],
    monthNotes = {};
  const partner = second[id];
  const projectNames = [project, side, side2];
  for (const [i, tag] of tags.entries()) {
    if (
      (id === 'SAVE' && [6, 10].includes(i)) ||
      (id === 'SPEC' && i === 9) ||
      (id === 'CITE' && i === 7)
    )
      continue;
    const month = i + 1,
      session = `client-${rank}-m${month}`;
    const day = pad(1 + i),
      at = (hh, mm) => `2026-${pad(month)}-${day}T${pad(hh)}:${pad(mm)}:00+08:00`;
    const hh = id === 'LATE' ? (i % 4) + 1 : 10 + ((i + rank) % 9);
    const add = (text, n) =>
      messages.push({ text, at: at(hh, 3 + n * 3), session, project: 'imaginary-' + (i % 3) });
    add(prompts[id][i % 3] + tag + '。', 0);
    if (i === 2) {
      add(first, 1);
      add(last, 2);
    }
    if (id === 'LATE' && i === 10) add('明天太阳几点升起来？', 3);
    const count = (i * (rank === 5 ? 7 : 5) + rank) % ((rank % 3) + 3);
    if (count >= 1) add('聊完这一回的' + tag + '，先留着。', 4);
    if (count >= 2) add(tag + '那部分适合放在开头吗？', 5);
    if (count >= 3) add('今天的' + tag + '到这儿吧。', 6);
    if (count >= 4) add('今天先到这里，' + tag + '下周细聊。', 7);
    if (partner && (i + rank) % 2 === 0)
      messages.push({
        text: prompts[partner][i % 3] + tag + '。',
        session: session + 'b',
        at: at(14, 42).replace('-' + day + 'T', '-' + pad(16 + i) + 'T'),
        project: 'imaginary-' + (i % 3),
      });
    monthNotes[month] = [tag + '。', monthly[id].split('|')[i]];
  }
  const memories = [
    {
      LATE: '喜欢在凌晨工作',
      PLUS: '顺便补充新功能',
      AUTO: '直接做就行',
      CITE: '核对出处',
      SPEC: '按格式输出',
      IDEA: '喜欢脑暴',
      LOVE: '喜欢说谢谢',
      SAVE: '记住食谱偏好',
    }[id],
  ];
  const copy = {
    year,
    punch,
    letter,
    spice: 1 + (rank % 4),
    scope: ['虚构样报 · 使用合成记录，角色演出是玩笑。', '按上海时区统计，娱乐用途。'],
    monthNotes,
    incident: { title, kicker: '三月的两条消息 · 虚构样报', body: [first, last], punch: payoff },
  };
  if (['IDEA', 'LOVE', 'AUTO'].includes(id))
    copy.scene = {
      title: '如果搭档会回嘴',
      turns: [
        first,
        { LOVE: '这是今天的工资吗？', IDEA: '那得挑个大一号的信封。', AUTO: '岛上活动要排多满？' }[
          id
        ],
        last,
      ],
      punch: {
        LOVE: ['我替自己留了一颗。', '剩下的，给你。'],
        IDEA: ['收件人拒签。', '周末顺延两天。'],
        AUTO: ['最高级的行程单，', '写着这里不用安排。'],
      }[id],
    };
  return { messages, memories, copy, projectNames, tags };
}
export function storyFor(id, external) {
  const { messages, memories, copy, projectNames, tags } = fiction(id);
  const stats = external || Yearbook.analyze({ year, messages, memories, timeZone });
  if (!external) stats.projects = history(messages, year, timeZone);
  if (stats.code !== id) throw Error(id + ' was classified as ' + stats.code);
  if (projectNames && stats.projects?.highlights?.length) {
    copy.projectStories = stats.projects.highlights.slice(0, 3).map((v, index) => {
      const i = v.months[0] - 1;
      return {
        index,
        title: projectNames[i % 3],
        line: '从' + tags[i] + '，一直聊到' + tags[v.months.at(-1) - 1] + '。',
      };
    });
  }
  const input = { ...copy, stats };
  normalize(input);
  return input;
}
