import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf, FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildConcept,
  buildMap,
  buildReadBook,
  buildRuleFile,
  emptyVocabulary,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { ConceptRecord } from '../../../concept/value-objects';
import { BookValues } from '../../../contents/value-objects';
import type { YamlValue } from '../../../document/value-objects';
import type { FactTypeRecord } from '../../../fact-type/value-objects';
import type { RuleRecord } from '../../../rule/value-objects';
import type { BookWords } from '../../../vocabulary/value-objects';
import { ChapterWords, BookWords as Words } from '../../../vocabulary/value-objects';

const buildVocabulary = (
  concepts: readonly YamlValue[],
  factTypes: readonly YamlValue[],
): YamlValue =>
  buildMap({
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

const buildRule = (rule: RuleAt): FileOf =>
  buildRuleFile({
    examples: rule.examples,
    front: {
      about:
        rule.about === undefined
          ? undefined
          : buildMap({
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

const buildLevel = (
  folder: string,
  requires: readonly string[],
  vocabulary: YamlValue,
): BookFilesOf => ({
  [`${folder}/chapter.yaml`]: {
    yaml: buildMap({
      requires,
      sets: buildMap({}),
    }),
  },
  [`${folder}/markers.yaml`]: {
    yaml: [],
  },
  [`${folder}/vocabulary.yaml`]: {
    yaml: vocabulary,
  },
});

const buildSlice = (folder: string): BookFilesOf => ({
  [`${folder}/markers.yaml`]: {
    yaml: [],
  },
  [`${folder}/vocabulary.yaml`]: {
    yaml: emptyVocabulary,
  },
});

const scopeBook: ReadBook = buildReadBook('std', {
  'book.yaml': {
    yaml: buildMap({
      id: 'std',
      requires: [],
    }),
  },
  ...buildLevel(
    'core',
    [],
    buildVocabulary(
      [
        buildConcept({
          definition: 'A **code** is a text.',
          id: 'code',
        }),
        buildConcept({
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
        buildConcept({
          definition: 'A **widget** is a **component**.',
          id: 'widget',
          kindOf: 'component',
          partOf: [
            'hook',
          ],
        }),
      ],
      [
        buildMap({
          id: 'calls',
          reading: '<caller> calls',
          roles: [
            buildMap({
              concept: 'code',
              id: 'caller',
            }),
          ],
          with: [],
        }),
      ],
    ),
  ),
  ...buildSlice('core/_code'),
  'core/_code/rules/keep-it.md': buildRule({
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
  'core/_code/rules/name-it.md': buildRule({
    about: 'widget',
    examples: 'a widget',
    factType: 'renders',
    statement: 'Every **widget** is named as Python names it.',
    tightens: 'keep-it',
    why: 'Names help.',
    with: [],
  }),
  'core/_code/rules/say-it.md': buildRule({
    about: undefined,
    examples: 'said',
    factType: undefined,
    statement: 'Say it.',
    tightens: 'ghost-rule',
    why: 'It is said.',
    with: [],
  }),
  ...buildLevel(
    'implementations/@react',
    [
      'javascript',
    ],
    buildVocabulary(
      [
        buildConcept({
          definition: 'A **component** is **code** that renders.',
          id: 'component',
          kindOf: 'script',
        }),
      ],
      [
        buildMap({
          id: 'renders',
          reading: '<component> renders',
          roles: [
            buildMap({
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
  ...buildLevel('implementations/@vue', [], emptyVocabulary),
  ...buildLevel(
    'languages/@javascript',
    [],
    buildVocabulary(
      [
        buildConcept({
          definition: 'A **script** is **code**.',
          id: 'script',
          kindOf: 'code',
        }),
      ],
      [],
    ),
  ),
  ...buildLevel('languages/@python', [], emptyVocabulary),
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
