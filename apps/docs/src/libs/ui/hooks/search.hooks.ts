import { useEffect, useState } from 'react';

import type { SortedResult } from 'fumadocs-core/search';
import type { UseSearchReturn } from 'fumadocs-core/search/client';

type SearchRun = (query: string) => Promise<SortedResult[]>;

interface SearchStep {
  readonly data?: NonNullable<UseSearchReturn['data']>;
  readonly error?: Error;
  readonly query: string;
  readonly run?: SearchRun;
}

type SearchFound = Pick<Required<SearchStep>, 'data'> | Pick<Required<SearchStep>, 'error'>;

const SEARCH_DELAY_MS = 100;

const IDLE = {
  query: '',
} as const satisfies SearchStep;

// Why: the React Compiler compiles neither an `import()` nor a caught error that a closure reads,
// so the work outside React stays out of the hook.
async function findItems(run: SearchRun, query: string): Promise<SearchFound> {
  try {
    const [hits, { parseSearchItems }] = await Promise.all([
      run(query),
      import('../utils/search-items.utils'),
    ]);

    return {
      data: {
        query,
        items: parseSearchItems(hits),
      },
    };
  } catch (error) {
    return {
      // Stryker disable next-line StringLiteral: the dialog shows its own words for a failed search, never this message
      error: new Error('The search failed', {
        cause: error,
      }),
    };
  }
}

// Why: in place of Fumadocs' hook, whose parser sets `innerHTML`, which a strict CSP's Trusted
// Types refuse; the parser loads with the first search, as Fumadocs' does.
function useSearch(run: SearchRun): UseSearchReturn {
  const [search, setSearch] = useState('');
  const [step, setStep] = useState<SearchStep>(IDLE);
  const isEmpty = search.length === 0;

  if (isEmpty && step !== IDLE) {
    setStep(IDLE);
  }

  useEffect(() => {
    if (isEmpty) {
      return undefined;
    }

    let isActive = true;
    const timer = setTimeout(async () => {
      const found = await findItems(run, search);

      if (!isActive) {
        return;
      }

      if ('data' in found) {
        setStep({
          query: search,
          run,
          data: found.data,
        });

        return;
      }

      setStep((previous) => ({
        ...previous,
        query: search,
        run,
        error: found.error,
      }));
    }, SEARCH_DELAY_MS);

    return (): void => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [
    search,
    isEmpty,
    run,
  ]);

  const { query: searched, run: searchedWith, ...found } = step;

  return {
    search,
    onSearchChange: setSearch,
    isLoading: !isEmpty && (searched !== search || searchedWith !== run),
    ...found,
  };
}

export { useSearch };
