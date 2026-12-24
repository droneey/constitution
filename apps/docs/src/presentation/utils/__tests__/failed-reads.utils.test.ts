import { describe, expect, it } from 'bun:test';

import { createFaultReporterFake } from '#/__tests__/fault-reporter.fake';
import { createListReleasesFake } from '#/__tests__/list-releases.fake';
import { createNavigationQueryOptions } from '#/features/content/presentation/bindings/shared';
import { createReleasesFixture } from '#/features/releases/__tests__/releases.fixtures';
import { createReleasesQueryOptions } from '#/features/releases/presentation/bindings/shared';
import { createQueryClient } from '#/libs/query-client';

import { retryFailedReads } from '../failed-reads.utils';

const createRetry = async (routeStatus: string) => {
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
    read,
    retry: {
      queryClient,
      reload: (): void => {
        events.push('reload');
      },
      router: {
        invalidate: async (): Promise<void> => {
          events.push('invalidate');
        },
        state: {
          matches: [
            {
              status: 'success',
            },
            {
              status: routeStatus,
            },
          ],
        },
      },
    },
  };
};

describe('retryFailedReads', () => {
  it('should forget only the failed reads, then load the route again', async () => {
    // Arrange
    const { events, failed, read, retry } = await createRetry('success');

    // Act
    await retryFailedReads(retry);

    // Assert
    expect({
      events,
      failed: retry.queryClient.getQueryState(failed.queryKey)?.status,
      read: retry.queryClient.getQueryData(read.queryKey),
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
    const { events, retry } = await createRetry('error');

    // Act
    await retryFailedReads(retry);

    // Assert
    expect(events).toStrictEqual([
      'updated content,navigation',
      'invalidate',
      'reload',
    ]);
  });
});
