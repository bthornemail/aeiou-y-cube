import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const MF_ROOT = '/home/main/Programs/celestial-sphere/node_modules/multiformats/dist/src/bases';

if (!fs.existsSync(MF_ROOT)) {
  console.log('[SKIP] multiformats dist not found at', MF_ROOT);
  process.exit(0);
}

const load = (rel) => import(pathToFileURL(path.join(MF_ROOT, rel)).href);

const { base16 } = await load('base16.js');
const { base32, base32pad } = await load('base32.js');
const { base64, base64pad } = await load('base64.js');
const { base36 } = await load('base36.js');
const { base256emoji } = await load('base256emoji.js');

const payload = new TextEncoder().encode('00011681000000A7'); // 16 bytes = 128 bits
assert.equal(payload.length, 16);

const codecs = new Array(
  { name: 'base16',       codec: base16,       expectedLen: 33 },
  { name: 'base32',       codec: base32,       expectedLen: 27 },
  { name: 'base32pad',    codec: base32pad,    expectedLen: 33 },
  { name: 'base64',       codec: base64,       expectedLen: 23 },
  { name: 'base64pad',    codec: base64pad,    expectedLen: 25 },
  { name: 'base36',       codec: base36,       expectedLen: 26 },
  { name: 'base256emoji', codec: base256emoji, expectedLen: 17 }
);

const decoder = base16.decoder
  .or(base32.decoder)
  .or(base32pad.decoder)
  .or(base64.decoder)
  .or(base64pad.decoder)
  .or(base36.decoder)
  .or(base256emoji.decoder);

for (const entry of codecs) {
  const encoded = entry.codec.encode(payload);
  const scalarLen = Array.from(encoded).length;
  assert.equal(scalarLen, entry.expectedLen, `${entry.name} length mismatch: ${scalarLen}`);
  const decoded = Array.from(encoded).at(0) === '🚀' ? base256emoji.decoder.decode(encoded) : decoder.decode(encoded);
  assert.deepEqual(decoded, payload, `${entry.name} roundtrip mismatch`);
  console.log(`  ${entry.name.padEnd(13)} len=${String(scalarLen).padStart(2)} sample=${encoded}`);
}

console.log('[OK] multiformats suite verified across all 7 bases for 16-byte payload');
