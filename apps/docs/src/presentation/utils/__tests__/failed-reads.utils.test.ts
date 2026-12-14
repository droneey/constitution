import { describe, expect, it } from 'bun:test';

import { createFaultReporterFake } from '#/__tests__/fault-reporter.fake';
import { createListReleasesFake } from '#/__tests__/list-releases.fake';
import { createNavigationQueryOptions } from '#/features/content/presentation/bindings/shared';
import { createReleasesFixture } from '#/features/releases/__tests__/releases.fixtures';
import { createReleasesQueryOptions } from '#/features/releases/presentation/bindings/shared';
import { createQueryClient } from '#/libs/query-client';

import { retryFailedReads } from '../failed-reads.utils';

const createReads = async () => {
  const queryClient = createQueryClient({
    random: Math.random,
    report: createFaultReporterFake().report,
  });
  const read = createReleasesQueryOptions(createListReleasesFake().listReleases);
  const failed = createNavigationQueryOptions(() =>
    Promise.reject(new TypeError('Failed to fetch')),
  );
  const events: string[] = [];

  queryClient.setQueryData(read.queryKey, createReleasesFixture());
  await queryClient
    .fetchQuery({
      ...failed,
      retry: false,
    })
    .catch(() => undefined);
  queryClient.getQueryCache().subscribe(({ query, type }) => {
    events.push(`${type} ${String(query.queryKey)}`);
  });

  return {
    events,
    failed,
    queryClient,
    read,
  };
};

const createRouter = (events: string[], status: string) => ({
  invalidate: () => {
    events.push('invalidate');

    return Promise.resolve();
  },
  state: {
    matches: [
      {
        status: 'success',
      },
      {
        status,
      },
    ],
  },
});

describe('retryFailedReads', () => {
  it('should forget only the failed reads, then load the route again', async () => {
    // Arrange
    const { events, failed, queryClient, read } = await createReads();

    // Act
    await retryFailedReads({
      queryClient,
      reload: () => {
        events.push('reload');
      },
      router: createRouter(events, 'success'),
    });

    // Assert
    expect({
      events,
      failed: queryClient.getQueryState(failed.queryKey)?.status,
      read: queryClient.getQueryData(read.queryKey),
    }).toStrictEqual({
      events: [
        'updated content,navigation',
        'invalidate',
      ],
      failed: 'pending',
      read: createReleasesFixture(),
    });
  });

  it('should load the page anew when the route still fails once loaded again', async () => {
    // Arrange
    const { events, queryClient } = await createReads();

    // Act
    await retryFailedReads({
      queryClient,
      reload: () => {
        events.push('reload');
      },
      router: createRouter(events, 'error'),
    });

    // Assert
    expect(events).toStrictEqual([
      'updated content,navigation',
      'invalidate',
      'reload',
    ]);
  });
});
