import { afterEach, beforeAll, beforeEach, describe, expect, it, jest } from 'bun:test';

import { act, cleanup, renderHook } from '@testing-library/react';
import type { SortedResult } from 'fumadocs-core/search';

import { useSearch } from '../search.hooks';

const createHit = (query: string): SortedResult => ({
  id: query,
  url: `/docs#${query}`,
  type: 'page',
  content: query,
});

const searchFake = async (query: string): Promise<SortedResult[]> => [
  createHit(query),
];

const collectFoundIds = (
  items:
    | readonly {
        id: string;
      }[]
    | undefined,
): string[] | undefined => items?.map((found) => found.id);

const createAwaitingSearchFake =
  (slowQuery: string, slowFound: Promise<SortedResult[]>, searched: string[]) =>
  async (query: string): Promise<SortedResult[]> => {
    searched.push(query);

    return query === slowQuery ? slowFound : searchFake(query);
  };

const PAST_THE_DELAY_MS = 250;

const createRecordingSearchFake =
  (searched: string[]) =>
  async (query: string): Promise<SortedResult[]> => {
    searched.push(query);

    return searchFake(query);
  };

// Why: the search starts once its delay has passed, and what it finds lands a turn of the event
// loop after.
const passTheDelay = async (): Promise<void> => {
  await act(async () => {
    jest.advanceTimersByTime(PAST_THE_DELAY_MS);
    await new Promise((resolve) => setImmediate(resolve));
  });
};

// Why: the search loads its parser on first use; loaded here, it lands with no file read, within
// the turn of the event loop the delay leaves it.
beforeAll(async () => {
  await import('../../utils/search-items.utils');
});

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  cleanup();
  jest.useRealTimers();
});

describe('useSearch', () => {
  it('should search nothing and wait for nothing before a query is typed', () => {
    // Act
    const { result: searchState } = renderHook(() => useSearch(searchFake));

    // Assert
    expect({
      search: searchState.current.search,
      isLoading: searchState.current.isLoading,
      data: searchState.current.data,
    }).toStrictEqual({
      search: '',
      isLoading: false,
      data: undefined,
    });
  });

  it('should wait for the search, then show what it found for the query', async () => {
    // Arrange
    const { result: searchState } = renderHook(() => useSearch(searchFake));

    // Act
    act(() => searchState.current.onSearchChange('book'));

    const isLoadingBefore = searchState.current.isLoading;

    await passTheDelay();

    // Assert
    expect({
      isLoadingBefore,
      isLoading: searchState.current.isLoading,
      query: searchState.current.data?.query,
      found: collectFoundIds(searchState.current.data?.items),
    }).toStrictEqual({
      isLoadingBefore: true,
      isLoading: false,
      query: 'book',
      found: [
        'book',
      ],
    });
  });

  it('should show nothing again, and search for nothing, once the query is cleared', async () => {
    // Arrange
    const searched: string[] = [];
    const searchRecording = createRecordingSearchFake(searched);
    const { result: searchState } = renderHook(() => useSearch(searchRecording));

    act(() => searchState.current.onSearchChange('book'));
    await passTheDelay();

    // Act
    act(() => searchState.current.onSearchChange(''));
    await passTheDelay();

    // Assert
    expect({
      isLoading: searchState.current.isLoading,
      data: searchState.current.data,
      searched,
    }).toStrictEqual({
      isLoading: false,
      data: undefined,
      searched: [
        'book',
      ],
    });
  });

  it('should search only the last of the queries typed within the delay', async () => {
    // Arrange
    const searched: string[] = [];
    const searchRecording = createRecordingSearchFake(searched);
    const { result: searchState } = renderHook(() => useSearch(searchRecording));

    // Act
    act(() => searchState.current.onSearchChange('b'));
    act(() => searchState.current.onSearchChange('book'));
    await passTheDelay();

    // Assert
    expect(searched).toStrictEqual([
      'book',
    ]);
  });

  it('should wait again when another query is typed after a search', async () => {
    // Arrange
    const { result: searchState } = renderHook(() => useSearch(searchFake));

    act(() => searchState.current.onSearchChange('book'));
    await passTheDelay();

    // Act
    act(() => searchState.current.onSearchChange('books'));

    // Assert
    expect(searchState.current.isLoading).toBe(true);
  });

  it('should report a search that fails, with the failure as its cause', async () => {
    // Arrange
    const failure = new Error('the index is unreachable');
    const searchFailing = async (): Promise<SortedResult[]> => {
      throw failure;
    };
    const { result: searchState } = renderHook(() => useSearch(searchFailing));

    // Act
    act(() => searchState.current.onSearchChange('book'));
    await passTheDelay();

    // Assert
    expect({
      cause: searchState.current.error?.cause,
      isLoading: searchState.current.isLoading,
    }).toStrictEqual({
      cause: failure,
      isLoading: false,
    });
  });

  it('should drop what an older query found once a newer one is typed', async () => {
    // Arrange
    const searched: string[] = [];
    const { promise: olderFound, resolve: findOlder } = Promise.withResolvers<SortedResult[]>();
    const searchSlowlyForB = createAwaitingSearchFake('b', olderFound, searched);
    const { result: searchState } = renderHook(() => useSearch(searchSlowlyForB));

    act(() => searchState.current.onSearchChange('b'));
    await passTheDelay();
    act(() => searchState.current.onSearchChange('book'));
    await passTheDelay();

    // Act
    await act(async () => findOlder(await searchFake('b')));

    // Assert
    expect(searchState.current.data?.query).toBe('book');
  });

  it('should drop the failure of an older query once a newer one is typed', async () => {
    // Arrange
    const searched: string[] = [];
    const { promise: olderFound, reject: failOlder } = Promise.withResolvers<SortedResult[]>();
    const searchSlowlyForB = createAwaitingSearchFake('b', olderFound, searched);
    const { result: searchState } = renderHook(() => useSearch(searchSlowlyForB));

    act(() => searchState.current.onSearchChange('b'));
    await passTheDelay();
    act(() => searchState.current.onSearchChange('book'));
    await passTheDelay();

    // Act
    // Why: the hook's own handler of the failure runs before this one, so the failure has landed.
    await act(async () => {
      failOlder(new Error('the index is unreachable'));
      await olderFound.catch(() => undefined);
    });

    // Assert
    expect(searchState.current.error).toBeUndefined();
  });

  it('should wait again when the search itself changes', async () => {
    // Arrange
    const { result: searchState, rerender } = renderHook(({ run }) => useSearch(run), {
      initialProps: {
        run: searchFake,
      },
    });

    act(() => searchState.current.onSearchChange('book'));
    await passTheDelay();

    // Act
    rerender({
      run: async (query: string) => searchFake(query),
    });

    const isLoadingBefore = searchState.current.isLoading;

    await passTheDelay();

    // Assert
    expect({
      isLoadingBefore,
      isLoading: searchState.current.isLoading,
    }).toStrictEqual({
      isLoadingBefore: true,
      isLoading: false,
    });
  });
});
