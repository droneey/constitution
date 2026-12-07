import { describe, expect, it } from 'bun:test';

import { createSiteContentFake } from '#/__tests__/content.fake';

import { Route } from '../routes/llms-full[.]txt';
import { createGetCall, readResponse } from './server-route.fixtures';

const handlers = Route.options.server?.handlers;
const get = typeof handlers === 'object' ? handlers.GET : undefined;

describe('llms-full.txt route', () => {
  it('should serve the text of every page', async () => {
    // Act
    const response = await readResponse(
      get?.(createGetCall(Route.fullPath, createSiteContentFake(), {})),
    );

    // Assert
    expect(await response.text()).toBe(
      await createSiteContentFake().readLlmsText(new AbortController().signal),
    );
  });
});
