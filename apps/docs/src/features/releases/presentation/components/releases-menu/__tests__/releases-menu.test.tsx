import { afterEach, describe, expect, it } from 'bun:test';

import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { collectComponentViolations } from '#/__tests__/axe.fixtures';

import { createReleasesFixture } from '../../../../__tests__/releases.fixtures';
import { Version } from '../../../../domain/release/value-objects';
import { ReleasesMenu } from '../releases-menu';

afterEach(cleanup);

const openMenu = async (): Promise<void> => {
  await userEvent.click(screen.getByRole('button'));
};

const findLinkTo = (version: string): HTMLElement =>
  screen.getByRole('link', {
    name: new RegExp(`^v${version.replaceAll('.', '[.]')}`),
  });

describe('ReleasesMenu', () => {
  it.each([
    {
      condition: 'this release is the latest',
      currentVersion: Version.create('0.70.0'),
      shown: 'v0.70.0latest',
    },
    {
      condition: 'this site belongs to an older one',
      currentVersion: Version.create('0.69.2'),
      shown: 'v0.69.2',
    },
  ])(
    'should name this release, and whether it is the latest, when $condition',
    ({ currentVersion, shown }) => {
      // Act
      render(
        <ReleasesMenu
          currentVersion={currentVersion}
          note={undefined}
          pageHref='/docs/guides/write-a-book'
          releases={createReleasesFixture()}
        />,
      );

      // Assert
      expect(screen.getByRole('button').textContent).toBe(shown);
    },
  );

  it.each([
    {
      condition: 'the releases are loading',
      notice: 'Loading versions…',
    },
    {
      condition: 'the releases cannot be read',
      notice: 'Versions unavailable',
    },
  ])('should offer only this release and say why when $condition', async ({ notice }) => {
    // Arrange
    render(
      <ReleasesMenu
        currentVersion={Version.create('0.70.0')}
        note={notice}
        pageHref='/docs/guides/write-a-book'
        releases={undefined}
      />,
    );

    // Act
    await openMenu();

    // Assert
    expect([
      ...screen.getAllByRole('link').map((link) => link.getAttribute('href')),
      screen.getByRole('navigation', {
        name: 'Versions',
      }).textContent,
    ]).toStrictEqual([
      '/v0.70.0/docs/guides/write-a-book',
      `v0.70.0${notice}`,
    ]);
  });

  it('should say nothing under the releases when they have loaded', async () => {
    // Arrange
    render(
      <ReleasesMenu
        currentVersion={Version.create('0.70.0')}
        note={undefined}
        pageHref='/docs/guides/write-a-book'
        releases={createReleasesFixture()}
      />,
    );

    // Act
    await openMenu();

    // Assert
    expect(
      within(
        screen.getByRole('navigation', {
          name: 'Versions',
        }),
      ).queryAllByRole('paragraph'),
    ).toStrictEqual([]);
  });

  it("should link every release to the same page in its site, the latest's included, when the releases have loaded", async () => {
    // Arrange
    render(
      <ReleasesMenu
        currentVersion={Version.create('0.70.0')}
        note={undefined}
        pageHref='/docs/guides/write-a-book'
        releases={createReleasesFixture()}
      />,
    );

    // Act
    await openMenu();

    // Assert
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toStrictEqual([
      '/v0.70.0/docs/guides/write-a-book',
      '/v0.69.2/docs/guides/write-a-book',
    ]);
  });

  it('should mark the latest release among the releases when they have loaded', async () => {
    // Arrange
    render(
      <ReleasesMenu
        currentVersion={Version.create('0.69.2')}
        note={undefined}
        pageHref='/docs/guides/write-a-book'
        releases={createReleasesFixture()}
      />,
    );

    // Act
    await openMenu();

    // Assert
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toStrictEqual([
      'v0.70.0latest',
      'v0.69.2',
    ]);
  });

  it('should mark this release as the current page when the reader opens the menu', async () => {
    // Arrange
    render(
      <ReleasesMenu
        currentVersion={Version.create('0.69.2')}
        note={undefined}
        pageHref='/docs/guides/write-a-book'
        releases={createReleasesFixture()}
      />,
    );

    // Act
    await openMenu();

    // Assert
    expect([
      findLinkTo('0.70.0').hasAttribute('aria-current'),
      findLinkTo('0.69.2').getAttribute('aria-current'),
    ]).toStrictEqual([
      false,
      'page',
    ]);
  });

  it('should tick only this release when the reader opens the menu', async () => {
    // Arrange
    render(
      <ReleasesMenu
        currentVersion={Version.create('0.69.2')}
        note={undefined}
        pageHref='/docs/guides/write-a-book'
        releases={createReleasesFixture()}
      />,
    );

    // Act
    await openMenu();

    // Assert
    expect([
      within(findLinkTo('0.70.0')).queryByTestId('selected') === null,
      within(findLinkTo('0.69.2')).queryByTestId('selected') === null,
    ]).toStrictEqual([
      true,
      false,
    ]);
  });

  it('should pass the WCAG 2.2 A and AA scan when the reader opens the menu', async () => {
    // Arrange
    render(
      <ReleasesMenu
        currentVersion={Version.create('0.69.2')}
        note={undefined}
        pageHref='/docs/guides/write-a-book'
        releases={createReleasesFixture()}
      />,
    );
    await openMenu();

    // Act
    const violations = await collectComponentViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
