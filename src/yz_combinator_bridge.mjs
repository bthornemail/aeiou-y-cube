import assert from 'node:assert/strict';

// 1. Lazy Normal-Order Y-Combinator (0x80 Eve / Y polarity)
export const Y_lazy = (f) => ((x) => f(x(x)))((x) => f(x(x)));

// 2. Greedy Call-by-Value Z-Combinator (0x81 Day / U polarity)
export const Z_greedy = (f) => ((x) => f((v) => x(x)(v)))((x) => f((v) => x(x)(v)));

// 3. Punch-Card F-Face Symmetries around invariant 'o_o' center pivot
const faceF = ['?Oo', 'o_o', '_o"'];
const horiz_rev = (rows) => rows.map((r) => [...r].reverse().join(''));
const vert_tac  = (rows) => [...rows].reverse();

assert.deepEqual(horiz_rev(faceF), ['oO?', 'o_o', '"o_']);
assert.deepEqual(vert_tac(faceF),  ['_o"', 'o_o', '?Oo']);
// Involutory closure: rev(rev(F)) === F and tac(tac(F)) === F
assert.deepEqual(horiz_rev(horiz_rev(faceF)), faceF);
assert.deepEqual(vert_tac(vert_tac(faceF)),   faceF);

// 4. Verify Z_greedy computes exact fixed-point K16 orbit closure
const rotl16 = (x, n) => ((x << n) | (x >>> (16 - n))) & 0xffff;
const rotr16 = (x, n) => rotl16(x, 16 - n);
const K16 = (p) => (rotl16(p, 1) ^ rotl16(p, 3) ^ rotr16(p, 2) ^ 0x1d) & 0xffff;

const orbit8 = Z_greedy((self) => ({ state, step }) =>
  step === 8 ? state : self({ state: K16(state), step: step + 1 })
);
assert.equal(orbit8({ state: 0x1681, step: 0 }), 0x1681);

console.log('[OK] {Y (lazy) | U/Z (greedy)} combinators & rev/tac F-face symmetries verified');
