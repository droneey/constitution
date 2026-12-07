import { describe, expect, it } from 'bun:test';

import { createSiteContentFake } from '#/__tests__/content.fake';
import { createNavigationFixture } from '#/features/content/__tests__/content.fixtures';

import { Route } from '../routes/api/navigation';
import { createGetCall, readResponse } from './server-route.fixtures';

const handlers = Route.options.server?.handlers;
const get = typeof handlers === 'object' ? handlers.GET : undefined;

describe('navigation route', () => {
  it('should serve the navigation of every page as JSON', async () => {
    // Act
    const response = await readResponse(
      get?.(createGetCall(Route.fullPath, createSiteContentFake(), {})),
    );

    // Assert
    expect(await response.json()).toStrictEqual(createNavigationFixture());
  });
});
