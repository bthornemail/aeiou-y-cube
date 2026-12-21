import assert from 'node:assert/strict';
import { renderMorphFrame } from './vtt_ascii_extrude.mjs';

// All alphabets have exactly 8 distinct Unicode scalar values indexed by octal depth 0..7
export const CHARSETS = {
  ascii:     new Array('.', ':', '-', '=', '+', '*', '#', '@'),
  braille:   new Array('⠀', '⠁', '⠃', '⠇', '⠏', '⠟', '⠿', '⣿'),
  block:     new Array('▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'),
  coptic:    new Array('Ⲁ', 'Ⲉ', 'Ⲏ', 'Ⲓ', 'Ⲟ', 'Ⲩ', 'Ⲱ', 'ⳤ'),
  cuneiform: new Array('𒀀', '𒁀', '𒁺', '𒃲', '𒄀', '𒄩', '𒅗', '𒈬'),
  adlam:     new Array('𞤀', '𞤁', '𞤂', '𞤃', '𞤄', '𞤅', '𞤉', '𞤋')
};

// Iterate by Unicode code point (Array.from) so SMP glyphs (U+12xxx, U+1Exxx) never split surrogates
export function transcodeText(text, fromName, toName) {
  const src = CHARSETS[fromName];
  const dst = CHARSETS[toName];
  if (!src || !dst) throw new Error(`Unknown charset: ${fromName} -> ${toName}`);
  const lut = new Map();
  for (let i = 0; i < 8; i++) lut.set(src.at(i), dst.at(i));

  return Array.from(text).map((cp) => (lut.has(cp) ? lut.get(cp) : cp)).join('');
}

export function utf8ByteStats(str) {
  const scalars = Array.from(str);
  const bytes = Buffer.byteLength(str, 'utf8');
  return { scalars: scalars.length, utf8Bytes: bytes };
}

const args = process.argv.slice(2);
const names = Object.keys(CHARSETS);

if (args.includes('--self-test')) {
  for (let step = 0; step <= 8; step++) {
    const base = renderMorphFrame(3, step, 0x1681).ascii;
    let cur = base;
    for (let i = 0; i < names.length; i++) {
      const from = names.at(i);
      const to = names.at((i + 1) % names.length);
      cur = transcodeText(cur, from, to);
    }
    // Full 6-script cycle returns to exact ASCII frame byte-for-byte
    assert.equal(cur, base);
  }
  console.log('[OK] Polyglot Unicode 6-script cycle (ascii->braille->block->coptic->cuneiform->adlam->ascii) closed identically across steps 0..8');
} else {
  const step = Number(args.at(0) ?? 0);
  const target = args.at(1) ?? 'all';
  const frame = renderMorphFrame(3, step, 0x1681);

  if (target === 'all') {
    for (const name of names) {
      const out = transcodeText(frame.ascii, 'ascii', name);
      const st = utf8ByteStats(out);
      console.log(`=== ${name.toUpperCase()} | step=${step}/8 | K16=${frame.stateHex} | scalars=${st.scalars} | utf8=${st.utf8Bytes}B ===`);
      console.log(out);
    }
  } else {
    console.log(transcodeText(frame.ascii, 'ascii', target));
  }
}
