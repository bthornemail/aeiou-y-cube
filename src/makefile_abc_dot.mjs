import assert from 'node:assert/strict';
import fs from 'node:fs';

const BRAILLE_ZERO = '⠸⠸⡕⠫⠰⠱⠰⠲⠱⠳⠱⠱⠲⡅⠱⠶⠸⠱⠰⠰⠰⠰⠰⠰⠰⠰⠸⠸';
const HEAD_14 = '88U+010213112E';
const FOOT_2  = '88';

const toBraille28 = (ascii) => {
  const bytes = Buffer.from(ascii, 'ascii');
  assert.equal(bytes.length, 28);
  return Array.from(bytes, (b) => String.fromCodePoint(0x2800 + b)).join('');
};

const fromBraille28 = (cells) =>
  Buffer.from(Array.from(cells, (ch) => ch.codePointAt(0) - 0x2800)).toString('ascii');

const baseAscii = fromBraille28(BRAILLE_ZERO);
assert.equal(baseAscii, '88U+010213112E16810000000088');

const baseTail = BigInt(baseAscii.slice(14, 26)); // 168100000000n
const delta    = 23456789n;
const finalNum = baseTail + delta;
assert.equal(finalNum, 168123456789n);

// B-language 3 x 4-char word split analog: 'hell' | 'o, w' | 'orld' <-> '1681' | '2345' | '6789'
const full12 = finalNum.toString();
const wordA = full12.slice(0, 4);
const wordB = full12.slice(4, 8);
const wordC = full12.slice(8, 12);
assert.equal(wordA + wordB + wordC, '168123456789');

// Incremental A -> C -> B page-size steps appending 23456789 in 3 stages
const stages = new Array(
  { tier: 'A', ratio: '1.0000', add: 23000000n, chunk: `a='${wordA}' ('hell')` },
  { tier: 'C', ratio: '1.1892', add: 23456700n, chunk: `b='${wordB}' ('o, w')` },
  { tier: 'B', ratio: '1.4142', add: 23456789n, chunk: `c='${wordC}' ('orld')` }
);

const lines = new Array(
  'digraph make_abc_diff {',
  '  rankdir=LR;',
  '  node [shape=box, style="rounded,filled", fontname="monospace", fontsize=9, fillcolor="#F7F5F0"];',
  `  start [label="START (0x1C = 28B)\\n${baseAscii}\\n${BRAILLE_ZERO}"];`
);

let prevId = 'start';
let prevAscii = baseAscii;
for (const st of stages) {
  const curAscii = `${HEAD_14}${(baseTail + st.add).toString()}${FOOT_2}`;
  const curBraille = toBraille28(curAscii);
  let changed = 0;
  for (let i = 0; i < 28; i++) {
    if (curAscii.charAt(i) !== prevAscii.charAt(i)) changed += 1;
  }
  const nodeId = `page_${st.tier}`;
  lines.push(
    `  ${nodeId} [label="ISO ${st.tier} (scale=${st.ratio}) | ${st.chunk}\\n${curAscii}\\n${curBraille}\\ndiff=${changed}/28 bytes"];`,
    `  ${prevId} -> ${nodeId} [label="+${changed}B"];`
  );
  prevId = nodeId;
  prevAscii = curAscii;
}

assert.equal(prevAscii, '88U+010213112E16812345678988');
lines.push(
  '  dali [shape=note, fillcolor="#DCE7F6", label="    [Uu]\\n[Ll][Ff][Rr][Bb]\\n    [Dd]\\n1681|2345|6789"];',
  `  ${prevId} -> dali [label="close"];`,
  '}'
);

fs.writeFileSync('docs/make_abc_diff.dot', lines.join('\n') + '\n', 'utf8');
console.log(`[OK] A/C/B DOT diff emitted: ${prevAscii} (${wordA}|${wordB}|${wordC})`);
