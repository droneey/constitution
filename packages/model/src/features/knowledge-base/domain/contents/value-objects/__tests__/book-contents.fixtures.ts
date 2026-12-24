import type { ReadBook } from '../../../book/value-objects';
import type { FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildConcept,
  buildReadBook,
  buildRuleFile,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildVocabulary } from '../../../book/value-objects/__tests__/std-book.fixtures';
import {
  readYaml,
  readYamlMap,
} from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { MarkerRecord } from '../../../marker/value-objects';
import { mapById, requireDefined } from '../../../shared/utils';
import type { BookLiterals } from '../book-literals.value-object';

const buildRule = (front: string, statement: string): FileOf =>
  buildRuleFile({
    front: Object.fromEntries(readYamlMap(front)),
    statement,
  });

const noMarkers = buildYamlFile('[]');

const emptyVocabulary = buildVocabulary({});

const contentsBook: ReadBook = buildReadBook('std', {
  'book.yaml': buildYamlFile('{ id: std, requires: [] }'),
  'core/_code/markers.yaml': noMarkers,
  'core/_code/rules/keep-it.md': buildRule(
    '{ level: must, fact-type: code-calls-code, about: { role: caller, concept: code }, with: [react], tightens: ~ }',
    `Every **code** keeps \`\${parameter.width}\` spaces.`,
  ),
  'core/_code/rules/name-it.md': buildRule(
    '{ level: should, fact-type: code-calls-code, about: { role: callee, concept: module }, with: [], tightens: keep-it }',
    'Every **module** is named.',
  ),
  'core/_code/rules/say-it.md': buildRule(
    '{ level: ~, fact-type: ~, about: ~, with: [], tightens: ~ }',
    'Say it.',
  ),
  'core/_code/vocabulary.yaml': emptyVocabulary,
  'core/chapter.yaml': buildYamlFile(`
    requires: []
    sets:
      ext: { value: js, in: [] }
      shape: { value: { a: 1 }, in: [] }
  `),
  'core/markers.yaml': buildYamlFile(`
    - { id: module.folder, concept: module, glob: ["src/\${parameter.folder}/*/"], with: [react, ghost] }
    - { id: feature.folder, concept: feature, glob: [src/features/*/] }
    - { id: layer.words, concept: layer, glob: ["\${marker.feature}", "**/*.\${parameter.words}"] }
    - { id: code.regex, concept: code, host: module, regex: '\\.\${parameter.ext}$' }
    - { id: code.tree, concept: code, tree-sitter: { grammars: [typescript], query: "(call \${parameter.width})" } }
    - { id: code.event, concept: code, event: "save-\${parameter.ext}" }
    - { id: artefact.none, concept: artefact }
  `),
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
        id: 'feature',
        kindOf: 'artefact',
      }),
      buildConcept({
        id: 'module',
        kindOf: 'code',
        partOf: [
          'feature',
        ],
      }),
      buildConcept({
        id: 'layer',
        kindOf: 'artefact',
      }),
    ],
    'fact-types': readYaml(`
      - id: code-calls-code
        reading: <caller> calls <callee>
        roles: [{ id: caller, concept: code }, { id: callee, concept: code }]
        with: [react]
    `),
    parameters: readYaml(`
      - { id: ext, type: text, default: ts, tighten: ~ }
      - { id: width, type: number, default: 2, tighten: ~ }
      - { id: words, type: list, default: [a, b], tighten: ~ }
      - { id: folder, type: text, default: lib, tighten: ~ }
      - { id: pad, type: list, default: [" tab ", "  ", tab, 3], tighten: ~ }
    `),
  }),
  'implementations/@react/@next/chapter.yaml': buildYamlFile('{ requires: [], sets: {} }'),
  'implementations/@react/@next/markers.yaml': noMarkers,
  'implementations/@react/@next/vocabulary.yaml': emptyVocabulary,
  'implementations/@react/chapter.yaml': buildYamlFile(`
    requires: [next]
    sets:
      ext: { value: tsx, in: [code] }
      folder: { value: app, in: [] }
  `),
  'implementations/@react/markers.yaml': noMarkers,
  'implementations/@react/vocabulary.yaml': emptyVocabulary,
});

const contentsLiterals: BookLiterals = {
  chapters: mapById(contentsBook.chapters),
  markers: contentsBook.markers,
  parameters: mapById(contentsBook.parameters),
  rules: contentsBook.rules,
};

const buildMarker = (id: string): MarkerRecord =>
  requireDefined(
    contentsBook.markers.find((marker) => marker.id === id),
    'a fixture marker is in the contents book',
  );

export { buildMarker, contentsBook, contentsLiterals };
