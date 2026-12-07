import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { awaitFailure } from '#/__tests__/program-error.fixtures';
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
import { createReleasesFile } from './releases.adapter.fixtures';

const ADDRESS = '/versions.json';

const createReleasesTransport = (file: unknown): Transport =>
  createServingTransport({
    [ADDRESS]: {
      body: file,
      status: 200,
    },
  });

const listThrough = (transport: Transport, signal = new AbortController().signal) =>
  createStaticHostReleases({
    address: ADDRESS,
    timeoutMs: 1000,
    transport,
  }).list(signal);

describeReleaseReader('the static host', () =>
  Promise.resolve({
    reader: createStaticHostReleases({
      address: ADDRESS,
      timeoutMs: 1000,
      transport: createReleasesTransport({
        latest: '0.70.0',
        versions: [
          '0.70.0',
          '0.69.2',
        ],
      }),
    }),
    releases: createReleasesFixture(),
  }),
);

describe('createStaticHostReleases', () => {
  it.each([
    {
      condition: 'the file lists them',
      file: createReleasesFile(),
      versions: [
        '0.70.0',
        '0.69.2',
        '0.9.10',
      ],
    },
    {
      condition: 'the file holds a key a later release added',
      file: createReleasesFile({
        channel: 'stable',
        versions: [
          '0.70.0',
        ],
      }),
      versions: [
        '0.70.0',
      ],
    },
  ])('should list the releases when $condition', async ({ file, versions }) => {
    // Act
    const releases = await listThrough(createReleasesTransport(file));

    // Assert
    expect(releases).toStrictEqual({
      latest: Version.create('0.70.0'),
      versions: versions.map(Version.create),
    });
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
      transport: createFailingTransport(new TypeError('Failed to fetch')),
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
    const controller = new AbortController();

    controller.abort();

    // Act
    const failure = await awaitFailure(listThrough(hangTransport, controller.signal));

    // Assert
    expect(failure).toBe(controller.signal.reason);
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
  fc
    .record({
      latest: versionValues,
      versions: fc.oneof(
        fc.array(versionValues, {
          maxLength: 3,
        }),
        versionValues,
      ),
    })
    .map(createReleasesFile),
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
