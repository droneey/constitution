import { SearchResultKind } from '../page-search.port';
import { createPageSearchFake } from './page-search.fake';
import { describePageSearch } from './page-search.suite';

describePageSearch('the fake', () =>
  Promise.resolve({
    query: 'pinned',
    search: createPageSearchFake([
      {
        breadcrumbs: [],
        content: 'Every tool is pinned',
        id: 'upgrade',
        kind: SearchResultKind.Text,
        url: '/docs/guides/upgrade',
      },
    ]),
    url: '/docs/guides/upgrade',
  }),
);
