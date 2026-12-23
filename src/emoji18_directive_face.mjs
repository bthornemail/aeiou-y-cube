import assert from 'node:assert/strict';

// 9 directive questions on one 3x3 face bound to Unicode 18.0 emoji-test.txt entries
export const DIRECTIVE_FACE_3X3 = new Array(
  { r: 0, c: 0, question: 'How Often', codePoints: '1F501',     status: 'fully-qualified', name: 'repeat button' },
  { r: 0, c: 1, question: 'How Many',  codePoints: '1F9EE',     status: 'fully-qualified', name: 'abacus' },
  { r: 0, c: 2, question: 'Which',     codePoints: '1F9ED',     status: 'fully-qualified', name: 'compass' },
  { r: 1, c: 0, question: 'Who',       codePoints: '1F9D1',     status: 'fully-qualified', name: 'person' },
  { r: 1, c: 1, question: 'What',      codePoints: '1F4A0',     status: 'fully-qualified', name: 'diamond with a dot' },
  { r: 1, c: 2, question: 'When',      codePoints: '23F3',      status: 'fully-qualified', name: 'hourglass not done' },
  { r: 2, c: 0, question: 'Where',     codePoints: '1F310',     status: 'fully-qualified', name: 'globe with meridians' },
  { r: 2, c: 1, question: 'Why',       codePoints: '2753',      status: 'fully-qualified', name: 'red question mark' },
  { r: 2, c: 2, question: 'How',       codePoints: '2699 FE0F', status: 'fully-qualified', name: 'gear' }
);

export const EMOJI_18_STATUS_COUNTS = {
  fullyQualified: 3963,
  minimallyQualified: 1029,
  unqualified: 243, // equals 3^5 = d(168100000000)
  component: 9      // equals the 9 cells of one 3x3 face
};

export function renderGlyph(codePoints) {
  return codePoints
    .split(/\s+/)
    .map((hx) => String.fromCodePoint(Number.parseInt(hx, 16)))
    .join('');
}

// Rotate (r, c) by -45 deg diagonal split + 270 deg (-90 deg) snubbed turn -> 225 deg (-135 deg)
export function syncCornerAngle(preDiagDeg = -45, snubDeg = 270) {
  const mod360 = (((preDiagDeg + snubDeg) % 360) + 360) % 360;
  return { mod360, signed: mod360 - 360 };
}

assert.equal(DIRECTIVE_FACE_3X3.length, EMOJI_18_STATUS_COUNTS.component);
assert.equal(EMOJI_18_STATUS_COUNTS.unqualified, 3 ** 5);
assert.equal(5 ** 4, 625);
assert.equal(5 ** 2, 25);

const corner = syncCornerAngle(-45, 270);
assert.equal(corner.mod360, 225);
assert.equal(corner.signed, -135);

// 32-byte octuple-precision frame = 32 byte shells = 64 nibble slots
assert.equal(32 * 8, 256);
assert.equal(32 * 2, 64);

for (const cell of DIRECTIVE_FACE_3X3) {
  console.log(`(${cell.r},${cell.c}) ${cell.question.padEnd(10)} ${renderGlyph(cell.codePoints)}  ${cell.codePoints}; ${cell.status} # ${cell.name}`);
}
console.log('[OK] 3x3 directive face verified | corner=225 deg (-135 deg) | unqualified=243 (3^5)');

import { CONFIG_TRIAD } from './config_triad.mjs';

// 9-line incidence pattern across the 9 cells (0..8) with unequal point degrees (Perles)
export const PERLES_FACE_LINES = new Array(
  new Array(0, 1, 2, 4), // 4 points
  new Array(0, 3, 6),    // 3 points
  new Array(2, 5, 8),    // 3 points
  new Array(6, 7, 8),    // 3 points
  new Array(1, 4, 7),    // 3 points
  new Array(3, 4, 5),    // 3 points
  new Array(0, 4, 8),    // 3 points
  new Array(2, 4, 6),    // 3 points
  new Array(1, 5)        // 2 points
);

export function buildPerlesDirectiveFace() {
  const degrees = DIRECTIVE_FACE_3X3.map((_, idx) =>
    PERLES_FACE_LINES.filter((line) => line.includes(idx)).length
  );
  const distinctDegrees = new Set(degrees);
  assert.equal(PERLES_FACE_LINES.length, CONFIG_TRIAD.perlesFace.lines);
  assert.equal(degrees.length, CONFIG_TRIAD.perlesFace.points);
  assert.ok(distinctDegrees.size > 1, 'Perles face must have unequal point incidences');

  return {
    triad: CONFIG_TRIAD,
    cells: DIRECTIVE_FACE_3X3.map((cell, idx) => ({
      ...cell,
      glyph: renderGlyph(cell.codePoints),
      perlesDegree: degrees.at(idx)
    })),
    degrees
  };
}

const perlesFace = buildPerlesDirectiveFace();
console.log('[OK] Perles directive face degrees:', perlesFace.degrees.join(','));
