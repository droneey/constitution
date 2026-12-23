import dgram from 'node:dgram';
import dns from 'node:dns';
import dnsPromises from 'node:dns/promises';
import http from 'node:http';
import http2 from 'node:http2';
import https from 'node:https';
import { syncBuiltinESMExports } from 'node:module';
import net from 'node:net';
import tls from 'node:tls';

import type { Mock } from 'bun:test';
import { mock } from 'bun:test';

// Why: the preload already refuses the network, so each target is first set to this stand-in for
// its transport, and only the plugin under test can make it refuse; a declaration, so `new` works.
function reach(): string {
  return 'reached';
}

const targets: readonly (readonly [
  object,
  string,
  string,
])[] = [
  [
    globalThis,
    'WebSocket',
    'WebSocket',
  ],
  [
    Bun,
    'SQL',
    'Bun.SQL',
  ],
  [
    Bun,
    'FetchSession',
    'Bun.FetchSession',
  ],
  [
    Bun,
    'RedisClient',
    'Bun.RedisClient',
  ],
  [
    Bun,
    'S3Client',
    'Bun.S3Client',
  ],
  [
    Bun,
    'redis',
    'Bun.redis',
  ],
  [
    Bun,
    'postgres',
    'Bun.postgres',
  ],
  [
    Bun.dns,
    'prefetch',
    'Bun.dns.prefetch',
  ],
  [
    dns,
    'Resolver',
    'dns.Resolver',
  ],
  [
    dnsPromises,
    'Resolver',
    'dns/promises.Resolver',
  ],
  [
    Bun,
    's3',
    'Bun.s3',
  ],
  [
    Bun,
    'sql',
    'Bun.sql',
  ],
  [
    Bun,
    'connect',
    'Bun.connect',
  ],
  [
    Bun,
    'udpSocket',
    'Bun.udpSocket',
  ],
  [
    dgram,
    'createSocket',
    'dgram.createSocket',
  ],
  [
    http2,
    'connect',
    'http2.connect',
  ],
  [
    net.Socket.prototype,
    'connect',
    'net.Socket.prototype.connect',
  ],
  [
    net,
    'connect',
    'net.connect',
  ],
  [
    net,
    'createConnection',
    'net.createConnection',
  ],
  [
    tls,
    'connect',
    'tls.connect',
  ],
  [
    http,
    'request',
    'http.request',
  ],
  [
    http,
    'get',
    'http.get',
  ],
  [
    https,
    'request',
    'https.request',
  ],
  [
    https,
    'get',
    'https.get',
  ],
  ...[
    'lookup',
    'lookupService',
    'resolve',
    'resolveMx',
    'reverse',
    'getServers',
  ].flatMap((name) => [
    [
      dns,
      name,
      `dns.${name}`,
    ] as const,
    [
      dnsPromises,
      name,
      `dns/promises.${name}`,
    ] as const,
    [
      Bun.dns,
      name,
      `Bun.dns.${name}`,
    ] as const,
  ]),
];

const originals = targets.map(([owner, name]) => Reflect.get(owner, name));
const originalFetch = globalThis.fetch;

let runs = 0;

function setTarget(owner: object, name: string, value: unknown): void {
  Object.defineProperty(owner, name, {
    value,
  });
}

async function loadPlugin(): Promise<Mock<(...args: unknown[]) => string>> {
  const fetchInPlace = mock((..._args: unknown[]) => 'fetched');

  for (const [owner, name] of targets) {
    setTarget(owner, name, reach);
  }

  setTarget(globalThis, 'fetch', fetchInPlace);
  syncBuiltinESMExports();
  runs += 1;
  await import(`../test-runs-in-a-sandbox.unit-spec-connections.ts?run=${runs}`);

  return fetchInPlace;
}

function restoreTargets(): void {
  for (const [index, [owner, name]] of targets.entries()) {
    setTarget(owner, name, originals[index]);
  }

  setTarget(globalThis, 'fetch', originalFetch);
  syncBuiltinESMExports();
}

// Why: a refusal is the plain Error the plugin throws, told apart from the TypeError of a bad call.
function settle(call: () => unknown): unknown {
  try {
    return call();
  } catch (error) {
    return Object.getPrototypeOf(error) === Error.prototype ? 'refused' : error;
  }
}

function callTargets(): Readonly<Record<string, unknown>> {
  return Object.fromEntries(
    targets.map(([owner, name, label]) => [
      label,
      settle(() => Reflect.apply(Reflect.get(owner, name), owner, [])),
    ]),
  );
}

export { callTargets, loadPlugin, restoreTargets, settle };
