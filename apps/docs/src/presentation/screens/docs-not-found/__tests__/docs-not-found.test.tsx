import { afterEach, describe, expect, it } from 'bun:test';

import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { collectScreenViolations } from '#/__tests__/axe.fixtures';
import { createListReleasesFake } from '#/__tests__/list-releases.fake';
import { createReleasesFixture } from '#/features/releases/__tests__/releases.fixtures';

import { renderInDocs } from '../../../__tests__/docs.fixtures';
import { DocsNotFoundScreen } from '../docs-not-found';

afterEach(cleanup);

describe('DocsNotFoundScreen', () => {
  it('should say the page is not found in the frame of every page, and lead the reader back home', async () => {
    // Act
    await renderInDocs(<DocsNotFoundScreen />);

    // Assert
    const main = await screen.findByRole('main');

    expect([
      within(main).getByRole('heading', {
        level: 1,
      }).textContent,
      within(main)
        .getByRole('link', {
          name: 'Back to home',
        })
        .getAttribute('href'),
      main.id,
      main.tabIndex,
      screen
        .getByRole('link', {
          name: 'Overview',
        })
        .getAttribute('href'),
    ]).toStrictEqual([
      'Page not found',
      '/',
      'main',
      -1,
      '/docs',
    ]);
  });

  it('should link the repository by its mark alone, opened apart from the site', async () => {
    // Act
    await renderInDocs(<DocsNotFoundScreen />);

    // Assert
    const repository = await screen.findByRole('link', {
      name: 'GitHub',
    });

    expect([
      repository.getAttribute('href'),
      repository.textContent,
      repository.getAttribute('target'),
    ]).toStrictEqual([
      'https://github.com/droneey/constitution',
      '',
      '_blank',
    ]);
  });

  it('should slide a block under the open version menu, as on every page', async () => {
    // Arrange
    await renderInDocs(<DocsNotFoundScreen />, {
      listReleases: createListReleasesFake(createReleasesFixture()).listReleases,
    });

    // Act
    await userEvent.click(
      await screen.findByRole('button', {
        name: /^v0[.]70[.]0/,
      }),
    );

    // Assert
    expect(
      within(
        await screen.findByRole('navigation', {
          name: 'Versions',
        }),
      ).getAllByTestId('glide').length,
    ).toBe(1);
  });

  it('should pass the WCAG 2.2 A and AA scan', async () => {
    // Arrange
    await renderInDocs(<DocsNotFoundScreen />);
    await screen.findByRole('main');

    // Act
    const violations = await collectScreenViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
