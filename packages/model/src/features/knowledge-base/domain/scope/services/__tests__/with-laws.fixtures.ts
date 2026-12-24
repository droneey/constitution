import type { FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildReadBook,
  buildRuleFile,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildVocabulary } from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { ConceptRecord } from '../../../concept/value-objects';
import { BookValues } from '../../../contents/value-objects';
import {
  readYaml,
  readYamlMap,
} from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { FactTypeRecord } from '../../../fact-type/value-objects';
import type { RuleRecord } from '../../../rule/value-objects';
import { mapById, requireDefined } from '../../../shared/utils';
import { BookWords, ChapterWords } from '../../../vocabulary/value-objects';

interface RuleTexts {
  readonly examples: string;
  readonly statement: string;
  readonly why: string;
}

const buildRule = (front: string, texts: RuleTexts): FileOf =>
  buildRuleFile({
    front: Object.fromEntries(readYamlMap(front)),
    ...texts,
  });

const noRequires = buildYamlFile('{ requires: [], sets: {} }');

const noMarkers = buildYamlFile('[]');

const emptyVocabulary = buildVocabulary({});

const scopeBook = buildReadBook('std', {
  'book.yaml': buildYamlFile('{ id: std, requires: [] }'),
  'core/chapter.yaml': noRequires,
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': buildVocabulary({
    concepts: readYaml(`
      - { id: code, preferred: code, definition: A **code** is a text. }
      - id: hook
        preferred: hook
        kind-of: code
        part-of: [component, ghost]
        with: [vue, python]
        definition: A **hook** is part of a **component**, as in Vue and in python.
      - id: widget
        preferred: widget
        kind-of: component
        part-of: [hook]
        definition: A **widget** is a **component**.
    `),
    'fact-types': readYaml(
      '- { id: calls, reading: <caller> calls, roles: [{ id: caller, concept: code }], with: [] }',
    ),
  }),
  'core/_code/markers.yaml': noMarkers,
  'core/_code/vocabulary.yaml': emptyVocabulary,
  'core/_code/rules/keep-it.md': buildRule(
    '{ fact-type: calls, about: { role: subject, concept: code }, with: [react, vue, python, ghost] }',
    {
      examples: 'react code',
      statement: 'Every **code** is kept the `react` way.',
      why: 'React says so.',
    },
  ),
  'core/_code/rules/name-it.md': buildRule(
    '{ fact-type: renders, about: { role: subject, concept: widget }, tightens: keep-it }',
    {
      examples: 'a widget',
      statement: 'Every **widget** is named as Python names it.',
      why: 'Names help.',
    },
  ),
  'core/_code/rules/say-it.md': buildRule('{ tightens: ghost-rule }', {
    examples: 'said',
    statement: 'Say it.',
    why: 'It is said.',
  }),
  'implementations/@react/chapter.yaml': buildYamlFile('{ requires: [javascript], sets: {} }'),
  'implementations/@react/markers.yaml': noMarkers,
  'implementations/@react/vocabulary.yaml': buildVocabulary({
    concepts: readYaml(
      '- { id: component, preferred: component, kind-of: script, definition: A **component** is **code** that renders. }',
    ),
    'fact-types': readYaml(
      '- { id: renders, reading: <component> renders, roles: [{ id: component, concept: component }], with: [vue] }',
    ),
  }),
  'implementations/@vue/chapter.yaml': noRequires,
  'implementations/@vue/markers.yaml': noMarkers,
  'implementations/@vue/vocabulary.yaml': emptyVocabulary,
  'languages/@javascript/chapter.yaml': noRequires,
  'languages/@javascript/markers.yaml': noMarkers,
  'languages/@javascript/vocabulary.yaml': buildVocabulary({
    concepts: readYaml(
      '- { id: script, preferred: script, kind-of: code, definition: A **script** is **code**. }',
    ),
  }),
  'languages/@python/chapter.yaml': noRequires,
  'languages/@python/markers.yaml': noMarkers,
  'languages/@python/vocabulary.yaml': emptyVocabulary,
});

const scopeWords = BookWords.create(scopeBook, BookValues.create(scopeBook));

const scopeChapters = ChapterWords.create(
  scopeBook.chapters.map((chapter) => chapter.id).filter((chapter) => chapter !== 'core'),
  {
    index: scopeWords.index,
    rules: scopeBook.rules,
  },
);

const scopeFactTypes: ReadonlyMap<string, FactTypeRecord> = mapById(scopeBook.factTypes);

const scopeRules: ReadonlyMap<string, RuleRecord> = mapById(scopeBook.rules);

const findRule = (id: string): RuleRecord =>
  requireDefined(scopeRules.get(id), 'the scope book holds no such rule');

const findConcept = (id: string): ConceptRecord =>
  requireDefined(scopeWords.concepts.get(id), 'the scope book holds no such concept');

const findFactType = (id: string): FactTypeRecord =>
  requireDefined(scopeFactTypes.get(id), 'the scope book holds no such fact type');

export {
  findConcept,
  findFactType,
  findRule,
  scopeBook,
  scopeChapters,
  scopeFactTypes,
  scopeRules,
  scopeWords,
};
