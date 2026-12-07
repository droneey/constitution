import type { ReactElement, ReactNode } from 'react';

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';

import type { RenderResult } from '@testing-library/react';
import { act, render } from '@testing-library/react';
import { FrameworkProvider } from 'fumadocs-core/framework';
import { RootProvider } from 'fumadocs-ui/provider/base';
import { renderToString } from 'react-dom/server';

import { createContentFake } from '#/__tests__/content.fake';
import { createListReleasesFake } from '#/__tests__/list-releases.fake';
import { createSearchPagesFake } from '#/__tests__/search-pages.fake';
import type { ReadNavigation, SearchPages } from '#/features/content';
import {
  MdxBodiesContext,
  ReadNavigationContext,
  SearchPagesContext,
  SearchWidget,
} from '#/features/content';
import type { ListReleases } from '#/features/releases';
import { ListReleasesContext, ServedBaseContext } from '#/features/releases';
import type { MdxBodies } from '#/libs/mdx-bodies';
import type { PageTreeRoot, TocHeading } from '#/libs/ui';

interface DocsProviders {
  listReleases?: ListReleases;
  mdxBodies?: MdxBodies;
  pathname?: string;
  queryClient?: QueryClient;
  readNavigation?: ReadNavigation;
  searchPages?: SearchPages | undefined;
  servedBase?: string | undefined;
}

const readNoParams = (): Record<string, string> => ({});

const createStaticRouter = (): {
  push: () => void;
  refresh: () => void;
} => ({
  push: (): void => undefined,
  refresh: (): void => undefined,
});

const createQueryClientFixture = (): QueryClient =>
  new QueryClient({
    defaultOptions: {
      mutations: {
        networkMode: 'always',
      },
      queries: {
        networkMode: 'always',
        retry: false,
      },
    },
    mutationCache: new MutationCache({
      onError: (): void => undefined,
    }),
    queryCache: new QueryCache({
      onError: (): void => undefined,
    }),
  });

const createPageTreeFixture = (): PageTreeRoot => ({
  name: 'Constitution',
  children: [
    {
      type: 'page',
      name: 'Overview',
      url: '/docs',
    },
    {
      type: 'page',
      name: 'Write a book',
      url: '/docs/guides/write-a-book',
    },
  ],
});

const createTocFixture = (): TocHeading[] => [
  {
    depth: 2,
    title: 'Placement',
    url: '#placement',
  },
  {
    depth: 3,
    title: 'Layer',
    url: '#layer',
  },
  {
    depth: 4,
    title: 'Axis',
    url: '#axis',
  },
];

const readServedBase = (providers: DocsProviders): string | undefined =>
  'servedBase' in providers ? providers.servedBase : '/v0.70.0/';

const createDocsWrapper = (
  providers: DocsProviders,
): ((props: { children: ReactNode }) => ReactElement) => {
  const content = createContentFake();
  const {
    mdxBodies = content.mdxBodies,
    pathname = '/docs',
    queryClient = createQueryClientFixture(),
    readNavigation = content.readNavigation,
  } = providers;
  const servedBase = readServedBase(providers);
  const listReleasesNeverAnswering = createListReleasesFake().listReleases;
  const searchPagesFindingNothing = createSearchPagesFake([]);

  return ({ children }: { children: ReactNode }): ReactElement => (
    <QueryClientProvider client={queryClient}>
      <FrameworkProvider
        useParams={readNoParams}
        usePathname={(): string => pathname}
        useRouter={createStaticRouter}
      >
        <SearchPagesContext
          value={'searchPages' in providers ? providers.searchPages : searchPagesFindingNothing}
        >
          <RootProvider
            search={{
              SearchDialog: SearchWidget,
            }}
            theme={{
              enabled: false,
            }}
          >
            <ListReleasesContext value={providers.listReleases ?? listReleasesNeverAnswering}>
              <ServedBaseContext value={servedBase}>
                <ReadNavigationContext value={readNavigation}>
                  <MdxBodiesContext value={mdxBodies}>{children}</MdxBodiesContext>
                </ReadNavigationContext>
              </ServedBaseContext>
            </ListReleasesContext>
          </RootProvider>
        </SearchPagesContext>
      </FrameworkProvider>
    </QueryClientProvider>
  );
};

const renderInDocs = (ui: ReactElement, providers: DocsProviders = {}): Promise<RenderResult> =>
  act(() =>
    Promise.resolve(
      render(ui, {
        wrapper: createDocsWrapper(providers),
      }),
    ),
  );

interface HydrationTrees {
  readonly client: ReactElement;
  readonly server: ReactElement;
}

interface HydrationProviders {
  readonly client: DocsProviders;
  readonly server: DocsProviders;
}

interface HydratedInDocs {
  readonly recoverableErrors: unknown[];
}

const hydrateInDocs = async (
  { client, server }: HydrationTrees,
  providers: HydrationProviders,
): Promise<HydratedInDocs> => {
  const ServerWrapper = createDocsWrapper(providers.server);
  const container = document.createElement('div');
  const recoverableErrors: unknown[] = [];

  // Why: The server's own rendering, which hydration takes as markup.
  // ast-grep-ignore: raw-html-never-reaches-the-dom@typescript
  container.innerHTML = renderToString(<ServerWrapper>{server}</ServerWrapper>);
  document.body.append(container);

  // Why: a tree that suspends while it hydrates asks for an awaited act.
  await act(() =>
    Promise.resolve(
      render(client, {
        container,
        hydrate: true,
        onRecoverableError: (error) => {
          recoverableErrors.push(error);
        },
        wrapper: createDocsWrapper(providers.client),
      }),
    ),
  );

  return {
    recoverableErrors,
  };
};

export {
  createDocsWrapper,
  createPageTreeFixture,
  createQueryClientFixture,
  createTocFixture,
  hydrateInDocs,
  renderInDocs,
};
