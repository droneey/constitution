import { describe, expect, it } from 'bun:test';

import { createNavigationFixture } from '#/features/content/__tests__/content.fixtures';

import { Route } from '../routes/api/navigation';
import { requestRoute } from './server-route.fixtures';

describe('navigation route', () => {
  it('should serve the navigation of every page as JSON', async () => {
    // Act
    const response = await requestRoute(Route);

    // Assert
    expect(await response.json()).toStrictEqual(createNavigationFixture());
  });
});
