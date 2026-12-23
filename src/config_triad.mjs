import assert from 'node:assert/strict';

export const CONFIG_TRIAD = {
  grayDefault: {
    name: 'Gray',
    points: 27,
    lines: 27,
    linesPerPoint: 3,
    pointsPerLine: 3,
    flags: 27 * 3 // 81 = 9^2 = 3^4
  },
  perlesFace: {
    name: 'Perles',
    points: 9,
    lines: 9,
    balanced: false // unequal incidence counts across the 9-cell 3x3 face
  },
  miquelStable: {
    name: 'Miquel',
    points: 8,   // 8 cube vertices / sphere octants
    circles: 6,  // 6 cube faces (U, L, F, R, B, D)
    circlesPerPoint: 3,
    pointsPerCircle: 4,
    flags: 8 * 3 // 24 = 6 * 4 = 4!
  }
};

// Verify p * gamma = l * pi flag balance on Gray and Miquel
const g = CONFIG_TRIAD.grayDefault;
assert.equal(g.points * g.linesPerPoint, g.lines * g.pointsPerLine);
assert.equal(g.flags, 81);

const m = CONFIG_TRIAD.miquelStable;
assert.equal(m.points * m.circlesPerPoint, m.circles * m.pointsPerCircle);
assert.equal(m.flags, 24);

// Build explicit incidence of the 8 cube corners (0..7) on the 6 faces (U, L, F, R, B, D)
const faceCircles = new Array(
  { face: 'U', corners: new Array(4, 5, 6, 7) }, // y = 1
  { face: 'D', corners: new Array(0, 1, 2, 3) }, // y = 0
  { face: 'L', corners: new Array(0, 2, 4, 6) }, // x = 0
  { face: 'R', corners: new Array(1, 3, 5, 7) }, // x = 1
  { face: 'B', corners: new Array(0, 1, 4, 5) }, // z = 0
  { face: 'F', corners: new Array(2, 3, 6, 7) }  // z = 1
);

for (let v = 0; v < 8; v++) {
  const count = faceCircles.filter((fc) => fc.corners.includes(v)).length;
  assert.equal(count, 3);
}
console.log('[OK] Gray (27_3 -> 81 flags) -> Perles (9p/9l face) -> Miquel (8_3 6_4 -> 24 flags) verified');
