import { afterEach, describe, expect, it } from 'bun:test';

import type { ReactElement, ReactNode } from 'react';

import { act, cleanup, renderHook, waitFor } from '@testing-library/react';

import type { SearchPages } from '../../../../../application/use-cases';
import { SearchPagesContext } from '../../../../providers';
import { useSearchPages } from '../search-pages.hooks';

afterEach(cleanup);

const searchedSignals: AbortSignal[] = [];

// Why: a search that never settles, so the one running when the dialog closes is still running.
const hangSearch: SearchPages = (_query, signal) => {
  searchedSignals.push(signal);

  return Promise.withResolvers<never>().promise;
};

const Wrapper = ({ children }: { children: ReactNode }): ReactElement => (
  <SearchPagesContext value={hangSearch}>{children}</SearchPagesContext>
);

describe('useSearchPages', () => {
  it('should abort the running search when the search closes', async () => {
    // Arrange
    searchedSignals.length = 0;
    const { result: searchState, unmount } = renderHook(useSearchPages, {
      wrapper: Wrapper,
    });

    act(() => searchState.current.onSearchChange('book'));
    await waitFor(() => expect(searchedSignals).toHaveLength(1));

    // Act
    unmount();

    // Assert
    expect(searchedSignals.map((signal) => signal.aborted)).toStrictEqual([
      true,
    ]);
  });
});
