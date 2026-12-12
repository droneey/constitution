import type { ReadBook } from '../../../book/value-objects';
import {
  buildConcept,
  buildMap,
  buildReadBook,
  buildRuleFile,
  emptyVocabulary,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import type { MarkerRecord } from '../../../marker/value-objects';
import type { BookLiterals } from '../book-literals.value-object';

const buildSetting = (set: YamlValue, holdsIn: readonly YamlValue[]): YamlValue =>
  buildMap({
    in: holdsIn,
    value: set,
  });

const contentsBook: ReadBook = buildReadBook('std', {
  'book.yaml': {
    yaml: buildMap({
      id: 'std',
      requires: [],
    }),
  },
  'core/_code/markers.yaml': {
    yaml: [],
  },
  'core/_code/rules/keep-it.md': buildRuleFile({
    front: {
      about: buildMap({
        concept: 'code',
        role: 'caller',
      }),
      'fact-type': 'code-calls-code',
      level: 'must',
      tightens: undefined,
      with: [
        'react',
      ],
    },
    statement: `Every **code** keeps \`${writeVariable('parameter.width')}\` spaces.`,
  }),
  'core/_code/rules/name-it.md': buildRuleFile({
    front: {
      about: buildMap({
        concept: 'module',
        role: 'callee',
      }),
      'fact-type': 'code-calls-code',
      level: 'should',
      tightens: 'keep-it',
      with: [],
    },
    statement: 'Every **module** is named.',
  }),
  'core/_code/rules/say-it.md': buildRuleFile({
    front: {
      about: undefined,
      'fact-type': undefined,
      level: undefined,
      tightens: undefined,
      with: [],
    },
    statement: 'Say it.',
  }),
  'core/_code/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
  'core/chapter.yaml': {
    yaml: buildMap({
      requires: [],
      sets: buildMap({
        ext: buildSetting('js', []),
        shape: buildSetting(
          buildMap({
            a: 1,
          }),
          [],
        ),
      }),
    }),
  },
  'core/markers.yaml': {
    yaml: [
      buildMap({
        concept: 'module',
        glob: [
          `src/${writeVariable('parameter.folder')}/*/`,
        ],
        id: 'module.folder',
        with: [
          'react',
          'ghost',
        ],
      }),
      buildMap({
        concept: 'feature',
        glob: [
          'src/features/*/',
        ],
        id: 'feature.folder',
      }),
      buildMap({
        concept: 'layer',
        glob: [
          writeVariable('marker.feature'),
          `**/*.${writeVariable('parameter.words')}`,
        ],
        id: 'layer.words',
      }),
      buildMap({
        concept: 'code',
        host: 'module',
        id: 'code.regex',
        regex: String.raw`\.${writeVariable('parameter.ext')}$`,
      }),
      buildMap({
        concept: 'code',
        id: 'code.tree',
        'tree-sitter': buildMap({
          grammars: [
            'typescript',
          ],
          query: `(call ${writeVariable('parameter.width')})`,
        }),
      }),
      buildMap({
        concept: 'code',
        event: `save-${writeVariable('parameter.ext')}`,
        id: 'code.event',
      }),
      buildMap({
        concept: 'artefact',
        id: 'artefact.none',
      }),
    ],
  },
  'core/vocabulary.yaml': {
    yaml: buildMap({
      concepts: [
        buildConcept({
          id: 'artefact',
        }),
        buildConcept({
          id: 'code',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'feature',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'module',
          kindOf: 'code',
          partOf: [
            'feature',
          ],
        }),
        buildConcept({
          id: 'layer',
          kindOf: 'artefact',
        }),
      ],
      'fact-types': [
        buildMap({
          id: 'code-calls-code',
          reading: '<caller> calls <callee>',
          roles: [
            buildMap({
              concept: 'code',
              id: 'caller',
            }),
            buildMap({
              concept: 'code',
              id: 'callee',
            }),
          ],
          with: [
            'react',
          ],
        }),
      ],
      parameters: [
        buildMap({
          default: 'ts',
          id: 'ext',
          tighten: undefined,
          type: 'text',
        }),
        buildMap({
          default: 2,
          id: 'width',
          tighten: undefined,
          type: 'number',
        }),
        buildMap({
          default: [
            'a',
            'b',
          ],
          id: 'words',
          tighten: undefined,
          type: 'list',
        }),
        buildMap({
          default: 'lib',
          id: 'folder',
          tighten: undefined,
          type: 'text',
        }),
        buildMap({
          default: [
            ' tab ',
            '  ',
            'tab',
            3,
          ],
          id: 'pad',
          tighten: undefined,
          type: 'list',
        }),
      ],
    }),
  },
  'implementations/@react/@next/chapter.yaml': {
    yaml: buildMap({
      requires: [],
      sets: buildMap({}),
    }),
  },
  'implementations/@react/@next/markers.yaml': {
    yaml: [],
  },
  'implementations/@react/@next/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
  'implementations/@react/chapter.yaml': {
    yaml: buildMap({
      requires: [
        'next',
      ],
      sets: buildMap({
        ext: buildSetting('tsx', [
          'code',
        ]),
        folder: buildSetting('app', []),
      }),
    }),
  },
  'implementations/@react/markers.yaml': {
    yaml: [],
  },
  'implementations/@react/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
});

const contentsLiterals: BookLiterals = {
  chapters: new Map(
    contentsBook.chapters.map((chapter) => [
      chapter.id,
      chapter,
    ]),
  ),
  markers: contentsBook.markers,
  parameters: new Map(
    contentsBook.parameters.map((parameter) => [
      parameter.id,
      parameter,
    ]),
  ),
  rules: contentsBook.rules,
};

const buildMarker = (id: string): MarkerRecord => {
  const found = contentsBook.markers.find((marker) => marker.id === id);

  if (found === undefined) {
    throw new Error(`no marker ${id} in the contents book`);
  }

  return found;
};

export { buildMarker, contentsBook, contentsLiterals };
