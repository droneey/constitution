import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  chapterRecordOf,
  conceptOf,
  emptyVocabulary,
  mapOf,
  readBookOf,
  ruleFileOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';

const chapterOf = (
  requires: readonly YamlValue[],
  sets: ReadonlyMap<string, YamlValue>,
): YamlValue =>
  chapterRecordOf({
    requires,
    sets,
  });

const levelFiles = (folder: string, chapter: YamlValue): BookFilesOf => ({
  [`${folder}/chapter.yaml`]: {
    yaml: chapter,
  },
  [`${folder}/markers.yaml`]: {
    yaml: [],
  },
  [`${folder}/vocabulary.yaml`]: {
    yaml: emptyVocabulary,
  },
});

const bookFileOf = (id: string, requires: readonly YamlValue[]): BookFilesOf => ({
  'book.yaml': {
    yaml: mapOf({
      id,
      requires,
    }),
  },
});

const baseBook: ReadBook = readBookOf('base', {
  ...bookFileOf('base', [
    'extra',
    'gone',
  ]),
  ...levelFiles(
    'core',
    chapterOf(
      [],
      mapOf({
        width: mapOf({
          in: [
            'code',
          ],
          value: 3,
        }),
      }),
    ),
  ),
  ...levelFiles('languages/@python', chapterOf([], mapOf({}))),
  ...levelFiles(
    'platforms/@react',
    chapterOf(
      [
        'python',
      ],
      mapOf({}),
    ),
  ),
  'core/_code/markers.yaml': {
    yaml: [
      mapOf({
        concept: 'code',
        glob: [
          `src/${writeVariable('parameter.width')}/`,
          writeVariable('marker.module'),
        ],
        id: 'code.glob',
      }),
      mapOf({
        concept: 'code',
        host: 'module',
        id: 'code.regex',
        regex: `x{${writeVariable('parameter.width')}}`,
      }),
      mapOf({
        concept: 'code',
        id: 'code.tree',
        'tree-sitter': mapOf({
          grammars: [
            'typescript',
          ],
          query: `(call ${writeVariable('parameter.std/width')})`,
        }),
      }),
      mapOf({
        concept: 'code',
        event: `save-${writeVariable('parameter.width')}`,
        id: 'code.event',
      }),
      mapOf({
        concept: 'code',
        id: 'code.none',
      }),
    ],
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
      with: [],
    },
    statement: `Every **code** keeps ${writeVariable('parameter.width')} spaces.`,
  }),
  'core/_code/rules/say-it.md': ruleFileOf({
    front: {
      about: undefined,
      'fact-type': undefined,
      level: 'should',
      tightens: 'keep-it',
      with: [],
    },
    statement: 'Say it.',
  }),
  'core/_code/vocabulary.yaml': {
    yaml: mapOf({
      concepts: [
        conceptOf({
          id: 'code',
          definition: 'A **code** is a text.',
        }),
        conceptOf({
          id: 'module',
          kindOf: 'code',
          partOf: [
            'code',
          ],
          definition: 'A **module** is code.',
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
          with: [],
        }),
      ],
      parameters: [
        mapOf({
          default: 2,
          id: 'width',
          tighten: undefined,
          type: 'number',
        }),
      ],
    }),
  },
});

const extraBook: ReadBook = readBookOf('extra', {
  ...bookFileOf('extra', []),
  ...levelFiles('core', chapterOf([], mapOf({}))),
  ...levelFiles('capabilities/@python', chapterOf([], mapOf({}))),
});

const ownBook: ReadBook = readBookOf('std', {
  ...bookFileOf('std', [
    'base',
    'base/_code',
    'base',
    'base/_nope',
    'ghost',
    'std',
    'ghost',
  ]),
  ...levelFiles(
    'core',
    chapterOf(
      [],
      mapOf({
        width: mapOf({
          in: [],
          value: 4,
        }),
      }),
    ),
  ),
  ...levelFiles('implementations/@react', chapterOf([], mapOf({}))),
});

const looseBook: ReadBook = readBookOf('loose', levelFiles('core', chapterOf([], mapOf({}))));

const kitBook: ReadBook = readBookOf('kit', {
  ...bookFileOf('kit', []),
  ...levelFiles('core', chapterOf([], mapOf({}))),
  ...levelFiles('capabilities/@web', chapterOf([], mapOf({}))),
  ...levelFiles('implementations/@react', chapterOf([], mapOf({}))),
  ...levelFiles('implementations/@react/@next', chapterOf([], mapOf({}))),
  ...levelFiles('languages/@go', chapterOf([], mapOf({}))),
});

const appBook: ReadBook = readBookOf('app', {
  ...bookFileOf('app', [
    'kit',
  ]),
  ...levelFiles('core', chapterOf([], mapOf({}))),
  ...levelFiles('implementations/@next', chapterOf([], mapOf({}))),
});

export { appBook, baseBook, extraBook, kitBook, looseBook, ownBook };
