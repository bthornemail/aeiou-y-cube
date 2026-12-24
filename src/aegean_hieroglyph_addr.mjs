import assert from 'node:assert/strict';

export const RE_FULL_22 = /^U(10[0-2])(13[0-3])(1(?:0[7-9A-F]|[12][0-9A-F]))168100000000$/;
export const RE_FULL_24 = /^U\+0(10[0-2])(13[0-3])(1(?:0[7-9A-F]|[12][0-9A-F]))168100000000$/;
export const RE_COMP_16 = /^U\+0(10[0-2])(13[0-3])(1(?:0[7-9A-F]|[12][0-9A-F]))1681$/;

assert.equal(0x10102 - 0x10100 + 1, 3);
assert.equal(0x10133 - 0x10130 + 1, 4);
assert.equal(0x1012f - 0x10107 + 1, 41);
assert.equal(0x1342f - 0x13000 + 1, 1072);

export function formatAegeanAddr(axisHex, hiHex, bodyHex) {
  const full22 = `U${axisHex}${hiHex}${bodyHex}168100000000`;
  const compact16 = `U+0${axisHex}${hiHex}${bodyHex}1681`;
  const full24 = `${compact16}00000000`;
  assert.equal(full24.length, 24);
  assert.equal(RE_FULL_24.test(full24), true);
  assert.equal(full22.length, 22);
  assert.equal(compact16.length, 16);
  assert.equal(RE_FULL_22.test(full22), true);
  assert.equal(RE_COMP_16.test(compact16), true);

  const a = Number.parseInt(axisHex, 16) - 0x100;
  const h = Number.parseInt(hiHex, 16) - 0x130;
  const b = Number.parseInt(bodyHex, 16) - 0x107;
  const hieroCp = 0x13000 + ((a * 4 + h) * 41 + b) % 1071;

  return {
    full22,
    full24,
    compact16,
    hieroCodePoint: 'U+' + hieroCp.toString(16).toUpperCase(),
    hieroGlyph: String.fromCodePoint(hieroCp)
  };
}

const toAscii = (bytes) =>
  bytes.map((b) => (b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : '.')).join('');

const HEX_MATRIX_8X16 = new Array(
  new Array(0x00, 0x10, 0x20, 0x30, 0x40, 0x50, 0x60, 0x70, 0x80, 0x90, 0xa0, 0xb0, 0xc0, 0xd0, 0xe0, 0xf0),
  new Array(0x0f, 0x1f, 0x2f, 0x3f, 0x4f, 0x5f, 0x6f, 0x7f, 0x8f, 0x9f, 0xaf, 0xbf, 0xcf, 0xdf, 0xef, 0xff),
  new Array(0x00, 0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88, 0x99, 0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff),
  new Array(0xf0, 0xf1, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8, 0xf9, 0xfa, 0xfb, 0xfc, 0xfd, 0xfe, 0xff),
  new Array(0xff, 0xfe, 0xfd, 0xfc, 0xfb, 0xfa, 0xf9, 0xf8, 0xf7, 0xf6, 0xf5, 0xf4, 0xf3, 0xf2, 0xf1, 0xf0),
  new Array(0xff, 0xee, 0xdd, 0xcc, 0xbb, 0xaa, 0x99, 0x88, 0x77, 0x66, 0x55, 0x44, 0x33, 0x22, 0x11, 0x00),
  new Array(0xff, 0xef, 0xdf, 0xcf, 0xbf, 0xaf, 0x9f, 0x8f, 0x7f, 0x6f, 0x5f, 0x4f, 0x3f, 0x2f, 0x1f, 0x0f),
  new Array(0xf0, 0xe0, 0xd0, 0xc0, 0xb0, 0xa0, 0x90, 0x80, 0x70, 0x60, 0x50, 0x40, 0x30, 0x20, 0x10, 0x00)
);

assert.equal(toAscii(HEX_MATRIX_8X16.at(0)), '.. 0@P`p........');
assert.equal(toAscii(HEX_MATRIX_8X16.at(1)), '../?O_o.........');
assert.equal(toAscii(HEX_MATRIX_8X16.at(2)), '.."3DUfw........');
assert.equal(toAscii(HEX_MATRIX_8X16.at(3)), '................');
assert.equal(toAscii(HEX_MATRIX_8X16.at(4)), '................');
assert.equal(toAscii(HEX_MATRIX_8X16.at(5)), '........wfUD3"..');
assert.equal(toAscii(HEX_MATRIX_8X16.at(6)), '.........o_O?/..');
assert.equal(toAscii(HEX_MATRIX_8X16.at(7)), '........p`P@0 ..');

// Verify Up (rows 0..3) mirrors Down (rows 4..7) byte-for-byte
for (let r = 0; r < 4; r++) {
  assert.deepEqual(HEX_MATRIX_8X16.at(r).slice().reverse(), HEX_MATRIX_8X16.at(7 - r));
}
assert.equal(24 * 2, 48);
assert.equal(24 * 24, 576);
console.log('[OK] 8x16 matrix (0@, O_o, "3DUfw <-> wfUD3", o_O, @0) & Up/Down 4! mirror verified');
