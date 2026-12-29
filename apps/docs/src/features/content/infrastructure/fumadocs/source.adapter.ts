import type { SiteLayout } from '@droneey/docs-site-build/modules/layout';
import type { BookPage as SiteBookPage } from '@droneey/docs-site-build/modules/pages';
import type { StructuredData } from 'fumadocs-core/mdx-plugins/remark-structure';
import { createFromSource } from 'fumadocs-core/search/server';
import type { LLMsWithPages, MetaData, PageData, Source } from 'fumadocs-core/source';
import { llms, loader } from 'fumadocs-core/source';

import { memoizeUntilSucceeded } from '#/libs/once-succeeded';
import { DOCS_ROUTE } from '#/shared/constants';

import type { Navigation, PageReaderPort, SiteExportPort } from '../../application/contracts';
import type { Page } from '../../domain/page/entities';
import { PageAddress } from '../../domain/page/value-objects';
import { convertNavigation } from './navigation.adapter';
import {
  convertNameToText,
  createLinksPlugin,
  createReadPageMarkdown,
  createSitePaths,
} from './pages.adapter';

interface SitePageData extends PageData {
  readonly description: string;
  readonly getText: (kind: 'processed') => Promise<string>;
  readonly structuredData?: StructuredData | (() => Promise<StructuredData>);
  readonly title: string;
}

type SiteSource = Source<{
  metaData: MetaData;
  pageData: SitePageData;
}>;

interface SiteCollection {
  readonly toFumadocsSource: () => SiteSource;
}

interface SiteCollections {
  readonly documents: SiteCollection;
  readonly glossary: SiteCollection;
  readonly guide: SiteCollection;
  readonly overview: SiteCollection;
}

interface BookPage extends SiteBookPage {
  readonly body: () => Promise<{
    readonly structuredData: StructuredData;
  }>;
}

interface FumadocsContentInput {
  readonly book: readonly BookPage[];
  readonly collections: SiteCollections;
  readonly layout: SiteLayout;
  readonly servedBase: string;
}

// Why: the book's pages are built in memory from the model,
// so the loader takes them as files no disk holds;
// each is searched by the text its compiled body holds, as a collection's page is.
const buildBookSource = (pages: readonly BookPage[]): SiteSource => ({
  files: pages.map(({ body, description, markdown, path, slugs, title }) => ({
    data: {
      description,
      // Why: a page of the book opens with its title and its summary, each a paragraph,
      // which the text gives once for every page.
      getText: () => Promise.resolve(markdown.split('\n\n').slice(2).join('\n\n')),
      structuredData: async () => (await body()).structuredData,
      title,
    },
    path,
    slugs: [
      ...slugs,
    ],
    type: 'page',
  })),
});

// Why: the loader is built when first read, since building it reads every page.
const createFumadocsSite = ({
  book,
  collections: { documents, glossary, guide, overview },
  layout,
  servedBase,
}: FumadocsContentInput): PageReaderPort & SiteExportPort => {
  const readContent = memoizeUntilSucceeded(() => {
    const { resolveCollectionPath, serveUnderSitePaths } = createSitePaths();
    const guideSource: SiteSource = {
      files: [
        ...guide.toFumadocsSource().files,
        ...layout.folders,
      ],
    };

    const sources = {
      book: buildBookSource(book),
      documents: serveUnderSitePaths(
        documents.toFumadocsSource(),
        (collectionPath) => `${layout.documents[collectionPath]}.md`,
      ),
      glossary: serveUnderSitePaths(glossary.toFumadocsSource(), () => `${layout.glossary}.md`),
      guide: guideSource,
      overview: serveUnderSitePaths(overview.toFumadocsSource(), () => 'index.md'),
    };
    const source = loader(sources, {
      baseUrl: DOCS_ROUTE,
    });
    // Why: the router puts the site's base before every address it links, but a text for language
    // models is read as it is, so its addresses carry the base themselves.
    const textSource = loader(sources, {
      // Stryker disable next-line MethodExpression: the loader joins a doubled slash, so the addresses are the same
      baseUrl: `${servedBase}${DOCS_ROUTE.slice(1)}`,
      plugins: [
        createLinksPlugin(servedBase),
      ],
    });

    return {
      resolveCollectionPath,
      llms: memoizeUntilSucceeded(() =>
        llms(textSource, {
          renderName: ({ name }) => convertNameToText(name),
          renderPage: createReadPageMarkdown(servedBase),
        }),
      ),
      source,
      textSource,
    };
  });

  type ContentPage = NonNullable<ReturnType<ReturnType<typeof readContent>['source']['getPage']>>;

  const findContentPage = (address: PageAddress): ContentPage | undefined =>
    readContent().source.getPage(PageAddress.splitSegments(address));

  const readLlms = (): LLMsWithPages<ContentPage, string> => readContent().llms();

  /** @throws {RangeError} when the loader serves a page under no address a reader can name */
  const convertContentPage = (page: ContentPage): Page => {
    const address = PageAddress.parse(page.slugs.join('/'));

    if (address === undefined) {
      // Stryker disable next-line StringLiteral: the message only describes the defect in a trace
      throw new RangeError(`no page address: ${page.url}`);
    }

    return {
      address,
      collection: page.type,
      description: page.data.description,
      path: readContent().resolveCollectionPath(page.path),
      title: page.data.title,
    };
  };

  // Why: every answer is read in memory, so the signal is only checked before the work starts.
  const readUnlessAborted = async <TValue>(
    signal: AbortSignal,
    read: () => TValue | Promise<TValue>,
  ): Promise<TValue> => {
    signal.throwIfAborted();

    return await read();
  };

  return {
    find: (address, signal): Promise<Page | undefined> =>
      readUnlessAborted(signal, () => {
        const page = findContentPage(address);

        return page === undefined ? undefined : convertContentPage(page);
      }),
    findMarkdown: (address, signal): Promise<string | undefined> =>
      readUnlessAborted(signal, async () => {
        const page = readContent().textSource.getPage(PageAddress.splitSegments(address));

        return page === undefined ? undefined : await readLlms().page(page);
      }),
    listPages: (signal): Promise<readonly Page[]> =>
      readUnlessAborted(signal, () => readContent().source.getPages().map(convertContentPage)),
    readLlmsIndex: (signal): Promise<string> => readUnlessAborted(signal, () => readLlms().index()),
    readLlmsText: (signal): Promise<string> => readUnlessAborted(signal, () => readLlms().full()),
    readNavigation: (signal): Promise<Navigation> =>
      readUnlessAborted(signal, () => convertNavigation(readContent().source.getPageTree())),
    readSearchIndex: (signal): Promise<string> =>
      readUnlessAborted(signal, async () =>
        // Why: in English, the search's own language.
        JSON.stringify(await createFromSource(readContent().source).export()),
      ),
  };
};

export type { BookPage, SiteCollections };
export { createFumadocsSite };
