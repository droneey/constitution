import { afterEach, describe, expect, it } from 'bun:test';

import type { ComponentProps } from 'react';

import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { collectComponentViolations } from '#/__tests__/axe.fixtures';

import { createReleasesFixture } from '../../../../__tests__/releases.fixtures';
import { Version } from '../../../../domain/release/value-objects';
import { ReleasesMenu } from '../releases-menu';

afterEach(cleanup);

const renderMenu = (props: Partial<ComponentProps<typeof ReleasesMenu>> = {}): void => {
  render(
    <ReleasesMenu
      currentVersion={Version.create('0.69.2')}
      note={undefined}
      pageHref='/docs/guides/write-a-book'
      releases={createReleasesFixture()}
      {...props}
    />,
  );
};

const openMenu = async (): Promise<void> => {
  await userEvent.click(screen.getByRole('button'));
};

const findVersions = (): HTMLElement =>
  screen.getByRole('navigation', {
    name: 'Versions',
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
      renderMenu({
        currentVersion,
      });

      // Assert
      expect(screen.getByRole('button').textContent).toBe(shown);
    },
  );

  it('should offer only this release and say why when the releases are not known', async () => {
    // Arrange
    renderMenu({
      note: 'Loading versions…',
      releases: undefined,
    });

    // Act
    await openMenu();

    // Assert
    expect([
      ...screen.getAllByRole('link').map((link) => link.getAttribute('href')),
      findVersions().textContent,
    ]).toStrictEqual([
      '/v0.69.2/docs/guides/write-a-book',
      'v0.69.2Loading versions…',
    ]);
  });

  it('should say nothing under the releases when they have loaded', async () => {
    // Arrange
    renderMenu();

    // Act
    await openMenu();

    // Assert
    expect(within(findVersions()).queryAllByRole('paragraph')).toStrictEqual([]);
  });

  it('should mark the latest release among the releases when they have loaded', async () => {
    // Arrange
    renderMenu();

    // Act
    await openMenu();

    // Assert
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toStrictEqual([
      'v0.70.0latest',
      'v0.69.2',
    ]);
  });

  it('should tick only this release, the current page, when the reader opens the menu', async () => {
    // Arrange
    renderMenu();

    // Act
    await openMenu();

    // Assert
    expect(
      screen.getAllByRole('link').map((link) => ({
        current: link.getAttribute('aria-current') ?? undefined,
        ticks: within(link).queryAllByTestId('selected').length,
      })),
    ).toStrictEqual([
      {
        current: undefined,
        ticks: 0,
      },
      {
        current: 'page',
        ticks: 1,
      },
    ]);
  });

  it('should pass the WCAG 2.2 A and AA scan when the reader opens the menu', async () => {
    // Arrange
    renderMenu();
    await openMenu();

    // Act
    const violations = await collectComponentViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
