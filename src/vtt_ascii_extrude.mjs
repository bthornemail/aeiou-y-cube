import assert from 'node:assert/strict';
import fs from 'node:fs';

const DEPTH_RAMP = new Array('.', ':', '-', '=', '+', '*', '#', '@'); // octal 0..7
const FACES = new Array(
  { key: 'U', bx: 1, by: 0 },
  { key: 'L', bx: 0, by: 1 },
  { key: 'F', bx: 1, by: 1 },
  { key: 'R', bx: 2, by: 1 },
  { key: 'B', bx: 3, by: 1 },
  { key: 'D', bx: 1, by: 2 }
);

function rotl16(x, n) { return ((x << n) | (x >>> (16 - n))) & 0xffff; }
function rotr16(x, n) { return rotl16(x, 16 - n); }
function K16(p) { return (rotl16(p, 1) ^ rotl16(p, 3) ^ rotr16(p, 2) ^ 0x1d) & 0xffff; }

export function parseVttCues(vttText) {
  const cues = new Array();
  const blocks = vttText.split(/\r?\n\r?\n/);
  for (const block of blocks) {
    const lines = block.trim().split(/\r?\n/);
    const timeIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeIdx === -1) continue;
    const label = lines.slice(timeIdx + 1).join(' ').trim() || 'CUE';
    cues.push({ timing: lines.at(timeIdx).trim(), label });
  }
  if (cues.length === 0) {
    cues.push({ timing: '00:00:00.000 --> 00:00:04.000', label: 'DALI_MORPH_CYCLE' });
  }
  return cues;
}

// morphStep in 0..8: 0 and 8 are exact Dali-Cross identity; 4 is peak amorphous bloom
export function renderMorphFrame(N = 3, morphStep = 0, seed = 0x1681) {
  const amp = morphStep <= 4 ? morphStep : 8 - morphStep; // symmetric triangle wave 0..4..0
  let state = seed & 0xffff;
  for (let s = 0; s < morphStep; s++) state = K16(state);

  const W = N * 4 + amp * 2;
  const H = N * 3 + amp * 2;
  const grid = new Array();
  for (let y = 0; y < H; y++) {
    const row = new Array();
    for (let x = 0; x < W; x++) row.push(' ');
    grid.push(row);
  }

  const extrusions = new Array();
  for (let fi = 0; fi < FACES.length; fi++) {
    const face = FACES.at(fi);
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const hash = K16(state ^ ((fi + 1) * 41 + r * 7 + c));
        const dx = amp === 0 ? 0 : ((hash % 3) - 1) * Math.min(amp, 1 + (hash % amp));
        const dy = amp === 0 ? 0 : (((hash >>> 3) % 3) - 1) * Math.min(amp, 1 + ((hash >>> 5) % amp));
        const gx = amp + face.bx * N + c + dx;
        const gy = amp + face.by * N + r + dy;
        const depthOctal = amp === 0 ? ((fi + 1) % 8) : (hash & 7);
        const glyph = DEPTH_RAMP.at(depthOctal);

        if (gy >= 0 && gy < H && gx >= 0 && gx < W) {
          grid.at(gy).splice(gx, 1, glyph);
        }
        extrusions.push({
          face: face.key,
          r,
          c,
          x: gx - amp,
          y: gy - amp,
          zDepth: depthOctal,
          glyph
        });
      }
    }
  }

  return {
    amp,
    stateHex: '0x' + state.toString(16).toUpperCase().padStart(4, '0'),
    ascii: grid.map((row) => row.join('')).join('\n'),
    extrusions
  };
}

const args = process.argv.slice(2);
const vttPath = fs.existsSync('ui/walkthrough.vtt') ? 'ui/walkthrough.vtt' : '';
const cues = parseVttCues(vttPath ? fs.readFileSync(vttPath, 'utf8') : '');

if (args.includes('--self-test')) {
  const fStart = renderMorphFrame(3, 0, 0x1681);
  const fPeak  = renderMorphFrame(3, 4, 0x1681);
  const fEnd   = renderMorphFrame(3, 8, 0x1681);
  assert.equal(fStart.ascii, fEnd.ascii);
  assert.equal(fStart.stateHex, fEnd.stateHex);
  assert.notEqual(fStart.ascii, fPeak.ascii);
  assert.equal(fStart.extrusions.length, 54);
  console.log(`[OK] VTT ASCII->3D extrusion morph closed: ${cues.length} cues, start=${fStart.stateHex} -> peak=${fPeak.stateHex} -> end=${fEnd.stateHex}`);
} else if (args.includes('--ndjson')) {
  for (let step = 0; step <= 8; step++) {
    const cue = cues.at(step % cues.length);
    const frame = renderMorphFrame(3, step, 0x1681);
    console.log(JSON.stringify({ step, timing: cue.timing, label: cue.label, state: frame.stateHex, extrusions: frame.extrusions }));
  }
} else {
  const delayMs = args.includes('--fast') ? 10 : 280;
  for (let step = 0; step <= 8; step++) {
    const cue = cues.at(step % cues.length);
    const frame = renderMorphFrame(3, step, 0x1681);
    process.stdout.write('\x1b[2J\x1b[H');
    process.stdout.write(`AEIOU Y-CUBE VTT PRODUCTION | step=${step}/8 | K16=${frame.stateHex} | amp=${frame.amp}\n`);
    process.stdout.write(`${cue.timing}  ${cue.label}\n\n${frame.ascii}\n`);
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delayMs);
  }
}
