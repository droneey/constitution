enum SearchResultKind {
  Heading = 'heading',
  Page = 'page',
  Text = 'text',
}

interface SearchResult {
  readonly breadcrumbs: readonly string[];
  readonly content: string;
  readonly id: string;
  readonly kind: SearchResultKind;
  readonly table?: string;
  readonly url: string;
}

interface PageSearchPort {
  /** @throws {SearchError} when the index of the pages cannot be read */
  readonly search: (query: string, signal: AbortSignal) => Promise<readonly SearchResult[]>;
}

export type { PageSearchPort, SearchResult };
export { SearchResultKind };
