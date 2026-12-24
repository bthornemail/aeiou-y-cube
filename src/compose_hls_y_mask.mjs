import assert from "node:assert/strict";

const Y_BODY_25 = "ABCDEFGHIJKLMNOPQRSTUVWXZ";
const DIGITS_1_TO_9 = "123456789";

const sab = new SharedArrayBuffer(60 * Int32Array.BYTES_PER_ELEMENT);
const ring = new Int32Array(sab);
ring.fill(127);

function stepYOneBased(slot, yBase = 10) {
  assert.ok(slot >= 0 && slot <= 59);
  assert.ok(yBase >= 2 && yBase <= 10);

  const prev = Atomics.compareExchange(ring, slot, 127, 63);
  const next = prev === 127 ? 63 : Atomics.compareExchange(ring, slot, 63, 127) === 63 ? 127 : prev;
  const span = yBase - 1; // 1..y-1 holds y - 1 symbols
  const yIndex = (next % span) + 1;
  return {
    slot,
    letter: Y_BODY_25.charAt(slot % Y_BODY_25.length),
    prev,
    next,
    yDigit: DIGITS_1_TO_9.slice(0, span).charAt(yIndex - 1),
    yRange: `1..${span}`
  };
}

const down = stepYOneBased(0, 10); // 127 -> 63, (63 % 9) + 1 = 1
const up = stepYOneBased(0, 10);   // 63 -> 127, (127 % 9) + 1 = 2
assert.deepEqual(down, { slot: 0, letter: "A", prev: 127, next: 63, yDigit: "1", yRange: "1..9" });
assert.deepEqual(up,   { slot: 0, letter: "A", prev: 63, next: 127, yDigit: "2", yRange: "1..9" });
console.log("[OK]", down, up);
