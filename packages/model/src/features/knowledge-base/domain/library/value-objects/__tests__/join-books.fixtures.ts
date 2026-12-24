import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildReadBook,
  buildRuleFile,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapter,
  buildVocabulary,
  noMarkers,
} from '../../../book/value-objects/__tests__/std-book.fixtures';

const buildLevelFiles = (folder: string, chapter = '{}'): BookFilesOf => ({
  [`${folder}/chapter.yaml`]: buildChapter(chapter),
  [`${folder}/markers.yaml`]: noMarkers,
  [`${folder}/vocabulary.yaml`]: buildVocabulary(),
});

const baseBook: ReadBook = buildReadBook('base', {
  'book.yaml': buildYamlFile('{ id: base, requires: [extra, gone] }'),
  ...buildLevelFiles('core', 'sets: { width: { value: 3, in: [code] } }'),
  ...buildLevelFiles('languages/@python'),
  ...buildLevelFiles('platforms/@react', 'requires: [python]'),
  'core/_code/markers.yaml': buildYamlFile(`
    - { id: code.glob, concept: code, glob: ["src/\${parameter.width}/", "\${marker.module}"] }
    - { id: code.regex, concept: code, host: module, regex: "x{\${parameter.width}}" }
    - id: code.tree
      concept: code
      tree-sitter: { grammars: [typescript], query: "(call \${parameter.std/width})" }
    - { id: code.event, concept: code, event: "save-\${parameter.width}" }
    - { id: code.none, concept: code }
  `),
  'core/_code/rules/keep-it.md': buildRuleFile({
    front:
      '{ about: { concept: code, role: caller }, fact-type: code-calls-code, level: must, tightens: ~, with: [] }',
    statement: `Every **code** keeps \`\${parameter.width}\` spaces.`,
  }),
  'core/_code/rules/say-it.md': buildRuleFile({
    front: '{ about: ~, fact-type: ~, level: should, tightens: keep-it, with: [] }',
    statement: 'Say it.',
  }),
  'core/_code/vocabulary.yaml': buildVocabulary(`
    concepts: [{ id: code }, { id: module, kind-of: code, part-of: [code] }]
    fact-types:
      - id: code-calls-code
        reading: <caller> calls <callee>
        roles: [{ id: caller, concept: code }, { id: callee, concept: code }]
        with: []
    parameters: [{ id: width, type: number, default: 2, tighten: ~ }]
  `),
});

const extraBook: ReadBook = buildReadBook('extra', {
  'book.yaml': buildYamlFile('{ id: extra, requires: [] }'),
  ...buildLevelFiles('core'),
  ...buildLevelFiles('capabilities/@python'),
});

const ownBook: ReadBook = buildReadBook('std', {
  'book.yaml': buildYamlFile(
    '{ id: std, requires: [base, "base:code", base, "base:nope", ghost, std, ghost] }',
  ),
  ...buildLevelFiles('core', 'sets: { width: { value: 4, in: [] } }'),
  ...buildLevelFiles('implementations/@react'),
});

const looseBook: ReadBook = buildReadBook('loose', buildLevelFiles('core'));

const kitBook: ReadBook = buildReadBook('kit', {
  'book.yaml': buildYamlFile('{ id: kit, requires: [] }'),
  ...buildLevelFiles('core'),
  ...buildLevelFiles('capabilities/@web'),
  ...buildLevelFiles('implementations/@react'),
  ...buildLevelFiles('implementations/@react/@next'),
  ...buildLevelFiles('languages/@go'),
});

const appBook: ReadBook = buildReadBook('app', {
  'book.yaml': buildYamlFile('{ id: app, requires: [kit] }'),
  ...buildLevelFiles('core'),
  ...buildLevelFiles('implementations/@next'),
});

export { appBook, baseBook, extraBook, kitBook, looseBook, ownBook };
