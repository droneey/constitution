import type { DeclarationRecord } from '../../../declaration/value-objects';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import type { ReadBook } from '../read-book.value-object';
import type { BookFilesOf, FileOf } from './read-book.fixtures';
import { chapterFileOf, conceptOf, mapOf, readBookOf, ruleFileOf } from './read-book.fixtures';

interface ParameterOf {
  readonly fallback: YamlValue;
  readonly id: string;
  readonly tighten: string | undefined;
  readonly type: string;
}

interface RuleOf {
  readonly concept: string;
  readonly level: string;
  readonly statement: string;
  readonly tightens?: string;
}

const vocabularyOf = (entries: Readonly<Record<string, YamlValue>>): FileOf => ({
  yaml: mapOf({
    concepts: [],
    'fact-types': [],
    parameters: [],
    ...entries,
  }),
});

const chapterOf = (
  sets: Readonly<Record<string, YamlValue>>,
  requires: readonly string[] = [],
): FileOf =>
  chapterFileOf({
    requires,
    sets: mapOf(sets),
  });

const setOf = (
  setting: YamlValue,
  holdsIn: readonly string[] = [],
): ReadonlyMap<string, YamlValue> =>
  mapOf({
    in: [
      ...holdsIn,
    ],
    value: setting,
  });

const parameterOf = (parameter: ParameterOf): ReadonlyMap<string, YamlValue> =>
  mapOf({
    default: parameter.fallback,
    id: parameter.id,
    tighten: parameter.tighten,
    type: parameter.type,
  });

const ruleOf = (rule: RuleOf): FileOf =>
  ruleFileOf({
    examples: 'a fixture',
    front: {
      about: mapOf({
        concept: rule.concept,
        role: 'code',
      }),
      'fact-type': 'code-does-thing',
      level: rule.level,
      tightens: rule.tightens,
      with: [],
    },
    statement: rule.statement,
    why: 'It reads better.',
  });

const markersOf = (markers: readonly YamlValue[] = []): FileOf => ({
  yaml: [
    ...markers,
  ],
});

const stdFiles: BookFilesOf = {
  'book.yaml': {
    yaml: mapOf({
      id: 'std',
      requires: [],
    }),
  },
  'core/chapter.yaml': chapterOf({}),
  'core/markers.yaml': markersOf(),
  'core/vocabulary.yaml': vocabularyOf({
    concepts: [
      conceptOf({
        id: 'artefact',
        definition: 'An **artefact** is what lies in the repository.',
      }),
      conceptOf({
        id: 'code',
        kindOf: 'artefact',
        definition: '**Code** is an artefact written for a machine.',
      }),
    ],
    'fact-types': [
      mapOf({
        id: 'code-does-thing',
        reading: '<code> does a thing',
        roles: [
          mapOf({
            concept: 'code',
            id: 'code',
          }),
        ],
        with: [],
      }),
    ],
    parameters: [
      parameterOf({
        fallback: 100,
        id: 'max-lines',
        tighten: 'lower',
        type: 'number',
      }),
      parameterOf({
        fallback: 'Error',
        id: 'suffix-word',
        tighten: undefined,
        type: 'text',
      }),
    ],
  }),
  'core/_code/markers.yaml': markersOf(),
  'core/_code/vocabulary.yaml': vocabularyOf({
    concepts: [
      conceptOf({
        id: 'function',
        kindOf: 'code',
        definition: 'A **function** is code that takes inputs.',
      }),
    ],
  }),
  'core/_code/rules/keep-short.md': ruleOf({
    concept: 'function',
    level: 'must',
    statement: `Every **function** holds at most ${writeVariable('parameter.max-lines')} lines.`,
  }),
  'languages/@python/chapter.yaml': chapterOf({
    'max-lines': setOf(50),
    'suffix-word': setOf('Exc', [
      'module',
    ]),
  }),
  'languages/@python/markers.yaml': markersOf([
    mapOf({
      concept: 'module',
      glob: [
        '**/*.py',
      ],
      id: 'module.path',
      neg: [
        'src/a.js',
      ],
      pos: [
        'src/a.py',
      ],
    }),
  ]),
  'languages/@python/vocabulary.yaml': vocabularyOf({
    concepts: [
      conceptOf({
        id: 'module',
        kindOf: 'code',
        definition: 'A **module** is **code** in Python.',
      }),
    ],
  }),
  'languages/@python/_style/markers.yaml': markersOf(),
  'languages/@python/_style/vocabulary.yaml': vocabularyOf({
    parameters: [
      parameterOf({
        fallback: undefined,
        id: 'owed-limit',
        tighten: 'lower',
        type: 'number',
      }),
    ],
  }),
  'languages/@python/_style/rules/keep-named.md': ruleOf({
    concept: 'module',
    level: 'should',
    statement: `Every **module** ends its name in ${writeVariable('parameter.suffix-word')}.`,
  }),
  'languages/@python/_style/rules/keep-retrying.md': ruleOf({
    concept: 'code',
    level: 'must',
    statement: `Every **code** in Python retries at most ${writeVariable('parameter.owed-limit')} times.`,
  }),
};

const readStdWith = (files: BookFilesOf = {}): ReadBook =>
  readBookOf('std', {
    ...stdFiles,
    ...files,
  });

type DeclarationFields = Partial<DeclarationRecord>;

const declarationOf = (record: DeclarationFields): DeclarationRecord => ({
  books: [],
  chapters: [],
  data: [],
  name: 'd',
  overrides: [],
  ...record,
});

export type { DeclarationFields };
export {
  chapterOf,
  declarationOf,
  markersOf,
  parameterOf,
  readStdWith,
  ruleOf,
  setOf,
  stdFiles,
  vocabularyOf,
};
