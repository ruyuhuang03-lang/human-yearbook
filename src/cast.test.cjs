'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
require('./engine.js');
const roster = require('./characters.js');
test('all nine types have a matched illustration, two signed-off captions and complete pair coverage', () => {
  assert.deepEqual([...roster.codes], [...Yearbook.codes]);
  assert.equal(Object.keys(roster.combos).length, 45);
  const unique = new Set();
  for (const [index, code] of roster.codes.entries()) {
    const p = roster.profile(code);
    const [x, y, w, h] = p.box;
    assert.ok(x >= 0 && y >= 0 && w > 350 && h > 350 && x + w <= 1254 && y + h <= 1254);
    for (const quote of [p.quote, p.alt]) assert.equal(quote.split('\n').length, 2);
    for (const other of roster.codes.slice(index)) {
      const line = roster.combos[code + '+' + other] || roster.combos[other + '+' + code];
      assert.equal(line, roster.duo(other, code));
      assert.equal(line.split('\n').length, 2);
      unique.add(line);
    }
  }
  assert.equal(unique.size, 45);
});

test('each role has a ready PNG, and the two chat prompts contain matching roles', () => {
  const prompts = ['QUICK.txt', 'CHAT.txt', 'SKILL.md'].map((name) =>
    fs.readFileSync(path.join(__dirname, '..', name), 'utf8'),
  );
  for (const code of roster.codes) {
    const data = fs.readFileSync(path.join(__dirname, '../cards', code + '.png'));
    assert.equal(data.readUInt32BE(16), 1080);
    assert.equal(data.readUInt32BE(20), 1440);
    for (const prompt of prompts) assert.ok(prompt.includes(code + ' ' + roster.profile(code).name));
  }
});
