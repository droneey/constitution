import { afterEach, describe, expect, it } from 'bun:test';

import type { ReactElement } from 'react';

import { cleanup, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { collectComponentViolations } from '#/__tests__/axe.fixtures';
import { restoreViewport } from '#/__tests__/viewport.fixtures';
import { PageHrefContext } from '#/features/releases';
import { DocsLayout, Sidebar } from '#/libs/ui';

import { createPageTreeFixture, renderInDocs } from '../../../__tests__/docs.fixtures';
import { DocsNavTitle, repositoryLink } from '../../../components';
import { DocsSidebarWidget } from '../docs-sidebar-widget';

afterEach(() => {
  cleanup();
  restoreViewport();
});

const sidebar = {
  drawer: (): undefined => undefined,
  main: DocsSidebarWidget,
  provider: Sidebar.Provider,
};

const createOverviewLayout = (): ReactElement => (
  <PageHrefContext value='/docs'>
    <DocsLayout
      links={[
        repositoryLink,
      ]}
      nav={{
        title: <DocsNavTitle />,
      }}
      slots={{
        sidebar,
      }}
      tree={createPageTreeFixture()}
    >
      <p>The page</p>
    </DocsLayout>
  </PageHrefContext>
);

const findToggle = (): HTMLElement =>
  screen.getByRole('button', {
    name: 'Collapse Sidebar',
  });

describe('DocsSidebarWidget', () => {
  it("should mark the document's sidebar open when the site opens", async () => {
    // Act
    await renderInDocs(createOverviewLayout());

    // Assert
    expect([
      findToggle().getAttribute('aria-expanded'),
      document.documentElement.dataset.sidebar,
    ]).toStrictEqual([
      'true',
      'open',
    ]);
  });

  it("should mark the document's sidebar collapsed when the reader collapses it", async () => {
    // Arrange
    await renderInDocs(createOverviewLayout());

    // Act
    await userEvent.click(findToggle());

    // Assert
    expect(document.documentElement.dataset.sidebar).toBe('collapsed');
  });

  it('should show the page tree', async () => {
    // Act
    await renderInDocs(createOverviewLayout());

    // Assert
    expect(
      screen
        .getByRole('link', {
          name: 'Write a book',
        })
        .getAttribute('href'),
    ).toBe('/docs/guides/write-a-book');
  });

  it('should pass the WCAG 2.2 A and AA scan', async () => {
    // Arrange
    await renderInDocs(createOverviewLayout());

    // Act
    const violations = await collectComponentViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
