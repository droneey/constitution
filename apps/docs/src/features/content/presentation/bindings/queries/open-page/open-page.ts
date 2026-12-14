import type { QueryClient } from '@tanstack/react-query';

import type { MdxBodies } from '#/libs/mdx-bodies';

import type { FindPage, ReadNavigation } from '../../../../application/use-cases';
import type { Page } from '../../../../domain/page/entities';
import { PageAddress } from '../../../../domain/page/value-objects';
import {
  createBodyQueryOptions,
  createNavigationQueryOptions,
  createPageQueryOptions,
} from '../../shared';

interface OpenPageInput {
  // Why: the router types its splat as optional, and no splat is the overview's address.
  readonly address: string | undefined;
  readonly findPage: FindPage;
  readonly mdxBodies: MdxBodies;
  // Why: the router's answer, handed by the route, so this unit decides when it is given without
  // depending on the router.
  readonly notFound: () => unknown;
  readonly queryClient: QueryClient;
  readonly readNavigation: ReadNavigation;
}

/**
 * @throws the route's not-found answer when no page has the address
 * @throws {ExportError} when the site serves no list of its pages or no navigation in time, or none
 * it can read
 */
export const openPage = async ({
  address,
  findPage,
  mdxBodies,
  notFound,
  queryClient,
  readNavigation,
}: OpenPageInput): Promise<Page> => {
  const pageAddress = PageAddress.parse(address ?? '');

  if (pageAddress === undefined) {
    throw notFound();
  }

  const [{ page }] = await Promise.all([
    queryClient.ensureQueryData(createPageQueryOptions(findPage, pageAddress)),
    queryClient.ensureQueryData(createNavigationQueryOptions(readNavigation)),
  ]);

  if (page === undefined) {
    throw notFound();
  }

  // Why: loaded before the page renders, so it renders whole in its first commit and the router
  // finds a heading the address names.
  await queryClient.ensureQueryData(createBodyQueryOptions(mdxBodies, page));

  return page;
};
