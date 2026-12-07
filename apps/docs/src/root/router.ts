import type { Router } from '@tanstack/react-router';
import { createRouter } from '@tanstack/react-router';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';

import { PAGE_SCROLLER_SELECTOR } from '#/presentation';

import { routeTree } from './routeTree.gen';
import { createRouterContext } from './wiring';

export function getRouter(): Router<typeof routeTree> {
  const context = createRouterContext();
  const router = createRouter({
    context,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    defaultViewTransition: true,
    routeTree,
    scrollRestoration: true,
    scrollToTopSelectors: [
      PAGE_SCROLLER_SELECTOR,
    ],
  });

  setupRouterSsrQueryIntegration({
    // Why: a page's own reads reach the tab in its loader's data, a compiled body is code the tab
    // loads itself, and the navigation, about 5 KB gzipped in every page, is 3 KB read once a tab.
    dehydrateOptions: {
      shouldDehydrateQuery: () => false,
    },
    queryClient: context.queryClient,
    router,
  });

  return router;
}
