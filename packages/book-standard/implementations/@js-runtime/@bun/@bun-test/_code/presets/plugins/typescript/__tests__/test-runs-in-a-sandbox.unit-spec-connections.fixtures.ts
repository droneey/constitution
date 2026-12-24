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

type Target = readonly [
  object,
  string,
  string,
];

function listTargets(prefix: string, owner: object, names: string): readonly Target[] {
  return names.split(' ').map((name) => [
    owner,
    name,
    `${prefix}${name}`,
  ]);
}

const resolverNames = 'getServers lookup lookupService resolve resolveMx reverse';

const targets: readonly Target[] = [
  ...listTargets('', globalThis, 'WebSocket'),
  ...listTargets(
    'Bun.',
    Bun,
    'FetchSession RedisClient S3Client SQL connect postgres redis s3 sql udpSocket',
  ),
  ...listTargets('Bun.dns.', Bun.dns, `prefetch ${resolverNames}`),
  ...listTargets('dgram.', dgram, 'createSocket'),
  ...listTargets('dns.', dns, `Resolver ${resolverNames}`),
  ...listTargets('dns/promises.', dnsPromises, `Resolver ${resolverNames}`),
  ...listTargets('http.', http, 'get request'),
  ...listTargets('http2.', http2, 'connect'),
  ...listTargets('https.', https, 'get request'),
  ...listTargets('net.', net, 'connect createConnection'),
  ...listTargets('net.Socket.prototype.', net.Socket.prototype, 'connect'),
  ...listTargets('tls.', tls, 'connect'),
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
