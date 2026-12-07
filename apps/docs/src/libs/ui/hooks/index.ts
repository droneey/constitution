export type { SortedResult as SearchHit } from 'fumadocs-core/search';
export type { UseSearchReturn as SearchState } from 'fumadocs-core/search/client';

export { useSearch } from './search.hooks';
export { useSidebarCollapsedOnNarrowScreen, useSidebarMarked } from './sidebar.hooks';
