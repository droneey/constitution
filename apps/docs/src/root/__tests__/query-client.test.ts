import { describe, expect, it } from 'bun:test';

import { MutationObserver } from '@tanstack/react-query';

import { createFaultReporterFake } from '#/__tests__/fault-reporter.fake';
import { createListReleasesFake } from '#/__tests__/list-releases.fake';
import { createNavigationQueryOptions } from '#/features/content/presentation/bindings/shared';
import { createReleasesQueryOptions } from '#/features/releases/presentation/bindings/shared';

import { createQueryClient } from '../query-client';

const failure = new RangeError('a defect');

describe('createQueryClient', () => {
  it('should report a failed read that a screen contains', async () => {
    // Arrange
    const faultReporter = createFaultReporterFake();
    const queryClient = createQueryClient(faultReporter);

    // Act
    await queryClient
      .fetchQuery({
        ...createReleasesQueryOptions(createListReleasesFake(failure).listReleases),
        retry: false,
      })
      .catch(() => undefined);

    // Assert
    expect(faultReporter.reported).toStrictEqual([
      failure,
    ]);
  });

  it("should leave a failed read that a screen's error boundary shows to the root's handlers", async () => {
    // Arrange
    const faultReporter = createFaultReporterFake();
    const queryClient = createQueryClient(faultReporter);

    // Act
    await queryClient
      .fetchQuery({
        ...createNavigationQueryOptions(() => Promise.reject(failure)),
        retry: false,
      })
      .catch(() => undefined);

    // Assert
    expect(faultReporter.reported).toStrictEqual([]);
  });

  it('should report a failed write', async () => {
    // Arrange
    const faultReporter = createFaultReporterFake();
    const queryClient = createQueryClient(faultReporter);

    // Act
    await new MutationObserver(queryClient, {
      mutationFn: () => Promise.reject(failure),
    })
      .mutate()
      .catch(() => undefined);

    // Assert
    expect(faultReporter.reported).toStrictEqual([
      failure,
    ]);
  });
});
