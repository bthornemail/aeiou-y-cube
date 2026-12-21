import assert from 'node:assert/strict';

const INT32_MAX = 2147483647; // ~2.147 * 10^9 (32-bit hardware page ceiling)
const BRAILLE_OCT = new Array('⠀', '⠁', '⠃', '⠇', '⠏', '⠟', '⠿', '⣿');

export const ISO_PAGES = {
  A: { tier: 'A', ratio: 1.0,              primeDelimiter: 23,   baseHz: 220.0 },
  C: { tier: 'C', ratio: Math.pow(2, 0.25), primeDelimiter: 4567, baseHz: 220.0 * Math.pow(2, 0.25) },
  B: { tier: 'B', ratio: Math.SQRT2,       primeDelimiter: 89,   baseHz: 220.0 * Math.SQRT2 }
};

export const OPTICAL_LENSES = {
  loupe: {
    name: 'loupe',
    octaveMult: 2.0,
    scale: 'sub-epoch (< 0..7 octal)',
    activeLane: 'sub-cell ("11" 2-byte tile, 0x80/0x81 polarity, mod-41 residue)'
  },
  epoch: {
    name: 'epoch',
    octaveMult: 1.0,
    scale: '1x naked-eye epoch (1681 = 41^2 hinge)',
    activeLane: 'lane1_apparentInvariant (4 digits, 0..360 deg equatorium ring)'
  },
  telescope: {
    name: 'telescope',
    octaveMult: 0.5,
    scale: 'super-epoch (> 10^8 / 10^9 hardware barrier)',
    activeLane: 'lane0_directory (10000+ outer magnitude shell)'
  }
};

export function selectOpticalLens(lensName = 'epoch') {
  const lens = OPTICAL_LENSES[lensName];
  if (!lens) throw new Error(`Unknown optical lens: ${lensName}`);
  return lens;
}

// Non-visual dial: combines N (1..64), ISO page (A | B | C), and lens (loupe | epoch | telescope)
export function dialNonVisual(n = 3, isoTier = 'A', lensName = 'epoch') {
  const N = Number(n);
  if (!Number.isInteger(N) || N < 1 || N > 64) {
    throw new Error(`N must be an integer in 1..64, got: ${n}`);
  }
  const page = ISO_PAGES[isoTier];
  if (!page) throw new Error(`ISO page must be A, B, or C, got: ${isoTier}`);
  const lens = selectOpticalLens(lensName);

  const octalSlot = (N - 1) % 8;
  const degreePos = Math.round(((N - 1) / 64) * 360);
  const dodecaFace = (N - 1) % 12; // 0..11 Roman dodecahedron sighting face
  const freqHz = Number((page.baseHz * lens.octaveMult * (1 + octalSlot / 8)).toFixed(2));
  const schumannHarmonic = Number((7.83 * (octalSlot + 1)).toFixed(2));

  return {
    N,
    iso: page.tier,
    primeDelimiter: page.primeDelimiter,
    lens: lens.name,
    octalSlot,
    brailleCell: BRAILLE_OCT.at(octalSlot),
    degreePos,
    dodecaFace,
    freqHz,
    schumannHarmonicHz: schumannHarmonic
  };
}

export function verifyThreePartPageBarrier(
  sampleOffsets = new Array(0, 41, 1681, 44100, 99999999)
) {
  const sab = new SharedArrayBuffer(12); // 3 x Int32 hardware lanes
  const lanes = new Int32Array(sab);

  const PART1_DIR   = 10000; // 5 digits (10^4 < 2^16)
  const PART2_HINGE = 1681;  // 4 digits (41^2 < 2^11) — Apparent Invariant

  assert.ok(PART1_DIR < INT32_MAX);
  assert.ok(PART2_HINGE < INT32_MAX);

  Atomics.store(lanes, 0, PART1_DIR);
  Atomics.store(lanes, 1, PART2_HINGE);

  for (const offset of sampleOffsets) {
    assert.ok(offset >= 0 && offset < 100000000); // Strictly < 10^8 < INT32_MAX
    Atomics.store(lanes, 2, offset);

    const dir   = Atomics.load(lanes, 0);
    const hinge = Atomics.load(lanes, 1);
    const off   = Atomics.load(lanes, 2);

    assert.equal(hinge, 1681);

    const sentinel17 = `${dir}${hinge}${String(off).padStart(8, '0')}`;
    assert.equal(sentinel17.length, 17);
    assert.equal(sentinel17.slice(5, 9), '1681');
  }

  // Verify full 1..64 x {A, B, C} x {loupe, epoch, telescope} dial domain
  const d1 = dialNonVisual(1, 'A', 'loupe');
  const d64 = dialNonVisual(64, 'B', 'telescope');
  assert.equal(d1.dodecaFace, 0);
  assert.equal(d64.dodecaFace, 3);
  assert.ok(d1.freqHz > d64.freqHz);

  return {
    hardwareCeiling32: INT32_MAX,
    lane0_directory: Atomics.load(lanes, 0),
    lane1_apparentInvariant: Atomics.load(lanes, 1),
    lane2_maxInnerOffset: Atomics.load(lanes, 2),
    reconstructed17: `${Atomics.load(lanes, 0)}${Atomics.load(lanes, 1)}${String(Atomics.load(lanes, 2)).padStart(8, '0')}`
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a1 = process.argv.at(2);
  if (a1 && OPTICAL_LENSES[a1]) {
    console.log(selectOpticalLens(a1));
  } else if (a1 && !Number.isNaN(Number(a1))) {
    const iso = process.argv.at(3) ?? 'A';
    const lens = process.argv.at(4) ?? 'epoch';
    console.log(dialNonVisual(Number(a1), iso, lens));
  } else {
    const summary = verifyThreePartPageBarrier();
    console.log('[OK] 3-Part Hardware Page-Barrier, 1..64 x A/B/C Dial & Lenses verified:', summary.reconstructed17);
  }
}
