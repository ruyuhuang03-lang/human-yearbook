import test from 'node:test';
import assert from 'node:assert/strict';
import { closeSync, fstatSync, mkdtempSync, openSync, readSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as zlib from 'node:zlib';
import { chunks } from './chunks.mjs';

const line =
  '{"type":"event_msg","payload":{"type":"user_message","message":"这是一份虚构的演示记录"}}\n';
const sample = Buffer.from(line.repeat(100));
// Precompressed so that these cases also run on Node without a Zstd encoder.
const frame = Buffer.from(
  'KLUv/WB0Ji0DAEQFeyJ0eXBlIjoiZXZlbnRfbXNnIiwicGF5bG9hZCI6dXNlcl9tZXNzYWdlIiwiOiLov5nmmK/kuIDku73omZrmnoTnmoTmvJTnpLrorrDlvZUifX0KBAADBw0OrgT9tJBqKFQe',
  'base64',
);

function fixture(t) {
  const directory = mkdtempSync(join(tmpdir(), 'yearbook-zstd-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, 'synthetic');
  return async (data, consume) => {
    writeFileSync(file, data);
    const fd = openSync(file, 'r');
    try {
      return await consume(fd);
    } finally {
      // The descriptor stays open, including after errors and cancellation.
      assert.equal(fstatSync(fd).size, data.length);
      closeSync(fd);
    }
  };
}

async function collect(iterable) {
  const parts = [];
  for await (const bytes of iterable) {
    assert.ok(Buffer.isBuffer(bytes));
    parts.push(bytes);
  }
  return Buffer.concat(parts);
}

test('plain blocks use the caller’s file offset and keep earlier buffers intact', async (t) => {
  const data = Buffer.from(line.repeat(9000));
  const result = await fixture(t)(data, (fd) => {
    readSync(fd, Buffer.alloc(3));
    return collect(chunks(fd, false));
  });
  assert.deepEqual(result, data.subarray(3));
});

for (const builtin of [false, true]) {
  if (builtin && !zlib.createZstdDecompress) continue;
  const name = builtin ? 'native Zstd' : 'bundled Zstd';
  test(name + ' reads concatenated and skippable frames, including short final records', async (t) => {
    const skip = Buffer.from('502a4d180400000028b52ffd', 'hex');
    const short = Buffer.from('28b52ffd20010900000a', 'hex');
    const input = Buffer.concat([skip, frame, skip, frame, short]);
    const output = await fixture(t)(input, (fd) => collect(chunks(fd, true, builtin)));
    assert.deepEqual(output, Buffer.concat([sample, sample, Buffer.from('\n')]));
  });

  test(name + ' rejects malformed, incomplete and oversized frames', async (t) => {
    const read = fixture(t);
    for (const broken of [
      Buffer.alloc(0),
      Buffer.from('not a zstd frame'),
      frame.subarray(0, 6),
      frame.subarray(0, -1),
      Buffer.concat([frame, frame.subarray(0, 3)]),
      Buffer.concat([frame, frame.subarray(0, -1)]),
      Buffer.from('502a4d180400000028b5', 'hex'), // truncated skippable
      Buffer.from('28b52ffd24010900000a', 'hex'), // truncated checksum
      Buffer.from('28b52ffd20020900000a', 'hex'), // wrong declared content size
      Buffer.from('28b52ffd0081010000', 'hex'), // window exceeds 64 MiB
      Buffer.from('28b52ffd2001070000', 'hex'), // reserved block type
      Buffer.from('28b52ffd2101010900000a', 'hex'), // external dictionary ID
    ]) {
      await assert.rejects(read(broken, (fd) => collect(chunks(fd, true, builtin))));
    }
  });

  test(name + ' stops before reading subsequent frames when a caller breaks', async (t) => {
    const input = Buffer.concat([frame, Buffer.alloc(1024 * 1024)]);
    await fixture(t)(input, async (fd) => {
      for await (const part of chunks(fd, true, builtin)) {
        assert.deepEqual(part, sample);
        break;
      }
      await new Promise((resolve) => setImmediate(resolve));
      assert.equal(readSync(fd, Buffer.alloc(1)), 1);
    });
  });

  test(
    name + ' handles many blocks, unknown content size and checksummed frames',
    { skip: !zlib.zstdCompressSync },
    async (t) => {
      let state = 7731;
      const raw = Buffer.alloc(1_200_123);
      for (let i = 0; i < raw.length; i++) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        raw[i] = state >>> 24;
      }
      raw.fill(65, 490_000, 990_000);
      const data = zlib.zstdCompressSync(raw, {
        params: {
          [zlib.constants.ZSTD_c_contentSizeFlag]: 0,
          [zlib.constants.ZSTD_c_checksumFlag]: 1,
        },
      });
      const read = fixture(t);
      const result = await read(Buffer.concat([data, frame]), (fd) =>
        collect(chunks(fd, true, builtin)),
      );
      assert.deepEqual(result, Buffer.concat([raw, sample]));
      await assert.rejects(read(data.subarray(0, -1), (fd) => collect(chunks(fd, true, builtin))));
    },
  );
}
