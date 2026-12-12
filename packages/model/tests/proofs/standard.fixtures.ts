import type { BookFiles } from '@droneey/constitution-model';
import { createReadBook, createYamlReader } from '@droneey/constitution-model';

import { readFiles } from './book-files.fixtures';

const STANDARD = '../book-standard';

interface StandardUnits {
  readonly declarations: readonly {
    readonly folder: string;
    readonly text: string;
  }[];
  readonly standard: BookFiles;
}

// Why: book-standard keeps no declarations, so it is declared as its check's synthetic ones are:
// the root with every chapter, holding one unit for each chapter alone.
const declareStandardUnits = (): StandardUnits => {
  const standard = readFiles(STANDARD);
  const read = createReadBook({
    yamlReader: createYamlReader(),
  })(standard);
  const slices = [
    ...new Set(
      read.places.flatMap(({ slice }) =>
        slice === undefined
          ? []
          : [
              slice,
            ],
      ),
    ),
  ];
  const chapters = read.chapters.map(({ id }) => id).filter((id) => id !== 'core');
  // Why: a place's slice keeps its folder's `_` mark,
  // and a declaration names the slice bare after a colon.
  const books = `[${slices.map((slice) => `book-standard:${slice.slice(1)}`).join(', ')}]`;

  const declare = (declared: readonly string[]): string =>
    `books: ${books}\nchapters: [${declared.join(', ')}]\ndata: []\noverrides: []\n`;

  return {
    declarations: [
      {
        folder: '',
        text: declare(chapters),
      },
      ...chapters.map((chapter) => ({
        folder: `units/${chapter}`,
        text: declare([
          chapter,
        ]),
      })),
    ],
    standard,
  };
};

// Why: several proofs read the standard book's units in one process, so they are read once.
const standardUnits = declareStandardUnits();

const readStandardUnits = (): StandardUnits => standardUnits;

export { readStandardUnits, STANDARD };
