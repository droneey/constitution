import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  conceptOf,
  mapOf,
  readBookOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { DeclarationFields } from '../../../book/value-objects/__tests__/std-book.fixtures';
import {
  chapterOf,
  declarationOf,
  markersOf,
  parameterOf,
  ruleOf,
  setOf,
  vocabularyOf,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { DeclarationRecord } from '../../../declaration/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { requireDefined } from '../../../shared/utils';
import { Requirement } from '../../../shelf/value-objects';
import { UnitMarking } from '../unit-marking.service';

const width = writeVariable('parameter.width');

const globOf = (id: string, concept: string, glob: string): ReturnType<typeof mapOf> =>
  mapOf({
    concept,
    glob: [
      glob,
    ],
    id,
  });

// Why: one book holds every form a unit marks by: python's globs at its chapter level, its content markers in a
// slice, a marker that names no concept, a tool that requires python with an event and a content marker read on
// every file, and a language beside.
const markFiles: BookFilesOf = {
  'book.yaml': {
    yaml: mapOf({
      id: 'mark',
      requires: [],
    }),
  },
  'core/chapter.yaml': chapterOf({}),
  'core/markers.yaml': markersOf(),
  'core/vocabulary.yaml': vocabularyOf({
    concepts: [
      conceptOf({
        id: 'artefact',
      }),
      conceptOf({
        id: 'code',
        kindOf: 'artefact',
      }),
      conceptOf({
        id: 'manifest',
        kindOf: 'artefact',
      }),
      conceptOf({
        id: 'dependency',
        kindOf: 'artefact',
        partOf: [
          'manifest',
        ],
      }),
      conceptOf({
        id: 'stop',
      }),
    ],
    parameters: [
      parameterOf({
        fallback: 8,
        id: 'width',
        tighten: 'lower',
        type: 'number',
      }),
    ],
  }),
  'core/_code/markers.yaml': markersOf(),
  'core/_code/vocabulary.yaml': vocabularyOf({}),
  'core/_code/rules/artefact-owned.md': ruleOf({
    concept: 'artefact',
    level: 'should',
    statement: 'Every **artefact** has an owner.',
  }),
  'core/_code/rules/code-kept.md': ruleOf({
    concept: 'code',
    level: 'must',
    statement: `Every **code** is kept under \`${width}/\` by ${width}. Exempt: **manifest**.`,
  }),
  'core/_code/rules/dependency-pinned.md': ruleOf({
    concept: 'dependency',
    level: 'should',
    statement: 'Every **dependency** is pinned.',
  }),
  'core/_code/rules/stop-checked.md': ruleOf({
    concept: 'stop',
    level: 'must',
    statement: 'Every **stop** is checked.',
  }),
  'languages/@python/chapter.yaml': chapterOf({
    width: setOf(4, [
      'code',
    ]),
  }),
  'languages/@python/markers.yaml': markersOf([
    globOf('code.py', 'code', '**/*.py'),
    globOf('manifest.py', 'manifest', '**/pyproject.toml'),
    mapOf({
      glob: [
        '**/*.txt',
      ],
      id: 'orphan.txt',
    }),
  ]),
  'languages/@python/vocabulary.yaml': vocabularyOf({}),
  'languages/@python/_code/markers.yaml': markersOf([
    mapOf({
      concept: 'dependency',
      host: 'manifest',
      id: 'dependency.py',
      regex: '^dep',
    }),
    mapOf({
      concept: 'code',
      host: 'code',
      id: 'code.header',
      'tree-sitter': mapOf({
        grammars: [
          'python',
        ],
        query: '(comment)',
      }),
    }),
  ]),
  'languages/@python/_code/vocabulary.yaml': vocabularyOf({}),
  'languages/@js/chapter.yaml': chapterOf({}),
  'languages/@js/markers.yaml': markersOf([
    globOf('code.js', 'code', '**/*.js'),
  ]),
  'languages/@js/vocabulary.yaml': vocabularyOf({}),
  'implementations/@tool/chapter.yaml': chapterOf({}, [
    'python',
  ]),
  'implementations/@tool/markers.yaml': markersOf([
    mapOf({
      concept: 'stop',
      event: 'Stop',
      id: 'stop.tool',
    }),
  ]),
  'implementations/@tool/vocabulary.yaml': vocabularyOf({}),
  'implementations/@tool/_code/markers.yaml': markersOf([
    mapOf({
      concept: 'dependency',
      host: undefined,
      id: 'dependency.tool',
      regex: 'tool',
    }),
  ]),
  'implementations/@tool/_code/vocabulary.yaml': vocabularyOf({}),
};

const markBook: ReadBook = readBookOf('mark', markFiles);

const unitOf = (books: readonly string[], fields: DeclarationFields): DeclarationRecord =>
  declarationOf({
    books: books.map((book) => requireDefined(Requirement.read(book), 'a fixture book is written')),
    ...fields,
  });

const pythonUnit = unitOf(
  [
    'mark/_code',
  ],
  {
    chapters: [
      'python',
    ],
    data: [
      'vendor/**',
    ],
  },
);

const toolUnit = unitOf(
  [
    'mark/_code',
  ],
  {
    chapters: [
      'python',
      'tool',
    ],
  },
);

// Why: python and js mark by globs, and zed, a chapter no book writes, by none.
const globsUnit = unitOf(
  [
    'mark/_code',
  ],
  {
    chapters: [
      'python',
      'js',
      'zed',
    ],
  },
);

const readMarking = (record: DeclarationRecord): UnitMarking =>
  UnitMarking.read(record, [
    markBook,
  ]);

export { globsUnit, markBook, markFiles, pythonUnit, readMarking, toolUnit };
