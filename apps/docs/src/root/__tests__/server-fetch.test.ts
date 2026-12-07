import { describe, expect, it } from 'bun:test';

import type { ServerEntry } from '@tanstack/react-start/server-entry';

import { createSiteContentFake } from '#/__tests__/content.fake';

import { createServerFetch } from '../server-fetch';

const createHandlerFake = (): ServerEntry & {
  readonly calls: Parameters<ServerEntry['fetch']>[];
} => {
  const calls: Parameters<ServerEntry['fetch']>[] = [];

  return {
    calls,
    fetch: (...call) => {
      calls.push(call);

      return new Response('page');
    },
  };
};

describe('createServerFetch', () => {
  it("should hand Start's handler the request, its options and the server's content", async () => {
    // Arrange
    const content = createSiteContentFake();
    const handler = createHandlerFake();
    const request = new Request('http://localhost/v0.0.0/docs/');

    // Act
    const response = await createServerFetch(handler, content)(request, {
      context: createSiteContentFake(),
      inlineCss: false,
    });

    // Assert
    expect({
      calls: handler.calls,
      text: await response.text(),
    }).toStrictEqual({
      calls: [
        [
          request,
          {
            context: content,
            inlineCss: false,
          },
        ],
      ],
      text: 'page',
    });
  });
});
