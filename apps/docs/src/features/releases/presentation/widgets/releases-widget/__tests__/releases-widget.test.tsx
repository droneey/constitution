import { afterEach, describe, expect, it } from 'bun:test';

import type { ReactElement } from 'react';

import { QueryClientProvider } from '@tanstack/react-query';

import type { RenderResult } from '@testing-library/react';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { collectComponentViolations } from '#/__tests__/axe.fixtures';
import { createListReleasesFake } from '#/__tests__/list-releases.fake';
import { createQueryClientFixture } from '#/presentation/__tests__/docs.fixtures';

import { createReleasesFixture } from '../../../../__tests__/releases.fixtures';
import { ReleasesError, ReleasesFailure } from '../../../../application/errors';
import { ListReleasesContext, PageHrefContext, ServedBaseContext } from '../../../providers';
import { ReleasesWidget } from '../releases-widget';

afterEach(cleanup);

type ListReleases = ReturnType<typeof createListReleasesFake>['listReleases'];

const OLDER_BASE = '/v0.69.2/';

const createUnreachableError = (): ReleasesError =>
  new ReleasesError({
    code: ReleasesFailure.Unreachable,
    details: {
      address: '/versions.json',
    },
  });

interface WidgetProviders {
  readonly listReleases?: ListReleases;
  readonly pageHref?: string;
  readonly servedBase?: string | undefined;
}

const createWidgetElement = ({
  listReleases,
  pageHref,
  ...providers
}: WidgetProviders): ReactElement => {
  const served = (
    <ServedBaseContext value={'servedBase' in providers ? providers.servedBase : OLDER_BASE}>
      <ReleasesWidget />
    </ServedBaseContext>
  );
  const widget = (
    <QueryClientProvider client={createQueryClientFixture()}>
      {listReleases === undefined ? (
        served
      ) : (
        <ListReleasesContext value={listReleases}>{served}</ListReleasesContext>
      )}
    </QueryClientProvider>
  );

  return pageHref === undefined ? (
    widget
  ) : (
    <PageHrefContext value={pageHref}>{widget}</PageHrefContext>
  );
};

const renderWidget = (providers: WidgetProviders): RenderResult =>
  render(
    createWidgetElement({
      pageHref: '/docs/guides/write-a-book',
      ...providers,
    }),
  );

const createFakeListReleases = (
  answer?: Error | ReturnType<typeof createReleasesFixture>,
): ListReleases => createListReleasesFake(answer).listReleases;

const openMenu = async (): Promise<void> => {
  await userEvent.click(screen.getByRole('button'));
};

const awaitReleasesSettled = (): Promise<void> =>
  waitFor(() => expect(screen.queryByText('Loading versions…')).toBeNull());

const readNoticeAddress = (): string | undefined =>
  screen
    .queryByRole('link', {
      name: /^Read v/,
    })
    ?.getAttribute('href') ?? undefined;

const readReleaseAddresses = (): (string | undefined)[] =>
  within(
    screen.getByRole('navigation', {
      name: 'Versions',
    }),
  )
    .getAllByRole('link')
    .map((link) => link.getAttribute('href') ?? undefined);

describe('ReleasesWidget', () => {
  it('should say the releases are loading when the read has not answered yet', async () => {
    // Arrange
    renderWidget({
      listReleases: createFakeListReleases(),
    });

    // Act
    await openMenu();

    // Assert
    expect(screen.queryByText('Loading versions…')).not.toBeNull();
  });

  it('should link every release to the root of its site when no page holds the menu', async () => {
    // Arrange
    render(
      createWidgetElement({
        listReleases: createFakeListReleases(createReleasesFixture()),
      }),
    );

    // Act
    await openMenu();

    // Assert
    await waitFor(() =>
      expect(readReleaseAddresses()).toStrictEqual([
        '/v0.70.0/',
        '/v0.69.2/',
      ]),
    );
  });

  it("should lead beside the menu to the page's address in the latest release when this site belongs to an older release", async () => {
    // Arrange
    renderWidget({
      listReleases: createFakeListReleases(createReleasesFixture()),
    });
    await openMenu();

    // Act
    await awaitReleasesSettled();

    // Assert
    expect(readNoticeAddress()).toBe('/v0.70.0/docs/guides/write-a-book');
  });

  it.each([
    {
      condition: 'the releases cannot be read, so the latest is unknown',
      listReleases: createFakeListReleases(createUnreachableError()),
      servedBase: OLDER_BASE,
    },
    {
      condition: 'this site belongs to the latest release',
      listReleases: createFakeListReleases(createReleasesFixture()),
      servedBase: '/v0.70.0/',
    },
  ])(
    'should show no notice beside the menu when $condition',
    async ({ listReleases, servedBase }) => {
      // Arrange
      renderWidget({
        listReleases,
        servedBase,
      });
      await openMenu();

      // Act
      await awaitReleasesSettled();

      // Assert
      expect(readNoticeAddress()).toBeUndefined();
    },
  );

  it('should show no menu when the root serves the site under no base', () => {
    // Act
    renderWidget({
      listReleases: createFakeListReleases(),
      servedBase: undefined,
    });

    // Assert
    expect(screen.queryByRole('button')).toBeNull();
  });

  it.each([
    {
      condition: 'the site is out of reach',
      listReleases: createFakeListReleases(createUnreachableError()),
    },
    {
      condition: 'the read meets a defect',
      listReleases: createFakeListReleases(new RangeError('a defect')),
    },
    {
      condition: 'the root provides no read',
    },
  ])('should say the releases are unavailable when $condition', async (providers) => {
    // Arrange
    renderWidget(providers);

    // Act
    await openMenu();

    // Assert
    expect((await screen.findByText('Versions unavailable')).textContent).toBe(
      'Versions unavailable',
    );
  });

  it('should abort the read when the widget leaves the page', () => {
    // Arrange
    const { listReleases, signals } = createListReleasesFake();
    const { unmount } = renderWidget({
      listReleases,
    });

    // Act
    unmount();

    // Assert
    expect(signals.map((signal) => signal.aborted)).toStrictEqual([
      true,
    ]);
  });

  it('should pass the WCAG 2.2 A and AA scan when it leads to the latest release', async () => {
    // Arrange
    renderWidget({
      listReleases: createFakeListReleases(createReleasesFixture()),
    });
    await screen.findByRole('link', {
      name: 'Read v0.70.0',
    });

    // Act
    const violations = await collectComponentViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
