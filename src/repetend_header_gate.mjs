import assert from 'node:assert/strict';

const TAIL = '168100000000';
const RE_HEADER = /^U(1+|9+)([0-9]+)([0-9]+)168100000000$/;

function isPrime(n) {
  if (n < 2n) return false;
  for (let d = 2n; d * d <= n; d++) {
    if (n % d === 0n) return false;
  }
  return true;
}

export function parseRepetendHeader(token) {
  if (!token.startsWith('U') || !token.endsWith(TAIL)) {
    throw new SyntaxError(`Header must match U{repdigit}{repetend}{prime}${TAIL}`);
  }
  const body = token.slice(1, -TAIL.length);
  const repMatch = /^(1+|9+)/.exec(body);
  if (!repMatch) throw new SyntaxError('Missing repdigit run (1+ or 9+)');

  const repdigit = repMatch.at(1);
  const L = repdigit.length;
  const rest = body.slice(L);
  const repetend = rest.slice(0, L);
  const primeStr = rest.slice(L);

  if (repetend.length !== L || primeStr.length === 0) {
    throw new RangeError(`Expected ${L}-digit repetend followed by prime`);
  }

  const target = repdigit.startsWith('9') ? BigInt(repdigit) : 9n * BigInt(repdigit);
  const p = BigInt(primeStr);
  const block = BigInt(repetend);

  if (!isPrime(p) || block * p !== target) {
    throw new RangeError(`Invalid repetend identity: ${repetend} * ${primeStr} != ${target}`);
  }
  return { repdigit, repetend, prime: Number(p), period: L, tail: TAIL };
}

export function createRepetendHeaderGate(initial = 'U999999990136986373168100000000') {
  const state = { parsed: parseRepetendHeader(initial), token: initial };
  return new Proxy(state, {
    get(target, prop, receiver) {
      return Reflect.get(target, prop, receiver);
    },
    set(target, prop, value, receiver) {
      if (prop === 'token') {
        const parsed = parseRepetendHeader(value);
        Reflect.set(target, 'parsed', parsed, receiver);
        return Reflect.set(target, 'token', value, receiver);
      }
      return Reflect.set(target, prop, value, receiver);
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  assert.equal(RE_HEADER.test('U999999990136986373168100000000'), true);
  const gate = createRepetendHeaderGate();
  assert.equal(gate.parsed.prime, 73);
  assert.equal(gate.parsed.period, 8);
  gate.token = 'U999990243941168100000000';
  assert.equal(gate.parsed.prime, 41);
  gate.token = 'U9999991428577168100000000';
  assert.equal(gate.parsed.prime, 7);
  console.log('[OK] Repetend header gate verified (p=73 L=8, p=41 L=5, p=7 L=6)');
}
