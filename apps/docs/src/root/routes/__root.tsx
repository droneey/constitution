import type { ReactElement } from 'react';
import { Suspense } from 'react';

import { createRootRouteWithContext, HeadContent, Outlet, Scripts } from '@tanstack/react-router';

import brand from '@droneey/constitution-brand' with { type: 'json' };
import { AccentScale } from '@droneey/design-browser';
import { ThemeProvider } from '@droneey/design-browser/react-dom';

import {
  MdxBodiesContext,
  ReadNavigationContext,
  SearchPagesContext,
  SearchWidget,
} from '#/features/content';
import { ListReleasesContext, loadReleases, ServedBaseContext } from '#/features/releases';
import { RootProvider } from '#/libs/ui';
import { checkIsThemeHotKey, DocsNotFoundScreen, TRANSLATIONS } from '#/presentation';
import { APP_NAME, MAIN_CONTENT_ID } from '#/shared/constants';

import appCss from '../app.css?url';
import type { RouterContext } from '../wiring';

const accent = AccentScale.create(brand);

function RootComponent(): ReactElement {
  const context = Route.useRouteContext();

  return (
    <html
      lang='en'
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
      </head>
      <body className='flex flex-col min-h-svh'>
        <a
          className='focusable sr-only z-surface-top rounded-control-base bg-fill-accent font-label text-text-on-accent text-label-sm focus:not-sr-only focus:fixed focus:top-inset-xs focus:inset-s-inset-xs focus:inline-flex focus:h-control-md focus:items-center focus:px-inset-sm'
          href={`#${MAIN_CONTENT_ID}`}
        >
          Skip to content
        </a>
        <ThemeProvider accent={accent}>
          <SearchPagesContext value={context.searchPages}>
            <RootProvider
              i18n={{
                translations: TRANSLATIONS,
              }}
              search={{
                SearchDialog: SearchWidget,
              }}
              theme={{
                hotKey: checkIsThemeHotKey,
              }}
            >
              <ListReleasesContext value={context.listReleases}>
                <ServedBaseContext value={import.meta.env.BASE_URL}>
                  <ReadNavigationContext value={context.readNavigation}>
                    <MdxBodiesContext value={context.mdxBodies}>
                      {/* Why: when the page differs from the markup the server sent, as the
                          404 shell's does, React renders this boundary on the client rather than
                          the whole document, whose theme script Trusted Types would refuse. */}
                      <Suspense>
                        <Outlet />
                      </Suspense>
                    </MdxBodiesContext>
                  </ReadNavigationContext>
                </ServedBaseContext>
              </ListReleasesContext>
            </RootProvider>
          </SearchPagesContext>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: APP_NAME,
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  component: RootComponent,
  loader: loadReleases,
  notFoundComponent: DocsNotFoundScreen,
});
