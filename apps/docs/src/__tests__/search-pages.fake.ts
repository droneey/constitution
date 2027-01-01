import type { SearchPages } from '#/features/content';
import { createSearchPages } from '#/features/content';
import type { SearchResult } from '#/features/content/application/contracts';
import { SearchResultKind } from '#/features/content/application/contracts';
import { createPageSearchFake } from '#/features/content/application/contracts/__tests__/page-search.fake';

import { createFaultReporterFake } from './fault-reporter.fake';

export const createSearchPagesFake = (results: readonly SearchResult[]): SearchPages =>
  createSearchPages({
    faultReporter: createFaultReporterFake(),
    pageSearch: createPageSearchFake(results),
  });

const PARTS_TABLE = '| Part | Meaning |\n| --- | --- |';

export const createPageResult = (content: string, breadcrumbs: string[] = []): SearchResult => ({
  breadcrumbs,
  content,
  id: content,
  kind: SearchResultKind.Page,
  url: '/docs/guides/write-a-book',
});

export const createPartRow = (row: string): SearchResult => ({
  breadcrumbs: [],
  content: `${PARTS_TABLE}\n${row}`,
  id: row,
  kind: SearchResultKind.Text,
  table: 'parts',
  url: '/docs/guides/write-a-book#parts',
});
