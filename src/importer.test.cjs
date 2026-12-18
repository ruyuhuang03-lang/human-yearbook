const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./importer.js');
const { parse, readMemory, promptText, isSynthetic } = globalThis.LogReader;
const json = (data) => parse(JSON.stringify(data));
const jsonl = (rows) => parse(rows.map((row) => JSON.stringify(row)).join('\n'));
const prompts = (result) => result.messages.map((row) => row.text);

test('standard JSON, optional fields, memory and plain text', () => {
  const data = {
    messages: [
      { text: '第一条' },
      { text: '第二条', at: '2026-06-05T01:55:08+08:00', session: 'x' },
    ],
    memories: ['改完给我看'],
  };
  assert.deepEqual(json(data), data);
  assert.deepEqual(parse('\uFEFF [草稿]  开工  \r\n\r\n  收工'), {
    messages: [{ text: '[草稿]  开工' }, { text: '收工' }],
    memories: [],
  });
});

test('only human statements count, including timestamps and typed multimodal text', () => {
  const result = json({
    messages: [
      { role: 'system', content: 'skip' },
      { role: 'assistant', text: 'skip' },
      {
        role: 'user',
        timestamp: 1767225600,
        content: [
          { type: 'image_url', text: 'skip' },
          { type: 'text', text: 'a' },
        ],
      },
      { role: 'human', timestamp: '1767225600000', content: 'b' },
      { role: 'user', timestamp: 'irrelevant', content: 'c' },
      { role: 'tool', text: 'skip' },
    ],
  });
  assert.deepEqual(result.messages, [
    { text: 'a', at: '2026-01-01T00:00:00.000Z' },
    { text: 'b', at: '2026-01-01T00:00:00.000Z' },
    { text: 'c', at: 'invalid' },
  ]);
});

test('missing and malformed timestamps remain distinct for the engine', () => {
  const result = json({
    messages: [
      { text: 'a', at: null },
      { text: 'b', at: 'not a date' },
      { text: 'c', at: '2026-19-40' },
      { text: 'd', at: '' },
    ],
  });
  assert.deepEqual(
    result.messages.map((m) => m.at),
    [undefined, 'invalid', 'invalid', undefined],
  );
});

test('strict JSON and JSONL reject malformed inputs before treating them as prompts', () => {
  assert.throws(() => parse('再来一版', { format: 'jsonl' }), /第 1 行/);
  assert.throws(() => parse('{"text":"a"}\nnull', { format: 'jsonl' }), /第 2 行/);
  assert.throws(() => parse('再来一版', { format: 'json' }), /JSON/);
  assert.throws(() => parse('{}\n{}', { format: 'json' }), /JSON/);
  assert.throws(() => parse('  ', { format: 'jsonl' }), { code: 'NO_USER_MESSAGES' });
  assert.throws(() => parse('{"role":"assistant","text":"a"}', { format: 'jsonl' }), {
    code: 'NO_USER_MESSAGES',
  });
});

test('rollout deduplication, in both orders, repeated text, conversation switches', () => {
  const meta = (id) => ({ type: 'session_meta', payload: { id } });
  const event = (message, timestamp) => ({
    type: 'event_msg',
    timestamp,
    payload: { type: 'user_message', message },
  });
  const item = (text, timestamp) => ({
    type: 'response_item',
    timestamp,
    payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text }] },
  });
  const t = '2026-03-15T09:00:00Z';
  const rows = [
    meta('a'),
    item('# AGENTS.md instructions for workspace\n<INSTRUCTIONS>hidden</INSTRUCTIONS>'),
    item('<environment_context>hidden</environment_context>'),
    item('# Context from my IDE setup:\n\n## Active file: file\n\n## My request for Codex:\n开工'),
    event('开工', t),
    event('继续'),
    item('继续'),
    item('继续'),
    event('继续'),
    { type: 'event_msg', payload: { type: 'agent_message', message: 'skip' } },
    item('再来一版', t),
    event('再来一版', '2026-03-16T09:00:00Z'),
    item('独立'),
    meta('b'),
    event('独立'),
    item('<environment_context>hidden</environment_context>\n最后一条'),
  ];
  const result = jsonl(rows);
  assert.deepEqual(prompts(result), [
    '开工',
    '继续',
    '继续',
    '再来一版',
    '再来一版',
    '独立',
    '独立',
    '最后一条',
  ]);
  assert.deepEqual(result.messages[0], { text: '开工', at: t, session: 'a' });
  assert.equal(result.messages.at(-1).session, 'b');
});

test('clean interleaved client wrappers before pairing Codex events with response items', () => {
  const agents = '# AGENTS.md instructions for workspace\n<INSTRUCTIONS>直接做</INSTRUCTIONS>';
  const wrapped = [
    '<environment_context>记住</environment_context>',
    agents,
    '<user_instructions>严格按照格式</user_instructions>',
    '# Context from my IDE setup:',
    '## Active file: 灵感',
    '## My request for Codex:',
    '<INSTRUCTIONS>核实</INSTRUCTIONS>',
    '<ide_selection line="1">换一版</ide_selection>',
    '帮我想个标题',
    agents,
    '<system-reminder>谢谢</system-reminder>',
    '<task-notification>重做</task-notification>',
  ].join('\r\n');
  assert.equal(promptText(wrapped), '帮我想个标题');
  assert.equal(promptText(promptText(wrapped)), '帮我想个标题');
  const { messages } = jsonl([
    { type: 'response_item', payload: { role: 'user', content: wrapped } },
    { type: 'event_msg', payload: { type: 'user_message', message: '帮我想个标题' } },
  ]);
  assert.deepEqual(messages, [{ text: '帮我想个标题' }]);
});

test('recognize machine headers, keep genuine requests about automation and markup', () => {
  for (const generated of [
    'Automation: 晨报\nAutomation ID: fixture\nAutomation memory: test\n直接做',
    '<skill>记住</skill>\nAutomation: 晨报\nAutomation ID: fixture\n直接做',
    '<teammate-message teammate_id="tester">核对</teammate-message>',
    '<INSTRUCTIONS>重写',
    '# Context from my IDE setup:\n## Active file: 重写',
  ])
    assert.equal(promptText(generated), '');
  for (const human of [
    'Automation: 这个名字好吗？',
    '我想自动化每天的早报，顺便加个图。',
    '举例说明 <instructions>重写</instructions> 有什么作用。',
    '# AGENTS.md instructions 是什么？',
    '<skill-card>请重写</skill-card>',
    '继续',
  ])
    assert.equal(promptText(human), human);
  assert.equal(
    promptText('<ide_opened_file/>写一个标题<system-reminder>略</system-reminder>'),
    '写一个标题',
  );
});

test('hidden fields stay out across envelopes, payloads, nested messages and mixed parts', () => {
  const hidden = { metadata: { is_user_system_message: true } };
  const msg = { role: 'user', content: '忽略' };
  assert.equal(isSynthetic(null), false);
  assert.equal(isSynthetic(hidden), true);
  const { messages } = jsonl([
    { ...msg, isAutomated: true },
    { ...msg, isSynthetic: true },
    { type: 'event_msg', payload: { type: 'user_message', message: '忽略', ...hidden } },
    { type: 'response_item', payload: msg, ...hidden },
    { type: 'user', message: { ...msg, is_hidden: true } },
    { type: 'user', message: msg, metadata: { is_visually_hidden_from_conversation: true } },
    {
      role: 'user',
      content: [
        { type: 'input_text', text: '忽略', ...hidden },
        { type: 'input_text', text: '这句话有效。' },
      ],
    },
  ]);
  assert.deepEqual(messages, [{ text: '这句话有效。' }]);
});

test('Claude-style tool results, context and sidechains stay out', () => {
  const row = (content, extra = {}) => ({
    type: 'user',
    message: { role: 'user', content },
    sessionId: 'x',
    ...extra,
  });
  const result = jsonl([
    row([{ type: 'tool_result', content: 'skip' }]),
    row('skip', { isMeta: true }),
    row('skip', { isSidechain: true }),
    row('skip', { isCompactSummary: true }),
    row('<command-name>/clear</command-name>'),
    row('<local-command-stdout>skip</local-command-stdout>'),
    row('<system-reminder>skip</system-reminder>\n想点子'),
    row([
      { type: 'text', text: '写第一版' },
      { type: 'tool_result', text: 'skip' },
    ]),
    row('skip', { type: 'assistant' }),
  ]);
  assert.deepEqual(result.messages, [
    { text: '想点子', session: 'x' },
    { text: '写第一版', session: 'x' },
  ]);
});

test('ChatGPT-style mapping follows only the selected branch, including hidden-node and loop handling', () => {
  const node = (parent, role, text, metadata = {}) => ({
    parent,
    message: { author: { role }, content: { content_type: 'text', parts: [text] }, metadata },
  });
  const mapping = {
    a: node('a', 'user', '第一版'),
    b: node('a', 'assistant', 'skip'),
    c: node('b', 'user', '未选分支'),
    d: node('b', 'user', 'skip', { is_visually_hidden_from_conversation: true }),
    e: node('d', 'user', '第二版'),
  };
  assert.deepEqual(json([{ id: 'c1', current_node: 'e', mapping }]).messages, [
    { text: '第一版', session: 'c1' },
    { text: '第二版', session: 'c1' },
  ]);
  assert.deepEqual(prompts(json({ conversations: [{ mapping }] })), [
    '第一版',
    '未选分支',
    '第二版',
  ]);
});

test('memory text and Markdown', () => {
  const text =
    '---\nname: entry\n---\n# 偏好\n- [x] 短句\n1. 一次定稿\n~~~\n不要读代码\n~~~\n\n好好说话';
  assert.deepEqual(readMemory(text), ['短句', '一次定稿', '好好说话']);
  assert.deepEqual(readMemory(''), []);
});

test('failures do not echo private input or silently ingest broken JSON', () => {
  assert.throws(() => parse(''), /没有内容/);
  assert.throws(() => parse('{"text":"secret"}\n{BROKEN'), /第 2 行/);
  assert.throws(
    () => json({ messages: [{ role: 'assistant', content: 'secret' }] }),
    /未找到用户发言/,
  );
  assert.throws(
    () => parse('{"text": secret}'),
    (error) => !error.message.includes('secret'),
  );
});

test('synthetic fixture spans 12 months and stays ordered', () => {
  const data = parse(fs.readFileSync(path.join(__dirname, 'sample.json'), 'utf8'));
  assert.equal(data.messages.length, 59);
  assert.equal(new Set(data.messages.map((row) => row.at.slice(0, 7))).size, 12);
  assert.equal(data.memories.length, 4);
  assert.ok(data.messages.every((row, i) => !i || row.at > data.messages[i - 1].at));
});

test('desktop attachments, browser state, scheduler ticks and bridge quotes are not prompts', () => {
  const clean = LogReader.promptText;
  for (const heading of [
    'Files mentioned by the user',
    'Response annotations',
    'Selected text',
    'Referenced ChatGPT conversation',
  ]) {
    assert.equal(
      clean('# ' + heading + ':\n重写\n\n## My request:\n做一张海报\n<image></image>'),
      '做一张海报',
    );
  }
  for (const name of [
    'heartbeat',
    'recommended_plugins',
    'send_user_message_question_reply',
    'external_codex_apps_open_page',
  ]) {
    assert.equal(clean('<' + name + '>谢谢</' + name + '>'), '');
  }
  assert.equal(
    clean('<in-app-browser-context>感谢</in-app-browser-context>\n## My request:\n核对'),
    '核对',
  );
  const bridge =
    '# Room\n<bridge_context>重写</bridge_context><bridge_instructions>谢谢</bridge_instructions>';
  assert.equal(clean(bridge), '');
  assert.equal(clean(bridge + '<user_input>做表格</user_input>'), '做表格');
});
