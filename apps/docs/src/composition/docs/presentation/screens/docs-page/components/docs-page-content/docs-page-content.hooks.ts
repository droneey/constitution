import { useEffectEvent, useLayoutEffect } from 'react';

interface CollapsedOnNarrowScreenInput {
  readonly collapse: () => void;
  readonly isScreenNarrow: (() => boolean) | undefined;
  readonly pageKey: string;
}

export function useCollapsedOnNarrowScreen({
  collapse,
  isScreenNarrow,
  pageKey,
}: CollapsedOnNarrowScreenInput): void {
  const collapseOnNarrowScreen = useEffectEvent(() => {
    if (isScreenNarrow?.()) {
      collapse();
    }
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: each new page runs it again
  useLayoutEffect(() => {
    collapseOnNarrowScreen();
  }, [
    pageKey,
  ]);
}
