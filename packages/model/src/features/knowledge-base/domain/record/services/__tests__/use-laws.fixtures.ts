import type { ReadBook } from '../../../book/value-objects';
import type { FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  chapterRecordOf,
  conceptOf,
  emptyVocabulary,
  mapOf,
  readBookOf,
  ruleFileOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';

const parameterOf = (id: string): YamlValue =>
  mapOf({
    default: 'x',
    id,
    tighten: undefined,
    type: 'text',
  });

const vocabularyOf = (
  concepts: readonly YamlValue[],
  parameters: readonly YamlValue[],
): YamlValue =>
  mapOf({
    concepts,
    'fact-types': [],
    parameters,
  });

const ruleOf = (about: string): FileOf =>
  ruleFileOf({
    front: {
      about: mapOf({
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

const chapterOf = (sets: ReadonlyMap<string, YamlValue>): YamlValue =>
  chapterRecordOf({
    sets,
  });

const useBook: ReadBook = readBookOf('std', {
  'book.yaml': {
    yaml: mapOf({
      id: 'std',
      requires: [],
    }),
  },
  'core/_code/markers.yaml': {
    yaml: [
      mapOf({
        concept: 'code',
        id: 'code.tree',
        'tree-sitter': mapOf({
          grammars: [
            'typescript',
          ],
          query: '(call)',
        }),
      }),
    ],
  },
  'core/_code/rules/keep-it.md': ruleOf('code'),
  'core/_code/vocabulary.yaml': {
    yaml: vocabularyOf(
      [
        conceptOf({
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
  'core/_test/rules/test-it.md': ruleOf('code'),
  'core/_test/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
  'core/chapter.yaml': {
    yaml: chapterOf(mapOf({})),
  },
  'core/markers.yaml': {
    yaml: [
      mapOf({
        concept: 'code',
        id: 'code.regex',
        regex: 'ts$',
      }),
      mapOf({
        concept: 'unused',
        glob: [
          'x/',
        ],
        id: 'unused.folder',
      }),
    ],
  },
  'core/vocabulary.yaml': {
    yaml: mapOf({
      concepts: [
        conceptOf({
          id: 'code',
        }),
        conceptOf({
          id: 'unused',
        }),
      ],
      'fact-types': [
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
      parameters: [
        parameterOf('width'),
        parameterOf('ext'),
        parameterOf('spare'),
      ],
    }),
  },
  'implementations/@react/_web/markers.yaml': {
    yaml: [],
  },
  'implementations/@react/_web/rules/name-it.md': ruleOf('hook'),
  'implementations/@react/_web/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
  'implementations/@react/chapter.yaml': {
    yaml: chapterOf(
      mapOf({
        ext: mapOf({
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
      mapOf({
        concept: 'hook',
        glob: [
          'src/hooks/*/',
        ],
        id: 'hook.folder',
      }),
    ],
  },
  'implementations/@react/vocabulary.yaml': {
    yaml: vocabularyOf(
      [
        conceptOf({
          id: 'hook',
        }),
      ],
      [],
    ),
  },
});

export { useBook };
