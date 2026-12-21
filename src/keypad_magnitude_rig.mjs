import assert from 'node:assert/strict';
import { dialNonVisual } from './page_barrier_invariant.mjs';

const LENS_BANDS = new Array('telescope', 'epoch', 'loupe'); // magLens: -1, 0, +1
const ISO_RING   = new Array('A', 'C', 'B');                 // magIso:   0, 1,  2

// Internal state holds exponents (magnitudes), never raw integer coordinates
export function createMagnitudeRig(magN = 0, magLens = 0, magIso = 0) {
  return {
    magN: ((magN % 7) + 7) % 7,         // 2^0 .. 2^6 -> N in {1, 2, 4, 8, 16, 32, 64}
    magLens: Math.max(-1, Math.min(1, magLens)),
    magIso: ((magIso % 3) + 3) % 3,
    twistZ: 0                           // quarter-turn slice parity (0..3 -> 0, 90, 180, 270 deg)
  };
}

// Pure transition over magnitude exponents for WASD and Arrow keys
export function stepMagnitudeKey(rig, key) {
  const next = {
    magN: rig.magN,
    magLens: rig.magLens,
    magIso: rig.magIso,
    twistZ: rig.twistZ
  };

  if (key === 'KeyW') next.magN = (next.magN + 1) % 7;
  else if (key === 'KeyS') next.magN = (next.magN + 6) % 7;
  else if (key === 'KeyD') next.twistZ = (next.twistZ + 3) % 4; // +270 deg snubbed turn
  else if (key === 'KeyA') next.twistZ = (next.twistZ + 1) % 4; // +90 deg inverse turn
  else if (key === 'ArrowUp') next.magLens = Math.min(1, next.magLens + 1);
  else if (key === 'ArrowDown') next.magLens = Math.max(-1, next.magLens - 1);
  else if (key === 'ArrowRight') next.magIso = (next.magIso + 1) % 3;
  else if (key === 'ArrowLeft') next.magIso = (next.magIso + 2) % 3;
  else throw new Error(`Unsupported rig key: ${key}`);

  return next;
}

// Read/Write projection: converts magnitude exponents to integer readout only at output edge
export function readRigProjection(rig) {
  const integerN = Math.pow(2, rig.magN); // 1, 2, 4, 8, 16, 32, 64
  const lensName = LENS_BANDS.at(rig.magLens + 1);
  const isoTier  = ISO_RING.at(rig.magIso);
  const dial     = dialNonVisual(integerN, isoTier, lensName);

  return {
    exponents: {
      magN: `2^${rig.magN}`,
      magLens: rig.magLens,
      magIso: rig.magIso,
      twistDeg: rig.twistZ * 90
    },
    readout: dial
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) {
    let rig = createMagnitudeRig(0, 0, 0);
    // 4 x KeyD (4 x 270 deg = 1080 deg) returns twistZ identically to 0
    for (let i = 0; i < 4; i++) rig = stepMagnitudeKey(rig, 'KeyD');
    assert.equal(rig.twistZ, 0);

    // 7 x KeyW cycles cleanly through 2^0..2^6 (1..64) back to 2^0 (1)
    for (let i = 0; i < 7; i++) rig = stepMagnitudeKey(rig, 'KeyW');
    assert.equal(rig.magN, 0);

    // 3 x ArrowRight cycles A -> C -> B -> A
    for (let i = 0; i < 3; i++) rig = stepMagnitudeKey(rig, 'ArrowRight');
    assert.equal(rig.magIso, 0);

    // Step to N = 2^6 = 64, B tier, telescope lens
    rig = stepMagnitudeKey(rig, 'KeyS');       // magN = 6 -> N = 64
    rig = stepMagnitudeKey(rig, 'ArrowLeft');  // magIso = 2 -> B
    rig = stepMagnitudeKey(rig, 'ArrowDown');  // magLens = -1 -> telescope
    const proj = readRigProjection(rig);
    assert.equal(proj.readout.N, 64);
    assert.equal(proj.readout.iso, 'B');
    assert.equal(proj.readout.lens, 'telescope');
    console.log('[OK] WASD/Arrow magnitude rig verified (2^0..2^6 x A/C/B x telescope/epoch/loupe)');
  } else {
    let rig = createMagnitudeRig(0, 0, 0);
    for (const k of args) rig = stepMagnitudeKey(rig, k);
    console.log(readRigProjection(rig));
  }
}
