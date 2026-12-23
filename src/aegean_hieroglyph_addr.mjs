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
