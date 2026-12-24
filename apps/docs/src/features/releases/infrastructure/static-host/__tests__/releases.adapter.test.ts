import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { awaitFailure } from '#/__tests__/program-error.fixtures';
import { createSignal } from '#/__tests__/signal.fixtures';
import type { Transport } from '#/libs/served-json';

import {
  createFailingTransport,
  createServingTransport,
  hangTransport,
} from '../../../../../libs/served-json/__tests__/served-json.fixtures';
import { createReleasesFixture } from '../../../__tests__/releases.fixtures';
import { describeReleaseReader } from '../../../application/contracts/__tests__/release-reader.suite';
import { ReleasesError, ReleasesFailure } from '../../../application/errors';
import { Version } from '../../../domain/release/value-objects';
import { createStaticHostReleases } from '../releases.adapter';

const ADDRESS = '/versions.json';

const createReleasesTransport = (file: unknown): Transport =>
  createServingTransport({
    [ADDRESS]: file,
  });

const createReleasesThrough = (transport: Transport) =>
  createStaticHostReleases({
    address: ADDRESS,
    timeoutMs: 1000,
    transport,
  });

const listThrough = (transport: Transport, signal = createSignal()) =>
  createReleasesThrough(transport).list(signal);

describeReleaseReader('the static host', () =>
  Promise.resolve({
    reader: createReleasesThrough(createReleasesTransport(createReleasesFixture())),
    releases: createReleasesFixture(),
  }),
);

describe('createStaticHostReleases', () => {
  it('should list the releases when the file holds a key a later release added', async () => {
    // Arrange
    const transport = createReleasesTransport({
      ...createReleasesFixture(),
      channel: 'stable',
    });

    // Act
    const releases = await listThrough(transport);

    // Assert
    expect(releases).toStrictEqual(createReleasesFixture());
  });

  it.each([
    {
      condition: 'the site answers no file',
      expected: {
        cause: undefined,
        code: ReleasesFailure.NoFile,
        details: {
          address: ADDRESS,
          status: 404,
        },
      },
      transport: createServingTransport({}),
    },
    {
      condition: 'the network fails',
      expected: {
        cause: 'TypeError',
        code: ReleasesFailure.Unreachable,
        details: {
          address: ADDRESS,
        },
      },
      transport: createFailingTransport(),
    },
    {
      condition: 'the file holds no JSON',
      expected: {
        cause: 'SyntaxError',
        code: ReleasesFailure.Malformed,
        details: {
          address: ADDRESS,
          problems: [
            '',
          ],
        },
      },
      transport: createReleasesTransport('<!doctype html>'),
    },
    {
      condition: 'the latest is no release version and the releases are not a list',
      expected: {
        cause: 'ZodError',
        code: ReleasesFailure.Malformed,
        details: {
          address: ADDRESS,
          problems: [
            'latest',
            'versions',
          ],
        },
      },
      transport: createReleasesTransport({
        latest: 'v0.70.0',
        versions: '0.69.2',
      }),
    },
  ])('should fail with its address when $condition', async ({ expected, transport }) => {
    // Act
    const failure = await awaitFailure(listThrough(transport));

    // Assert
    expect(failure).toStrictEqual(expected);
  });

  it('should fail with the caller’s reason when the caller aborts the read', async () => {
    // Arrange
    const signal = AbortSignal.abort();

    // Act
    const failure = await awaitFailure(listThrough(hangTransport, signal));

    // Assert
    expect(failure).toBe(signal.reason);
  });
});

const versionValues = fc.oneof(
  {
    arbitrary: fc.constant('0.70.0'),
    weight: 4,
  },
  fc.constant('v0.70.0'),
  fc.jsonValue({
    maxDepth: 1,
  }),
);

const releasesFiles = fc.oneof(
  fc.jsonValue({
    maxDepth: 2,
  }),
  fc.record({
    latest: versionValues,
    versions: fc.oneof(
      fc.array(versionValues, {
        maxLength: 3,
      }),
      versionValues,
    ),
  }),
);

const checkListsOrRefuses = async (file: unknown): Promise<boolean> => {
  try {
    const releases = await listThrough(createReleasesTransport(file));

    return (
      Version.checkIsVersion(releases.latest) && releases.versions.every(Version.checkIsVersion)
    );
  } catch (error) {
    return error instanceof ReleasesError && error.code === ReleasesFailure.Malformed;
  }
};

describe('createStaticHostReleases, for any file', () => {
  it('should list the releases, or fail as malformed', async () => {
    // Act
    const asserting = fc.assert(fc.asyncProperty(releasesFiles, checkListsOrRefuses));

    // Assert
    await expect(asserting).resolves.toBeUndefined();
  });
});
