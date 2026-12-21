import assert from 'node:assert/strict';

const CIRCLE_OF_FIFTHS = new Array(
  'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'A#', 'F'
);

// Operate strictly on prime exponents (octaves: 2^a, fifths: 3^b)
export function stepOctaveFifth(state, dOct = 0, dFifth = 0) {
  return {
    oct: state.oct + dOct,
    fifth: state.fifth + dFifth
  };
}

// Project (2^oct * 3^fifth) to exact reduced BigInt fraction num / den only at read edge
export function readExactRatio(state) {
  let num = 1n;
  let den = 1n;
  if (state.oct >= 0) num *= 2n ** BigInt(state.oct);
  else den *= 2n ** BigInt(-state.oct);

  if (state.fifth >= 0) num *= 3n ** BigInt(state.fifth);
  else den *= 3n ** BigInt(-state.fifth);

  const noteName = CIRCLE_OF_FIFTHS.at(((state.fifth % 12) + 12) % 12);
  const floatRatio = Number(num) / Number(den);
  return {
    exponents: `2^${state.oct} * 3^${state.fifth}`,
    noteName,
    num,
    den,
    hzFromA220: Number((220 * floatRatio).toFixed(2))
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) {
    // 1. Pythagorean comma: 12 fifths minus 7 octaves = 3^12 / 2^19 = 531441 / 524288
    const comma = readExactRatio(stepOctaveFifth({ oct: 0, fifth: 0 }, -19, 12));
    assert.equal(comma.num, 531441n);
    assert.equal(comma.den, 524288n);

    // 2. Pythagorean apotome (matches 9^3 = 729 Herald Cube over 2^9 = 512)
    const apotome = readExactRatio(stepOctaveFifth({ oct: 0, fifth: 0 }, -9, 6));
    assert.equal(apotome.num, 729n);
    assert.equal(apotome.den, 512n);

    console.log('[OK] Pythagorean (2^a * 3^b) lattice verified (comma 531441/524288, apotome 729/512)');
  } else {
    const oct = Number(args.at(0) ?? 0);
    const fifth = Number(args.at(1) ?? 0);
    console.log(readExactRatio({ oct, fifth }));
  }
}
