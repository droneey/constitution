import type { QueryClient } from '@tanstack/react-query';
import { createIsomorphicFn, getGlobalStartContext } from '@tanstack/react-start';

import { bodies } from '@droneey/docs-site-build/modules/bodies';

import type { FindPage, ReadNavigation, SearchPages } from '#/features/content';
import { createFindPage, createReadNavigation, createSearchPages } from '#/features/content';
import {
  createStaticPageSearch,
  createStaticSitePages,
} from '#/features/content/infrastructure/static-site';
import type { ListReleases } from '#/features/releases';
import { createListReleases } from '#/features/releases';
import { createStaticHostReleases } from '#/features/releases/infrastructure/static-host';
import { faultReporter } from '#/infrastructure/runtime';
import type { MdxBodies } from '#/libs/mdx-bodies';
import { createMdxBodies } from '#/libs/mdx-bodies';
import { createQueryClient } from '#/libs/query-client';
import { requireStartContext } from '#/libs/start-context';
import browserCollections from '#collections/browser';

interface RouterContext {
  readonly findPage: FindPage;
  readonly listReleases: ListReleases;
  readonly mdxBodies: MdxBodies;
  readonly queryClient: QueryClient;
  readonly readNavigation: ReadNavigation;
  readonly searchPages: SearchPages;
}

const servedBase = import.meta.env.BASE_URL;

// Why: at the host's root, beside every release's site, so a release's site learns of each later
// one.
const RELEASES_ADDRESS = '/versions.json';

const READ_TIMEOUT_MS = 10_000;

// Why: the server reads its pages in memory; the tab reads the files the server exported.
const createPageReads = createIsomorphicFn()
  .server((): Pick<RouterContext, 'findPage' | 'readNavigation'> => {
    // Why: the server entry hands Start the content it built once, as every request's context.
    const content = requireStartContext(getGlobalStartContext());

    return {
      findPage: content.findPage,
      readNavigation: content.readNavigation,
    };
  })
  .client((): Pick<RouterContext, 'findPage' | 'readNavigation'> => {
    const pages = createStaticSitePages({
      navigationAddress: `${servedBase}api/navigation`,
      pagesAddress: `${servedBase}api/pages`,
      timeoutMs: READ_TIMEOUT_MS,
      transport: fetch,
    });

    return {
      findPage: createFindPage(pages),
      readNavigation: createReadNavigation(pages),
    };
  });

const createRouterContext = (): RouterContext => ({
  ...createPageReads(),
  listReleases: createListReleases(
    createStaticHostReleases({
      address: RELEASES_ADDRESS,
      timeoutMs: READ_TIMEOUT_MS,
      transport: fetch,
    }),
  ),
  mdxBodies: createMdxBodies({
    ...browserCollections,
    book: {
      raw: bodies,
    },
  }),
  queryClient: createQueryClient({
    random: Math.random,
    report: faultReporter.report,
  }),
  searchPages: createSearchPages({
    faultReporter,
    pageSearch: createStaticPageSearch({
      indexAddress: `${servedBase}api/search`,
      timeoutMs: READ_TIMEOUT_MS,
      transport: fetch,
    }),
  }),
});

export type { RouterContext };
export { createRouterContext };
