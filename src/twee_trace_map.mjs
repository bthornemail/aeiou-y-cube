import assert from 'node:assert/strict';
import { formatAegeanAddr } from './aegean_hieroglyph_addr.mjs';

export const STORY_IFID = 'D674C58C-DEFA-4F70-B7A2-27742230C0FC';

export function ifidToBytes(ifid) {
  const hex = ifid.replaceAll('-', '');
  assert.match(hex, /^[0-9A-F]{32}$/);
  const out = new Uint8Array(16);
  for (let i = 0; i < 16; i++) {
    out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function emitTweeTrace(ifid, slots, executedIndices) {
  const key = ifidToBytes(ifid);
  const visited = new Set(executedIndices);
  const storyData = JSON.stringify(
    {
      ifid,
      format: 'aeiou-y-cube',
      'format-version': '1.0.0',
      start: slots.at(0).name,
      zoom: 1
    },
    null,
    2
  );

  const lines = new Array(
    ':: StoryTitle',
    'AEIOU Y-Cube Mnemonic Trace',
    '',
    ':: StoryData',
    storyData,
    ''
  );

  for (let i = 0; i < slots.length; i++) {
    const slot = slots.at(i);
    const kind = visited.has(i) ? 'code' : 'data';
    const offsetByte = (slot.base + key[i % 16]) & 0xff;
    const axisHex = (0x100 + (i % 3)).toString(16).toUpperCase();
    const hiHex = (0x130 + (i % 4)).toString(16).toUpperCase();
    const bodyHex = (0x107 + (offsetByte % 41)).toString(16).toUpperCase();
    const addr = formatAegeanAddr(axisHex, hiHex, bodyHex);

    const meta = JSON.stringify({
      position: `${i * 150},${offsetByte}`,
      size: '100,100',
      addr: addr.compact16
    });
    lines.push(
      `:: ${slot.name} [${kind} ${slot.face}] ${meta}`,
      `mnemonic=${slot.mnemonic} offset=0x${offsetByte.toString(16).toUpperCase().padStart(2, '0')} state=${kind} addr=${addr.compact16} glyph=${addr.hieroGlyph} (${addr.hieroCodePoint})`,
      ''
    );
  }
  return lines.join('\n');
}

const slots = new Array(
  { name: 'Start',    face: 'U', base: 0x16, mnemonic: 'BIND_TRUMP' },
  { name: 'Breath',   face: 'L', base: 0x81, mnemonic: 'SHIFT' },
  { name: 'Meridian', face: 'F', base: 0x1d, mnemonic: 'FOLD_K16' },
  { name: 'Frame',    face: 'R', base: 0x3c, mnemonic: 'REDUCE' },
  { name: 'Seal',     face: 'B', base: 0x63, mnemonic: 'TIP_NRR' },
  { name: 'Count',    face: 'D', base: 0x7f, mnemonic: 'XNOR_CLOSE' }
);

const twee = emitTweeTrace(STORY_IFID, slots, new Array(0, 2, 4));
assert.ok(twee.includes(':: Start [code U]'));
assert.ok(twee.includes(':: Breath [data L]'));
console.log(twee);
