import assert from 'node:assert/strict';

const INT32_MAX = 2147483647; // ~2.147 * 10^9 (32-bit hardware page ceiling)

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

  return {
    hardwareCeiling32: INT32_MAX,
    lane0_directory: Atomics.load(lanes, 0),
    lane1_apparentInvariant: Atomics.load(lanes, 1),
    lane2_maxInnerOffset: Atomics.load(lanes, 2),
    reconstructed17: `${Atomics.load(lanes, 0)}${Atomics.load(lanes, 1)}${String(Atomics.load(lanes, 2)).padStart(8, '0')}`,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('[OK] 3-Part Hardware Page-Barrier Invariant verified:', verifyThreePartPageBarrier());
}
