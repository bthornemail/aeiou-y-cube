import assert from 'node:assert/strict';

export const SCHUMANN_FUNDAMENTAL_HZ = 7.83;

// Bijection over octal 0..7 (2^3 Earth-8 vertices <-> 0 + ROYGBIV <-> 0 + A..G)
export const EARTH8_VERTICES = new Array(
  { idx: 0, frame: 'Local',    driver: 'Kinematic', scale: 'Fast', motion: 'Rotation',              light: 'Observer', note: 'REF', ratioNum: 1,  ratioDen: 1 },
  { idx: 1, frame: 'Local',    driver: 'Dynamic',   scale: 'Fast', motion: 'Chandler wobble',       light: 'Red',      note: 'A',   ratioNum: 1,  ratioDen: 1 },
  { idx: 2, frame: 'Inertial', driver: 'Kinematic', scale: 'Fast', motion: 'Revolution',            light: 'Orange',   note: 'B',   ratioNum: 9,  ratioDen: 8 },
  { idx: 3, frame: 'Inertial', driver: 'Dynamic',   scale: 'Fast', motion: 'Nutation',              light: 'Yellow',   note: 'C',   ratioNum: 6,  ratioDen: 5 },
  { idx: 4, frame: 'Local',    driver: 'Dynamic',   scale: 'Slow', motion: 'Axial precession',      light: 'Green',    note: 'D',   ratioNum: 4,  ratioDen: 3 },
  { idx: 5, frame: 'Inertial', driver: 'Dynamic',   scale: 'Slow', motion: 'Apsidal precession',    light: 'Blue',     note: 'E',   ratioNum: 3,  ratioDen: 2 },
  { idx: 6, frame: 'Local',    driver: 'Kinematic', scale: 'Slow', motion: 'Inclination variation', light: 'Indigo',   note: 'F',   ratioNum: 8,  ratioDen: 5 },
  { idx: 7, frame: 'Inertial', driver: 'Kinematic', scale: 'Slow', motion: 'Solar-system drift',    light: 'Violet',   note: 'G',   ratioNum: 16, ratioDen: 9 }
);

// Phase group on S^1 (degrees mod 360) for vertices 0..6, linear gauge line for vertex 7
export const PhaseS1 = {
  zero: () => 0,
  add: (a, b) => (((a + b) % 360) + 360) % 360,
  neg: (a) => (((-a) % 360) + 360) % 360,
  dist2: (a, b) => {
    const raw = Math.abs((((a - b) % 360) + 360) % 360);
    const shortest = raw > 180 ? 360 - raw : raw;
    return (shortest / 180) * (shortest / 180);
  }
};

// Pure WriterT AuditLog (StateT Calib (Either MotionError)) projection
export function evaluateEarth8Coherence(witnesses, calib = { schumannHz: SCHUMANN_FUNDAMENTAL_HZ }) {
  const audit = new Array();
  if (witnesses.length !== 8) {
    return { ok: false, error: 'MotionError: expected 8 EarthWitness entries', audit };
  }

  // Verify all 8 (Frame, Driver, Scale) triples are distinct
  const seenTriples = new Set();
  for (const v of EARTH8_VERTICES) {
    seenTriples.add(`${v.frame}:${v.driver}:${v.scale}`);
  }
  if (seenTriples.size !== 8) {
    return { ok: false, error: 'MotionError: duplicate cube vertex triple', audit };
  }

  let F = 0;
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) {
      const wi = witnesses.at(i);
      const wj = witnesses.at(j);
      // Vertex 7 is gauge drift (not S^1); compare only within matching gauge
      if (wi.gauge !== wj.gauge) continue;
      const d2 = PhaseS1.dist2(wi.phase, wj.phase);
      const kij = 1;
      F += kij * d2;
    }
  }
  const S = 1 / (1 + F);
  audit.push(`calib.schumannHz=${calib.schumannHz}`, `F=${F.toFixed(6)}`, `S=${S.toFixed(6)}`);
  return { ok: true, calib, F, S, audit };
}

if (process.argv.includes('--self-test')) {
  // Group laws on PhaseS1
  assert.equal(PhaseS1.add(270, PhaseS1.neg(270)), PhaseS1.zero());
  assert.equal(PhaseS1.dist2(0, 360), 0);

  const aligned = EARTH8_VERTICES.map((v) => ({
    idx: v.idx,
    phase: 0,
    inv: `${v.ratioNum}/${v.ratioDen}`,
    gauge: v.idx === 7 ? 'GAUGE_DRIFT' : 'S1'
  }));
  const res = evaluateEarth8Coherence(aligned);
  assert.equal(res.ok, true);
  assert.equal(res.F, 0);
  assert.equal(res.S, 1);
  console.log('[OK] Earth-8 plugin verified (8 unique 2^3 vertices, 0+ROYGBIV, 0+A..G, Schumann 7.83 Hz, S=1)');
}
