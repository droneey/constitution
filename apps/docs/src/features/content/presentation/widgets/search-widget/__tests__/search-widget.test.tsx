import { afterEach, beforeAll, describe, expect, it, jest } from 'bun:test';

import { act, cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { collectComponentViolations } from '#/__tests__/axe.fixtures';
import {
  createPageResult,
  createPartRow,
  createSearchPagesFake,
} from '#/__tests__/search-pages.fake';
import { FullSearchTrigger } from '#/libs/ui';
import { renderInDocs } from '#/presentation/__tests__/docs.fixtures';

import type { SearchPages } from '../../../../application/use-cases';

const searchGuides = createSearchPagesFake([
  createPageResult('Write a book'),
  createPageResult('Choose blocks'),
]);

const htmlStringSetters = [
  HTMLTemplateElement.prototype,
  Element.prototype,
].map((prototype) => ({
  prototype,
  descriptor: Object.getOwnPropertyDescriptor(prototype, 'innerHTML'),
}));

// Why: as a browser does under `require-trusted-types-for 'script'`,
// which happy-dom does not enforce.
const refuseHtmlStrings = (): void => {
  for (const { prototype, descriptor } of htmlStringSetters) {
    Object.defineProperty(prototype, 'innerHTML', {
      ...descriptor,
      set: (): never => {
        throw new TypeError("This document requires 'TrustedHTML' assignment.");
      },
    });
  }
};

const PAST_THE_SEARCH_DELAY_MS = 250;

// Why: the dialog searches once its delay has passed, and what it finds lands a turn of the
// event loop after.
const settleSearch = async (change: () => unknown): Promise<void> => {
  jest.useFakeTimers();
  await act(async () => {
    await change();
  });
  await act(async () => {
    jest.advanceTimersByTime(PAST_THE_SEARCH_DELAY_MS);
    await new Promise((resolve) => setImmediate(resolve));
  });
  jest.useRealTimers();
};

// Why: the search loads its parser on first use; loaded here, it lands with no file read, within
// the turn of the event loop the delay leaves it.
beforeAll(async () => {
  await import('#/libs/ui/utils/search-items.utils');
});

afterEach(() => {
  cleanup();
  jest.useRealTimers();

  for (const { prototype, descriptor } of htmlStringSetters) {
    Object.defineProperty(prototype, 'innerHTML', descriptor ?? {});
  }
});

const openSearch = async (providers: { searchPages?: SearchPages | undefined }): Promise<void> => {
  await renderInDocs(<FullSearchTrigger />, providers);
  await userEvent.click(screen.getByRole('button'));
  await screen.findByRole('dialog');
};

const typeQuery = (query: string): Promise<void> =>
  settleSearch(() =>
    userEvent
      .setup({
        advanceTimers: jest.advanceTimersByTime,
      })
      .type(
        screen.getByRole('combobox', {
          name: 'Search',
        }),
        query,
      ),
  );

const readOptionTexts = (): (string | undefined)[] =>
  screen.queryAllByRole('option').map((option) => option.textContent ?? undefined);

describe('SearchWidget', () => {
  it('should list the pages that match when the reader types a query', async () => {
    // Arrange
    await openSearch({
      searchPages: searchGuides,
    });

    // Act
    await typeQuery('book');

    // Assert
    expect(readOptionTexts()).toStrictEqual([
      'Write a book',
    ]);
  });

  it('should show the breadcrumbs of a page that has some', async () => {
    // Arrange
    await openSearch({
      searchPages: createSearchPagesFake([
        createPageResult('Write a book', [
          'Guides',
          'Packs',
        ]),
      ]),
    });

    // Act
    await typeQuery('book');

    // Assert
    expect(readOptionTexts()).toStrictEqual([
      'GuidesPacksWrite a book',
    ]);
  });

  it('should gather the rows of one table under its header', async () => {
    // Arrange
    await openSearch({
      searchPages: createSearchPagesFake([
        createPartRow('| pack | the folder of blocks |'),
        createPartRow('| passport | the card of a block |'),
      ]),
    });

    // Act
    await typeQuery('o');

    // Assert
    expect(
      screen.getAllByRole('group').map((table) => within(table).getAllByRole('option').length),
    ).toStrictEqual([
      2,
    ]);
  });

  it('should list the rows of a table where the page takes no HTML string, as under a strict CSP', async () => {
    // Arrange
    await openSearch({
      searchPages: createSearchPagesFake([
        createPartRow('| pack | the folder of blocks |'),
        createPartRow('| passport | the card of a block |'),
      ]),
    });
    refuseHtmlStrings();

    // Act
    await typeQuery('o');

    // Assert
    expect(readOptionTexts()).toStrictEqual([
      'packthe folder of blocks',
      'passportthe card of a block',
    ]);
  });

  it('should find nothing when the root provides no search', async () => {
    // Arrange
    await openSearch({
      searchPages: undefined,
    });

    // Act
    await typeQuery('book');

    // Assert
    expect(screen.getByText('No results found')).not.toBeNull();
  });

  it('should search with the new search when the root provides another', async () => {
    // Arrange
    const providers = {
      searchPages: createSearchPagesFake([]),
    };
    const rendered = await renderInDocs(<FullSearchTrigger />, providers);

    await userEvent.click(screen.getByRole('button'));
    await typeQuery('book');
    providers.searchPages = searchGuides;

    // Act
    await settleSearch(() => rendered.rerender(<FullSearchTrigger />));

    // Assert
    expect(readOptionTexts()).toStrictEqual([
      'Write a book',
    ]);
  });

  it('should close when the reader presses close', async () => {
    // Arrange
    await openSearch({
      searchPages: searchGuides,
    });

    // Act
    await userEvent.click(
      screen.getByRole('button', {
        name: 'Close Search',
      }),
    );

    // Assert
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it.each([
    {
      searchPages: searchGuides,
      state: 'it lists results',
    },
    {
      searchPages: createSearchPagesFake([
        createPartRow('| pack | the folder of blocks |'),
        createPartRow('| passport | the card of a block |'),
      ]),
      state: 'it gathers the rows of a table',
    },
    {
      searchPages: createSearchPagesFake([]),
      state: 'it finds nothing',
    },
  ])('should pass the WCAG 2.2 A and AA scan when $state', async ({ searchPages }) => {
    // Arrange
    await openSearch({
      searchPages,
    });
    await typeQuery('o');

    // Act
    const violations = await collectComponentViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
