import type { QueryClient } from '@tanstack/react-query';

interface FailedReadsRetry {
  readonly queryClient: QueryClient;
  readonly reload: () => void;
  readonly router: {
    readonly invalidate: () => Promise<void>;
    readonly state: {
      readonly matches: readonly {
        readonly status: string;
      }[];
    };
  };
}

export const retryFailedReads = async ({
  queryClient,
  reload,
  router,
}: FailedReadsRetry): Promise<void> => {
  await queryClient.resetQueries({
    predicate: (query) => query.state.status === 'error',
  });
  await router.invalidate();

  // Why: a page's code that failed to load stays failed in some browsers until the page loads anew.
  if (router.state.matches.some(({ status }) => status === 'error')) {
    reload();
  }
};
