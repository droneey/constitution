import { letBlobsThrough } from '#/__tests__/blob-fetch.fixtures';
import type { Transport } from '#/libs/served-json';

import { createServingTransport } from '../../../libs/served-json/__tests__/served-json.fixtures';
import { describePageReader } from '../application/contracts/__tests__/page-reader.suite';
import { describePageSearch } from '../application/contracts/__tests__/page-search.suite';
import { createFumadocsSite } from '../infrastructure/fumadocs';
import {
  createBookPagesFixture,
  createSiteCollectionsFixture,
  createSiteLayoutFixture,
} from '../infrastructure/fumadocs/__tests__/source.fixtures';
import { createStaticPageSearch, createStaticSitePages } from '../infrastructure/static-site';

const SERVED_BASE = '/v0.83.0/';

const READ_TIMEOUT_MS = 1000;

letBlobsThrough();

const createSignal = (): AbortSignal => new AbortController().signal;

// Why: the tab reads the files the server exported, so it must take every one the server writes.
const exportSite = async (): Promise<Transport> => {
  const site = createFumadocsSite({
    book: createBookPagesFixture(),
    collections: createSiteCollectionsFixture(),
    layout: createSiteLayoutFixture(),
    servedBase: SERVED_BASE,
  });
  const [navigation, pages, searchIndex] = await Promise.all([
    site.readNavigation(createSignal()),
    site.listPages(createSignal()),
    site.readSearchIndex(createSignal()),
  ]);

  return createServingTransport({
    [`${SERVED_BASE}api/navigation`]: {
      body: navigation,
      status: 200,
    },
    [`${SERVED_BASE}api/pages`]: {
      body: pages,
      status: 200,
    },
    [`${SERVED_BASE}api/search`]: {
      body: searchIndex,
      status: 200,
    },
  });
};

describePageReader('the static site reading what the Fumadocs site exported', async () => {
  const site = createFumadocsSite({
    book: createBookPagesFixture(),
    collections: createSiteCollectionsFixture(),
    layout: createSiteLayoutFixture(),
    servedBase: SERVED_BASE,
  });

  return {
    navigation: await site.readNavigation(createSignal()),
    pages: await site.listPages(createSignal()),
    reader: createStaticSitePages({
      navigationAddress: `${SERVED_BASE}api/navigation`,
      pagesAddress: `${SERVED_BASE}api/pages`,
      timeoutMs: READ_TIMEOUT_MS,
      transport: await exportSite(),
    }),
  };
});

describePageSearch('the static index the Fumadocs site exported', async () => ({
  query: 'pinned',
  search: createStaticPageSearch({
    indexAddress: `${SERVED_BASE}api/search`,
    timeoutMs: READ_TIMEOUT_MS,
    transport: await exportSite(),
  }),
  url: '/docs/guides/upgrade',
}));
