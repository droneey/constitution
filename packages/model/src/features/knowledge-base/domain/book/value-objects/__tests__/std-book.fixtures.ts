import type { DeclarationRecord } from '../../../declaration/value-objects';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import type { ReadBook } from '../read-book.value-object';
import type { BookFilesOf, FileOf } from './read-book.fixtures';
import {
  buildChapterFile,
  buildConcept,
  buildMap,
  buildReadBook,
  buildRuleFile,
} from './read-book.fixtures';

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

const buildVocabulary = (entries: Readonly<Record<string, YamlValue>>): FileOf => ({
  yaml: buildMap({
    concepts: [],
    'fact-types': [],
    parameters: [],
    ...entries,
  }),
});

const buildChapter = (
  sets: Readonly<Record<string, YamlValue>>,
  requires: readonly string[] = [],
): FileOf =>
  buildChapterFile({
    requires,
    sets: buildMap(sets),
  });

const buildSet = (
  setting: YamlValue,
  holdsIn: readonly string[] = [],
): ReadonlyMap<string, YamlValue> =>
  buildMap({
    in: [
      ...holdsIn,
    ],
    value: setting,
  });

const buildParameter = (parameter: ParameterOf): ReadonlyMap<string, YamlValue> =>
  buildMap({
    default: parameter.fallback,
    id: parameter.id,
    tighten: parameter.tighten,
    type: parameter.type,
  });

const buildRule = (rule: RuleOf): FileOf =>
  buildRuleFile({
    examples: 'a fixture',
    front: {
      about: buildMap({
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

const buildMarkers = (markers: readonly YamlValue[] = []): FileOf => ({
  yaml: [
    ...markers,
  ],
});

const stdFiles: BookFilesOf = {
  'book.yaml': {
    yaml: buildMap({
      id: 'std',
      requires: [],
    }),
  },
  'core/chapter.yaml': buildChapter({}),
  'core/markers.yaml': buildMarkers(),
  'core/vocabulary.yaml': buildVocabulary({
    concepts: [
      buildConcept({
        id: 'artefact',
        definition: 'An **artefact** is what lies in the repository.',
      }),
      buildConcept({
        id: 'code',
        kindOf: 'artefact',
        definition: '**Code** is an artefact written for a machine.',
      }),
    ],
    'fact-types': [
      buildMap({
        id: 'code-does-thing',
        reading: '<code> does a thing',
        roles: [
          buildMap({
            concept: 'code',
            id: 'code',
          }),
        ],
        with: [],
      }),
    ],
    parameters: [
      buildParameter({
        fallback: 100,
        id: 'max-lines',
        tighten: 'lower',
        type: 'number',
      }),
      buildParameter({
        fallback: 'Error',
        id: 'suffix-word',
        tighten: undefined,
        type: 'text',
      }),
    ],
  }),
  'core/_code/markers.yaml': buildMarkers(),
  'core/_code/vocabulary.yaml': buildVocabulary({
    concepts: [
      buildConcept({
        id: 'function',
        kindOf: 'code',
        definition: 'A **function** is code that takes inputs.',
      }),
    ],
  }),
  'core/_code/rules/keep-short.md': buildRule({
    concept: 'function',
    level: 'must',
    statement: `Every **function** holds at most \`${writeVariable('parameter.max-lines')}\` lines.`,
  }),
  'languages/@python/chapter.yaml': buildChapter({
    'max-lines': buildSet(50),
    'suffix-word': buildSet('Exc', [
      'module',
    ]),
  }),
  'languages/@python/markers.yaml': buildMarkers([
    buildMap({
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
  'languages/@python/vocabulary.yaml': buildVocabulary({
    concepts: [
      buildConcept({
        id: 'module',
        kindOf: 'code',
        definition: 'A **module** is **code** in Python.',
      }),
    ],
  }),
  'languages/@python/_style/markers.yaml': buildMarkers(),
  'languages/@python/_style/vocabulary.yaml': buildVocabulary({
    parameters: [
      buildParameter({
        fallback: undefined,
        id: 'owed-limit',
        tighten: 'lower',
        type: 'number',
      }),
    ],
  }),
  'languages/@python/_style/rules/keep-named.md': buildRule({
    concept: 'module',
    level: 'should',
    statement: `Every **module** ends its name in \`${writeVariable('parameter.suffix-word')}\`.`,
  }),
  'languages/@python/_style/rules/keep-retrying.md': buildRule({
    concept: 'code',
    level: 'must',
    statement: `Every **code** in Python retries at most \`${writeVariable('parameter.owed-limit')}\` times.`,
  }),
};

const readStdWith = (files: BookFilesOf = {}): ReadBook =>
  buildReadBook('std', {
    ...stdFiles,
    ...files,
  });

type DeclarationFields = Partial<DeclarationRecord>;

const buildDeclaration = (record: DeclarationFields): DeclarationRecord => ({
  books: [],
  chapters: [],
  exclude: [],
  name: 'd',
  overrides: [],
  ...record,
});

export type { DeclarationFields };
export {
  buildChapter,
  buildDeclaration,
  buildMarkers,
  buildParameter,
  buildRule,
  buildSet,
  buildVocabulary,
  readStdWith,
  stdFiles,
};
