import { createContext } from 'react';

import type { MdxBodies } from '#/libs/mdx-bodies';

// Why: a tree with no bodies of its own fails as a defect of the wiring, in the reads' own channel.
export const MdxBodiesContext = createContext<MdxBodies>({
  load: () => Promise.reject(new RangeError('no compiled bodies are provided')),
});
