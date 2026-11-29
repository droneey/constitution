import type { BookFiles } from '../../../domain/book/value-objects';
import type {
  BookFilesOf,
  FileOf,
} from '../../../domain/book/value-objects/__tests__/read-book.fixtures';
import {
  listBookReads,
  listFileReads,
  mapOf,
  writeBookFiles,
  writeYamlText,
} from '../../../domain/book/value-objects/__tests__/read-book.fixtures';
import {
  chapterOf,
  markersOf,
  ruleOf,
  setOf,
  stdFiles,
  vocabularyOf,
} from '../../../domain/book/value-objects/__tests__/std-book.fixtures';
import { writeVariable, YamlRefusal } from '../../../domain/document/value-objects';
import { markFiles } from '../../../domain/marker/services/__tests__/unit-marking.fixtures';
import { createYamlReaderFake } from '../../contracts/__tests__/yaml-reader.fake';
import type { ReadingDependencies } from '../queries/read-book';

interface FakeBooks {
  readonly books: ReadonlyMap<string, BookFiles>;
  readonly ports: ReadingDependencies;
}

const DECLARATIONS = 'declaration';

const createFakeBooks = (
  books: Readonly<Record<string, BookFilesOf>>,
  declarations: Readonly<Record<string, FileOf>>,
): FakeBooks => ({
  books: new Map(
    Object.entries(books).map(([book, files]) => [
      book,
      writeBookFiles(book, files),
    ]),
  ),
  ports: {
    yamlReader: createYamlReaderFake(
      new Map([
        ...Object.entries(books).flatMap(([book, files]) => listBookReads(book, files)),
        ...Object.entries(declarations).flatMap(([name, file]) =>
          listFileReads(DECLARATIONS, name, file),
        ),
      ]),
    ),
  },
});

const corpFiles: BookFilesOf = {
  'book.yaml': {
    yaml: mapOf({
      id: 'corp',
      requires: [
        'std',
        'std/_code',
      ],
    }),
  },
  'core/chapter.yaml': chapterOf({
    'std/max-lines': setOf(80),
  }),
  'core/markers.yaml': markersOf([
    mapOf({
      concept: 'std/module',
      glob: [
        `${writeVariable('parameter.std/suffix-word')}/**/*.py`,
      ],
      id: 'module.lib',
      neg: [
        'src/a.py',
      ],
      pos: [
        'Error/a.py',
      ],
    }),
  ]),
  'core/vocabulary.yaml': vocabularyOf({}),
  'core/_code/markers.yaml': markersOf(),
  'core/_code/vocabulary.yaml': vocabularyOf({}),
  'core/_code/rules/keep-tiny.md': ruleOf({
    concept: 'std/function',
    level: 'must',
    statement: 'Every **function** is tiny.',
  }),
  'core/_code/rules/keep-plain.md': ruleOf({
    concept: 'std/code',
    level: 'should',
    statement: 'Every **code** is plain.',
  }),
};

const fakeLibrary = createFakeBooks(
  {
    broken: {
      'core/vocabulary.yaml': {
        unreadable: YamlRefusal.Unparsable,
      },
    },
    corp: corpFiles,
    std: stdFiles,
  },
  {
    bad: {
      unreadable: YamlRefusal.Unparsable,
    },
    bare: {
      yaml: mapOf({
        books: [
          'corp',
        ],
        chapters: [],
        data: [],
        overrides: [],
      }),
    },
    listed: {
      yaml: mapOf({
        books: [
          'std',
          'corp',
        ],
        chapters: [],
        data: [],
        overrides: [],
      }),
    },
    python: {
      yaml: mapOf({
        books: [
          'corp',
          'std/_code',
          'std/_style',
        ],
        chapters: [
          'python',
        ],
        data: [],
        overrides: [],
      }),
    },
  },
);

// Why: the book every form of marker lies in, and a python unit that leaves `vendor/` out as data.
const markLibrary = createFakeBooks(
  {
    mark: markFiles,
  },
  {
    python: {
      yaml: mapOf({
        books: [
          'mark/_code',
        ],
        chapters: [
          'python',
        ],
        data: [
          'vendor/**',
        ],
        overrides: [],
      }),
    },
  },
);

const bookIn = (fake: FakeBooks, name: string): BookFiles => {
  const book = fake.books.get(name);

  if (book === undefined) {
    throw new RangeError(`The fake books hold no book ${name}`);
  }

  return book;
};

const bookOf = (name: string): BookFiles => bookIn(fakeLibrary, name);

const declarationOf = (
  name: string,
): {
  readonly name: string;
  readonly text: string;
} => ({
  name,
  text: writeYamlText(DECLARATIONS, name),
});

export { bookIn, bookOf, createFakeBooks, declarationOf, fakeLibrary, markLibrary };
