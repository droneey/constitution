import { createContext } from 'react';

import type { ListReleases } from '../../application/use-cases';

// Why: a tree with no read of its own fails as a defect of the wiring, in the reads' own channel.
export const ListReleasesContext = createContext<ListReleases>(() =>
  // Stryker disable next-line StringLiteral: a defect's message is read by a person, and no case pins its wording
  Promise.reject(new RangeError('no read of the releases is provided')),
);
