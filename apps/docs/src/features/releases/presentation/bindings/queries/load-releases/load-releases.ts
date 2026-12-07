import type { QueryClient } from '@tanstack/react-query';

import type { ListReleases } from '../../../../application/use-cases';
import { createReleasesQueryOptions } from '../../shared';

interface LoadReleasesInput {
  readonly context: {
    readonly listReleases: ListReleases;
    readonly queryClient: QueryClient;
  };
}

export const loadReleases = async ({ context }: LoadReleasesInput): Promise<void> => {
  // Why: the releases are read from the host's root, which a prerendered page cannot reach, so
  // only the tab reads them.
  if (import.meta.env.SSR) {
    return;
  }

  // Why: the menu is an optional part: a failed read stays in the cache, where the menu shows it,
  // and never fails the page.
  await context.queryClient
    .ensureQueryData(createReleasesQueryOptions(context.listReleases))
    .catch(() => undefined);
};
