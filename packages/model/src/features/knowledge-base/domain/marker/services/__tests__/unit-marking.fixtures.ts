import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildConcept,
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { DeclarationFields } from '../../../book/value-objects/__tests__/std-book.fixtures';
import {
  buildChapter,
  buildDeclaration,
  buildMarkers,
  buildRule,
  buildVocabulary,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { DeclarationRecord } from '../../../declaration/value-objects';
import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { requireDefined } from '../../../shared/utils';
import { buildRequirement } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { MarkerRecord } from '../../value-objects';
import type { ProjectFile } from '../unit-marking.service';
import { UnitMarking } from '../unit-marking.service';

const markFiles: BookFilesOf = {
  'book.yaml': buildYamlFile('{ id: mark, requires: [] }'),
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
    parameters: readYaml('- { id: width, type: number, default: 8, tighten: lower }'),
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
    statement: `Every **code** is kept under \`\${parameter.width}/\` by \`\${parameter.width}\`. Exempt: **manifest**.`,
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
  'languages/@python/chapter.yaml': buildYamlFile(
    '{ requires: [], sets: { width: { value: 4, in: [code] } } }',
  ),
  'languages/@python/markers.yaml': buildYamlFile(`
    - { id: code.py, concept: code, glob: ["**/*.py"] }
    - { id: manifest.py, concept: manifest, glob: ["**/pyproject.toml"] }
    - { id: orphan.txt, glob: ["**/*.txt"] }
  `),
  'languages/@python/vocabulary.yaml': buildVocabulary({}),
  'languages/@python/_code/markers.yaml': buildYamlFile(`
    - { id: dependency.py, concept: dependency, host: manifest, regex: ^dep }
    - { id: code.header, concept: code, host: code, tree-sitter: { grammars: [python], query: (comment) } }
  `),
  'languages/@python/_code/vocabulary.yaml': buildVocabulary({}),
  'languages/@js/chapter.yaml': buildChapter({}),
  'languages/@js/markers.yaml': buildYamlFile(
    '- { id: code.js, concept: code, glob: ["**/*.js"] }',
  ),
  'languages/@js/vocabulary.yaml': buildVocabulary({}),
  'implementations/@tool/chapter.yaml': buildChapter({}, [
    'python',
  ]),
  'implementations/@tool/markers.yaml': buildYamlFile(
    '- { id: stop.tool, concept: stop, event: Stop }',
  ),
  'implementations/@tool/vocabulary.yaml': buildVocabulary({}),
  'implementations/@tool/_code/markers.yaml': buildYamlFile(
    '- { id: dependency.tool, concept: dependency, host: ~, regex: tool }',
  ),
  'implementations/@tool/_code/vocabulary.yaml': buildVocabulary({}),
};

const markBook: ReadBook = buildReadBook('mark', markFiles);

const buildUnit = (fields: DeclarationFields): DeclarationRecord =>
  buildDeclaration({
    books: [
      buildRequirement('mark:code'),
    ],
    ...fields,
  });

const pythonUnit = buildUnit({
  chapters: [
    'python',
  ],
  exclude: [
    'vendor/**',
  ],
});

const toolUnit = buildUnit({
  chapters: [
    'python',
    'tool',
  ],
});

const globsUnit = buildUnit({
  chapters: [
    'python',
    'js',
    'zed',
  ],
});

const readMarking = (record: DeclarationRecord): UnitMarking =>
  UnitMarking.read(record, [
    markBook,
  ]);

const findMarker = (unit: UnitMarking, id: string): MarkerRecord =>
  requireDefined(
    unit.markers.find((marker) => marker.id === id),
    'a fixture marker is in the book',
  );

const buildFiles = (texts: Readonly<Record<string, string | undefined>>): readonly ProjectFile[] =>
  Object.entries(texts).map(([path, text]) => ({
    path,
    text,
  }));

export {
  buildFiles,
  findMarker,
  globsUnit,
  markBook,
  markFiles,
  pythonUnit,
  readMarking,
  toolUnit,
};
