import { afterEach, describe, expect, it } from 'bun:test';

import type { ReactElement, ReactNode } from 'react';

import { act, cleanup, renderHook } from '@testing-library/react';
import { FrameworkProvider } from 'fumadocs-core/framework';
import { SidebarProvider, useSidebar } from 'fumadocs-ui/components/sidebar/base';

import { SidebarState } from '../../constants';
import { useSidebarCollapsedOnNarrowScreen, useSidebarMarked } from '../sidebar.hooks';

const NARROW_WIDTH = 767;

const wideWidth = globalThis.innerWidth;

const setViewport = (width: number): void => {
  globalThis.happyDOM.setViewport({
    width,
  });
};

const readNoParams = (): Record<string, string> => ({});

const createStaticRouter = (): {
  push: () => void;
  refresh: () => void;
} => ({
  push: (): void => undefined,
  refresh: (): void => undefined,
});

const Wrapper = ({ children }: { children: ReactNode }): ReactElement => (
  <FrameworkProvider
    useParams={readNoParams}
    usePathname={(): string => '/docs'}
    useRouter={createStaticRouter}
  >
    <SidebarProvider>{children}</SidebarProvider>
  </FrameworkProvider>
);

afterEach(() => {
  cleanup();
  setViewport(wideWidth);
  delete document.documentElement.dataset.sidebar;
});

describe('useSidebarMarked', () => {
  it('should mark the document with the state of the sidebar as it changes', () => {
    // Arrange
    const { result: sidebar } = renderHook(
      () => {
        useSidebarMarked();

        return useSidebar();
      },
      {
        wrapper: Wrapper,
      },
    );
    const marks = [
      document.documentElement.dataset.sidebar,
    ];

    // Act
    act(() => sidebar.current.setCollapsed(true));
    marks.push(document.documentElement.dataset.sidebar);

    // Assert
    expect(marks).toStrictEqual([
      SidebarState.Open,
      SidebarState.Collapsed,
    ]);
  });
});

describe('useSidebarCollapsedOnNarrowScreen', () => {
  it.each([
    {
      condition: 'the screen is narrow',
      expected: true,
      width: NARROW_WIDTH,
    },
    {
      condition: 'the screen is wide',
      expected: false,
      width: wideWidth,
    },
  ])('should leave the sidebar collapsed $expected when $condition', ({ expected, width }) => {
    // Arrange
    setViewport(width);

    // Act
    const { result: sidebar } = renderHook(
      () => {
        useSidebarCollapsedOnNarrowScreen('guides/write-a-book');

        return useSidebar();
      },
      {
        wrapper: Wrapper,
      },
    );

    // Assert
    expect(sidebar.current.collapsed).toBe(expected);
  });

  it('should collapse the sidebar again for each new page on a narrow screen', () => {
    // Arrange
    setViewport(NARROW_WIDTH);

    const { rerender, result: sidebar } = renderHook(
      ({ pageKey }: { pageKey: string }) => {
        useSidebarCollapsedOnNarrowScreen(pageKey);

        return useSidebar();
      },
      {
        initialProps: {
          pageKey: '',
        },
        wrapper: Wrapper,
      },
    );

    act(() => sidebar.current.setCollapsed(false));

    // Act
    rerender({
      pageKey: 'guides/write-a-book',
    });

    // Assert
    expect(sidebar.current.collapsed).toBe(true);
  });
});
