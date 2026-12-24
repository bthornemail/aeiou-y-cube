import assert from 'node:assert/strict';

const AXES = new Array('100', '101', '102');
const HIS = new Array('130', '131', '132', '133');

export const ANALOG_88 = '8888168188888888';
export const ANALOG_99 = '9999168199999999';

export function toBrailleCells(ascii) {
  const bytes = Buffer.from(ascii, 'ascii');
  return Array.from(bytes, (b) => String.fromCodePoint(0x2800 + b)).join('');
}

export function createStringKeymap(onUpdate) {
  const state = {
    axisIdx: 2,     // '102'
    hiIdx: 1,       // '131'
    bodyOffset: 39, // 0x107 + 39 = 0x12E ('12E')
    tailOffset: 0,  // 0..99999999 -> 8 decimal digits
    wrapped88: false,
    role: 'Main'
  };

  function format() {
    const axis = AXES.at(state.axisIdx);
    const hi = HIS.at(state.hiIdx);
    const body = (0x107 + state.bodyOffset).toString(16).toUpperCase();
    const tail = String(state.tailOffset).padStart(8, '0');
    const full24 = `U+0${axis}${hi}${body}1681${tail}`;
    const wire = state.wrapped88 ? `88${full24}88` : full24;
    return {
      full24,
      wire,
      byteLen: wire.length,
      braille: toBrailleCells(wire),
      role: state.role,
      bigintBase: 10000168100000000n + BigInt(state.tailOffset)
    };
  }

  function applyCode(code) {
    if (code === 'ArrowUp') state.axisIdx = 0;
    else if (code === 'ArrowRight') state.axisIdx = (state.axisIdx + 1) % 3;
    else if (code === 'ArrowDown') state.axisIdx = 2;
    else if (code === 'ArrowLeft') state.axisIdx = (state.axisIdx + 2) % 3;
    else if (code === 'Digit1') { state.hiIdx = 0; state.wrapped88 = false; }
    else if (code === 'Digit2') { state.hiIdx = 1; state.wrapped88 = false; }
    else if (code === 'Digit3') { state.hiIdx = 2; state.wrapped88 = false; }
    else if (code === 'Digit4') { state.hiIdx = 3; state.wrapped88 = false; }
    else if (code === 'Digit5') { state.hiIdx = 0; state.wrapped88 = true; }
    else if (code === 'KeyM') {
      state.role = state.role === 'Main' ? 'Worker' : 'Main';
      const delta = state.role === 'Main' ? 1 : 40;
      state.bodyOffset = (state.bodyOffset + delta) % 41;
    } else if (code === 'BracketRight') {
      state.tailOffset = (state.tailOffset + 1) % 100000000;
    } else if (code === 'BracketLeft') {
      state.tailOffset = (state.tailOffset + 99999999) % 100000000;
    } else if (code === 'KeyB') {
      state.wrapped88 = !state.wrapped88;
    } else {
      return null;
    }
    const snap = format();
    if (typeof onUpdate === 'function') onUpdate(snap);
    return snap;
  }

  return { format, applyCode };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  assert.equal(ANALOG_88.length, 16);
  assert.equal(ANALOG_99.length, 16);
  assert.equal(ANALOG_88.slice(4, 8), '1681');
  assert.equal(ANALOG_99.slice(4, 8), '1681');

  const km = createStringKeymap();
  assert.equal(km.format().full24, 'U+010213112E168100000000');
  assert.equal(km.format().byteLen, 24);

  const wrapped = km.applyCode('KeyB');
  assert.equal(wrapped.wire, '88U+010213112E16810000000088');
  assert.equal(wrapped.byteLen, 28);
  assert.equal(Array.from(wrapped.braille).length, 28);

  console.log('[OK] keymap_string_bridge verified:', wrapped.wire, '->', wrapped.braille);
}
