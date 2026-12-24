import { describe, expect, it } from 'bun:test';

import { createPagesFixture } from '#/features/content/__tests__/content.fixtures';

import { Route } from '../routes/api/pages';
import { requestRoute } from './server-route.fixtures';

describe('pages route', () => {
  it('should serve every page as JSON', async () => {
    // Act
    const response = await requestRoute(Route);

    // Assert
    expect(await response.json()).toStrictEqual(createPagesFixture());
  });
});
