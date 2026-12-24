import { YamlValue } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { requireDefined } from '../../../shared/utils';
import type { ReadBook } from '../read-book.value-object';
import type { BookFilesOf, FileOf } from './read-book.fixtures';
import { buildReadBook, buildRuleFile, buildYamlFile } from './read-book.fixtures';

interface RuleOf {
  readonly concept: string;
  readonly level: string;
  readonly statement: string;
  readonly tightens?: string;
}

const buildConcept = (written: YamlValue): YamlValue => {
  const fields = requireDefined(YamlValue.readAsMap(written), 'a concept is written as a map');
  const id = String(fields.get('id'));

  return new Map([
    ...readYamlMap(
      `{ admitted: [], definition: 'A **${id}** is a thing.', id: ${id}, kind-of: ~, part-of: [], preferred: ${id}, with: [] }`,
    ),
    ...fields,
  ]);
};

// Why: a vocabulary is written as a book writes it, each field its records leave out valid.
const buildVocabulary = (text = '{}'): FileOf => {
  const written = readYamlMap(text);

  return {
    yaml: new Map<string, YamlValue>([
      ...readYamlMap('{ concepts: [], fact-types: [], parameters: [] }'),
      ...written,
      [
        'concepts',
        YamlValue.listItems(written.get('concepts')).map(buildConcept),
      ],
    ]),
  };
};

const buildChapter = (text = '{}'): FileOf => ({
  yaml: new Map([
    ...readYamlMap('{ requires: [], sets: {} }'),
    ...readYamlMap(text),
  ]),
});

const noMarkers = buildYamlFile('[]');

const buildRule = ({ concept, level, statement, tightens = '~' }: RuleOf): FileOf =>
  buildRuleFile({
    examples: 'a fixture',
    front: `{ about: { concept: ${concept}, role: code }, fact-type: code-does-thing, level: ${level}, tightens: ${tightens}, with: [] }`,
    statement,
    why: 'It reads better.',
  });

const stdFiles: BookFilesOf = {
  'book.yaml': buildYamlFile('{ id: std, requires: [] }'),
  'core/chapter.yaml': buildChapter(),
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': buildVocabulary(`
    concepts:
      - { id: artefact, definition: An **artefact** is what lies in the repository. }
      - { id: code, kind-of: artefact, definition: "**Code** is an artefact written for a machine." }
    fact-types:
      - { id: code-does-thing, reading: <code> does a thing, roles: [{ id: code, concept: code }], with: [] }
    parameters:
      - { id: max-lines, type: number, default: 100, tighten: lower }
      - { id: suffix-word, type: text, default: Error, tighten: ~ }
  `),
  'core/_code/markers.yaml': noMarkers,
  'core/_code/vocabulary.yaml': buildVocabulary(
    'concepts: [{ id: function, kind-of: code, definition: A **function** is code that takes inputs. }]',
  ),
  'core/_code/rules/keep-short.md': buildRule({
    concept: 'function',
    level: 'must',
    statement: `Every **function** holds at most \`\${parameter.max-lines}\` lines.`,
  }),
  'languages/@python/chapter.yaml': buildChapter(
    'sets: { max-lines: { value: 50, in: [] }, suffix-word: { value: Exc, in: [module] } }',
  ),
  'languages/@python/markers.yaml': buildYamlFile(
    '- { id: module.path, concept: module, glob: ["**/*.py"], pos: [src/a.py], neg: [src/a.js] }',
  ),
  'languages/@python/vocabulary.yaml': buildVocabulary(
    'concepts: [{ id: module, kind-of: code, definition: A **module** is **code** in Python. }]',
  ),
  'languages/@python/_style/markers.yaml': noMarkers,
  'languages/@python/_style/vocabulary.yaml': buildVocabulary(
    'parameters: [{ id: owed-limit, type: number, default: ~, tighten: lower }]',
  ),
  'languages/@python/_style/rules/keep-named.md': buildRule({
    concept: 'module',
    level: 'should',
    statement: `Every **module** ends its name in \`\${parameter.suffix-word}\`.`,
  }),
  'languages/@python/_style/rules/keep-retrying.md': buildRule({
    concept: 'code',
    level: 'must',
    statement: `Every **code** in Python retries at most \`\${parameter.owed-limit}\` times.`,
  }),
};

const readStdWith = (files: BookFilesOf = {}): ReadBook =>
  buildReadBook('std', {
    ...stdFiles,
    ...files,
  });

export { buildChapter, buildRule, buildVocabulary, noMarkers, readStdWith, stdFiles };
