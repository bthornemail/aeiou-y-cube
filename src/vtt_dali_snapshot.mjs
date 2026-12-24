import assert from 'node:assert/strict';
import fs from 'node:fs';

export const ISO_SCALE = {
  A: 1.0,
  C: Math.pow(2, 0.25),
  B: Math.SQRT2
};

export class DaliCrossHeaderSnapshot extends Error {
  constructor(tier, dot, svg) {
    super(`DaliCrossHeaderSnapshot(${tier}) at Latin (${dot.row},${dot.col})`);
    this.name = 'DaliCrossHeaderSnapshot';
    this.tier = tier;
    this.dot = dot;
    this.svg = svg;
  }
}

// Self-check WSN productions: each non-empty rule closes with "."
export function verifyWsnFile(wsnPath) {
  const raw = fs.readFileSync(wsnPath, 'utf8');
  const joined = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('(*'))
    .join(' ');
  const parts = joined.split(' .').map((s) => s.trim()).filter(Boolean);
  assert.ok(parts.length >= 10, `Expected >=10 WSN productions, got ${parts.length}`);
  for (const prod of parts) {
    assert.ok(prod.includes('='), `Missing '=' in WSN production: ${prod}`);
  }
  return parts.length;
}

// Render a 3x3x3 Dali-Cross SVG scaled by ISO tier (A | B | C) with Latin 16x16 dot overlay
export function renderDaliCrossHeaderSvg(tier = 'A', selectedDots = new Array()) {
  const scale = ISO_SCALE[tier];
  if (!scale) throw new Error(`Unknown ISO tier: ${tier}`);
  const cell = Math.round(14 * scale);
  const face = cell * 3;
  const width = face * 4 + 24;
  const height = face * 3 + 24;

  const arms = new Array(
    { id: 'Uu', gx: 1, gy: 0, fill: '#F7F5F0' },
    { id: 'Ll', gx: 0, gy: 1, fill: '#E8F3EA' },
    { id: 'Ff', gx: 1, gy: 1, fill: '#DCE7F6' },
    { id: 'Rr', gx: 2, gy: 1, fill: '#FBEAE5' },
    { id: 'Bb', gx: 3, gy: 1, fill: '#E8DDF5' },
    { id: 'Dd', gx: 1, gy: 2, fill: '#FFF7E0' }
  );

  const rects = new Array();
  for (const a of arms) {
    const x0 = 12 + a.gx * face;
    const y0 = 12 + a.gy * face;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        rects.push(
          `<rect x="${x0 + c * cell}" y="${y0 + r * cell}" width="${cell}" height="${cell}" fill="${a.fill}" stroke="#334155" stroke-width="0.8"/>`
        );
      }
    }
    rects.push(
      `<text x="${x0 + face / 2}" y="${y0 + face / 2 + 3}" font-family="monospace" font-size="9" text-anchor="middle" fill="#0f172a">${a.id}</text>`
    );
  }

  // Collapse selected Latin square dots onto the central Ff face
  const fx = 12 + face;
  const fy = 12 + face;
  for (const d of selectedDots) {
    const px = (fx + ((d.col + 0.5) / 16) * face).toFixed(1);
    const py = (fy + ((d.row + 0.5) / 16) * face).toFixed(1);
    rects.push(`<circle cx="${px}" cy="${py}" r="2.2" fill="#c9a36a"/>`);
  }

  return `<svg xmlns="http://w3.org" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" data-tier="${tier}">${rects.join('')}</svg>`;
}

export function throwHeaderSnapshot(tier, row, col, selectedDots) {
  const dot = {
    row,
    col,
    diagonalNonce: row === col,
    dominoBack: row % 2 === 0 ? '🀰' : '🁢',
    cardSlot12: (row + col) % 12
  };
  const svg = renderDaliCrossHeaderSvg(tier, selectedDots);
  throw new DaliCrossHeaderSnapshot(tier, dot, svg);
}

function fmtVtt(sec) {
  const hh = String(Math.floor(sec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}.000`;
}

export function buildWalkthroughVtt() {
  const cues = new Array(
    { tier: 'A', lens: '0',  row: 0,  col: 0,  note: '[horizon] ISO A box opens 100 domino slots (U+1F030..U+1F093); diagonal (0,0) highlighted as open nonce.' },
    { tier: 'C', lens: '+1', row: 2,  col: 5,  note: '(mid) Lens +1 steps ray off diagonal; selection pins dot (2,5) collapsing cube, domino, 12-card, and sphere.' },
    { tier: 'B', lens: '-1', row: 7,  col: 7,  note: '{pole} Lens -1 returns to diagonal (7,7); unselected diagonal stays lit as open nonce.' },
    { tier: 'A', lens: '+1', row: 11, col: 4,  note: '[horizon] Selection pins dot (11,4) onto Ff center square inside the ⌘ corner-loop shadow.' },
    { tier: 'B', lens: '0',  row: 15, col: 15, note: '{pole} Snapshot exception DaliCrossHeaderSnapshot emits 3x3x3 header SVG for demo page catch block.' }
  );

  const lines = new Array('WEBVTT - AEIOU Y-Cube 3x3x3 Dali-Cross Walkthrough (30s/cue)', '');
  for (let i = 0; i < cues.length; i++) {
    const c = cues.at(i);
    lines.push(
      `cue-${String(i + 1).padStart(2, '0')}`,
      `${fmtVtt(i * 30)} --> ${fmtVtt((i + 1) * 30)}`,
      `[0${i + 1}/05] tier=${c.tier} lens=${c.lens} dot=(${c.row},${c.col}) ${c.note}`,
      ''
    );
  }
  return lines.join('\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const wsnCount = verifyWsnFile('scripts/twee_vtt_tiers.wsn');
  const vtt = buildWalkthroughVtt();
  fs.writeFileSync('ui/walkthrough.vtt', vtt, 'utf8');

  const dots = new Array({ row: 2, col: 5 }, { row: 11, col: 4 });
  let caught = null;
  try {
    throwHeaderSnapshot('B', 2, 5, dots);
  } catch (err) {
    if (err instanceof DaliCrossHeaderSnapshot) caught = err;
    else throw err;
  }
  assert.ok(caught !== null);
  assert.ok(caught.svg.includes('<svg') && caught.svg.includes('data-tier="B"'));
  assert.ok(caught.svg.includes('<circle'));

  if (process.argv.includes('--play')) {
    for (const line of vtt.split('\n')) {
      if (line.startsWith('[0')) console.log(line);
    }
  } else {
    console.log(`[OK] WSN rules=${wsnCount} | wrote ui/walkthrough.vtt | caught ${caught.name} (${caught.svg.length}B SVG)`);
  }
}
