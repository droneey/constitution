import dgram from 'node:dgram';
import dns from 'node:dns';
import dnsPromises from 'node:dns/promises';
import http from 'node:http';
import http2 from 'node:http2';
import https from 'node:https';
import net from 'node:net';
import tls from 'node:tls';

// Why: a declaration, not an arrow, so `new WebSocket()` and `new Bun.SQL()` throw this error too.
function refuseNetwork(): never {
  throw new Error('A spec reached the network: give it the fake of its transport');
}

for (const [owner, name] of [
  [
    globalThis,
    'fetch',
  ],
  [
    globalThis,
    'WebSocket',
  ],
  [
    Bun,
    'SQL',
  ],
] as const) {
  Object.defineProperty(owner, name, {
    value: refuseNetwork,
  });
}

Bun.connect = refuseNetwork;
Bun.udpSocket = refuseNetwork;
dgram.createSocket = refuseNetwork;
http2.connect = refuseNetwork;
net.Socket.prototype.connect = refuseNetwork;
net.connect = refuseNetwork;
net.createConnection = refuseNetwork;
tls.connect = refuseNetwork;

for (const client of [
  http,
  https,
]) {
  client.request = refuseNetwork;
  client.get = refuseNetwork;
}

// Why: a lookup asks a name server, so every lookup and resolve of node:dns is refused too.
for (const resolver of [
  dns,
  dnsPromises,
]) {
  for (const name of Object.keys(resolver).filter(
    (key) => key === 'lookup' || key === 'lookupService' || key.startsWith('resolve'),
  )) {
    Object.defineProperty(resolver, name, {
      value: refuseNetwork,
    });
  }
}
