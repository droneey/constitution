import type { BookFiles } from '../../../domain/book/value-objects';
import type { BookFilesOf } from '../../../domain/book/value-objects/__tests__/read-book.fixtures';
import {
  buildYamlFile,
  listBookReads,
  writeBookFiles,
  writeYamlText,
} from '../../../domain/book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapter,
  buildRule,
  buildVocabulary,
  noMarkers,
  stdFiles,
} from '../../../domain/book/value-objects/__tests__/std-book.fixtures';
import { buildDecodedDeclaration } from '../../../domain/declaration/value-objects/__tests__/declaration.fixtures';
import type { YamlRead } from '../../../domain/document/value-objects';
import { YamlRefusal } from '../../../domain/document/value-objects';
import { buildYamlRefused } from '../../../domain/document/value-objects/__tests__/yaml-value.fixtures';
import { markFiles } from '../../../domain/marker/services/__tests__/unit-marking.fixtures';
import { requireDefined } from '../../../domain/shared/utils';
import { createYamlReaderFake } from '../../contracts/__tests__/yaml-reader.fake';
import type { ReadingDependencies } from '../queries/read-book';
import type { InputProblemCode, InputRefusal } from '../shared/parse-chapters';
import { InputStatus } from '../shared/parse-chapters';

interface FakeBooks {
  readonly books: ReadonlyMap<string, BookFiles>;
  readonly ports: ReadingDependencies;
}

const DECLARATIONS = 'declaration';

const createFakeBooks = (
  books: Readonly<Record<string, BookFilesOf>>,
  declarations: Readonly<Record<string, YamlRead>> = {},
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
        ...Object.entries(declarations).map(
          ([name, read]) =>
            [
              writeYamlText(DECLARATIONS, name),
              read,
            ] as const,
        ),
      ]),
    ),
  },
});

const corpFiles: BookFilesOf = {
  'book.yaml': buildYamlFile('{ id: corp, requires: [std, "std:code"] }'),
  'core/chapter.yaml': buildChapter('sets: { std/max-lines: { value: 80, in: [] } }'),
  'core/markers.yaml': buildYamlFile(`
    - id: module.lib
      concept: std/module
      glob: ["\${parameter.std/suffix-word}/**/*.py"]
      pos: [Error/a.py]
      neg: [src/a.py]
  `),
  'core/vocabulary.yaml': buildVocabulary(),
  'core/_code/markers.yaml': noMarkers,
  'core/_code/vocabulary.yaml': buildVocabulary(),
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
    bad: buildYamlRefused(YamlRefusal.Unparsable),
    bare: buildDecodedDeclaration('books: [corp]'),
    found: buildDecodedDeclaration(
      'books: ["./vendor/nope:code", ./node_modules/corp, "./node_modules/std:code", std]',
    ),
    hooked: buildDecodedDeclaration('hooks: { presets-written: bun run fix }'),
    listed: buildDecodedDeclaration('books: [std, corp]'),
    python: buildDecodedDeclaration(
      '{ books: [corp, "std:code", "std:style"], chapters: [python] }',
    ),
    'python-at': buildDecodedDeclaration(`
      books: [./node_modules/corp, "./node_modules/std:code", "./node_modules/std:style"]
      chapters: [python]
    `),
  },
);

const markLibrary = createFakeBooks(
  {
    mark: markFiles,
  },
  {
    python: buildDecodedDeclaration(
      '{ books: ["mark:code"], chapters: [python], exclude: [vendor/**] }',
    ),
    'python-at': buildDecodedDeclaration(
      '{ books: ["./node_modules/mark:code"], chapters: [python], exclude: [vendor/**] }',
    ),
  },
);

const buildBook = (name: string, fake: FakeBooks = fakeLibrary): BookFiles =>
  requireDefined(fake.books.get(name), 'the fake books hold no such book');

// Why: a unit names a book by the path it was found at, where a package manager installed it.
const buildBookAt = (name: string, fake?: FakeBooks): BookFiles => ({
  ...buildBook(name, fake),
  name: `./node_modules/${name}`,
});

interface DeclarationText {
  readonly name: string;
  readonly text: string;
}

const buildDeclaration = (name: string): DeclarationText => ({
  name,
  text: writeYamlText(DECLARATIONS, name),
});

const unreadableDeclaration: DeclarationText = {
  name: 'constitution.yaml',
  text: 'books: [mark:code',
};

const buildRefusal = (path: string, problem: InputProblemCode): InputRefusal => ({
  problems: [
    {
      path,
      problem,
    },
  ],
  status: InputStatus.Refused,
});

export {
  buildBook,
  buildBookAt,
  buildDeclaration,
  buildRefusal,
  createFakeBooks,
  fakeLibrary,
  markLibrary,
  unreadableDeclaration,
};
