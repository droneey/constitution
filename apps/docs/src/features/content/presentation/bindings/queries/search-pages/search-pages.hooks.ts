import { use, useCallback, useEffect, useRef } from 'react';

import type { SearchHit, SearchState } from '#/libs/ui';
import { useSearch } from '#/libs/ui';

import type { SearchPages } from '../../../../application/use-cases';
import { SearchPagesContext } from '../../../providers';

type SearchResult = Awaited<ReturnType<SearchPages>>[number];

const convertHit = ({ breadcrumbs, kind, table, ...found }: SearchResult): SearchHit => ({
  ...found,
  // Stryker disable next-line ConditionalExpression: the dialog shows no breadcrumbs for an empty list as for none
  ...(breadcrumbs.length === 0
    ? {}
    : {
        breadcrumbs: [
          ...breadcrumbs,
        ],
      }),
  // Stryker disable next-line ConditionalExpression: the dialog gathers no rows under a table that is undefined, as under none
  ...(table === undefined
    ? {}
    : {
        table,
      }),
  type: kind,
});

export function useSearchPages(): SearchState {
  const searchPages = use(SearchPagesContext);
  const runningRef = useRef<AbortController>(undefined);

  // Why: `useSearch` searches again whenever its function changes, which it compares by identity.
  const run = useCallback(
    async (query: string): Promise<SearchHit[]> => {
      // Why: a newer query makes the one before stale, so its search is aborted.
      runningRef.current?.abort();

      const controller = new AbortController();

      runningRef.current = controller;

      return searchPages === undefined
        ? []
        : (await searchPages(query, controller.signal)).map(convertHit);
    },
    [
      searchPages,
    ],
  );

  // Stryker disable next-line ArrayDeclaration: a list of one constant runs the effect once, as the empty list does
  useEffect(() => () => runningRef.current?.abort(), []);

  return useSearch(run);
}
