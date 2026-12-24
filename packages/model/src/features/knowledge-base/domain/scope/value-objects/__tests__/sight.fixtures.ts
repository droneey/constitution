import { buildPlaced } from '../../../contents/value-objects/__tests__/contents.fixtures';
import type { Placed } from '../../../record/value-objects';

// Why: a place is written as its book, its chapter and, where it lies in one, its slice,
// such as `std/react/_code`.
const buildPlacedAt = (path: string, ...withChapters: readonly string[]): Placed => {
  const [book, home = 'core', slice] = path.split('/');

  return buildPlaced({
    home,
    with: withChapters,
    ...(book === undefined
      ? {}
      : {
          book,
        }),
    ...(slice === undefined
      ? {}
      : {
          slice,
        }),
  });
};

export { buildPlacedAt };
