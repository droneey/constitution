import type { StructuredData } from 'fumadocs-core/mdx-plugins/remark-structure';
import { createFromSource } from 'fumadocs-core/search/server';
import type { LLMsWithPages, MetaData, PageData, Source } from 'fumadocs-core/source';
import { llms, loader } from 'fumadocs-core/source';
import type { SerializedPageTree } from 'fumadocs-core/source/client';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';

import { onceSucceeded } from '#/libs/once-succeeded';
import { DOCS_ROUTE } from '#/shared/constants';
import type { SiteLayout } from '#/shared/types';

import type { PageQueries, SearchIndex } from '../../application/contracts';
import type { PageCatalog } from '../../domain/page/entities';
import { Page } from '../../domain/page/entities';
import type { PageSlugs, SiteBasePath } from '../../domain/page/value-objects';
import {
  createSitePaths,
  crossLinks,
  linksUnder,
  markdownOfPage,
  textOfName,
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
  readonly quickStart: SiteCollection;
}

interface BookPage {
  readonly body: () => Promise<{
    readonly structuredData: StructuredData;
  }>;
  readonly description: string;
  readonly markdown: string;
  readonly path: string;
  readonly slugs: readonly string[];
  readonly title: string;
}

interface FumadocsContentInput {
  readonly book: readonly BookPage[];
  readonly collections: SiteCollections;
  readonly layout: SiteLayout;
  readonly siteBasePath: SiteBasePath;
}

// Why: the book's pages are built in memory from the model, so the loader takes them as files no disk holds; each is
// searched by the text its compiled body holds, as a collection's page is.
const bookSourceOf = (pages: readonly BookPage[]): SiteSource => ({
  files: pages.map(({ body, description, markdown, path, slugs, title }) => ({
    data: {
      description,
      getText: () => Promise.resolve(markdown),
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

// Why: the loader is built when first read, since building it reads the repository.
const createFumadocsContent = ({
  book,
  collections: { documents, glossary, guide, overview, quickStart },
  layout,
  siteBasePath,
}: FumadocsContentInput): PageQueries<SerializedPageTree> & SearchIndex => {
  const content = onceSucceeded(() => {
    const { collectionPathOf, servedUnderSitePaths } = createSitePaths();
    const guideSource: SiteSource = {
      files: [
        ...guide.toFumadocsSource().files,
        ...layout.folders,
      ],
    };

    const sources = {
      book: bookSourceOf(book),
      documents: servedUnderSitePaths(
        documents.toFumadocsSource(),
        (collectionPath) => `${layout.documents[collectionPath]}.md`,
      ),
      glossary: servedUnderSitePaths(glossary.toFumadocsSource(), () => `${layout.glossary}.md`),
      guide: guideSource,
      overview: servedUnderSitePaths(overview.toFumadocsSource(), () => 'index.md'),
      quickStart: servedUnderSitePaths(
        quickStart.toFumadocsSource(),
        () => `${layout.quickStart}.md`,
      ),
    };
    const plugins = [
      lucideIconsPlugin(),
      crossLinks,
    ];
    const source = loader(sources, {
      baseUrl: DOCS_ROUTE,
      plugins,
    });
    // Why: the router puts the site's base before every address it links, but a text for language
    // models is read as it is, so its addresses carry the base themselves.
    const textSource = loader(sources, {
      // Stryker disable next-line MethodExpression: the loader joins a doubled slash, so the addresses are the same
      baseUrl: `${siteBasePath}${DOCS_ROUTE.slice(1)}`,
      plugins: [
        ...plugins,
        linksUnder(siteBasePath),
      ],
    });

    return {
      collectionPathOf,
      llms: onceSucceeded(() =>
        llms(textSource, {
          renderName: ({ name }) => textOfName(name),
          renderPage: markdownOfPage,
        }),
      ),
      source,
      textSource,
    };
  });

  type ContentPage = NonNullable<ReturnType<ReturnType<typeof content>['source']['getPage']>>;

  const pageAt = (slugs: PageSlugs): ContentPage | undefined =>
    content().source.getPage([
      ...slugs,
    ]);

  const llmsOf = (): LLMsWithPages<ContentPage, string> => content().llms();

  const pageOf = (page: ContentPage): Page => ({
    collection: page.type,
    description: page.data.description,
    path: content().collectionPathOf(page.path),
    title: page.data.title,
  });

  return {
    export: () =>
      // Why: in English, the search's own language.
      createFromSource(content().source).export(),
    find: (slugs): Promise<Page | undefined> => {
      const page = pageAt(slugs);

      return Promise.resolve(page === undefined ? undefined : pageOf(page));
    },
    findMarkdown: async (slugs): Promise<string | undefined> => {
      const page = content().textSource.getPage([
        ...slugs,
      ]);

      return page === undefined ? undefined : await llmsOf().page(page);
    },
    readCatalog: (): Promise<PageCatalog> =>
      Promise.resolve(
        Object.fromEntries(
          content()
            .source.getPages()
            .map((page) => [
              Page.catalogKeyOf(page.slugs),
              pageOf(page),
            ]),
        ),
      ),
    readFullText: () => llmsOf().full(),
    readIndex: () => Promise.resolve(llmsOf().index()),
    readNavigation: () => content().source.serializePageTree(content().source.getPageTree()),
  };
};

export type { SiteCollections };
export { createFumadocsContent };
