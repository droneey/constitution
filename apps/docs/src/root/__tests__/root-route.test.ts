import { describe, expect, it } from 'bun:test';

import { createMemoryHistory, createRouter } from '@tanstack/react-router';

import { createListReleasesFake } from '#/__tests__/list-releases.fake';
import { createReleasesFixture } from '#/features/releases/__tests__/releases.fixtures';

import { Route } from '../routes/__root';
import { createRouterContextFake } from './router-context.fake';

describe('root route', () => {
  it('should read the releases into the cache before the shell renders', async () => {
    // Arrange
    const context = createRouterContextFake({
      listReleases: createListReleasesFake(createReleasesFixture()).listReleases,
    });
    const router = createRouter({
      context,
      history: createMemoryHistory({
        initialEntries: [
          '/',
        ],
      }),
      routeTree: Route,
    });

    // Act
    await router.load();

    // Assert
    expect(
      context.queryClient
        .getQueryCache()
        .getAll()
        .map((query) => query.state.data),
    ).toStrictEqual([
      createReleasesFixture(),
    ]);
  });
});
