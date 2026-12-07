import { useEffectEvent, useLayoutEffect } from 'react';

import { useSidebar } from 'fumadocs-ui/components/sidebar/base';

import { NARROW_SCREEN_QUERY, SidebarState } from '../constants';

// Why: the frame's styles read the mark on the document, which they lay out before React renders.
function useSidebarMarked(): void {
  const { collapsed } = useSidebar();

  useLayoutEffect(() => {
    document.documentElement.dataset.sidebar = collapsed
      ? SidebarState.Collapsed
      : SidebarState.Open;
  }, [
    collapsed,
  ]);
}

function useSidebarCollapsedOnNarrowScreen(pageKey: string): void {
  const sidebar = useSidebar();
  const collapseOnNarrowScreen = useEffectEvent(() => {
    if (globalThis.matchMedia(NARROW_SCREEN_QUERY).matches) {
      sidebar.setCollapsed(true);
    }
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: each new page runs it again
  useLayoutEffect(() => {
    collapseOnNarrowScreen();
  }, [
    pageKey,
  ]);
}

export { useSidebarCollapsedOnNarrowScreen, useSidebarMarked };
