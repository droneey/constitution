import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf, FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapterFile,
  buildMap,
  buildReadBook,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { DeclarationRecord } from '../../../declaration/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { requireDefined } from '../../../shared/utils';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { UnitFolder } from '../../../unit/value-objects';
import {
  buildCopy,
  buildMarker,
  buildParameter,
  buildRegex,
  buildTagged,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import { baseFiles, buildRule, emptyVocabularyFile, noMarkers } from './preset-laws.fixtures';

const BASE_FILE = 'implementations/@ruff/presets/ruff.yaml';

const ENTRY_FILE = 'implementations/@ruff/_code/presets/ruff.yaml';

const CORE_BASE_FILE = 'core/presets/ab.yaml';

const presets = writeVariable('constitution.presets');

const buildFolderName = (folder: string): FileOf =>
  buildChapterFile({
    requires: [],
    sets: buildMap({
      'folder-name': buildMap({
        in: [],
        value: folder,
      }),
    }),
  });

const stdPresetFiles: BookFilesOf = {
  ...baseFiles,
  [CORE_BASE_FILE]: {
    yaml: buildMap({
      '*': [
        buildMap({
          'core.json': buildMap({
            core: true,
          }),
          with: [],
        }),
      ],
    }),
  },
  'languages/@python/chapter.yaml': buildFolderName('py'),
  'languages/@toml/chapter.yaml': buildFolderName('tm'),
  'core/_code/rules/r-off.md': buildRule({
    about: 'code',
    statement: 'Keep it off.',
    with: [],
  }),
  [BASE_FILE]: {
    yaml: buildMap({
      '*': [
        buildMap({
          [`${presets}/ruff/x.txt`]: buildCopy('x.txt'),
          'mixed.json': buildMap({
            base: true,
          }),
          'ruff.toml': buildMap({
            line: 1,
            quote: 'single',
          }),
          with: [],
        }),
        buildMap({
          'ruff.toml': buildMap({
            toml: true,
          }),
          with: [
            'toml',
          ],
        }),
      ],
    }),
  },
  'implementations/@ruff/presets/x.txt': {
    text: 'copied',
  },
  'implementations/@ruff/_code/markers.yaml': noMarkers,
  'implementations/@ruff/_code/vocabulary.yaml': emptyVocabularyFile,
  [ENTRY_FILE]: {
    yaml: buildMap({
      '*': [
        buildMap({
          'slice.json': buildMap({
            slice: true,
          }),
          with: [],
        }),
      ],
      'r-a': [
        buildMap({
          makefile: buildMap({
            all: true,
          }),
          'clash.json': buildMap({
            style: 'compact',
          }),
          'escaped.txt': buildCopy('../../../../../x.txt'),
          'kept.txt': buildCopy(`${buildParameter('nowhere')}/x.txt`),
          [`${buildParameter('nowhere')}/lost.json`]: buildMap({}),
          'ruff.toml': buildMap({
            'max-lines': buildParameter('max-lines'),
            place: buildRegex(buildMarker('src-file')),
            quote: 'double',
            src: [
              buildMarker('src-file'),
            ],
          }),
          [`${writeVariable('unit.leaf')}/leaf.json`]: buildMap({
            leaf: true,
          }),
          'split.json': buildMap({
            files: [
              buildMarker('src-file.include'),
            ],
          }),
          'tagged.json': buildTagged(
            'text',
            buildMap({
              kept: true,
            }),
          ),
          [`${writeVariable('unit.top')}/top.json`]: buildMap({
            ignore: [
              `/${writeVariable('unit.members')}/**`,
            ],
          }),
          'twice.txt': buildCopy('a.txt'),
          'x.txt': buildCopy('../../presets/x.txt'),
          with: [],
        }),
        buildMap({
          'clash.json': buildMap({
            style: 'roomy',
          }),
          'empty.json': [
            buildMarker('nothing'),
          ],
          'split.json': buildMap({
            ignores: [
              '!gen/**',
            ],
          }),
          'twice.txt': buildCopy('b.txt'),
          'x.txt': [
            'listed',
          ],
          with: [],
        }),
        buildMap({
          'folder.json': buildMap({
            folder: buildParameter('folder-name'),
          }),
          with: [
            'python',
            'toml',
          ],
        }),
      ],
      'r-off': [
        buildMap({
          'off.json': buildMap({
            off: true,
          }),
          with: [],
        }),
      ],
    }),
  },
};

// Why: each unit reads its library apart, so a unit's books are read anew for it.
const readLibrary = (): readonly ReadBook[] => [
  buildReadBook('std', stdPresetFiles),
];

const library = readLibrary();

const buildRecord = (chapters: readonly string[]): DeclarationRecord => ({
  books: [
    {
      book: buildBookId('std'),
      slice: '_code',
    },
  ],
  chapters,
  exclude: [],
  name: 'unit',
  overrides: [
    {
      level: 'off',
      reason: 'never here',
      rule: 'std/r-off',
    },
  ],
});

const buildFolder = (text: string): UnitFolder =>
  requireDefined(UnitFolder.read(text), 'a fixture folder is relative');

export {
  BASE_FILE,
  buildFolder,
  buildRecord,
  CORE_BASE_FILE,
  ENTRY_FILE,
  library,
  readLibrary,
  stdPresetFiles,
};
