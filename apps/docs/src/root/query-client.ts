import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import type { FaultReporterPort } from '#/kernel/contracts';

declare module '@tanstack/react-query' {
  interface Register {
    // Why: a read fails with the failure its port declares, or with any defect.
    defaultError: unknown;
    queryMeta: {
      readonly contained?: true;
    };
  }
}

const RETRY_DELAY_BASE_MS = 1000;

const RETRY_DELAY_MAX_MS = 30_000;

const createQueryClient = (faultReporter: FaultReporterPort): QueryClient =>
  new QueryClient({
    defaultOptions: {
      // Why: a read or write offline fails in its adapter, so its use case decides what happens.
      mutations: {
        networkMode: 'always',
      },
      queries: {
        networkMode: 'always',
        // Why: a read retries as Query's default does, each delay spread at random, so tabs that
        // failed together do not retry together.
        retryDelay: (attempt) =>
          Math.random() * Math.min(RETRY_DELAY_BASE_MS * 2 ** attempt, RETRY_DELAY_MAX_MS),
      },
    },
    mutationCache: new MutationCache({
      onError: faultReporter.report,
    }),
    // Why: a failure a screen shows reaches the root's handlers through its error boundary, so the
    // cache reports only a contained one.
    queryCache: new QueryCache({
      onError: (error, { meta }) => {
        if (meta?.contained === true) {
          faultReporter.report(error);
        }
      },
    }),
  });

export { createQueryClient };
