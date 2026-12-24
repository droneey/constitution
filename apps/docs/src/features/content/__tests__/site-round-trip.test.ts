import { letBlobsThrough } from '#/__tests__/blob-fetch.fixtures';
import { createSignal } from '#/__tests__/signal.fixtures';

import { createServingTransport } from '../../../libs/served-json/__tests__/served-json.fixtures';
import { describePageReader } from '../application/contracts/__tests__/page-reader.suite';
import { describePageSearch } from '../application/contracts/__tests__/page-search.suite';
import { createSiteFixture } from '../infrastructure/fumadocs/__tests__/source.fixtures';
import { createStaticPageSearch, createStaticSitePages } from '../infrastructure/static-site';

const SERVED_BASE = '/v0.83.0/';

const READ_TIMEOUT_MS = 1000;

letBlobsThrough();

// Why: the tab reads the files the server exported, so it must take every one the server writes.
const exportSite = async () => {
  const site = createSiteFixture({
    servedBase: SERVED_BASE,
  });
  const [navigation, pages, searchIndex] = await Promise.all([
    site.readNavigation(createSignal()),
    site.listPages(createSignal()),
    site.readSearchIndex(createSignal()),
  ]);

  return {
    navigation,
    pages,
    transport: createServingTransport({
      [`${SERVED_BASE}api/navigation`]: navigation,
      [`${SERVED_BASE}api/pages`]: pages,
      [`${SERVED_BASE}api/search`]: searchIndex,
    }),
  };
};

describePageReader('the static site reading what the Fumadocs site exported', async () => {
  const { navigation, pages, transport } = await exportSite();

  return {
    navigation,
    pages,
    reader: createStaticSitePages({
      navigationAddress: `${SERVED_BASE}api/navigation`,
      pagesAddress: `${SERVED_BASE}api/pages`,
      timeoutMs: READ_TIMEOUT_MS,
      transport,
    }),
  };
});

describePageSearch('the static index the Fumadocs site exported', async () => ({
  query: 'pinned',
  search: createStaticPageSearch({
    indexAddress: `${SERVED_BASE}api/search`,
    timeoutMs: READ_TIMEOUT_MS,
    transport: (await exportSite()).transport,
  }),
  url: '/docs/guides/upgrade',
}));
