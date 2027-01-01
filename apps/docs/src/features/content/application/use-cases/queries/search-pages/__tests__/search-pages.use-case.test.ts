import { describe, expect, it } from 'bun:test';

import { createFaultReporterFake } from '#/__tests__/fault-reporter.fake';
import { createPageResult } from '#/__tests__/search-pages.fake';

import { createPageSearchFake } from '../../../../contracts/__tests__/page-search.fake';
import { createSearchPages } from '../search-pages.use-case';

const failure = new RangeError('no index');

describe('createSearchPages', () => {
  it('should find the results that hold the query, under the caller’s signal', async () => {
    // Arrange
    const reader = createPageSearchFake([
      createPageResult('Write a book'),
    ]);
    const { signal } = new AbortController();

    // Act
    const found = await createSearchPages({
      faultReporter: createFaultReporterFake(),
      pageSearch: reader,
    })('BOOK', signal);

    // Assert
    expect({
      found,
      signals: reader.signals,
    }).toStrictEqual({
      found: [
        createPageResult('Write a book'),
      ],
      signals: [
        signal,
      ],
    });
  });

  it.each([
    {
      condition: 'the search fails',
      expected: [
        failure,
      ],
      stop: () => undefined,
    },
    {
      condition: 'a newer search stops it',
      expected: [],
      stop: (controller: AbortController) => controller.abort(),
    },
  ])(
    'should pass the failure on and report $expected when $condition',
    async ({ expected, stop }) => {
      // Arrange
      const { report, reported } = createFaultReporterFake();
      const controller = new AbortController();
      const searchPages = createSearchPages({
        faultReporter: {
          report,
        },
        pageSearch: {
          search: () => {
            stop(controller);

            return Promise.reject(failure);
          },
        },
      });

      // Act
      const thrown = await searchPages('book', controller.signal).catch((error: unknown) => error);

      // Assert
      expect<unknown>({
        reported,
        thrown,
      }).toStrictEqual({
        reported: expected,
        thrown: failure,
      });
    },
  );
});
