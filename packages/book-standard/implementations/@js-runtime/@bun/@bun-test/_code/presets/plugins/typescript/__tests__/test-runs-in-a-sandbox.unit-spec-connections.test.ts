import { createSocket } from 'node:dgram';
import { lookup, Resolver } from 'node:dns';
import { connect } from 'node:net';

import { afterEach, describe, expect, it } from 'bun:test';

import {
  callTargets,
  loadPlugin,
  restoreTargets,
  settle,
} from './test-runs-in-a-sandbox.unit-spec-connections.fixtures.ts';

afterEach(restoreTargets);

describe('test-runs-in-a-sandbox.unit-spec-connections', () => {
  it('should refuse every function that opens a connection or asks a name server', async () => {
    // Arrange
    await loadPlugin();

    // Act
    const outcomes = callTargets();

    // Assert
    expect(outcomes).toStrictEqual({
      'Bun.FetchSession': 'refused',
      'Bun.RedisClient': 'refused',
      'Bun.S3Client': 'refused',
      'Bun.SQL': 'refused',
      'Bun.connect': 'refused',
      'Bun.dns.getServers': 'reached',
      'Bun.dns.lookup': 'refused',
      'Bun.dns.lookupService': 'refused',
      'Bun.dns.prefetch': 'refused',
      'Bun.dns.resolve': 'refused',
      'Bun.dns.resolveMx': 'refused',
      'Bun.dns.reverse': 'refused',
      'Bun.postgres': 'refused',
      'Bun.redis': 'refused',
      'Bun.s3': 'refused',
      'Bun.sql': 'refused',
      'Bun.udpSocket': 'refused',
      'dgram.createSocket': 'refused',
      'dns.Resolver': 'refused',
      'dns.getServers': 'reached',
      'dns.lookup': 'refused',
      'dns.lookupService': 'refused',
      'dns.resolve': 'refused',
      'dns.resolveMx': 'refused',
      'dns.reverse': 'refused',
      'dns/promises.Resolver': 'refused',
      'dns/promises.getServers': 'reached',
      'dns/promises.lookup': 'refused',
      'dns/promises.lookupService': 'refused',
      'dns/promises.resolve': 'refused',
      'dns/promises.resolveMx': 'refused',
      'dns/promises.reverse': 'refused',
      'http.get': 'refused',
      'http.request': 'refused',
      'http2.connect': 'refused',
      'https.get': 'refused',
      'https.request': 'refused',
      'net.Socket.prototype.connect': 'refused',
      'net.connect': 'refused',
      'net.createConnection': 'refused',
      'tls.connect': 'refused',
      WebSocket: 'refused',
    });
  });

  it('should refuse a WebSocket, a Bun.SQL client and a Bun.FetchSession when one is constructed', async () => {
    // Arrange
    await loadPlugin();

    // Act
    const outcomes = [
      settle(() => new WebSocket('wss://example.com/')),
      settle(() => new Bun.SQL('postgres://example.com/')),
      settle(() => new Bun.FetchSession()),
    ];

    // Assert
    expect(outcomes).toStrictEqual([
      'refused',
      'refused',
      'refused',
    ]);
  });

  it('should refuse a member of a ready-made client when one is called', async () => {
    // Arrange
    await loadPlugin();

    // Act
    const outcomes = [
      settle(() => Bun.redis.get('order')),
      settle(() => Bun.s3.file('order')),
      settle(() => Bun.sql.begin(() => [])),
    ];

    // Assert
    expect(outcomes).toStrictEqual([
      'refused',
      'refused',
      'refused',
    ]);
  });

  it('should refuse a function of a built-in module when it is imported by its name', async () => {
    // Arrange
    await loadPlugin();

    // Act
    const outcomes = [
      settle(() => createSocket('udp4')),
      settle(() => lookup('example.com', () => {})),
      settle(() => new Resolver()),
      settle(() => connect(80)),
    ];

    // Assert
    expect(outcomes).toStrictEqual([
      'refused',
      'refused',
      'refused',
      'refused',
    ]);
  });

  it('should let a client class be extended and asked for when none is constructed', async () => {
    // Arrange
    await loadPlugin();
    class OrderCache extends Bun.RedisClient {}

    // Act
    const outcomes = [
      settle(() => OrderCache.name),
      settle(() => Object('order') instanceof Bun.SQL),
      settle(() => new OrderCache()),
    ];

    // Assert
    expect(outcomes).toStrictEqual([
      'OrderCache',
      false,
      'refused',
    ]);
  });

  it.each([
    {
      input: 'data:text/plain,a',
    },
    {
      input: 'DATA:text/plain,a',
    },
    {
      input: 'blob:https://example.com/a',
    },
    {
      input: new Request('data:text/plain,a'),
    },
  ])('should pass a fetch of $input on, as it holds its bytes in memory', async ({ input }) => {
    // Arrange
    const fetchInPlace = await loadPlugin();
    const init = {
      method: 'GET',
    };

    // Act
    // Why: the fake fetch in place answers with a text, not a Response.
    const fetched: unknown = await globalThis.fetch(input, init);

    // Assert
    expect([
      fetched,
      fetchInPlace.mock.calls,
    ]).toStrictEqual([
      'fetched',
      [
        [
          input,
          init,
        ],
      ],
    ]);
  });

  it.each([
    {
      input: 'https://example.com/',
    },
    {
      input: 'https://example.com/?data:',
    },
    {
      input: new Request('https://example.com/'),
    },
  ])('should refuse a fetch of $input, as it reaches the network', async ({ input }) => {
    // Arrange
    const fetchInPlace = await loadPlugin();

    // Act
    const outcome = settle(() => globalThis.fetch(input));

    // Assert
    expect([
      outcome,
      fetchInPlace.mock.calls,
    ]).toStrictEqual([
      'refused',
      [],
    ]);
  });
});
