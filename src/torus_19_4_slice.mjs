import assert from "node:assert/strict";

const full28 = "88U+010213112E16810000000088";
const body22 = full28.slice(2, -2).slice(2); // strip 88..88 and "U+"
assert.equal(body22, "010213112E168100000000");
assert.equal(body22.length, 22);

const left20  = body22.slice(0, 20); // "010213112E1681000000"
const right20 = body22.slice(2, 22); // "0213112E168100000000"
assert.equal(left20, "010213112E1681000000");
assert.equal(right20, "0213112E168100000000");

// 36 alphanumeric hole positions around a byte-circle torus (256 mod 36 = 4 remainder)
const holes36 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
assert.equal(holes36.length, 36);
assert.equal(256 % 36, 4);

// Topological (19_4) flag balance: 19 points * 4 = 19 pseudolines * 4 = 76
assert.equal(19 * 4, 76);

console.log("[OK]", { left20, right20, torusHoles: 36, byteRemainder: 256 % 36, flags19_4: 76 });
