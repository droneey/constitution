import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test';

import type { ReactElement } from 'react';

import type { QueryClient } from '@tanstack/react-query';

import type { RenderResult } from '@testing-library/react';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { collectScreenViolations } from '#/__tests__/axe.fixtures';
import { createContentFake } from '#/__tests__/content.fake';
import { createListReleasesFake } from '#/__tests__/list-releases.fake';
import { NARROW_WIDTH, restoreViewport, setViewport } from '#/__tests__/viewport.fixtures';
import type { Page } from '#/features/content';
import { openPage } from '#/features/content';
import {
  createOverviewFixture,
  createPageFixture,
} from '#/features/content/__tests__/content.fixtures';
import { createReleasesFixture } from '#/features/releases/__tests__/releases.fixtures';

import {
  createDocsWrapper,
  createQueryClientFixture,
  hydrateInDocs,
  renderInDocs,
} from '../../../__tests__/docs.fixtures';
import { PAGE_SCROLLER_SELECTOR } from '../../../constants';
import { DocsPageScreen } from '../docs-page';

afterEach(() => {
  cleanup();
  mock.restore();
  restoreViewport();
});

const overview = createOverviewFixture();
const guide = createPageFixture();

const createOverviewPage = (): ReactElement => (
  <DocsPageScreen
    href='/docs'
    page={overview}
  />
);

const createGuidePage = (): ReactElement => (
  <DocsPageScreen
    href='/docs/guides/write-a-book'
    page={guide}
  />
);

const createNotFoundError = (): Error => new Error('not found');

const loadAsTheRoute = async (...pages: Page[]): Promise<QueryClient> => {
  const queryClient = createQueryClientFixture();

  await Promise.all(
    pages.map((page) =>
      openPage({
        ...createContentFake(),
        address: page.address,
        notFound: createNotFoundError,
        queryClient,
      }),
    ),
  );

  return queryClient;
};

const findHeading = (title: string): HTMLElement =>
  screen.getByRole('heading', {
    level: 1,
    name: title,
  });

const navigate = (rendered: RenderResult, page: ReactElement): Promise<void> =>
  act(() => Promise.resolve(rendered.rerender(page)));

const awaitFirstCommitHeading = async (
  page: ReactElement,
  queryClient: QueryClient,
): Promise<string | undefined> => {
  render(page, {
    wrapper: createDocsWrapper({
      queryClient,
    }),
  });

  const heading = screen.queryByRole('heading', {
    level: 1,
  })?.textContent;

  await act(() => Promise.resolve());

  return heading ?? undefined;
};

const selectLast = (elements: HTMLElement[]): HTMLElement => {
  const last = elements.at(-1);

  if (last === undefined) {
    throw new Error('expected at least one element');
  }

  return last;
};

// Why: the page's header holds the last of the sidebar's buttons in the document.
const findPageHeaderSidebarButton = (): HTMLElement =>
  selectLast(
    screen.getAllByRole('button', {
      name: 'Collapse Sidebar',
    }),
  );

const findVersionMenu = (): Promise<HTMLElement> =>
  screen.findByRole('button', {
    name: /^v0[.]70[.]0/,
  });

const readSidebarMark = (): string | undefined => document.documentElement.dataset.sidebar;

describe('DocsPageScreen', () => {
  it('should show the page heading, summary and body when its contents have loaded', async () => {
    // Arrange
    const page = createOverviewPage();

    // Act
    await renderInDocs(page);

    // Assert
    expect([
      findHeading('Overview').textContent,
      screen.getByText('The rules a repository is built by.').textContent,
      screen
        .getByRole('link', {
          name: 'one home',
        })
        .getAttribute('href'),
    ]).toStrictEqual([
      'Overview',
      'The rules a repository is built by.',
      '/docs/core/placement',
    ]);
  });

  it('should show the page in its first render when its route has loaded the body, so the router finds the heading an address names', async () => {
    // Arrange
    const queryClient = await loadAsTheRoute(overview);

    // Act
    const heading = await awaitFirstCommitHeading(createOverviewPage(), queryClient);

    // Assert
    expect(heading).toBe('Overview');
  });

  it('should make the page the main region the skip link targets and the keyboard stops on', async () => {
    // Act
    await renderInDocs(createOverviewPage());

    // Assert
    const main = screen.getByRole('main');

    expect([
      main.id,
      main.tabIndex,
    ]).toStrictEqual([
      'main',
      0,
    ]);
  });

  it('should hold the main region in the element that the scroll selector of the router names', async () => {
    // Act
    await renderInDocs(createOverviewPage());

    // Assert
    // Why: The router is configured with this selector for Fumadocs' scroller,
    // which no role, label or text names,
    // and this one case proves it names the main article's parent.
    // ast-grep-ignore: spec-never-selects-from-the-document@typescript
    expect(document.querySelector(PAGE_SCROLLER_SELECTOR)).toBe(
      screen.getByRole('main').parentElement,
    );
  });

  it('should keep the heading out of the tab order', async () => {
    // Act
    await renderInDocs(createOverviewPage());

    // Assert
    expect(findHeading('Overview').tabIndex).toBe(-1);
  });

  it('should leave focus where it is when the site opens on the page', async () => {
    // Act
    await renderInDocs(createOverviewPage());

    // Assert
    expect(document.activeElement).toBe(document.body);
  });

  it('should move focus to the heading when the reader opens another page', async () => {
    // Arrange
    const rendered = await renderInDocs(createOverviewPage());

    // Act
    await navigate(rendered, createGuidePage());

    // Assert
    expect(document.activeElement).toBe(findHeading('Write a book'));
  });

  it('should leave the scroll to the router when the heading takes focus', async () => {
    // Arrange
    const rendered = await renderInDocs(createOverviewPage());

    const focus = spyOn(HTMLElement.prototype, 'focus');

    // Act
    await navigate(rendered, createGuidePage());

    // Assert
    expect(focus.mock.calls).toStrictEqual([
      [
        {
          preventScroll: true,
        },
      ],
    ]);
  });

  it('should list the page contents beside it and in its header', async () => {
    // Act
    await renderInDocs(createOverviewPage());

    // Assert
    expect([
      screen.getByRole('heading', {
        name: 'On this page',
      }).textContent,
      screen.getByRole('progressbar').getAttribute('aria-label'),
    ]).toStrictEqual([
      'On this page',
      'Reading progress',
    ]);
  });

  it('should slide a block under the page contents once they have loaded', async () => {
    // Act
    await renderInDocs(createOverviewPage());

    // Assert
    expect(within(screen.getByTestId('toc-list')).getAllByTestId('glide').length).toBe(1);
  });

  it('should offer the version menu above the search field in the sidebar', async () => {
    // Act
    await renderInDocs(createOverviewPage(), {
      listReleases: createListReleasesFake(createReleasesFixture()).listReleases,
    });

    // Assert
    const sidebar = within(screen.getByRole('complementary'));

    expect(
      (await findVersionMenu()).compareDocumentPosition(
        sidebar.getByRole('button', {
          name: /^Search/,
        }),
      ),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('should keep the sidebar on the frame when the site opens on a wide screen', async () => {
    // Act
    await renderInDocs(createOverviewPage());

    // Assert
    expect(readSidebarMark()).toBe('open');
  });

  it('should hydrate the page the server rendered when the site opens on a narrow screen before the tab has read the navigation and the body', async () => {
    // Arrange
    setViewport(NARROW_WIDTH);
    const body = Promise.withResolvers<undefined>();
    const { mdxBodies } = createContentFake();
    const serverClient = await loadAsTheRoute(overview);

    const { recoverableErrors } = await hydrateInDocs(createOverviewPage(), {
      client: {
        mdxBodies: {
          load: async (collection, path) => {
            await body.promise;

            return mdxBodies.load(collection, path);
          },
        },
      },
      server: {
        queryClient: serverClient,
      },
    });

    // Act
    await act(async () => {
      body.resolve(undefined);
      await body.promise;
    });

    // Assert
    expect([
      recoverableErrors,
      readSidebarMark(),
    ]).toStrictEqual([
      [],
      'collapsed',
    ]);
  });

  it('should collapse the sidebar again when the reader opens another page on a narrow screen', async () => {
    // Arrange
    setViewport(NARROW_WIDTH);
    const rendered = await renderInDocs(createOverviewPage(), {
      queryClient: await loadAsTheRoute(overview, guide),
    });

    await userEvent.click(findPageHeaderSidebarButton());

    // Act
    await navigate(rendered, createGuidePage());

    // Assert
    expect(readSidebarMark()).toBe('collapsed');
  });

  it('should pass the WCAG 2.2 A and AA scan when its contents have loaded', async () => {
    // Arrange
    await renderInDocs(createOverviewPage(), {
      listReleases: createListReleasesFake(createReleasesFixture()).listReleases,
    });

    // Act
    const violations = await collectScreenViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
