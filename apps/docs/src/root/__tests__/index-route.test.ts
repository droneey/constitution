import { describe, expect, it } from 'bun:test';

import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
} from '@tanstack/react-router';

import { loadReleases } from '#/features/releases';

import { Route } from '../routes/index';
import type { RouterContext } from '../wiring';
import { createRouterContextFake } from './router-context.fake';

const createRouterAt = (address: string) => {
  const root = createRootRouteWithContext<RouterContext>()({
    loader: loadReleases,
  });
  const routeTree = root.addChildren([
    createRoute({
      ...Route.options,
      getParentRoute: () => root,
      path: '/',
    }),
    createRoute({
      getParentRoute: () => root,
      path: '/docs/$',
    }),
  ]);

  return createRouter({
    context: createRouterContextFake(),
    history: createMemoryHistory({
      initialEntries: [
        address,
      ],
    }),
    routeTree,
  });
};

describe('index route', () => {
  it('should send the reader to the overview of the documentation when the site opens', async () => {
    // Arrange
    const router = createRouterAt('/');

    // Act
    await router.load();

    // Assert
    expect(router.state.location.pathname).toBe('/docs');
  });
});
