import { describe, expect, it } from 'bun:test';

import { createSiteContentFake } from '#/__tests__/content.fake';

import { Route } from '../routes/llms[.]txt';
import { createGetCall, readResponse } from './server-route.fixtures';

const handlers = Route.options.server?.handlers;
const get = typeof handlers === 'object' ? handlers.GET : undefined;

describe('llms.txt route', () => {
  it('should serve the index of the pages', async () => {
    // Act
    const response = await readResponse(
      get?.(createGetCall(Route.fullPath, createSiteContentFake(), {})),
    );

    // Assert
    expect(await response.text()).toBe(
      await createSiteContentFake().readLlmsIndex(new AbortController().signal),
    );
  });
});
