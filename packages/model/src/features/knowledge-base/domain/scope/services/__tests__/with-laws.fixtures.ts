import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf, FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  conceptOf,
  emptyVocabulary,
  mapOf,
  readBookOf,
  ruleFileOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { ConceptRecord } from '../../../concept/value-objects';
import { BookValues } from '../../../contents/value-objects';
import type { YamlValue } from '../../../document/value-objects';
import type { FactTypeRecord } from '../../../fact-type/value-objects';
import type { RuleRecord } from '../../../rule/value-objects';
import type { BookWords } from '../../../vocabulary/value-objects';
import { ChapterWords, BookWords as Words } from '../../../vocabulary/value-objects';

const vocabularyOf = (concepts: readonly YamlValue[], factTypes: readonly YamlValue[]): YamlValue =>
  mapOf({
    concepts,
    'fact-types': factTypes,
    parameters: [],
  });

interface RuleAt {
  readonly about: string | undefined;
  readonly examples: string;
  readonly factType: string | undefined;
  readonly statement: string;
  readonly tightens?: string;
  readonly why: string;
  readonly with: readonly string[];
}

const ruleOf = (rule: RuleAt): FileOf =>
  ruleFileOf({
    examples: rule.examples,
    front: {
      about:
        rule.about === undefined
          ? undefined
          : mapOf({
              concept: rule.about,
              role: 'subject',
            }),
      'fact-type': rule.factType,
      level: 'must',
      tightens: rule.tightens,
      with: rule.with,
    },
    statement: rule.statement,
    why: rule.why,
  });

const levelOf = (
  folder: string,
  requires: readonly string[],
  vocabulary: YamlValue,
): BookFilesOf => ({
  [`${folder}/chapter.yaml`]: {
    yaml: mapOf({
      requires,
      sets: mapOf({}),
    }),
  },
  [`${folder}/markers.yaml`]: {
    yaml: [],
  },
  [`${folder}/vocabulary.yaml`]: {
    yaml: vocabulary,
  },
});

const sliceOf = (folder: string): BookFilesOf => ({
  [`${folder}/markers.yaml`]: {
    yaml: [],
  },
  [`${folder}/vocabulary.yaml`]: {
    yaml: emptyVocabulary,
  },
});

const scopeBook: ReadBook = readBookOf('std', {
  'book.yaml': {
    yaml: mapOf({
      id: 'std',
      requires: [],
    }),
  },
  ...levelOf(
    'core',
    [],
    vocabularyOf(
      [
        conceptOf({
          definition: 'A **code** is a text.',
          id: 'code',
        }),
        conceptOf({
          definition: 'A **hook** is part of a **component**, as in Vue and in python.',
          id: 'hook',
          kindOf: 'code',
          partOf: [
            'component',
            'ghost',
          ],
          with: [
            'vue',
            'python',
          ],
        }),
        conceptOf({
          definition: 'A **widget** is a **component**.',
          id: 'widget',
          kindOf: 'component',
          partOf: [
            'hook',
          ],
        }),
      ],
      [
        mapOf({
          id: 'calls',
          reading: '<caller> calls',
          roles: [
            mapOf({
              concept: 'code',
              id: 'caller',
            }),
          ],
          with: [],
        }),
      ],
    ),
  ),
  ...sliceOf('core/_code'),
  'core/_code/rules/keep-it.md': ruleOf({
    about: 'code',
    examples: 'react code',
    factType: 'calls',
    statement: 'Every **code** is kept the `react` way.',
    why: 'React says so.',
    with: [
      'react',
      'vue',
      'python',
      'ghost',
    ],
  }),
  'core/_code/rules/name-it.md': ruleOf({
    about: 'widget',
    examples: 'a widget',
    factType: 'renders',
    statement: 'Every **widget** is named as Python names it.',
    tightens: 'keep-it',
    why: 'Names help.',
    with: [],
  }),
  'core/_code/rules/say-it.md': ruleOf({
    about: undefined,
    examples: 'said',
    factType: undefined,
    statement: 'Say it.',
    tightens: 'ghost-rule',
    why: 'It is said.',
    with: [],
  }),
  ...levelOf(
    'implementations/@react',
    [
      'javascript',
    ],
    vocabularyOf(
      [
        conceptOf({
          definition: 'A **component** is **code** that renders.',
          id: 'component',
          kindOf: 'script',
        }),
      ],
      [
        mapOf({
          id: 'renders',
          reading: '<component> renders',
          roles: [
            mapOf({
              concept: 'component',
              id: 'component',
            }),
          ],
          with: [
            'vue',
          ],
        }),
      ],
    ),
  ),
  ...levelOf('implementations/@vue', [], emptyVocabulary),
  ...levelOf(
    'languages/@javascript',
    [],
    vocabularyOf(
      [
        conceptOf({
          definition: 'A **script** is **code**.',
          id: 'script',
          kindOf: 'code',
        }),
      ],
      [],
    ),
  ),
  ...levelOf('languages/@python', [], emptyVocabulary),
});

const scopeWords: BookWords = Words.create(scopeBook, BookValues.create(scopeBook));

const scopeChapters: ChapterWords = ChapterWords.create(
  scopeBook.chapters.map((chapter) => chapter.id).filter((chapter) => chapter !== 'core'),
  {
    index: scopeWords.index,
    rules: scopeBook.rules,
  },
);

const scopeFactTypes: ReadonlyMap<string, FactTypeRecord> = new Map(
  scopeBook.factTypes.map((factType) => [
    factType.id,
    factType,
  ]),
);

const scopeRules: ReadonlyMap<string, RuleRecord> = new Map(
  scopeBook.rules.map((rule) => [
    rule.id,
    rule,
  ]),
);

const findRule = (id: string): RuleRecord => {
  const found = scopeRules.get(id);

  if (found === undefined) {
    throw new Error(`no rule ${id} in the scope book`);
  }

  return found;
};

const findConcept = (id: string): ConceptRecord => {
  const found = scopeWords.concepts.get(id);

  if (found === undefined) {
    throw new Error(`no concept ${id} in the scope book`);
  }

  return found;
};

const findFactType = (id: string): FactTypeRecord => {
  const found = scopeFactTypes.get(id);

  if (found === undefined) {
    throw new Error(`no fact type ${id} in the scope book`);
  }

  return found;
};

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
