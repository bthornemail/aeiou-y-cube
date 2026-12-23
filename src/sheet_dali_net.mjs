import assert from 'node:assert/strict';
import fs from 'node:fs';

export const DIAG_ANCHORS = new Array(
  { label: 'F',  cell: 'B2',  col: 2,  row: 2  },
  { label: 'U',  cell: 'D4',  col: 4,  row: 4  },
  { label: 'L',  cell: 'E5',  col: 5,  row: 5  },
  { label: 'Ff', cell: 'G7',  col: 7,  row: 7  },
  { label: 'R',  cell: 'I9',  col: 9,  row: 9  },
  { label: 'D',  cell: 'J10', col: 10, row: 10 },
  { label: 'B',  cell: 'M13', col: 13, row: 13 }
);

export const TRIANGLE_B2_M7_M13 = {
  B2:  { col: 2,  row: 2  },
  M7:  { col: 13, row: 7  },
  M13: { col: 13, row: 13 }
};

export const TRIANGLE_G4_G10_M7 = {
  G4:  { col: 7,  row: 4  },
  G10: { col: 7,  row: 10 },
  M7:  { col: 13, row: 7  }
};

for (const pt of DIAG_ANCHORS) {
  assert.equal(pt.col, pt.row, `${pt.cell} must lie on col === row`);
}

const { B2, M7, M13 } = TRIANGLE_B2_M7_M13;
const dB2_M13 = Math.hypot(M13.col - B2.col, M13.row - B2.row);
const dB2_M7  = Math.hypot(M7.col - B2.col, M7.row - B2.row);
const dM7_M13 = Math.hypot(M13.col - M7.col, M13.row - M7.row);

assert.ok(Math.abs(dB2_M13 - 11 * Math.SQRT2) < 1e-12);
assert.ok(Math.abs(dB2_M7 - Math.sqrt(146)) < 1e-12);
assert.equal(dM7_M13, 6);

const { G4, G10 } = TRIANGLE_G4_G10_M7;
const dG4_G10 = Math.hypot(G10.col - G4.col, G10.row - G4.row);
const dG4_M7  = Math.hypot(M7.col - G4.col, M7.row - G4.row);
const dG10_M7 = Math.hypot(M7.col - G10.col, M7.row - G10.row);
const areaG4_G10_M7 = 0.5 * dG4_G10 * (M7.col - G4.col);

assert.equal(dG4_G10, 6);
assert.equal(dG4_G10, dM7_M13);
assert.ok(Math.abs(dG4_M7 - Math.sqrt(45)) < 1e-12);
assert.ok(Math.abs(dG10_M7 - Math.sqrt(45)) < 1e-12);
assert.equal(areaG4_G10_M7, 18);

const DOUBLE_SIX_28 = new Array();
for (let a = 0; a <= 6; a++) {
  for (let b = a; b <= 6; b++) {
    DOUBLE_SIX_28.push(new Array(a, b));
  }
}

const ROUND_PALETTES = new Array('#DCE7F6', '#E8F3EA', '#FFF7E0', '#FBEAE5', '#E8DDF5', '#ECEFF1');

// Default base (0, 1, 2) hits all 3 residue classes mod 3 so 3 turns cover all 9 slots
export function propagateSnubBlock(totalStep = 0, round = 0, base = new Array(0, 1, 2)) {
  const shift = (((totalStep * 3) % 9) + 9) % 9;
  const indices = base.map((v) => (v + shift) % 9);
  const domino = DOUBLE_SIX_28.at(((totalStep % 28) + 28) % 28);
  const supersetPos = ((totalStep % 252) + 252) % 252; // lcm(9, 28) = 252
  const fill = ROUND_PALETTES.at(round % ROUND_PALETTES.length);
  return { totalStep, round, shift, supersetPos, fill, indices, domino };
}

export function createRecursiveCanvas() {
  let totalStep = 0;
  let localStep = 0;
  let round = 0;
  const nodes = new Array();

  function append() {
    const node = propagateSnubBlock(totalStep, round);
    nodes.push(node);
    totalStep += 1;
    localStep += 1;
    return node;
  }

  function resetRound() {
    localStep = 0;
    round += 1;
    return { round, localStep, totalStep, supersetPos: totalStep % 252 };
  }

  // Nested recursive <svg> nodes: each node keeps its own frozen fill color
  function toSvg() {
    const size = 320;
    let inner = '';
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes.at(i);
      const inset = 14;
      const cell = 24;
      const tiles = new Array();
      for (const idx of n.indices) {
        const r = Math.floor(idx / 3);
        const c = idx % 3;
        tiles.push(
          `<rect x="${c * cell}" y="${r * cell}" width="${cell - 2}" height="${cell - 2}" fill="${n.fill}" stroke="#334155" stroke-width="1"/>`
        );
      }
      inner =
        `<svg x="${inset}" y="${inset}" width="${size - inset * 2}" height="${size - inset * 2}" viewBox="0 0 ${size} ${size}" data-round="${n.round}" data-superset="${n.supersetPos}" data-domino="${n.domino.at(0)}-${n.domino.at(1)}">` +
        `<rect x="2" y="2" width="${size - 4}" height="${size - 4}" rx="10" fill="${n.fill}" fill-opacity="0.35" stroke="#334155" stroke-width="1.2"/>` +
        `<g transform="translate(12,12)">${tiles.join('')}</g>` +
        inner +
        `</svg>`;
    }
    return `<svg xmlns="http://w3.org" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${inner}</svg>`;
  }

  return { append, resetRound, toSvg, nodes };
}

const canvas = createRecursiveCanvas();
const b0 = canvas.append();
const b1 = canvas.append();
const b2 = canvas.append();
assert.equal(new Set(b0.indices.concat(b1.indices, b2.indices)).size, 9);

const resetInfo = canvas.resetRound();
assert.equal(resetInfo.round, 1);
assert.equal(resetInfo.supersetPos, 3); // monotonic inside lcm(9, 28) = 252
const b3 = canvas.append();
assert.deepEqual(b0.indices, b3.indices);
assert.notEqual(b0.fill, b3.fill); // new round never recolors earlier shapes

fs.writeFileSync('docs/recursive_block_canvas.svg', canvas.toSvg() + '\n', 'utf8');
