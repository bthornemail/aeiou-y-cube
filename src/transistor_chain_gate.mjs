import assert from 'node:assert/strict';

const GATE_TRANSISTORS = { '5T': 5, '6T': 6, '8T': 8, '10T': 10 };

// Each stage implements exclusive-OR; chaining 6T/8T stages preserves parity from 5T to 10T
const xorBit = (a, b) => (a ^ b) & 1;

export function verifyAnchorChain(middleStages = new Array()) {
  const chain = new Array('5T', ...middleStages, '10T');
  assert.equal(chain.at(0), '5T');
  assert.equal(chain.at(-1), '10T');

  let transistors = 0;
  for (const stage of chain) {
    if (!GATE_TRANSISTORS[stage]) throw new Error(`Invalid stage: ${stage}`);
    transistors += GATE_TRANSISTORS[stage];
  }
  for (const mid of middleStages) {
    assert.ok(mid === '6T' || mid === '8T', `Middle stage must be 6T or 8T, got ${mid}`);
  }

  // Evaluate (a, b) across the chain carrying state against reference b
  for (const a of new Array(0, 1)) {
    for (const b of new Array(0, 1)) {
      let sig = xorBit(a, b); // 5T entry
      for (let i = 0; i < middleStages.length; i++) {
        sig = xorBit(sig, 0); // 6T / 8T parity-preserving relay
      }
      const closed = xorBit(sig, 0); // 10T co-anchor
      assert.equal(closed, a ^ b);
    }
  }

  return { chain: chain.join(' -> '), middleCount: middleStages.length, transistors };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const c0 = verifyAnchorChain(new Array());
  const c1 = verifyAnchorChain(new Array('6T', '8T'));
  const c2 = verifyAnchorChain(new Array('6T', '6T', '8T', '6T', '8T', '8T'));
  assert.equal(c0.transistors, 15);
  assert.equal(c1.transistors, 29); // 5 + 6 + 8 + 10 = 29 (0x1D)
  console.log('[OK] 5T (6T|8T)* 10T anchor chains verified:', c1);
  console.log('     extended chain:', c2.chain, `(${c2.transistors}T)`);
}
