import type { BookFiles } from '../../../domain/book/value-objects';
import type {
  BookFilesOf,
  FileOf,
} from '../../../domain/book/value-objects/__tests__/read-book.fixtures';
import {
  buildMap,
  listBookReads,
  listFileReads,
  writeBookFiles,
  writeYamlText,
} from '../../../domain/book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapter,
  buildMarkers,
  buildRule,
  buildSet,
  buildVocabulary,
  stdFiles,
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
    yaml: buildMap({
      id: 'corp',
      requires: [
        'std',
        'std:code',
      ],
    }),
  },
  'core/chapter.yaml': buildChapter({
    'std/max-lines': buildSet(80),
  }),
  'core/markers.yaml': buildMarkers([
    buildMap({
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
  'core/vocabulary.yaml': buildVocabulary({}),
  'core/_code/markers.yaml': buildMarkers(),
  'core/_code/vocabulary.yaml': buildVocabulary({}),
  'core/_code/rules/keep-tiny.md': buildRule({
    concept: 'std/function',
    level: 'must',
    statement: 'Every **function** is tiny.',
  }),
  'core/_code/rules/keep-plain.md': buildRule({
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
      yaml: buildMap({
        books: [
          'corp',
        ],
        chapters: [],
        exclude: [],
        overrides: [],
      }),
    },
    hooked: {
      yaml: buildMap({
        books: [],
        chapters: [],
        exclude: [],
        hooks: buildMap({
          'presets-written': 'bun run fix',
        }),
        overrides: [],
      }),
    },
    found: {
      yaml: buildMap({
        books: [
          './vendor/nope:code',
          './node_modules/corp',
          './node_modules/std:code',
          'std',
        ],
        chapters: [],
        exclude: [],
        overrides: [],
      }),
    },
    listed: {
      yaml: buildMap({
        books: [
          'std',
          'corp',
        ],
        chapters: [],
        exclude: [],
        overrides: [],
      }),
    },
    'python-at': {
      yaml: buildMap({
        books: [
          './node_modules/corp',
          './node_modules/std:code',
          './node_modules/std:style',
        ],
        chapters: [
          'python',
        ],
        exclude: [],
        overrides: [],
      }),
    },
    python: {
      yaml: buildMap({
        books: [
          'corp',
          'std:code',
          'std:style',
        ],
        chapters: [
          'python',
        ],
        exclude: [],
        overrides: [],
      }),
    },
  },
);

const markLibrary = createFakeBooks(
  {
    mark: markFiles,
  },
  {
    'python-at': {
      yaml: buildMap({
        books: [
          './node_modules/mark:code',
        ],
        chapters: [
          'python',
        ],
        exclude: [
          'vendor/**',
        ],
        overrides: [],
      }),
    },
    python: {
      yaml: buildMap({
        books: [
          'mark:code',
        ],
        chapters: [
          'python',
        ],
        exclude: [
          'vendor/**',
        ],
        overrides: [],
      }),
    },
  },
);

const requireBook = (fake: FakeBooks, name: string): BookFiles => {
  const book = fake.books.get(name);

  if (book === undefined) {
    throw new RangeError(`The fake books hold no book ${name}`);
  }

  return book;
};

const buildBook = (name: string): BookFiles => requireBook(fakeLibrary, name);

const buildBookAt = (name: string, path: string, fake: FakeBooks = fakeLibrary): BookFiles => ({
  ...requireBook(fake, name),
  name: path,
});

const buildDeclaration = (
  name: string,
): {
  readonly name: string;
  readonly text: string;
} => ({
  name,
  text: writeYamlText(DECLARATIONS, name),
});

export {
  buildBook,
  buildBookAt,
  buildDeclaration,
  createFakeBooks,
  fakeLibrary,
  markLibrary,
  requireBook,
};
