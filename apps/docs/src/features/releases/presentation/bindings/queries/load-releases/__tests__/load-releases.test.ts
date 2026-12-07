import { afterEach, describe, expect, it } from 'bun:test';

import type { QueryClient } from '@tanstack/react-query';

import { createListReleasesFake } from '#/__tests__/list-releases.fake';
import { createQueryClientFixture } from '#/presentation/__tests__/docs.fixtures';

import { createReleasesFixture } from '../../../../../__tests__/releases.fixtures';
import { ReleasesError, ReleasesFailure } from '../../../../../application/errors';
import { loadReleases } from '../load-releases';

// Why: Bun reads import.meta.env from the process's environment, which sets no SSR for a test.
afterEach(() => {
  Reflect.deleteProperty(import.meta.env, 'SSR');
});

const createUnreachableError = (): ReleasesError =>
  new ReleasesError({
    code: ReleasesFailure.Unreachable,
    details: {
      address: '/versions.json',
    },
  });

const readCachedReleases = (queryClient: QueryClient) =>
  queryClient
    .getQueryCache()
    .getAll()
    .map(({ state }) => ({
      releases: state.data,
      status: state.status,
    }));

describe('loadReleases', () => {
  it('should read the releases into the cache', async () => {
    // Arrange
    const queryClient = createQueryClientFixture();

    // Act
    await loadReleases({
      context: {
        listReleases: createListReleasesFake(createReleasesFixture()).listReleases,
        queryClient,
      },
    });

    // Assert
    expect(readCachedReleases(queryClient)).toStrictEqual([
      {
        releases: createReleasesFixture(),
        status: 'success',
      },
    ]);
  });

  it('should keep a failed read in the cache and still load', async () => {
    // Arrange
    const queryClient = createQueryClientFixture();

    // Act
    await loadReleases({
      context: {
        listReleases: createListReleasesFake(createUnreachableError()).listReleases,
        queryClient,
      },
    });

    // Assert
    expect(readCachedReleases(queryClient)).toStrictEqual([
      {
        releases: undefined,
        status: 'error',
      },
    ]);
  });

  it('should read nothing when the server renders the page', async () => {
    // Arrange
    const queryClient = createQueryClientFixture();

    import.meta.env.SSR = true;

    // Act
    await loadReleases({
      context: {
        listReleases: createListReleasesFake(createReleasesFixture()).listReleases,
        queryClient,
      },
    });

    // Assert
    expect(readCachedReleases(queryClient)).toStrictEqual([]);
  });
});
