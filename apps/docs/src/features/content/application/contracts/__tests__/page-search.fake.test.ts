import { createPageResult } from '#/__tests__/search-pages.fake';

import { createPageSearchFake } from './page-search.fake';
import { describePageSearch } from './page-search.suite';

describePageSearch('the fake', () =>
  Promise.resolve({
    query: 'book',
    search: createPageSearchFake([
      createPageResult('Write a book'),
    ]),
    url: '/docs/guides/write-a-book',
  }),
);
