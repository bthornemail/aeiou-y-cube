import assert from "node:assert/strict";

const openRamp = new Array(270, 180, 90, 180, 270);
const splitCenter = new Array(270, 180, 45, 0, 45, 180, 270);
const closedTorus1080 = new Array(270, 180, 90, 45, 0, 45, 180, 270);
const doublePivot1170 = new Array(270, 180, 90, 45, 0, 45, 90, 180, 270);

assert.equal(openRamp.reduce((a, b) => a + b, 0), 990);
assert.equal(splitCenter.reduce((a, b) => a + b, 0), 990);
assert.equal(closedTorus1080.reduce((a, b) => a + b, 0), 1080);
assert.equal(1080 % 360, 0);
assert.equal(doublePivot1170.reduce((a, b) => a + b, 0), 1170);
assert.equal(1170 % 360, 90);

console.log("[OK] open=990 | splitCenter=990 | closed=1080 (0 mod 360) | doublePivot=1170 (90 mod 360)");
