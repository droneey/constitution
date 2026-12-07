import { queryOptions } from '@tanstack/react-query';

import type { MdxBodies } from '#/libs/mdx-bodies';

import type { FindPage, ReadNavigation } from '../../../application/use-cases';
import type { Page } from '../../../domain/page/entities';
import type { PageAddress } from '../../../domain/page/value-objects';

interface FoundPage {
  readonly page: Page | undefined;
}

const contentKeys = {
  body: (page: Page) => [
    'content',
    'body',
    page.collection,
    page.path,
  ],
  navigation: () => [
    'content',
    'navigation',
  ],
  page: (address: PageAddress) => [
    'content',
    'page',
    address,
  ],
};

// Why: a release's site never changes once built, so nothing it read goes stale in a tab; the
// cache takes no undefined data, so the answer is kept whole, a page or none.
const createPageQueryOptions = (findPage: FindPage, address: PageAddress) =>
  queryOptions({
    queryFn: async ({ signal }): Promise<FoundPage> => ({
      page: await findPage(address, signal),
    }),
    queryKey: contentKeys.page(address),
    staleTime: Number.POSITIVE_INFINITY,
  });

const createNavigationQueryOptions = (readNavigation: ReadNavigation) =>
  queryOptions({
    queryFn: ({ signal }) => readNavigation(signal),
    queryKey: contentKeys.navigation(),
    staleTime: Number.POSITIVE_INFINITY,
  });

// Why: a compiled body is code, kept in the tab and never sent from the server.
const createBodyQueryOptions = (mdxBodies: MdxBodies, page: Page) =>
  queryOptions({
    queryFn: () => mdxBodies.load(page.collection, page.path),
    queryKey: contentKeys.body(page),
    staleTime: Number.POSITIVE_INFINITY,
  });

export { createBodyQueryOptions, createNavigationQueryOptions, createPageQueryOptions };
