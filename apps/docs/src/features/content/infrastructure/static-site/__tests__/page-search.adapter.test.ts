import { describe, expect, it } from 'bun:test';

import { createSearchAPI } from 'fumadocs-core/search/server';

import { letBlobsThrough } from '#/__tests__/blob-fetch.fixtures';
import { awaitFailure } from '#/__tests__/program-error.fixtures';
import { createSignal } from '#/__tests__/signal.fixtures';
import type { Transport } from '#/libs/served-json';

import {
  createFailingOnceTransport,
  createFailingTransport,
  createServingTransport,
} from '../../../../../libs/served-json/__tests__/served-json.fixtures';
import { SearchResultKind } from '../../../application/contracts';
import { describePageSearch } from '../../../application/contracts/__tests__/page-search.suite';
import { SearchFailure } from '../../../application/errors';
import { createStaticPageSearch } from '../page-search.adapter';

const INDEX_ADDRESS = '/api/search';

letBlobsThrough();

const createSearchThrough = (transport: Transport): ReturnType<typeof createStaticPageSearch> =>
  createStaticPageSearch({
    indexAddress: INDEX_ADDRESS,
    timeoutMs: 1000,
    transport,
  });

const createIndexTransport = (index: unknown): Transport =>
  createServingTransport({
    [INDEX_ADDRESS]: index,
  });

const createIndexFixture = async (): Promise<unknown> =>
  (
    await createSearchAPI('advanced', {
      indexes: [
        {
          breadcrumbs: [
            'Guides',
          ],
          description: 'A pack holds blocks.',
          id: 'pack',
          structuredData: {
            contents: [
              {
                content: 'pack | the folder of blocks',
                heading: 'layout',
                table: 'parts',
              },
            ],
            headings: [
              {
                content: 'Pack layout',
                id: 'layout',
              },
            ],
          },
          title: 'Write a book',
          url: '/docs/guides/write-a-book',
        },
      ],
    }).staticGET()
  ).json();

describePageSearch('the static index', async () => ({
  query: 'pack',
  search: createSearchThrough(createIndexTransport(await createIndexFixture())),
  url: '/docs/guides/write-a-book',
}));

describe('createStaticPageSearch', () => {
  it('should find the page, its headings and its text that match the query', async () => {
    // Arrange
    const search = createSearchThrough(createIndexTransport(await createIndexFixture()));

    // Act
    const results = await search.search('pack', createSignal());

    // Assert
    expect(results).toStrictEqual([
      {
        breadcrumbs: [
          'Guides',
        ],
        content: 'Write a book',
        id: 'pack',
        kind: SearchResultKind.Page,
        url: '/docs/guides/write-a-book',
      },
      {
        breadcrumbs: [],
        content: 'Pack layout',
        id: 'pack-1',
        kind: SearchResultKind.Heading,
        url: '/docs/guides/write-a-book#layout',
      },
      {
        breadcrumbs: [],
        content: 'A pack holds blocks.',
        id: 'pack-0',
        kind: SearchResultKind.Text,
        url: '/docs/guides/write-a-book',
      },
      {
        breadcrumbs: [],
        content: 'pack | the folder of blocks',
        id: 'pack-2',
        kind: SearchResultKind.Text,
        table: 'parts',
        url: '/docs/guides/write-a-book#layout',
      },
    ]);
  });

  it.each([
    {
      cause: {
        httpStatus: 404,
        status: 'no-file',
      },
      condition: 'the site serves no index',
      transport: createServingTransport({}),
    },
    {
      cause: {
        cause: new TypeError('Failed to fetch'),
        status: 'unreachable',
      },
      condition: 'the network fails',
      transport: createFailingTransport(),
    },
    {
      cause: 'ZodError',
      condition: 'the file holds no index',
      transport: createIndexTransport({
        title: 'Names',
      }),
    },
  ])(
    'should fail with the address, keeping the cause, when $condition',
    async ({ cause, transport }) => {
      // Act
      const failure = await awaitFailure(
        createSearchThrough(transport).search('pack', createSignal()),
      );

      // Assert
      expect(failure).toStrictEqual({
        cause,
        code: SearchFailure.IndexUnavailable,
        details: {
          address: INDEX_ADDRESS,
        },
      });
    },
  );

  it('should let a failure it does not know through as it is', async () => {
    // Arrange
    const refusal = new RangeError('no such address');

    // Act
    const failure = await awaitFailure(
      createSearchThrough(createFailingTransport(refusal)).search('pack', createSignal()),
    );

    // Assert
    expect(failure).toBe(refusal);
  });

  it('should read the index again after a read that failed', async () => {
    // Arrange
    const search = createSearchThrough(
      createFailingOnceTransport(createIndexTransport(await createIndexFixture())),
    );

    await search.search('pack', createSignal()).catch(() => undefined);

    // Act
    const results = await search.search('layout', createSignal());

    // Assert
    expect(results.map((found) => found.id)).toContain('pack-1');
  });

  it('should fail with the caller’s reason when the caller aborts the search', async () => {
    // Arrange
    const signal = AbortSignal.abort();

    // Act
    const failure = await createSearchThrough(createIndexTransport(await createIndexFixture()))
      .search('pack', signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toBe(signal.reason);
  });
});
