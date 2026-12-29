import dgram from 'node:dgram';
import dns from 'node:dns';
import dnsPromises from 'node:dns/promises';
import http from 'node:http';
import http2 from 'node:http2';
import https from 'node:https';
import { syncBuiltinESMExports } from 'node:module';
import net from 'node:net';
import tls from 'node:tls';

// Why: a declaration, not an arrow, so that a refused class throws this error under `new` too.
function refuseNetwork(): never {
  // Stryker disable next-line StringLiteral: the text only a person reads
  throw new Error('A spec reached the network: give it the fake of its transport');
}

// Why: Bun hands `redis`, `s3` and `sql` out as ready-made clients, so a spec reaches the network
// through a member of theirs; what every function has, such as the prototype a subclass or
// `instanceof` reads, reaches nothing.
const refusedClient = new Proxy(refuseNetwork, {
  get: (client, member) => (member in client ? Reflect.get(client, member) : refuseNetwork()),
});

const fetchInPlace = globalThis.fetch;

// Why: a `data:` or `blob:` address holds its bytes in memory, as the WebAssembly a library
// inlines does, so fetching one reaches no network.
function fetchOnlyInPlace(...request: Parameters<typeof fetch>): ReturnType<typeof fetch> {
  const [input] = request;
  const address = input instanceof Request ? input.url : String(input);

  return /^(?:data|blob):/iu.test(address) ? fetchInPlace(...request) : refuseNetwork();
}

Object.defineProperty(globalThis, 'fetch', {
  value: fetchOnlyInPlace,
});

Object.defineProperty(globalThis, 'WebSocket', {
  value: refuseNetwork,
});

for (const client of [
  'FetchSession',
  'RedisClient',
  'S3Client',
  'SQL',
  'postgres',
  'redis',
  's3',
  'sql',
] as const) {
  Object.defineProperty(Bun, client, {
    value: refusedClient,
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

const nameServerCalls = [
  'Resolver',
  'lookup',
  'prefetch',
  'resolve',
  'reverse',
];

function checkAsksNameServer(name: string): boolean {
  return nameServerCalls.some((call) => name.startsWith(call));
}

for (const resolver of [
  dns,
  dnsPromises,
  Bun.dns,
]) {
  for (const name of Object.keys(resolver).filter(checkAsksNameServer)) {
    Object.defineProperty(resolver, name, {
      value: refuseNetwork,
    });
  }
}

// Why: a named import of a built-in module keeps the function
// the module was loaded with until this.
syncBuiltinESMExports();
