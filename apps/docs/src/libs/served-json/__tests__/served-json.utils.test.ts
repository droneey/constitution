import { describe, expect, it } from 'bun:test';

import { ServedJsonStatus } from '../served-json.constants';
import type { Transport } from '../served-json.utils';
import { readServedJson } from '../served-json.utils';
import {
  createFailingTransport,
  createServingTransport,
  hangTransport,
} from './served-json.fixtures';

const ADDRESS = '/api/pages';

const readThrough = (
  transport: Transport,
  {
    signal = new AbortController().signal,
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

const createBodyTransport = (body: unknown, status = 200): Transport =>
  createServingTransport({
    [ADDRESS]: {
      body,
      status,
    },
  });

describe('readServedJson', () => {
  it('should read the value the file holds', async () => {
    // Act
    const served = await readThrough(
      createBodyTransport({
        title: 'Names',
      }),
    );

    // Assert
    expect(served).toStrictEqual({
      status: ServedJsonStatus.Read,
      value: {
        title: 'Names',
      },
    });
  });

  it('should name the status when the site answers no file', async () => {
    // Act
    const served = await readThrough(createBodyTransport({}, 404));

    // Assert
    expect(served).toStrictEqual({
      httpStatus: 404,
      status: ServedJsonStatus.NoFile,
    });
  });

  it.each([
    {
      condition: 'the file holds no JSON',
      transport: createBodyTransport('<!doctype html>'),
    },
    {
      condition: 'the answer has no body',
      transport: (): Promise<Response> => Promise.resolve(new Response()),
    },
  ])('should keep the cause when $condition', async ({ transport }) => {
    // Act
    const served = await readThrough(transport);

    // Assert
    expect(served).toStrictEqual({
      cause: 'SyntaxError',
      status: ServedJsonStatus.NotJson,
    });
  });

  it.each([
    {
      cause: 'TypeError',
      condition: 'the network fails',
      timeoutMs: 1000,
      transport: createFailingTransport(new TypeError('Failed to fetch')),
    },
    {
      cause: 'TimeoutError',
      condition: 'the site gives no answer in time',
      timeoutMs: 0,
      transport: hangTransport,
    },
  ])('should be unreachable when $condition', async ({ cause, timeoutMs, transport }) => {
    // Act
    const served = await readThrough(transport, {
      timeoutMs,
    });

    // Assert
    expect(served).toStrictEqual({
      cause,
      status: ServedJsonStatus.Unreachable,
    });
  });

  it('should fail with the caller’s reason when the caller aborts the read', async () => {
    // Arrange
    const controller = new AbortController();

    controller.abort();

    // Act
    const failure = await readThrough(hangTransport, {
      signal: controller.signal,
    });

    // Assert
    expect(failure).toBe(controller.signal.reason);
  });

  it.each([
    {
      condition: 'a failure of no kind it knows',
      refusal: new RangeError('no such address'),
    },
    {
      condition: 'a refusal of the browser that is no timeout',
      refusal: new DOMException('not allowed', 'NotAllowedError'),
    },
  ])('should let $condition through as it is', async ({ refusal }) => {
    // Act
    const failure = await readThrough(createFailingTransport(refusal));

    // Assert
    expect(failure).toBe(refusal);
  });
});
