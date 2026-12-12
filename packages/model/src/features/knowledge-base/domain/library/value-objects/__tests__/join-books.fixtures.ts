import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapterRecord,
  buildConcept,
  buildMap,
  buildReadBook,
  buildRuleFile,
  emptyVocabulary,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';

const buildChapter = (
  requires: readonly YamlValue[],
  sets: ReadonlyMap<string, YamlValue>,
): YamlValue =>
  buildChapterRecord({
    requires,
    sets,
  });

const buildLevelFiles = (folder: string, chapter: YamlValue): BookFilesOf => ({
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

const buildBookFile = (id: string, requires: readonly YamlValue[]): BookFilesOf => ({
  'book.yaml': {
    yaml: buildMap({
      id,
      requires,
    }),
  },
});

const baseBook: ReadBook = buildReadBook('base', {
  ...buildBookFile('base', [
    'extra',
    'gone',
  ]),
  ...buildLevelFiles(
    'core',
    buildChapter(
      [],
      buildMap({
        width: buildMap({
          in: [
            'code',
          ],
          value: 3,
        }),
      }),
    ),
  ),
  ...buildLevelFiles('languages/@python', buildChapter([], buildMap({}))),
  ...buildLevelFiles(
    'platforms/@react',
    buildChapter(
      [
        'python',
      ],
      buildMap({}),
    ),
  ),
  'core/_code/markers.yaml': {
    yaml: [
      buildMap({
        concept: 'code',
        glob: [
          `src/${writeVariable('parameter.width')}/`,
          writeVariable('marker.module'),
        ],
        id: 'code.glob',
      }),
      buildMap({
        concept: 'code',
        host: 'module',
        id: 'code.regex',
        regex: `x{${writeVariable('parameter.width')}}`,
      }),
      buildMap({
        concept: 'code',
        id: 'code.tree',
        'tree-sitter': buildMap({
          grammars: [
            'typescript',
          ],
          query: `(call ${writeVariable('parameter.std/width')})`,
        }),
      }),
      buildMap({
        concept: 'code',
        event: `save-${writeVariable('parameter.width')}`,
        id: 'code.event',
      }),
      buildMap({
        concept: 'code',
        id: 'code.none',
      }),
    ],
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
      with: [],
    },
    statement: `Every **code** keeps \`${writeVariable('parameter.width')}\` spaces.`,
  }),
  'core/_code/rules/say-it.md': buildRuleFile({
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
    yaml: buildMap({
      concepts: [
        buildConcept({
          id: 'code',
          definition: 'A **code** is a text.',
        }),
        buildConcept({
          id: 'module',
          kindOf: 'code',
          partOf: [
            'code',
          ],
          definition: 'A **module** is code.',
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
          with: [],
        }),
      ],
      parameters: [
        buildMap({
          default: 2,
          id: 'width',
          tighten: undefined,
          type: 'number',
        }),
      ],
    }),
  },
});

const extraBook: ReadBook = buildReadBook('extra', {
  ...buildBookFile('extra', []),
  ...buildLevelFiles('core', buildChapter([], buildMap({}))),
  ...buildLevelFiles('capabilities/@python', buildChapter([], buildMap({}))),
});

const ownBook: ReadBook = buildReadBook('std', {
  ...buildBookFile('std', [
    'base',
    'base:code',
    'base',
    'base:nope',
    'ghost',
    'std',
    'ghost',
  ]),
  ...buildLevelFiles(
    'core',
    buildChapter(
      [],
      buildMap({
        width: buildMap({
          in: [],
          value: 4,
        }),
      }),
    ),
  ),
  ...buildLevelFiles('implementations/@react', buildChapter([], buildMap({}))),
});

const looseBook: ReadBook = buildReadBook(
  'loose',
  buildLevelFiles('core', buildChapter([], buildMap({}))),
);

const kitBook: ReadBook = buildReadBook('kit', {
  ...buildBookFile('kit', []),
  ...buildLevelFiles('core', buildChapter([], buildMap({}))),
  ...buildLevelFiles('capabilities/@web', buildChapter([], buildMap({}))),
  ...buildLevelFiles('implementations/@react', buildChapter([], buildMap({}))),
  ...buildLevelFiles('implementations/@react/@next', buildChapter([], buildMap({}))),
  ...buildLevelFiles('languages/@go', buildChapter([], buildMap({}))),
});

const appBook: ReadBook = buildReadBook('app', {
  ...buildBookFile('app', [
    'kit',
  ]),
  ...buildLevelFiles('core', buildChapter([], buildMap({}))),
  ...buildLevelFiles('implementations/@next', buildChapter([], buildMap({}))),
});

export { appBook, baseBook, extraBook, kitBook, looseBook, ownBook };
