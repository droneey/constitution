import type { ReadBook } from '../../../book/value-objects';
import type { FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapterRecord,
  buildConcept,
  buildMap,
  buildReadBook,
  buildRuleFile,
  emptyVocabulary,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';

const buildParameter = (id: string): YamlValue =>
  buildMap({
    default: 'x',
    id,
    tighten: undefined,
    type: 'text',
  });

const buildVocabulary = (
  concepts: readonly YamlValue[],
  parameters: readonly YamlValue[],
): YamlValue =>
  buildMap({
    concepts,
    'fact-types': [],
    parameters,
  });

const buildRule = (about: string): FileOf =>
  buildRuleFile({
    front: {
      about: buildMap({
        concept: about,
        role: 'caller',
      }),
      'fact-type': 'calls',
      level: 'must',
      tightens: undefined,
      with: [],
    },
    statement: `Every **${about}** is kept.`,
  });

const buildChapter = (sets: ReadonlyMap<string, YamlValue>): YamlValue =>
  buildChapterRecord({
    sets,
  });

const useBook: ReadBook = buildReadBook('std', {
  'book.yaml': {
    yaml: buildMap({
      id: 'std',
      requires: [],
    }),
  },
  'core/_code/markers.yaml': {
    yaml: [
      buildMap({
        concept: 'code',
        id: 'code.tree',
        'tree-sitter': buildMap({
          grammars: [
            'typescript',
          ],
          query: '(call)',
        }),
      }),
    ],
  },
  'core/_code/rules/keep-it.md': buildRule('code'),
  'core/_code/vocabulary.yaml': {
    yaml: buildVocabulary(
      [
        buildConcept({
          id: 'module',
          kindOf: 'code',
        }),
      ],
      [],
    ),
  },
  'core/_test/markers.yaml': {
    yaml: [],
  },
  'core/_test/rules/test-it.md': buildRule('code'),
  'core/_test/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
  'core/chapter.yaml': {
    yaml: buildChapter(buildMap({})),
  },
  'core/markers.yaml': {
    yaml: [
      buildMap({
        concept: 'code',
        id: 'code.regex',
        regex: 'ts$',
      }),
      buildMap({
        concept: 'unused',
        glob: [
          'x/',
        ],
        id: 'unused.folder',
      }),
    ],
  },
  'core/vocabulary.yaml': {
    yaml: buildMap({
      concepts: [
        buildConcept({
          id: 'code',
        }),
        buildConcept({
          id: 'unused',
        }),
      ],
      'fact-types': [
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
      parameters: [
        buildParameter('width'),
        buildParameter('ext'),
        buildParameter('spare'),
      ],
    }),
  },
  'implementations/@react/_web/markers.yaml': {
    yaml: [],
  },
  'implementations/@react/_web/rules/name-it.md': buildRule('hook'),
  'implementations/@react/_web/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
  'implementations/@react/chapter.yaml': {
    yaml: buildChapter(
      buildMap({
        ext: buildMap({
          in: [
            'hook',
            'code',
            'module',
            'ghost',
          ],
          value: 'tsx',
        }),
      }),
    ),
  },
  'implementations/@react/markers.yaml': {
    yaml: [
      buildMap({
        concept: 'hook',
        glob: [
          'src/hooks/*/',
        ],
        id: 'hook.folder',
      }),
    ],
  },
  'implementations/@react/vocabulary.yaml': {
    yaml: buildVocabulary(
      [
        buildConcept({
          id: 'hook',
        }),
      ],
      [],
    ),
  },
});

export { useBook };
