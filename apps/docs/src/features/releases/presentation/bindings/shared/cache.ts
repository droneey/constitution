import { queryOptions } from '@tanstack/react-query';

import type { ListReleases } from '../../../application/use-cases';

const releasesKeys = {
  list: () => [
    'releases',
    'list',
  ],
};

// Why: the menu is an optional part, so its failure is contained: the cache's handler reports it,
// and the menu shows the releases unavailable.
const createReleasesQueryOptions = (listReleases: ListReleases) =>
  queryOptions({
    meta: {
      contained: true,
    },
    queryFn: ({ signal }) => listReleases(signal),
    queryKey: releasesKeys.list(),
    staleTime: Number.POSITIVE_INFINITY,
  });

export { createReleasesQueryOptions };
