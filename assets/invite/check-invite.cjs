'use strict';
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const jsQR = require('jsqr');
const { Resvg } = require('@resvg/resvg-js');
const zxing = require('@zxing/library');
const { text, size, rows } = require('./invite.json');
const svg = fs.readFileSync(path.join(__dirname, 'invite.svg'));
assert.equal(size, 57);
assert.equal(rows.length, size);
assert.ok(rows.every((row) => row.length === size && /^[01]+$/.test(row)));
for (const width of [130, 195, 260, 325, 390, 455]) {
  const qr = new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render();
  const pix = new Uint8ClampedArray(qr.pixels);
  const js = jsQR(pix, width, width)?.data === text;
  const gray = Uint8ClampedArray.from({ length: width * width }, (_, i) => pix[4 * i]);
  const bitmap = new zxing.BinaryBitmap(
    new zxing.HybridBinarizer(new zxing.RGBLuminanceSource(gray, width, width)),
  );
  let zx = false;
  try {
    zx = new zxing.QRCodeReader().decode(bitmap).getText() === text;
  } catch {}
  console.log({ width, js, zx });
  if (width % 65 === 0) {
    assert.ok(js && zx);
    const scale = width / 65;
    const center = Math.floor(scale / 2);
    for (let i = 0; i < 65; i++)
      for (let j = 0; j < 65; j++) {
        const expected = rows[i - 4]?.[j - 4] === '1' ? 0 : 255;
        assert.equal(gray[(i * scale + center) * width + (j * scale + center)], expected);
      }
  }
}
