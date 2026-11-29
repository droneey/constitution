import type { ReadBook } from '../../../book/value-objects';
import {
  conceptOf,
  emptyVocabulary,
  mapOf,
  readBookOf,
  ruleFileOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import type { MarkerRecord } from '../../../marker/value-objects';
import type { BookLiterals } from '../book-literals.value-object';

const settingOf = (set: YamlValue, holdsIn: readonly YamlValue[]): YamlValue =>
  mapOf({
    in: holdsIn,
    value: set,
  });

const contentsBook: ReadBook = readBookOf('std', {
  'book.yaml': {
    yaml: mapOf({
      id: 'std',
      requires: [],
    }),
  },
  'core/_code/markers.yaml': {
    yaml: [],
  },
  'core/_code/rules/keep-it.md': ruleFileOf({
    front: {
      about: mapOf({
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
    statement: `Every **code** keeps ${writeVariable('parameter.width')} spaces.`,
  }),
  'core/_code/rules/name-it.md': ruleFileOf({
    front: {
      about: mapOf({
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
  'core/_code/rules/say-it.md': ruleFileOf({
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
    yaml: mapOf({
      requires: [],
      sets: mapOf({
        ext: settingOf('js', []),
        shape: settingOf(
          mapOf({
            a: 1,
          }),
          [],
        ),
      }),
    }),
  },
  'core/markers.yaml': {
    yaml: [
      mapOf({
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
      mapOf({
        concept: 'feature',
        glob: [
          'src/features/*/',
        ],
        id: 'feature.folder',
      }),
      mapOf({
        concept: 'layer',
        glob: [
          writeVariable('marker.feature'),
          `**/*.${writeVariable('parameter.words')}`,
        ],
        id: 'layer.words',
      }),
      mapOf({
        concept: 'code',
        host: 'module',
        id: 'code.regex',
        regex: String.raw`\.${writeVariable('parameter.ext')}$`,
      }),
      mapOf({
        concept: 'code',
        id: 'code.tree',
        'tree-sitter': mapOf({
          grammars: [
            'typescript',
          ],
          query: `(call ${writeVariable('parameter.width')})`,
        }),
      }),
      mapOf({
        concept: 'code',
        event: `save-${writeVariable('parameter.ext')}`,
        id: 'code.event',
      }),
      mapOf({
        concept: 'artefact',
        id: 'artefact.none',
      }),
    ],
  },
  'core/vocabulary.yaml': {
    yaml: mapOf({
      concepts: [
        conceptOf({
          id: 'artefact',
        }),
        conceptOf({
          id: 'code',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'feature',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'module',
          kindOf: 'code',
          partOf: [
            'feature',
          ],
        }),
        conceptOf({
          id: 'layer',
          kindOf: 'artefact',
        }),
      ],
      'fact-types': [
        mapOf({
          id: 'code-calls-code',
          reading: '<caller> calls <callee>',
          roles: [
            mapOf({
              concept: 'code',
              id: 'caller',
            }),
            mapOf({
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
        mapOf({
          default: 'ts',
          id: 'ext',
          tighten: undefined,
          type: 'text',
        }),
        mapOf({
          default: 2,
          id: 'width',
          tighten: undefined,
          type: 'number',
        }),
        mapOf({
          default: [
            'a',
            'b',
          ],
          id: 'words',
          tighten: undefined,
          type: 'list',
        }),
        mapOf({
          default: 'lib',
          id: 'folder',
          tighten: undefined,
          type: 'text',
        }),
        mapOf({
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
    yaml: mapOf({
      requires: [],
      sets: mapOf({}),
    }),
  },
  'implementations/@react/@next/markers.yaml': {
    yaml: [],
  },
  'implementations/@react/@next/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
  'implementations/@react/chapter.yaml': {
    yaml: mapOf({
      requires: [
        'next',
      ],
      sets: mapOf({
        ext: settingOf('tsx', [
          'code',
        ]),
        folder: settingOf('app', []),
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

const markerOf = (id: string): MarkerRecord => {
  const found = contentsBook.markers.find((marker) => marker.id === id);

  if (found === undefined) {
    throw new Error(`no marker ${id} in the contents book`);
  }

  return found;
};

export { contentsBook, contentsLiterals, markerOf };
