import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapter,
  buildRule,
  buildVocabulary,
  noMarkers,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { DeclarationRecord } from '../../../declaration/value-objects';
import { buildDeclarationRecord } from '../../../declaration/value-objects/__tests__/declaration.fixtures';
import { requireDefined } from '../../../shared/utils';
import type { MarkerRecord } from '../../value-objects';
import type { ProjectFile } from '../unit-marking.service';
import { UnitMarking } from '../unit-marking.service';

const markFiles: BookFilesOf = {
  'book.yaml': buildYamlFile('{ id: mark, requires: [] }'),
  'core/chapter.yaml': buildChapter(),
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': buildVocabulary(`
    concepts:
      - { id: artefact }
      - { id: code, kind-of: artefact }
      - { id: manifest, kind-of: artefact }
      - { id: dependency, kind-of: artefact, part-of: [manifest] }
      - { id: stop }
    parameters: [{ id: width, type: number, default: 8, tighten: lower }]
  `),
  'core/_code/markers.yaml': noMarkers,
  'core/_code/vocabulary.yaml': buildVocabulary(),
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
  'languages/@python/vocabulary.yaml': buildVocabulary(),
  'languages/@python/_code/markers.yaml': buildYamlFile(`
    - { id: dependency.py, concept: dependency, host: manifest, regex: ^dep }
    - { id: code.header, concept: code, host: code, tree-sitter: { grammars: [python], query: (comment) }, neg: [c = 1] }
  `),
  'languages/@python/_code/vocabulary.yaml': buildVocabulary(),
  'languages/@js/chapter.yaml': buildChapter(),
  'languages/@js/markers.yaml': buildYamlFile(
    '- { id: code.js, concept: code, glob: ["**/*.js"] }',
  ),
  'languages/@js/vocabulary.yaml': buildVocabulary(),
  'implementations/@tool/chapter.yaml': buildChapter('requires: [python]'),
  'implementations/@tool/markers.yaml': buildYamlFile(
    '- { id: stop.tool, concept: stop, event: Stop }',
  ),
  'implementations/@tool/vocabulary.yaml': buildVocabulary(),
  'implementations/@tool/_code/markers.yaml': buildYamlFile(
    '- { id: dependency.tool, concept: dependency, host: ~, regex: tool }',
  ),
  'implementations/@tool/_code/vocabulary.yaml': buildVocabulary(),
};

const markBook: ReadBook = buildReadBook('mark', markFiles);

const pythonUnit = buildDeclarationRecord(
  '{ books: ["mark:code"], chapters: [python], exclude: [vendor/**] }',
);

const toolUnit = buildDeclarationRecord('{ books: ["mark:code"], chapters: [python, tool] }');

const globsUnit = buildDeclarationRecord('{ books: ["mark:code"], chapters: [python, js, zed] }');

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
