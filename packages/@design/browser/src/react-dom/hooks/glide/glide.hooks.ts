'use client';
import { useEffect } from 'react';

import type { GlideLists } from './glide.types';
import { glideAll } from './glide.utils';

/**
 * Slides a muted block, hidden from assistive technology, under the row the pointer or the
 * keyboard focus is on, in each list of `lists`. Pass a module constant: a new object sets every
 * list up again. Call it from the page that renders the lists, since React hydrates no element it
 * did not render and the block is added after hydration.
 */
export function useGlide(lists: GlideLists): void {
  useEffect(
    () => glideAll(lists),
    // Stryker disable next-line ArrayDeclaration: a page passes lists that never change, so any dependencies that never change run it once
    [
      lists,
    ],
  );
}
