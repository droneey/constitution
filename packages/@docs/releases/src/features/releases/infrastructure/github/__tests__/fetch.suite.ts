import { describe, expect, it } from 'bun:test';

import type { Fetch } from '../github-request';

interface FetchCase {
  readonly address: URL;
  readonly body: string;
  readonly fetch: Fetch;
}

export const describeFetch = (name: string, createCase: () => FetchCase): void => {
  describe(`${name} as fetch`, () => {
    it('should answer a request with its status and body', async () => {
      // Arrange
      const { address, body, fetch } = createCase();

      // Act
      const response = await fetch(address, {});

      // Assert
      expect([
        response.status,
        await response.text(),
      ]).toStrictEqual([
        200,
        body,
      ]);
    });

    it('should stop when its signal aborts', async () => {
      // Arrange
      const { address, fetch } = createCase();
      const reason = new RangeError('stopped');

      // Act
      const failure = await fetch(address, {
        signal: AbortSignal.abort(reason),
      }).catch((error: unknown) => error);

      // Assert
      expect(failure).toBe(reason);
    });
  });
};
