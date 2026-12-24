import type { ReadBook } from '../../../book/value-objects';
import type { FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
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

const buildRule = (about: string): FileOf =>
  buildRuleFile({
    front: `{ about: { concept: ${about}, role: caller }, fact-type: calls, level: must, tightens: ~, with: [] }`,
    statement: `Every **${about}** is kept.`,
  });

const useBook: ReadBook = buildReadBook('std', {
  'book.yaml': buildYamlFile('{ id: std, requires: [] }'),
  'core/_code/markers.yaml': buildYamlFile(
    '- { id: code.tree, concept: code, tree-sitter: { grammars: [typescript], query: (call) } }',
  ),
  'core/_code/rules/keep-it.md': buildRule('code'),
  'core/_code/vocabulary.yaml': buildVocabulary('concepts: [{ id: module, kind-of: code }]'),
  'core/_test/markers.yaml': noMarkers,
  'core/_test/rules/test-it.md': buildRule('code'),
  'core/_test/vocabulary.yaml': buildVocabulary(),
  'core/chapter.yaml': buildChapter(),
  'core/markers.yaml': buildYamlFile(`
    - { id: code.regex, concept: code, regex: ts$ }
    - { id: unused.folder, concept: unused, glob: [x/] }
  `),
  'core/vocabulary.yaml': buildVocabulary(`
    concepts: [{ id: code }, { id: unused }]
    fact-types:
      - { id: calls, reading: <caller> calls, roles: [{ id: caller, concept: code }], with: [] }
    parameters:
      - { id: width, type: text, default: x, tighten: ~ }
      - { id: ext, type: text, default: x, tighten: ~ }
      - { id: spare, type: text, default: x, tighten: ~ }
  `),
  'implementations/@react/_web/markers.yaml': noMarkers,
  'implementations/@react/_web/rules/name-it.md': buildRule('hook'),
  'implementations/@react/_web/vocabulary.yaml': buildVocabulary(),
  'implementations/@react/chapter.yaml': buildChapter(
    'sets: { ext: { value: tsx, in: [hook, code, module, ghost] } }',
  ),
  'implementations/@react/markers.yaml': buildYamlFile(
    '- { id: hook.folder, concept: hook, glob: [src/hooks/*/] }',
  ),
  'implementations/@react/vocabulary.yaml': buildVocabulary('concepts: [{ id: hook }]'),
});

export { useBook };
