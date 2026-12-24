import assert from 'node:assert/strict';

export const POINTER_LUT = new Array(
  { col: 'bind',     radicand: 256n,  root4: 4n, role: '10^8 overflow boundary', turn: 'L' },
  { col: 'cons',     radicand: 16n,   root4: 2n, role: '16 (4^2) of 1681',       turn: 'R' },
  { col: 'car',      radicand: 81n,   root4: 3n, role: '81 (9^2) of 1681',       turn: 'L' },
  { col: 'cdr',      radicand: 4096n, root4: 8n, role: '8-digit tail / U=4096',  turn: 'R' },
  { col: 'trace',    radicand: 2401n, root4: 7n, role: 'trace lane (7^4)',       turn: 'L' },
  { col: 'mnemonic', radicand: 1296n, root4: 6n, role: 'mnemonic lane (6^4)',    turn: 'R' },
  { col: 'device',   radicand: 625n,  root4: 5n, role: 'device lane (5^4)',      turn: 'L' }
);

export const LUT_ROWS = new Array('suites', 'digits', 'ranks', 'trumps', 'patterns');

function isPrimeBig(n) {
  if (n < 2n) return false;
  for (let d = 2n; d * d <= n; d++) {
    if (n % d === 0n) return false;
  }
  return true;
}

for (const entry of POINTER_LUT) {
  assert.equal(entry.root4 ** 4n, entry.radicand);
}

// Symmetric prime split: 23456789 -> 23 | 4567 | 89
const primeParts = new Array(23456789n, 23n, 4567n, 89n);
for (const p of primeParts) {
  assert.equal(isPrimeBig(p), true);
}

// Digits 2..8 match the 7 fourth roots exactly
const sortedRoots = POINTER_LUT.map((e) => Number(e.root4)).sort((a, b) => a - b).join('');
assert.equal(sortedRoots, '2345678');
assert.equal(POINTER_LUT.map((e) => e.turn).join(''), 'LRLRLRL');

console.log('[OK] pointer-lookup-table verified: roots=4,2,3,8,7,6,5 | primes=23,4567,89 | rows=5');

function permutations(items) {
  if (items.length <= 1) return new Array(items.slice());
  const out = new Array();
  for (let i = 0; i < items.length; i++) {
    const head = items.at(i);
    const rest = items.slice(0, i).concat(items.slice(i + 1));
    for (const tail of permutations(rest)) {
      out.push(new Array(head, ...tail));
    }
  }
  return out;
}

// CARD-GAME-TRUMP-REDUCTION-001: 4! = 24 -> 3! x 2! = 12 (excluded suit held as nonce)
const suits = new Array('♥', '♦', '♣', '♠');
const jokers = new Array('☺', '☻');
assert.equal(permutations(suits).length, 24);
assert.equal(permutations(jokers).length, 2);

for (const drawn of suits) {
  const nonTrump = suits.filter((s) => s !== drawn);
  assert.equal(nonTrump.length + 1, suits.length);
  assert.equal(permutations(nonTrump).length, 6);
  assert.equal(permutations(nonTrump).length * permutations(jokers).length, 12);
}
assert.equal(24 / 2, 12);

// Domino shadow backs (U+1F030, U+1F062) and overflow tail (U+1F090..U+1F093)
assert.equal(0x1F062 - 0x1F030, 0x32);
assert.equal(0x1F093 - 0x1F030 + 1, 100);
console.log('[OK] CARD-GAME-TRUMP-REDUCTION-001 (4!=24 -> 3!x2!=12) & domino backs verified');

// Aegean Numbers block (U+10100..U+1013F): 3 axes + 5x9 numerals + 9 wildcards + 7 gaps = 64
const aegeanAxes = new Array(0x10100, 0x10101, 0x10102);
const aegeanNumerals = 0x10133 - 0x10107 + 1;
const aegeanWildcards = 0x1013F - 0x10137 + 1;
const aegeanGaps = (0x10106 - 0x10103 + 1) + (0x10136 - 0x10134 + 1);

assert.equal(aegeanAxes.length, 3);
assert.equal(aegeanNumerals, 5 * 9);
assert.equal(aegeanWildcards, 9);
assert.equal(aegeanGaps, 7);
assert.equal(aegeanAxes.length + aegeanNumerals + aegeanWildcards + aegeanGaps, 64);

// Each digit d in 1..9 maps across all 5 ranks (0x10107 + 9*r + (d-1)) to wildcard 0x10137 + (d-1)
for (let d = 1; d <= 9; d++) {
  const wildcardCp = 0x10137 + (d - 1);
  assert.ok(wildcardCp >= 0x10137 && wildcardCp <= 0x1013F);
}
console.log('[OK] Aegean 64-slot block verified (3 axes + 5x9 numerals + 9 wildcards + 7 gaps = 64)');

// Expand wildcard code point U+10137..U+1013F (d = 1..9) across 5 decimal ranks & base-60
export function toSexagesimal(value) {
  let v = Number(value);
  if (v === 0) return new Array(0);
  const digits = new Array();
  while (v > 0) {
    digits.unshift(v % 60);
    v = Math.floor(v / 60);
  }
  return digits;
}

export function expandAegeanWildcard(wildcardCp) {
  const d = wildcardCp - 0x10137 + 1;
  assert.ok(d >= 1 && d <= 9, `Wildcard out of range: 0x${wildcardCp.toString(16)}`);

  const ranks = new Array();
  let repunitSum = 0;
  for (let r = 0; r < 5; r++) {
    const cp = 0x10107 + 9 * r + (d - 1);
    const val = d * Math.pow(10, r);
    repunitSum += val;
    ranks.push({
      rank: r,
      codePoint: 'U+' + cp.toString(16).toUpperCase(),
      glyph: String.fromCodePoint(cp),
      decimal: val,
      base60: toSexagesimal(val)
    });
  }

  return {
    digit: d,
    wildcard: 'U+' + wildcardCp.toString(16).toUpperCase(),
    wildcardGlyph: String.fromCodePoint(wildcardCp),
    repunitSum, // 11111 * d
    ranks,
    sumBase60: toSexagesimal(repunitSum)
  };
}

// Involution over 1..9 for reversible snubbed-truncation link swaps
export function reverseSwapWildcard(wildcardCp) {
  const d = wildcardCp - 0x10137 + 1;
  return 0x10137 + (9 - d);
}

for (let cp = 0x10137; cp <= 0x1013F; cp++) {
  const exp = expandAegeanWildcard(cp);
  assert.equal(exp.repunitSum, 11111 * exp.digit);
  assert.equal(reverseSwapWildcard(reverseSwapWildcard(cp)), cp);
}
console.log('[OK] Aegean wildcard 5-rank & base-60 expansion + reversible swap verified');
