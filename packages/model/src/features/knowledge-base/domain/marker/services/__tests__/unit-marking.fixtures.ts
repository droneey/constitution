import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildConcept,
  buildMap,
  buildReadBook,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { DeclarationFields } from '../../../book/value-objects/__tests__/std-book.fixtures';
import {
  buildChapter,
  buildDeclaration,
  buildMarkers,
  buildParameter,
  buildRule,
  buildSet,
  buildVocabulary,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { DeclarationRecord } from '../../../declaration/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { requireDefined } from '../../../shared/utils';
import { Requirement } from '../../../shelf/value-objects';
import { UnitMarking } from '../unit-marking.service';

const width = writeVariable('parameter.width');

const buildGlob = (id: string, concept: string, glob: string): ReturnType<typeof buildMap> =>
  buildMap({
    concept,
    glob: [
      glob,
    ],
    id,
  });

const markFiles: BookFilesOf = {
  'book.yaml': {
    yaml: buildMap({
      id: 'mark',
      requires: [],
    }),
  },
  'core/chapter.yaml': buildChapter({}),
  'core/markers.yaml': buildMarkers(),
  'core/vocabulary.yaml': buildVocabulary({
    concepts: [
      buildConcept({
        id: 'artefact',
      }),
      buildConcept({
        id: 'code',
        kindOf: 'artefact',
      }),
      buildConcept({
        id: 'manifest',
        kindOf: 'artefact',
      }),
      buildConcept({
        id: 'dependency',
        kindOf: 'artefact',
        partOf: [
          'manifest',
        ],
      }),
      buildConcept({
        id: 'stop',
      }),
    ],
    parameters: [
      buildParameter({
        fallback: 8,
        id: 'width',
        tighten: 'lower',
        type: 'number',
      }),
    ],
  }),
  'core/_code/markers.yaml': buildMarkers(),
  'core/_code/vocabulary.yaml': buildVocabulary({}),
  'core/_code/rules/artefact-owned.md': buildRule({
    concept: 'artefact',
    level: 'should',
    statement: 'Every **artefact** has an owner.',
  }),
  'core/_code/rules/code-kept.md': buildRule({
    concept: 'code',
    level: 'must',
    statement: `Every **code** is kept under \`${width}/\` by \`${width}\`. Exempt: **manifest**.`,
  }),
  'core/_code/rules/dependency-pinned.md': buildRule({
    concept: 'dependency',
    level: 'should',
    statement: 'Every **dependency** is pinned.',
  }),
  'core/_code/rules/stop-checked.md': buildRule({
    concept: 'stop',
    level: 'must',
    statement: 'Every **stop** is checked.',
  }),
  'languages/@python/chapter.yaml': buildChapter({
    width: buildSet(4, [
      'code',
    ]),
  }),
  'languages/@python/markers.yaml': buildMarkers([
    buildGlob('code.py', 'code', '**/*.py'),
    buildGlob('manifest.py', 'manifest', '**/pyproject.toml'),
    buildMap({
      glob: [
        '**/*.txt',
      ],
      id: 'orphan.txt',
    }),
  ]),
  'languages/@python/vocabulary.yaml': buildVocabulary({}),
  'languages/@python/_code/markers.yaml': buildMarkers([
    buildMap({
      concept: 'dependency',
      host: 'manifest',
      id: 'dependency.py',
      regex: '^dep',
    }),
    buildMap({
      concept: 'code',
      host: 'code',
      id: 'code.header',
      'tree-sitter': buildMap({
        grammars: [
          'python',
        ],
        query: '(comment)',
      }),
    }),
  ]),
  'languages/@python/_code/vocabulary.yaml': buildVocabulary({}),
  'languages/@js/chapter.yaml': buildChapter({}),
  'languages/@js/markers.yaml': buildMarkers([
    buildGlob('code.js', 'code', '**/*.js'),
  ]),
  'languages/@js/vocabulary.yaml': buildVocabulary({}),
  'implementations/@tool/chapter.yaml': buildChapter({}, [
    'python',
  ]),
  'implementations/@tool/markers.yaml': buildMarkers([
    buildMap({
      concept: 'stop',
      event: 'Stop',
      id: 'stop.tool',
    }),
  ]),
  'implementations/@tool/vocabulary.yaml': buildVocabulary({}),
  'implementations/@tool/_code/markers.yaml': buildMarkers([
    buildMap({
      concept: 'dependency',
      host: undefined,
      id: 'dependency.tool',
      regex: 'tool',
    }),
  ]),
  'implementations/@tool/_code/vocabulary.yaml': buildVocabulary({}),
};

const markBook: ReadBook = buildReadBook('mark', markFiles);

const buildUnit = (books: readonly string[], fields: DeclarationFields): DeclarationRecord =>
  buildDeclaration({
    books: books.map((book) => requireDefined(Requirement.read(book), 'a fixture book is written')),
    ...fields,
  });

const pythonUnit = buildUnit(
  [
    'mark:code',
  ],
  {
    chapters: [
      'python',
    ],
    exclude: [
      'vendor/**',
    ],
  },
);

const toolUnit = buildUnit(
  [
    'mark:code',
  ],
  {
    chapters: [
      'python',
      'tool',
    ],
  },
);

const globsUnit = buildUnit(
  [
    'mark:code',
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

const findApplying = (unit: UnitMarking, id: string): UnitMarking['applying'][number] =>
  requireDefined(
    unit.applying.find((marker) => marker.id === id),
    'a fixture marker is in the book',
  );

export { findApplying, globsUnit, markBook, markFiles, pythonUnit, readMarking, toolUnit };
