import type { ReadBook } from '../../../book/value-objects';
import type { FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  chapterFileOf,
  mapOf,
  readBookOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { DeclarationRecord } from '../../../declaration/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { requireDefined } from '../../../shared/utils';
import { bookIdOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { UnitFolder } from '../../../unit/value-objects';
import { PresetTag } from '../../value-objects';
import {
  copyOf,
  markerOf,
  parameterOf,
  regexOf,
  taggedOf,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import { baseFiles, emptyVocabularyFile, noMarkers, ruleOf } from './preset-laws.fixtures';

const BASE_FILE = 'implementations/@ruff/presets/ruff.yaml';

const ENTRY_FILE = 'implementations/@ruff/_code/presets/ruff.yaml';

const CORE_BASE_FILE = 'core/presets/ab.yaml';

const presets = writeVariable('constitution.presets');

const folderNameOf = (folder: string): FileOf =>
  chapterFileOf({
    requires: [],
    sets: mapOf({
      'folder-name': mapOf({
        in: [],
        value: folder,
      }),
    }),
  });

// Why: one book whose tool, ruff, writes each form a unit's file takes: a base under entries, a copy, a default, the
// run plan, a place, a parameter, both unit starts, the members, three clashes and a place that marks nothing; and a
// base of the core chapter, a base in a slice, which is never applied, and a parameter python and toml set apart.
const library: readonly ReadBook[] = [
  readBookOf('std', {
    ...baseFiles,
    [CORE_BASE_FILE]: {
      yaml: mapOf({
        '*': [
          mapOf({
            'core.json': mapOf({
              core: true,
            }),
            with: [],
          }),
        ],
      }),
    },
    'languages/@python/chapter.yaml': folderNameOf('py'),
    'languages/@toml/chapter.yaml': folderNameOf('tm'),
    'core/_code/rules/r-off.md': ruleOf({
      about: 'code',
      statement: 'Keep it off.',
      with: [],
    }),
    [BASE_FILE]: {
      yaml: mapOf({
        '*': [
          mapOf({
            [`${presets}/ruff/x.txt`]: copyOf('x.txt'),
            'mixed.json': mapOf({
              base: true,
            }),
            'ruff.toml': mapOf({
              line: 1,
              quote: 'single',
            }),
            with: [],
          }),
          mapOf({
            'ruff.toml': mapOf({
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
      yaml: mapOf({
        '*': [
          mapOf({
            'slice.json': mapOf({
              slice: true,
            }),
            with: [],
          }),
        ],
        'r-a': [
          mapOf({
            'AGENTS.md': taggedOf(PresetTag.Default, 'Read the rules.'),
            makefile: mapOf({
              all: true,
            }),
            'clash.json': mapOf({
              style: 'compact',
            }),
            'escaped.txt': copyOf('../../../../../x.txt'),
            'kept.txt': copyOf(`${parameterOf('nowhere')}/x.txt`),
            [`${parameterOf('nowhere')}/lost.json`]: mapOf({}),
            'mixed.json': taggedOf(
              PresetTag.Default,
              mapOf({
                entry: true,
              }),
            ),
            'ruff.toml': mapOf({
              'max-lines': parameterOf('max-lines'),
              place: regexOf(markerOf('src-file')),
              quote: 'double',
              src: [
                markerOf('src-file'),
              ],
            }),
            [`${writeVariable('unit.leaf')}/leaf.json`]: mapOf({
              leaf: true,
            }),
            'tagged.json': taggedOf(
              'text',
              mapOf({
                kept: true,
              }),
            ),
            [`${writeVariable('unit.top')}/top.json`]: mapOf({
              ignore: [
                `/${writeVariable('unit.members')}/**`,
              ],
            }),
            'twice.txt': copyOf('a.txt'),
            'x.txt': copyOf('../../presets/x.txt'),
            with: [],
          }),
          mapOf({
            'clash.json': mapOf({
              style: 'roomy',
            }),
            'empty.json': [
              markerOf('nothing'),
            ],
            'twice.txt': copyOf('b.txt'),
            'x.txt': [
              'listed',
            ],
            with: [],
          }),
          mapOf({
            'folder.json': mapOf({
              folder: parameterOf('folder-name'),
            }),
            with: [
              'python',
              'toml',
            ],
          }),
        ],
        'r-off': [
          mapOf({
            'off.json': mapOf({
              off: true,
            }),
            with: [],
          }),
        ],
      }),
    },
  }),
];

const recordOf = (chapters: readonly string[]): DeclarationRecord => ({
  books: [
    {
      book: bookIdOf('std'),
      slice: '_code',
    },
  ],
  chapters,
  data: [],
  name: 'unit',
  overrides: [
    {
      level: 'off',
      reason: 'never here',
      rule: 'std/r-off',
    },
  ],
});

const folderOf = (text: string): UnitFolder =>
  requireDefined(UnitFolder.read(text), 'a fixture folder is relative');

export { BASE_FILE, CORE_BASE_FILE, ENTRY_FILE, folderOf, library, recordOf };
