import { describe, expect, it } from 'bun:test';

import { createSiteContentFake } from '#/__tests__/content.fake';

import { Route } from '../routes/api/search';
import { createGetCall, readResponse } from './server-route.fixtures';

const handlers = Route.options.server?.handlers;
const get = typeof handlers === 'object' ? handlers.GET : undefined;

describe('search route', () => {
  it('should serve the search index as JSON', async () => {
    // Act
    const response = await readResponse(
      get?.(createGetCall(Route.fullPath, createSiteContentFake(), {})),
    );

    // Assert
    expect([
      response.headers.get('Content-Type'),
      await response.json(),
    ]).toStrictEqual([
      'application/json',
      {
        type: 'advanced',
      },
    ]);
  });
});
