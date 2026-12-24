import { describe, expect, it } from 'bun:test';

import { createSignal } from '#/__tests__/signal.fixtures';

import { ServedJsonStatus } from '../served-json.constants';
import type { Transport } from '../served-json.utils';
import { readServedJson } from '../served-json.utils';
import { createFailingTransport, hangTransport } from './served-json.fixtures';

const ADDRESS = '/api/pages';

const readThrough = (
  transport: Transport,
  {
    signal = createSignal(),
    timeoutMs = 1000,
  }: {
    readonly signal?: AbortSignal;
    readonly timeoutMs?: number;
  } = {},
): Promise<unknown> =>
  readServedJson({
    address: ADDRESS,
    signal,
    timeoutMs,
    transport,
  }).then(
    (served) =>
      'cause' in served
        ? {
            ...served,
            cause: served.cause instanceof Error ? served.cause.name : served.cause,
          }
        : served,
    (error: unknown) => error,
  );

describe('readServedJson', () => {
  it('should hold no JSON when the answer has no body', async () => {
    // Act
    const served = await readThrough(() => Promise.resolve(new Response()));

    // Assert
    expect(served).toStrictEqual({
      cause: 'SyntaxError',
      status: ServedJsonStatus.NotJson,
    });
  });

  it('should be unreachable when the site gives no answer in time', async () => {
    // Act
    const served = await readThrough(hangTransport, {
      timeoutMs: 0,
    });

    // Assert
    expect(served).toStrictEqual({
      cause: 'TimeoutError',
      status: ServedJsonStatus.Unreachable,
    });
  });

  it('should fail with the caller’s reason when the caller aborts the read', async () => {
    // Arrange
    const signal = AbortSignal.abort();

    // Act
    const failure = await readThrough(hangTransport, {
      signal,
    });

    // Assert
    expect(failure).toBe(signal.reason);
  });

  it('should let a refusal of the browser that is no timeout through as it is', async () => {
    // Arrange
    const refusal = new DOMException('not allowed', 'NotAllowedError');

    // Act
    const failure = await readThrough(createFailingTransport(refusal));

    // Assert
    expect(failure).toBe(refusal);
  });
});
