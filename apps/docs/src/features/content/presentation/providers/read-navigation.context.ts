import { createContext } from 'react';

import type { ReadNavigation } from '../../application/use-cases';

// Why: a tree with no read of its own fails as a defect of the wiring, in the reads' own channel.
export const ReadNavigationContext = createContext<ReadNavigation>(() =>
  Promise.reject(new RangeError('no read of the navigation is provided')),
);
