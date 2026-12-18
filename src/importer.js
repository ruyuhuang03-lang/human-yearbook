// Browser and Node, without storage, network requests, or runtime dependencies.
(function (root) {
  'use strict';

  const isObject = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
  const string = (value) => (typeof value === 'string' ? value.trim() : '');
  const id = (value) => (typeof value === 'number' ? String(value) : string(value));
  const clean = (input) => string(input).replace(/\r\n?/g, '\n');

  // Check before projecting a row to text. Clients put these flags either on
  // the outer event, its payload, a nested message, or an individual part.
  function isSynthetic(row) {
    if (!isObject(row)) return false;
    const hidden = (value) =>
      value?.is_visually_hidden_from_conversation ||
      value?.is_user_system_message ||
      value?.is_hidden;
    return !!(
      row.isMeta ||
      row.isSidechain ||
      row.isCompactSummary ||
      row.isSynthetic ||
      row.isAutomated ||
      hidden(row) ||
      hidden(row.metadata)
    );
  }

  function iso(value) {
    if (value == null || (typeof value === 'string' && !value.trim())) return '';
    // Mark malformed timestamps so the engine excludes them. Missing dates
    // are intentionally treated differently from invalid dates.
    if (typeof value === 'number' || /^\d{9,13}(?:\.\d+)?$/.test(string(value))) {
      const number = Number(value);
      const date = new Date(Math.abs(number) < 1e11 ? number * 1000 : number);
      return Number.isFinite(date.valueOf()) ? date.toISOString() : 'invalid';
    }
    const s = string(value);
    if (!/^\d{4}-\d{2}-\d{2}(?:[Tt ]\d{2}:\d{2}.*)?$/.test(s) || !Number.isFinite(Date.parse(s)))
      return 'invalid';
    return s.replace(' ', 'T');
  }

  // Keep typed text. Never pull text from tools, images, search results, or metadata.
  function contentText(content) {
    if (typeof content === 'string') return content;
    if (isObject(content)) {
      if (isSynthetic(content)) return '';
      if (content.content_type && !['text', 'multimodal_text'].includes(content.content_type))
        return '';
      if (content.type && !['text', 'input_text'].includes(content.type)) return '';
      return Array.isArray(content.parts) ? contentText(content.parts) : string(content.text);
    }
    if (!Array.isArray(content)) return '';
    return content
      .map((part) => {
        if (typeof part === 'string') return part;
        return isObject(part) && !isSynthetic(part) && ['text', 'input_text'].includes(part.type)
          ? string(part.text)
          : '';
      })
      .filter(Boolean)
      .join('\n');
  }

  // Only recognize known client wrappers at the edges of a prompt. Generic
  // XML, Markdown and examples in the middle of a question are user content.
  const contextTags = new Set([
    'instructions',
    'user_instructions',
    'environment_context',
    'permissions',
    'subagent_notification',
    'codex_delegation',
    'multi_agent_role',
    'turn_aborted',
    'app-context',
    'skill',
    'skills_instructions',
    'system-reminder',
    'ide_opened_file',
    'ide_selection',
    'task-notification',
    'teammate-message',
    'local-command-caveat',
    'local-command-stdout',
    'local-command-stderr',
    'command-name',
    'command-message',
    'command-args',
    'heartbeat',
    'external_codex_apps_open_page',
    'recommended_plugins',
    'send_user_message_question_reply',
    'in-app-browser-context',
    'image',
  ]);
  const openingTag = /^<([\w-]+)(?:\s[^<>]*)?\/?>/;
  const agentsTitle = /(?:^|\n)#\s*AGENTS\.md instructions(?:[ \t]+for\b[^\n]*)?$/i;

  function promptText(input) {
    let text = clean(input);
    while (text) {
      if (
        /^(?:\[Request interrupted by user|This session is being continued from a previous conversation that ran out of context)/i.test(
          text,
        ) ||
        /^Automation:[^\n]*\n\s*Automation ID:/i.test(text)
      )
        return '';
      // A chat bridge can bundle forwarded history and team messages in the
      // same envelope. Only the new input is eligible, never the quotes.
      if (
        /^(?:#|<bridge_(?:context|instructions)\b)/.test(text) &&
        /<bridge_(?:context|instructions)\b/.test(text)
      ) {
        const end = Math.max(
          text.lastIndexOf('</bridge_context>'),
          text.lastIndexOf('</bridge_instructions>'),
        );
        const start = text.lastIndexOf('<user_input>');
        const close = text.indexOf('</user_input>', start);
        if (end < 0 || start <= end || close < 0) return '';
        text = text.slice(start + 12, close).trim();
        continue;
      }
      if (
        /^#{1,3}\s*(?:Context from my IDE setup|Files mentioned by the user|Selected text|Response annotations|Referenced ChatGPT conversation|My request(?: for Codex)?):/i.test(
          text,
        )
      ) {
        const request = [...text.matchAll(/^#{1,3}\s*My request(?: for Codex)?:/gim)].at(-1);
        if (!request) return '';
        text = text.slice(request.index + request[0].length).trim();
        continue;
      }
      if (/^#\s*AGENTS\.md instructions(?:[ \t]+for\b|\s*<instructions\b)/i.test(text)) {
        const end = /<\/instructions>/i.exec(text);
        if (!end) return '';
        text = text.slice(end.index + end[0].length).trim();
        continue;
      }
      const start = openingTag.exec(text);
      if (start && contextTags.has(start[1].toLowerCase())) {
        const tag = '</' + start[1] + '>';
        const end = start[0].endsWith('/>') ? 0 : text.indexOf(tag, start[0].length);
        if (end < 0) return '';
        text = text.slice(end ? end + tag.length : start[0].length).trim();
        continue;
      }
      const last = text.endsWith('>') ? text.lastIndexOf('</') : -1;
      const name = last > 0 ? text.slice(last + 2, -1) : '';
      if (contextTags.has(name.toLowerCase())) {
        const offset = text.lastIndexOf('<' + name);
        if (offset > 0 && openingTag.exec(text.slice(offset))?.[1] === name) {
          text = text.slice(0, offset).trim();
          if (/^instructions$/i.test(name)) text = text.replace(agentsTitle, '').trim();
          continue;
        }
      }
      return text;
    }
    return '';
  }

  function readMemory(input) {
    let text = clean(input);
    if (!text) return [];
    if (text.startsWith('---\n')) {
      const end = text.indexOf('\n---\n', 3);
      if (end >= 0) text = text.slice(end + 5);
    }
    let fence = '';
    const notes = [];
    for (let line of text.split('\n')) {
      line = line.trim();
      if (fence) {
        if (line.startsWith(fence)) fence = '';
        continue;
      }
      if (/^(```|~~~)/.test(line)) {
        fence = line.slice(0, 3);
        continue;
      }
      if (/^(?:#{1,6}(?:\s|$)|[-=*_]{3,}$|<!--)/.test(line)) continue;
      line = line.replace(/^(?:[-*+]|\d+[.)、])\s+(?:\[[ xX]\]\s+)?/, '').trim();
      if (line) notes.push(line);
    }
    return notes;
  }

  function decode(text, format) {
    if (format === 'auto' && !/^(?:\{|\[\s*(?:[{"\]]|$))/.test(text))
      return text.split('\n').map((text) => ({ text }));
    if (format !== 'jsonl') {
      try {
        const data = JSON.parse(text);
        if (isObject(data) || Array.isArray(data)) return data;
      } catch {
        // Automatic detection also supports JSONL. Strict JSON never falls back.
      }
      if (format === 'json')
        throw new Error('无法读取 JSON，请检查文件是否为完整的对话对象或数组。');
    }
    const rows = [];
    for (const [i, line] of text.split('\n').entries()) {
      if (!line.trim()) continue;
      let row;
      try {
        row = JSON.parse(line);
      } catch {
        /* Invalid JSONL below. */
      }
      if (!isObject(row))
        throw new Error('无法读取第 ' + (i + 1) + ' 行，请检查每行是否为一个完整的 JSON 对象。');
      rows.push(row);
    }
    return rows;
  }

  // Follow only the selected conversation branch when it is available.
  function selectedNodes(thread) {
    const nodes = thread.mapping;
    let key = thread.current_node;
    if (!key || !Object.hasOwn(nodes, key)) return Object.values(nodes);
    const branch = [],
      visited = new Set();
    while (key && !visited.has(key) && Object.hasOwn(nodes, key)) {
      visited.add(key);
      const node = nodes[key];
      if (!isObject(node)) break;
      branch.push(node);
      key = node.parent;
    }
    return branch.reverse();
  }

  function parse(input, { format = 'auto' } = {}) {
    if (!['auto', 'json', 'jsonl'].includes(format)) throw new Error('无法识别指定的日志格式。');
    const text = clean(input);
    if (!text && format !== 'jsonl') throw new Error('这里还没有内容，请选择文件或粘贴对话。');
    const data = decode(text, format);
    const messages = [],
      memories = [];
    const pairs = new Map();
    let rolloutId = '';

    function add(row, session, at, kind = '', allowPlain = false) {
      if (!isObject(row) || isSynthetic(row)) return;
      const role = row.role ?? row.author?.role ?? row.type;
      if (
        role !== 'user' &&
        role !== 'human' &&
        !(allowPlain && role == null && typeof row.text === 'string')
      )
        return;
      const text = promptText(contentText(row.content ?? row.text ?? row.message));
      if (!text) return;
      session =
        id(row.session ?? row.sessionId ?? row.session_id ?? row.conversation_id) || session;
      at = iso(row.at ?? row.timestamp ?? row.create_time ?? row.created_at) || at;
      const message = { text };
      if (at) message.at = at;
      if (session) message.session = session;

      // Codex can emit both an event and a response item for one submission.
      // Match one-to-one across streams only. Repeated identical prompts within
      // either stream are valid, and distant submissions remain independent.
      if (kind) {
        const key = JSON.stringify([session, text]);
        const pair = pairs.get(key);
        if (pair && pair.kind !== kind) {
          const previous = messages[pair.indices.at(-1)];
          if (!at || !previous.at || Math.abs(Date.parse(previous.at) - Date.parse(at)) <= 120000) {
            if (at && (kind === 'event' || !previous.at)) previous.at = at;
            pair.indices.pop();
            if (!pair.indices.length) pairs.delete(key);
            return;
          }
        }
        if (pair && pair.kind === kind) pair.indices.push(messages.length);
        else pairs.set(key, { kind, indices: [messages.length] });
      }
      messages.push(message);
    }

    function ingest(row, parent = '', allowPlain = true) {
      if (!isObject(row) || isSynthetic(row)) return;
      const session =
        id(row.session ?? row.sessionId ?? row.session_id ?? row.conversation_id) || parent;
      const at = iso(row.at ?? row.timestamp ?? row.create_time ?? row.created_at);
      const payload = row.payload;
      if (row.type === 'session_meta') {
        rolloutId = id(payload?.id);
      } else if (row.type === 'event_msg') {
        if (payload?.type === 'user_message' && !isSynthetic(payload))
          add({ role: 'user', content: payload.message }, session || rolloutId, at, 'event');
      } else if (row.type === 'response_item') {
        if (payload?.role === 'user') add(payload, session || rolloutId, at, 'item');
      } else if (allowPlain && isObject(row.mapping)) {
        for (const node of selectedNodes(row)) {
          if (!isSynthetic(node)) add(node?.message, session || id(row.id), '');
        }
      } else if (allowPlain && Array.isArray(row.messages)) {
        for (const child of row.messages) ingest(child, session || id(row.id), false);
      } else if (isObject(row.message)) {
        if (row.type && !['user', 'message'].includes(row.type)) return;
        if (row.role && row.role !== 'user') return;
        add(row.message, session, at);
      } else {
        add(row, session, at, '', true);
      }
    }

    if (isObject(data) && Array.isArray(data.memories)) {
      for (const note of data.memories) if (string(note)) memories.push(string(note));
    }
    if (Array.isArray(data)) {
      for (const row of data) ingest(row);
    } else if (isObject(data) && Array.isArray(data.conversations)) {
      for (const row of data.conversations) ingest(row);
    } else ingest(data);

    if (!messages.length) {
      const error = new Error(
        '未找到用户发言。请选择含用户消息的对话记录，或每行粘贴一条自己的发言。',
      );
      error.code = 'NO_USER_MESSAGES';
      throw error;
    }
    return { messages, memories };
  }

  root.LogReader = Object.freeze({ parse, readMemory, promptText, isSynthetic });
})(globalThis);
