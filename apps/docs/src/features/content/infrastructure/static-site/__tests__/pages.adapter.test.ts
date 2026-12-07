import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { awaitFailure } from '#/__tests__/program-error.fixtures';
import type { Transport } from '#/libs/served-json';

import {
  createFailingTransport,
  createServingTransport,
  hangTransport,
} from '../../../../../libs/served-json/__tests__/served-json.fixtures';
import {
  createNavigationFixture,
  createPageFixture,
  createPagesFixture,
  parseAddress,
} from '../../../__tests__/content.fixtures';
import { describePageReader } from '../../../application/contracts/__tests__/page-reader.suite';
import { ExportError, ExportFailure } from '../../../application/errors';
import { createStaticSitePages } from '../pages.adapter';

const PAGES_ADDRESS = '/v0.83.0/api/pages';

const NAVIGATION_ADDRESS = '/v0.83.0/api/navigation';

const createSignal = (): AbortSignal => new AbortController().signal;

const createPagesThrough = (transport: Transport): ReturnType<typeof createStaticSitePages> =>
  createStaticSitePages({
    navigationAddress: NAVIGATION_ADDRESS,
    pagesAddress: PAGES_ADDRESS,
    timeoutMs: 1000,
    transport,
  });

const createPagesTransport = (pages: unknown, navigation: unknown): Transport =>
  createServingTransport({
    [NAVIGATION_ADDRESS]: {
      body: navigation,
      status: 200,
    },
    [PAGES_ADDRESS]: {
      body: pages,
      status: 200,
    },
  });

describePageReader('the static site', () =>
  Promise.resolve({
    navigation: createNavigationFixture(),
    pages: createPagesFixture(),
    reader: createPagesThrough(
      createPagesTransport(createPagesFixture(), createNavigationFixture()),
    ),
  }),
);

describe('createStaticSitePages', () => {
  it.each([
    {
      condition: 'the site serves no file',
      expected: {
        cause: undefined,
        code: ExportFailure.NoFile,
        details: {
          address: PAGES_ADDRESS,
          status: 404,
        },
      },
      transport: createServingTransport({}),
    },
    {
      condition: 'the network fails',
      expected: {
        cause: 'TypeError',
        code: ExportFailure.Unreachable,
        details: {
          address: PAGES_ADDRESS,
        },
      },
      transport: createFailingTransport(new TypeError('Failed to fetch')),
    },
    {
      condition: 'the file holds no JSON',
      expected: {
        cause: 'SyntaxError',
        code: ExportFailure.Malformed,
        details: {
          address: PAGES_ADDRESS,
          problems: [
            '',
          ],
        },
      },
      transport: createPagesTransport('<!doctype html>', createNavigationFixture()),
    },
    {
      condition: 'a page has no address a page can have',
      expected: {
        cause: 'ZodError',
        code: ExportFailure.Malformed,
        details: {
          address: PAGES_ADDRESS,
          problems: [
            '0.address',
          ],
        },
      },
      transport: createPagesTransport(
        [
          {
            ...createPageFixture(),
            address: 'guides//write-a-book',
          },
        ],
        createNavigationFixture(),
      ),
    },
  ])(
    'should fail with the address, keeping the cause, when $condition',
    async ({ expected, transport }) => {
      // Act
      const failure = await awaitFailure(
        createPagesThrough(transport).find(parseAddress(''), createSignal()),
      );

      // Assert
      expect(failure).toStrictEqual(expected);
    },
  );

  it('should refuse a navigation entry of a kind it does not know', async () => {
    // Arrange
    const navigation = {
      entries: [
        {
          kind: 'banner',
          title: 'Start',
        },
      ],
      title: 'Constitution',
    };

    // Act
    const failure = await awaitFailure(
      createPagesThrough(createPagesTransport(createPagesFixture(), navigation)).readNavigation(
        createSignal(),
      ),
    );

    // Assert
    expect(failure).toStrictEqual({
      cause: 'ZodError',
      code: ExportFailure.Malformed,
      details: {
        address: NAVIGATION_ADDRESS,
        problems: [
          'entries.0.kind',
        ],
      },
    });
  });

  it('should read the list of pages once for every page it finds', async () => {
    // Arrange
    const reads: string[] = [];
    const servePages = createPagesTransport(createPagesFixture(), createNavigationFixture());
    const pages = createPagesThrough((address, init) => {
      reads.push(address);

      return servePages(address, init);
    });

    // Act
    await pages.find(parseAddress(''), createSignal());
    await pages.find(parseAddress('guides/write-a-book'), createSignal());

    // Assert
    expect(reads).toStrictEqual([
      PAGES_ADDRESS,
    ]);
  });

  it('should read the list of pages again after a read that failed', async () => {
    // Arrange
    const answers = [
      createFailingTransport(new TypeError('Failed to fetch')),
      createPagesTransport(createPagesFixture(), createNavigationFixture()),
    ];
    const pages = createPagesThrough((address, init) => {
      const answer = answers.shift() ?? createServingTransport({});

      return answer(address, init);
    });

    await pages.find(parseAddress(''), createSignal()).catch(() => undefined);

    // Act
    const found = await pages.find(parseAddress('guides/write-a-book'), createSignal());

    // Assert
    expect(found).toStrictEqual(createPageFixture());
  });

  it.each([
    {
      read: (signal: AbortSignal) =>
        createPagesThrough(
          createPagesTransport(createPagesFixture(), createNavigationFixture()),
        ).find(parseAddress(''), signal),
      what: 'a page',
    },
    {
      read: (signal: AbortSignal) => createPagesThrough(hangTransport).readNavigation(signal),
      what: 'the navigation',
    },
  ])(
    'should fail with the caller’s reason when the caller aborts the read of $what',
    async ({ read }) => {
      // Arrange
      const controller = new AbortController();

      controller.abort();

      // Act
      const failure = await read(controller.signal).catch((error: unknown) => error);

      // Assert
      expect(failure).toBe(controller.signal.reason);
    },
  );
});

const anyJson = fc.jsonValue({
  maxDepth: 2,
});

const navigationFiles = fc.oneof(
  anyJson,
  fc.record({
    entries: fc.array(fc.oneof(fc.constantFrom(...createNavigationFixture().entries), anyJson), {
      maxLength: 3,
    }),
    title: fc.oneof(fc.constant(createNavigationFixture().title), anyJson),
  }),
);

const pagesFiles = fc.oneof(
  anyJson,
  fc.array(
    fc
      .oneof(fc.constantFrom('', 'guides/write-a-book', 'guides//write-a-book', '/'), anyJson)
      .map((address) => ({
        ...createPageFixture(),
        address,
      })),
    {
      maxLength: 3,
    },
  ),
);

const checkIsMalformed = (error: unknown): boolean =>
  error instanceof ExportError && error.code === ExportFailure.Malformed;

const checkReadsOrRefuses = async (file: unknown): Promise<boolean> => {
  try {
    const navigation = await createPagesThrough(
      createPagesTransport(createPagesFixture(), file),
    ).readNavigation(createSignal());

    return Bun.deepEquals(navigation, file, true);
  } catch (error) {
    return checkIsMalformed(error);
  }
};

const checkFindsOrRefuses = async (file: unknown): Promise<boolean> => {
  try {
    const page = await createPagesThrough(
      createPagesTransport(file, createNavigationFixture()),
    ).find(parseAddress(''), createSignal());

    return page === undefined || page.address === '';
  } catch (error) {
    return checkIsMalformed(error);
  }
};

describe('createStaticSitePages, for any file', () => {
  it('should read the navigation it serves, or fail as malformed', async () => {
    // Act
    const asserting = fc.assert(fc.asyncProperty(navigationFiles, checkReadsOrRefuses));

    // Assert
    await expect(asserting).resolves.toBeUndefined();
  });

  it('should find the page at the address, or none, or fail as malformed', async () => {
    // Act
    const asserting = fc.assert(fc.asyncProperty(pagesFiles, checkFindsOrRefuses));

    // Assert
    await expect(asserting).resolves.toBeUndefined();
  });
});
