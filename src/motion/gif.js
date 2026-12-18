// GIF89a encoder for the yearbook. Input is straight RGBA, already rendered at export size.
(function (root) {
  'use strict';
  // Project inks plus 178 colors sampled from the cast and night scene.
  // The remaining 20 colors come from flat fills in frame one. Index 255 means unchanged.
  const inks =
    '000000ffffff191637fff7e4ffd449c939225b566a14122d10102cfffdf5fff9ebffcb44ffbcdcff9fa9ff9b7aff9276ff6348f4efd9f4452ee8dfd3e7dbffe73825cfc6a9bdadffbab5d3b8a6ffb6de64b6a4ffafa2ffaaa5c69fcca29cddd495d7ee8781bd78739d716b9867658c655f7e585474373257363150342a642d1d11281e482623401b1a181211260e0b26060517050505050219ffff00ff000000ff000000ffff00ff00ffff0977f1b48581f8de0d894bc9ad6344e77b45f8e4bc79251d4b8aebf5a22aafbbf0c67f5c73caa3f5b47ab3900c84650c8d74657e5041f0af07100e0b4d443ac387f1b7ae9a5e35a038322e2a6fdb0d41a3e6994a58430cefc8ad93a9e5a3221bc8d5e9c99abc7641b5f0a15dc66b3c5313116d6659f6c008674645f73423b5754ff18d52094bd1f4c3269a4531ddd4c15d3322f25a3e709be38f8d86cca50d523278f7b23d2d2a26a46cd61166d5c49f92f48d8cf6de73ec7e77f1d391f5e5d3949ca4a56f6d0b0907423308f83c2bd09062f2d8c399790f3b0e0b83442db6938ac4533962ab88a4b4f010387fee6d64f4b7baf1aa6f8e9ccbb9c7f1d97211965932f5daac77736adb703e846464b5b6b5085eebbf9835d09df3f9ecc7376aaafad332c4bdaf70488d3e298c5d5b50220c09f7f3eda197844d2a1e0e1540f84c39deab94e6a2b6f1c45dd4261d27518825202017130e6a1612bea869dbbe0e4279cd8a82732f82efbb241d3c2216443a33d78b39faeedb2a1e69da4b377a5b54cdc9c34580659758d45c87c6f18343b07a29937340544d46654a2a6b544ac56360d78a8e196eeeb23a2ddab238ab53366c530bc9b399394c53d4aed1f6c283f7cf0ab0c4db8d5eaaa3827a0f2c5df29c9cf1ece4593b3a7c8fad965c4fdda06df6afa5aba2908a1714a58d58723826b47ce1d8c281ed9010eb281e4ea2eef7ea9a7b602b191752923124a5aaabe45a54a6aede1859b4';

  function create(w, h, delay = 8) {
    if (![w, h, delay].every((n) => Number.isInteger(n) && n > 0 && n <= 65535))
      throw new RangeError('Invalid GIF dimensions or delay');
    let out = new Uint8Array(65536),
      length = 0,
      done = false,
      first = true;
    const count = w * h;
    let prev = new Uint8Array(count),
      curr = new Uint8Array(count);
    const rgb = new Uint8Array(768);
    const lookup = new Uint8Array(1 << 18);
    const dict = new Uint32Array(16384);

    function byte(value) {
      if (length === out.length) {
        const larger = new Uint8Array(length * 2);
        larger.set(out);
        out = larger;
      }
      out[length++] = value;
    }
    function word(value) {
      byte(value);
      byte(value >>> 8);
    }
    function ascii(s) {
      for (let i = 0; i < s.length; i++) byte(s.charCodeAt(i));
    }

    function bin(r, g, b) {
      return ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
    }
    function header(data) {
      let n = 0;
      for (let i = 0; i < inks.length; i += 2) rgb[n++] = parseInt(inks.slice(i, i + 2), 16);
      const used = new Set();
      for (let i = 0; i < n; i += 3) used.add(bin(rgb[i], rgb[i + 1], rgb[i + 2]));
      // Sample long horizontal runs so text edges and textured noise don't displace fills.
      const runs = new Map();
      for (let i = 0; i + 15 < data.length; i += 16) {
        if (
          data[i + 3] !== 255 ||
          data[i] !== data[i + 12] ||
          data[i + 1] !== data[i + 13] ||
          data[i + 2] !== data[i + 14]
        )
          continue;
        const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
        runs.set(key, (runs.get(key) || 0) + 1);
      }
      for (const [key] of Array.from(runs).sort((a, b) => b[1] - a[1])) {
        const id = bin(key >> 16, (key >> 8) & 255, key & 255);
        if (used.has(id)) continue;
        rgb[n++] = key >> 16;
        rgb[n++] = key >> 8;
        rgb[n++] = key;
        used.add(id);
        if (n === 765) break;
      }
      for (let i = n - 3; i >= 0; i -= 3) lookup[bin(rgb[i], rgb[i + 1], rgb[i + 2])] = i / 3 + 1;
      ascii('GIF89a');
      word(w);
      word(h);
      byte(0xf7);
      word(0);
      for (const c of rgb) byte(c);
      byte(0x21);
      byte(0xff);
      byte(11);
      ascii('NETSCAPE2.0');
      byte(3);
      byte(1);
      word(0);
      byte(0);
    }

    // Use the center of each RGB666 cell so the mapping stays the same across frames.
    function nearest(id) {
      const r = (id >> 12) * 4 + 1.5,
        g = ((id >> 6) & 63) * 4 + 1.5,
        b = (id & 63) * 4 + 1.5;
      let distance = Infinity,
        winner = 0;
      for (let i = 0; i < 765; i += 3) {
        const dr = r - rgb[i],
          dg = g - rgb[i + 1],
          db = b - rgb[i + 2];
        const score = 3 * dr * dr + 4 * dg * dg + 2 * db * db;
        if (score < distance) {
          distance = score;
          winner = i / 3;
        }
      }
      lookup[id] = winner + 1;
      return winner;
    }

    // GIF LZW, LSB first, streamed directly into 255-byte image-data subblocks.
    function compress(left, top, right, bottom) {
      byte(8);
      let block = length,
        bits = 0,
        pending = 0,
        width = 9,
        next = 258;
      byte(0);
      function packet(v) {
        byte(v);
        if (length - block === 256) {
          out[block] = 255;
          block = length;
          byte(0);
        }
      }
      function code(c) {
        pending |= c << bits;
        bits += width;
        while (bits >= 8) {
          packet(pending);
          pending >>>= 8;
          bits -= 8;
        }
      }
      function reset() {
        code(256);
        width = 9;
        next = 258;
        dict.fill(0);
      }
      // Decoder creates a dictionary entry one code later than the encoder.
      function send(c) {
        code(c);
        if (width < 12 && next === 1 << width) width++;
      }
      reset();
      let prefix = -1;
      for (let y = top; y <= bottom; y++) {
        const end = y * w + right;
        for (let j = y * w + left; j <= end; j++) {
          const pixel = !first && curr[j] === prev[j] ? 255 : curr[j];
          if (prefix < 0) {
            prefix = pixel;
            continue;
          }
          const key = (prefix << 8) | pixel;
          let slot = Math.imul(key, 0x9e3779b1) >>> 18;
          while (dict[slot] && dict[slot] >>> 12 !== key) slot = (slot + 1) & 16383;
          if (dict[slot]) prefix = dict[slot] & 4095;
          else {
            send(prefix);
            if (next < 4096) dict[slot] = (key << 12) | next++;
            else reset();
            prefix = pixel;
          }
        }
      }
      send(prefix);
      code(257);
      if (bits) packet(pending);
      if (length > block + 1) {
        out[block] = length - block - 1;
        byte(0);
      }
    }

    function add(data) {
      if (done) throw new Error('GIF already finished');
      if (!data || data.length !== count * 4) throw new RangeError('Expected one RGBA frame');
      if (first) header(data);
      let left = w,
        right = -1,
        top = h,
        bottom = -1;
      for (let y = 0, j = 0; y < h; y++) {
        for (let x = 0; x < w; x++, j++) {
          const k = j * 4,
            alpha = data[k + 3];
          let r = data[k],
            g = data[k + 1],
            b = data[k + 2];
          if (alpha !== 255) {
            r = 255 - Math.round(((255 - r) * alpha) / 255);
            g = 255 - Math.round(((255 - g) * alpha) / 255);
            b = 255 - Math.round(((255 - b) * alpha) / 255);
          }
          const id = bin(r, g, b);
          const value = lookup[id] ? lookup[id] - 1 : nearest(id);
          curr[j] = value;
          if (prev[j] === value) continue;
          if (x < left) left = x;
          if (x > right) right = x;
          if (y < top) top = y;
          bottom = y;
        }
      }
      if (first) {
        left = 0;
        top = 0;
        right = w - 1;
        bottom = h - 1;
      } else if (right < 0) {
        left = right = top = bottom = 0;
      }
      // Keep previous pixels and skip unchanged positions inside the dirty rectangle.
      byte(0x21);
      byte(0xf9);
      byte(4);
      byte(first ? 4 : 5);
      word(delay);
      byte(255);
      byte(0);
      byte(0x2c);
      word(left);
      word(top);
      word(right - left + 1);
      word(bottom - top + 1);
      byte(0);
      compress(left, top, right, bottom);
      const swap = prev;
      prev = curr;
      curr = swap;
      first = false;
    }

    function finish() {
      if (first) throw new Error('GIF needs at least one frame');
      if (!done) {
        byte(0x3b);
        done = true;
      }
      return out.subarray(0, length);
    }
    return { add, finish };
  }
  root.HYgif = { create };
})(typeof window === 'undefined' ? globalThis : window);
