// The caller owns the descriptor. Never reopen its path or schedule a read after early return.
import { readSync } from 'node:fs';
import { Readable } from 'node:stream';
import * as zlib from 'node:zlib';

const blockSize = 128 * 1024;
const invalid = () => new Error('Invalid or incomplete Zstandard stream');

function* raw(fd) {
  for (;;) {
    const bytes = Buffer.allocUnsafe(blockSize * 2);
    const n = readSync(fd, bytes, 0, bytes.length, null);
    if (!n) return;
    yield bytes.subarray(0, n);
  }
}

// Some native streams accept a truncated frame or stop after the first one.
// Split at actual frame boundaries (RFC 8878 §3.1), never by searching for magic bytes.
function* frames(fd) {
  const source = raw(fd);
  let buf = Buffer.alloc(0);
  function peek(n, optional = false) {
    while (buf.length < n) {
      const chunk = source.next().value;
      if (!chunk) {
        if (optional && !buf.length) return null;
        throw invalid();
      }
      buf = buf.length ? Buffer.concat([buf, chunk]) : chunk;
    }
    return buf;
  }
  function take(n) {
    const result = peek(n).subarray(0, n);
    buf = buf.subarray(n);
    return result;
  }

  let found = false;
  while (peek(4, true)) {
    const magic = buf.readUInt32LE(0);
    if (magic >>> 4 === 0x184d2a5) {
      let length = take(8).readUInt32LE(4);
      while (length) length -= take(Math.min(length, blockSize)).length;
      continue;
    }
    if (magic !== 0xfd2fb528) throw invalid();
    const flags = peek(5)[4];
    if (flags & 8) throw invalid();
    const single = (flags >> 5) & 1;
    const dictBytes = [0, 1, 2, 4][flags & 3];
    const sizeBytes = [single, 2, 4, 8][flags >> 6];
    const sizeOffset = 6 - single + dictBytes;
    const header = sizeOffset + sizeBytes;
    peek(header);
    // No external dictionaries or unbounded window allocations in either backend.
    if (dictBytes && buf.readUIntLE(6 - single, dictBytes)) throw invalid();
    const size = !sizeBytes
      ? null
      : sizeBytes === 8
        ? Number(buf.readBigUInt64LE(sizeOffset))
        : buf.readUIntLE(sizeOffset, sizeBytes) + (sizeBytes === 2 ? 256 : 0);
    const wd = buf[5];
    const window = single ? size : 2 ** (10 + (wd >> 3)) * (1 + (wd & 7) / 8);
    if (window > 64 * 1024 * 1024 || (size !== null && !Number.isSafeInteger(size))) throw invalid();

    function* blocks() {
      let offset = header;
      for (;;) {
        const desc = peek(offset + 3).readUIntLE(offset, 3);
        const last = desc & 1;
        const type = (desc >> 1) & 3;
        const length = desc >> 3;
        if (type === 3 || length > Math.min(window, blockSize)) throw invalid();
        yield take(offset + 3 + (type === 1 ? 1 : length) + (last && flags & 4 ? 4 : 0));
        if (last) return;
        offset = 0;
      }
    }

    yield { size, blocks: blocks() };
    found = true;
  }
  if (!found) throw invalid();
}

async function* native(blocks) {
  const output = zlib.createZstdDecompress({ chunkSize: blockSize });
  const input = Readable.from(blocks, { objectMode: false, highWaterMark: 1 });
  input.on('error', (error) => output.destroy(error));
  try {
    yield* input.pipe(output);
  } finally {
    input.destroy();
    output.destroy();
  }
}

async function* portable(blocks) {
  const { Decompress } = await import('../vendor/fzstd/index.mjs');
  const parts = [];
  const decoder = new Decompress((part) => {
    if (part.length) parts.push(Buffer.from(part.buffer, part.byteOffset, part.byteLength));
  });
  for (const block of blocks) {
    decoder.push(block);
    yield* parts;
    parts.length = 0;
  }
  decoder.push(new Uint8Array(0), true);
  yield* parts;
}

export async function* chunks(fd, compressed, useNative = !!zlib.createZstdDecompress) {
  if (!compressed) return yield* raw(fd);
  const decode = useNative ? native : portable;
  for (const { blocks, size } of frames(fd)) {
    let decoded = 0;
    for await (const bytes of decode(blocks)) {
      decoded += bytes.length;
      if (size !== null && decoded > size) throw invalid();
      yield bytes;
    }
    if (size !== null && decoded !== size) throw invalid();
  }
}
