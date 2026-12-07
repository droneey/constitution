import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test';

import type { ReactElement } from 'react';

import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  isNotFound,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';

import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { createContentFake } from '#/__tests__/content.fake';
import type { FindPage } from '#/features/content';
import {
  createOverviewFixture,
  createPageFixture,
} from '#/features/content/__tests__/content.fixtures';
import { loadReleases } from '#/features/releases';
import { DocsNotFoundScreen } from '#/presentation';
import {
  createDocsWrapper,
  createQueryClientFixture,
} from '#/presentation/__tests__/docs.fixtures';

import { Route } from '../routes/docs/$';
import type { RouterContext } from '../wiring';
import { createRouterContextFake } from './router-context.fake';

afterEach(() => {
  cleanup();
  mock.restore();
});

const createRouterAt = (address: string, overrides: Partial<RouterContext> = {}) => {
  const context = createRouterContextFake(overrides);
  const Providers = createDocsWrapper({
    listReleases: context.listReleases,
    mdxBodies: context.mdxBodies,
    queryClient: context.queryClient,
    readNavigation: context.readNavigation,
  });
  const root = createRootRouteWithContext<RouterContext>()({
    component: (): ReactElement => (
      <Providers>
        <Outlet />
      </Providers>
    ),
    loader: loadReleases,
    notFoundComponent: DocsNotFoundScreen,
  });
  const routeTree = root.addChildren([
    createRoute({
      ...Route.options,
      getParentRoute: () => root,
      path: '/docs/$',
    }),
  ]);

  return createRouter({
    context,
    history: createMemoryHistory({
      initialEntries: [
        address,
      ],
    }),
    routeTree,
  });
};

const createFailingOnceFindPage = (findPage: FindPage, failure: Error): FindPage => {
  const failures = [
    failure,
  ];

  return (address, signal) => {
    const failure = failures.shift();

    return failure === undefined ? findPage(address, signal) : Promise.reject(failure);
  };
};

const renderRouter = async (router: ReturnType<typeof createRouterAt>): Promise<void> => {
  await act(() => Promise.resolve(render(<RouterProvider router={router} />)));
};

const findLastMatch = (router: ReturnType<typeof createRouterAt>) => router.state.matches.at(-1);

describe('docs route', () => {
  it.each([
    {
      address: '/docs/guides/write-a-book',
      condition: 'names a page',
      expected: createPageFixture(),
    },
    {
      address: '/docs',
      condition: 'names no page, which is the overview',
      expected: createOverviewFixture(),
    },
  ])('should open the page when the address $condition', async ({ address, expected }) => {
    // Arrange
    const router = createRouterAt(address);

    // Act
    await router.load();

    // Assert
    expect<unknown>(findLastMatch(router)?.loaderData).toStrictEqual(expected);
  });

  it.each([
    {
      address: '/docs/guides/moved',
      condition: 'no page has the address',
    },
    {
      address: `/docs/${'a'.repeat(257)}`,
      condition: 'no page can have the address',
    },
  ])('should find no page when $condition', async ({ address }) => {
    // Arrange
    const router = createRouterAt(address);

    // Act
    await router.load();

    // Assert
    expect(isNotFound(router.state.matches[0]?.error)).toBe(true);
  });

  it('should read the releases, the page, the navigation and the page body before the page renders', async () => {
    // Arrange
    const queryClient = createQueryClientFixture();
    const router = createRouterAt('/docs/guides/write-a-book', {
      queryClient,
    });

    // Act
    await router.load();

    // Assert
    expect(
      queryClient
        .getQueryCache()
        .getAll()
        .map((query) => [
          query.queryKey,
          query.state.status,
        ]),
    ).toStrictEqual([
      [
        [
          'releases',
          'list',
        ],
        'success',
      ],
      [
        [
          'content',
          'page',
          'guides/write-a-book',
        ],
        'success',
      ],
      [
        [
          'content',
          'navigation',
        ],
        'success',
      ],
      [
        [
          'content',
          'body',
          'guide',
          'guides/write-a-book.md',
        ],
        'success',
      ],
    ]);
  });

  it('should title the tab with the page and the site', async () => {
    // Arrange
    const router = createRouterAt('/docs/guides/write-a-book');

    // Act
    await router.load();

    // Assert
    expect(findLastMatch(router)?.meta).toStrictEqual([
      {
        title: 'Write a book · Constitution',
      },
    ]);
  });

  it('should show the page with the navigation in its first render', async () => {
    // Arrange
    const router = createRouterAt('/docs/guides/write-a-book');

    await router.load();

    // Act
    await renderRouter(router);

    // Assert
    expect([
      screen.getByRole('heading', {
        level: 1,
      }).textContent,
      screen
        .getByRole('link', {
          name: 'Overview',
        })
        .getAttribute('href'),
    ]).toStrictEqual([
      'Write a book',
      '/docs',
    ]);
  });

  it('should hand the screen the address the browser shows', async () => {
    // Arrange
    const router = createRouterAt('/docs/guides/write-a-book');

    await renderRouter(router);

    // Act
    await userEvent.click(
      await screen.findByRole('button', {
        name: /^v/,
      }),
    );

    // Assert
    expect(
      (
        await screen.findAllByRole('link', {
          name: /^v/,
        })
      ).map((link) => link.getAttribute('href')),
    ).toStrictEqual([
      '/v0.70.0/docs/guides/write-a-book',
      '/v0.69.2/docs/guides/write-a-book',
    ]);
  });

  it('should show not found when no page has the address', async () => {
    // Arrange
    const router = createRouterAt('/docs/guides/moved');

    // Act
    await renderRouter(router);

    // Assert
    expect(
      (
        await screen.findByRole('link', {
          name: 'Back to home',
        })
      ).getAttribute('href'),
    ).toBe('/');
  });

  it('should read no page when no page can have the address', async () => {
    // Arrange
    const { findPage } = createContentFake();
    const readAddresses: unknown[] = [];
    const router = createRouterAt(`/docs/${'a'.repeat(257)}`, {
      findPage: (address, signal) => {
        readAddresses.push(address);

        return findPage(address, signal);
      },
    });

    // Act
    await renderRouter(router);
    await screen.findByRole('link', {
      name: 'Back to home',
    });

    // Assert
    expect(readAddresses).toStrictEqual([]);
  });

  it('should read the page again when the reader retries after a failed read', async () => {
    // Arrange
    const failure = new TypeError('Failed to fetch');
    // Why: React logs the failure the route's error boundary caught, and the router warns of it.
    const logged = spyOn(console, 'error').mockImplementation(() => undefined);
    const warned = spyOn(console, 'warn').mockImplementation(() => undefined);
    const router = createRouterAt('/docs/guides/write-a-book', {
      findPage: createFailingOnceFindPage(createContentFake().findPage, failure),
    });

    await renderRouter(router);

    // Act
    await userEvent.click(
      await screen.findByRole('button', {
        name: 'Try again',
      }),
    );

    // Assert
    expect({
      heading: (
        await screen.findByRole('heading', {
          level: 1,
        })
      ).textContent,
      logged: [
        ...new Set(logged.mock.calls.flat().filter((argument) => argument instanceof Error)),
      ],
      warned: [
        ...new Set(warned.mock.calls.flat()),
      ],
    }).toStrictEqual({
      heading: createPageFixture().title,
      logged: [
        failure,
      ],
      warned: [
        'Warning: Error in route match: /docs/$/docs/guides/write-a-book',
      ],
    });
  });
});
