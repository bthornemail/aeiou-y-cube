import assert from 'node:assert/strict';

export const BRAILLE_32 = '⠜⠝⠞⠟⠸⠸⡕⠫⠰⠱⠰⠲⠱⠳⠱⠱⠲⡅⠱⠶⠸⠱⠰⠰⠰⠰⠰⠰⠰⠰⠸⠸';
export const TURN_RAMP = new Array(270, 180, 90, 180, 270);
export const FRAME_CARRIER = 60 * 12; // 720 = 6! = 2 * 360 deg

export function verifyBrailleFrame(braille = BRAILLE_32) {
  const bytes = Array.from(braille, (ch) => ch.codePointAt(0) - 0x2800);
  assert.equal(bytes.length, 32);
  assert.ok(bytes.every((b) => b > 0x00 && b < 0x80)); // 6-dot + dot-7 only; no 0x00, 0xFF, or 0x80

  const dot7 = bytes
    .map((b, i) => ({ i, b, ch: String.fromCodePoint(0x2800 + b), ascii: String.fromCharCode(b) }))
    .filter((entry) => (entry.b & 0x40) !== 0);

  assert.equal(dot7.length, 2);
  assert.equal(dot7.at(0).i, 6);
  assert.equal(dot7.at(0).ascii, 'U');
  assert.equal(dot7.at(1).i, 17);
  assert.equal(dot7.at(1).ascii, 'E');

  // 8 dot positions x 9 Aegean wildcards = 72 = 24 x 3
  assert.equal(8 * 9, 72);
  assert.equal(24 * 3, 72);

  // Palindrome ramp sums to 990 deg (270 mod 360); 4 passes close mod 360
  const rampSum = TURN_RAMP.reduce((acc, deg) => acc + deg, 0);
  assert.deepEqual(TURN_RAMP.slice().reverse(), TURN_RAMP);
  assert.equal(rampSum, 990);
  assert.equal(rampSum % 360, 270);
  assert.equal((rampSum * 4) % 360, 0);
  assert.equal(FRAME_CARRIER, 720);

  return { bytes: bytes.length, dot7, rampSum, carrier: FRAME_CARRIER };
}

console.log('[OK] braille32_punchcard verified:', verifyBrailleFrame());
