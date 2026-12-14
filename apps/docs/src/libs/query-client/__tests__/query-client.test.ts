import { describe, expect, it } from 'bun:test';

import type { QueryClient } from '@tanstack/react-query';
import { MutationObserver } from '@tanstack/react-query';

import { createFaultReporterFake } from '#/__tests__/fault-reporter.fake';
import { createListReleasesFake } from '#/__tests__/list-releases.fake';
import { createNavigationQueryOptions } from '#/features/content/presentation/bindings/shared';
import { createReleasesQueryOptions } from '#/features/releases/presentation/bindings/shared';

import { createQueryClient } from '../query-client';

const failure = new RangeError('a defect');

const createReportingClient = (random: () => number = Math.random) => {
  const { report, reported } = createFaultReporterFake();

  return {
    queryClient: createQueryClient({
      random,
      report,
    }),
    reported,
  };
};

const readRetryDelay = (queryClient: QueryClient): ((attempt: number) => number) => {
  const { retryDelay } = queryClient.getDefaultOptions().queries ?? {};

  if (typeof retryDelay !== 'function') {
    throw new TypeError('the client sets no retry delay');
  }

  return (attempt) => retryDelay(attempt, failure);
};

describe('createQueryClient', () => {
  it('should report a failed read that a screen contains', async () => {
    // Arrange
    const { queryClient, reported } = createReportingClient();

    // Act
    await queryClient
      .fetchQuery({
        ...createReleasesQueryOptions(createListReleasesFake(failure).listReleases),
        retry: false,
      })
      .catch(() => undefined);

    // Assert
    expect(reported).toStrictEqual([
      failure,
    ]);
  });

  it("should leave a failed read that a screen's error boundary shows to the root's handlers", async () => {
    // Arrange
    const { queryClient, reported } = createReportingClient();

    // Act
    const shown = await queryClient
      .fetchQuery({
        ...createNavigationQueryOptions(() => Promise.reject(failure)),
        retry: false,
      })
      .catch((error: unknown) => error);

    // Assert
    expect({
      reported,
      shown,
    }).toStrictEqual({
      reported: [],
      shown: failure,
    });
  });

  it('should report a failed write', async () => {
    // Arrange
    const { queryClient, reported } = createReportingClient();

    // Act
    await new MutationObserver(queryClient, {
      mutationFn: () => Promise.reject(failure),
    })
      .mutate()
      .catch(() => undefined);

    // Assert
    expect(reported).toStrictEqual([
      failure,
    ]);
  });

  it('should spread each retry at random below a delay that doubles up to its cap', () => {
    // Arrange
    const { queryClient } = createReportingClient(() => 0.5);
    const retryDelay = readRetryDelay(queryClient);

    // Act
    const delays = [
      0,
      1,
      4,
      5,
    ].map(retryDelay);

    // Assert
    expect(delays).toStrictEqual([
      500,
      1000,
      8000,
      15_000,
    ]);
  });

  it('should read and write whether or not the browser reports a network', () => {
    // Arrange
    const { queryClient } = createReportingClient();

    // Act
    const { mutations, queries } = queryClient.getDefaultOptions();

    // Assert
    expect([
      mutations?.networkMode,
      queries?.networkMode,
    ]).toStrictEqual([
      'always',
      'always',
    ]);
  });
});
