import { afterEach, describe, expect, it } from 'bun:test';

import type { ReactElement } from 'react';

import { cleanup, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { collectComponentViolations } from '#/__tests__/axe.fixtures';
import { restoreViewport } from '#/__tests__/viewport.fixtures';
import { createNavigationFixture } from '#/features/content/__tests__/content.fixtures';

import { renderInDocs } from '../../../__tests__/docs.fixtures';
import { DocsFrameWidget } from '../../docs-frame-widget';

afterEach(() => {
  cleanup();
  restoreViewport();
});

const createFrame = (): ReactElement => (
  <DocsFrameWidget navigation={createNavigationFixture()}>
    <p>The page</p>
  </DocsFrameWidget>
);

const findToggle = (): HTMLElement =>
  screen.getByRole('button', {
    name: 'Collapse Sidebar',
  });

describe('DocsSidebarWidget', () => {
  it("should mark the document's sidebar open when the site opens", async () => {
    // Act
    await renderInDocs(createFrame());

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
    await renderInDocs(createFrame());

    // Act
    await userEvent.click(findToggle());

    // Assert
    expect(document.documentElement.dataset.sidebar).toBe('collapsed');
  });

  it('should pass the WCAG 2.2 A and AA scan', async () => {
    // Arrange
    await renderInDocs(createFrame());

    // Act
    const violations = await collectComponentViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
