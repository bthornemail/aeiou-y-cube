import assert from 'node:assert/strict';
import net from 'node:net';

export function bindStaticLoopback(port = 0) {
  if (typeof net.BoundSocket === 'function') {
    const bound = new net.BoundSocket({ host: '127.0.0.1', port });
    const reserved = bound.address();
    const server = net.createServer();
    server.listen(bound);
    // After adoption, calling bound.address() throws ERR_SOCKET_HANDLE_ADOPTED
    assert.throws(() => bound.address(), { code: 'ERR_SOCKET_HANDLE_ADOPTED' });
    return { mode: 'BoundSocket', address: reserved, server };
  }

  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      resolve({ mode: `fallback (${process.version})`, address: server.address(), server });
    });
  });
}

const res = await bindStaticLoopback(0);
assert.equal(res.address.address, '127.0.0.1');
res.server.close();
console.log('[OK] Static port probe:', res.mode, res.address);
