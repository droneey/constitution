import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf, FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { DeclarationRecord } from '../../../declaration/value-objects';
import { requireDefined } from '../../../shared/utils';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { UnitFolder } from '../../../unit/value-objects';
import type { ProjectUnit } from '../applying-records.service';
import { baseFiles, buildRule, emptyVocabularyFile, noMarkers } from './preset-laws.fixtures';

const BASE_FILE = 'implementations/@ruff/presets/ruff.yaml';

const ENTRY_FILE = 'implementations/@ruff/_code/presets/ruff.yaml';

const CORE_BASE_FILE = 'core/presets/ab.yaml';

const buildFolderName = (folder: string): FileOf =>
  buildYamlFile(`{ requires: [], sets: { folder-name: { in: [], value: ${folder} } } }`);

const stdPresetFiles: BookFilesOf = {
  ...baseFiles,
  [CORE_BASE_FILE]: buildYamlFile('"*": [{ core.json: { core: true }, with: [] }]'),
  'languages/@python/chapter.yaml': buildFolderName('py'),
  'languages/@toml/chapter.yaml': buildFolderName('tm'),
  'core/_code/rules/r-off.md': buildRule({
    statement: 'Keep it off.',
  }),
  [BASE_FILE]: buildYamlFile(`
    "*":
      - \${constitution.presets}/ruff/x.txt: !copy x.txt
        mixed.json: { base: true }
        ruff.toml: { line: 1, quote: single }
        with: []
      - { ruff.toml: { toml: true }, with: [toml] }
  `),
  'implementations/@ruff/presets/x.txt': {
    text: 'copied',
  },
  'implementations/@ruff/_code/markers.yaml': noMarkers,
  'implementations/@ruff/_code/vocabulary.yaml': emptyVocabularyFile,
  [ENTRY_FILE]: buildYamlFile(`
    "*": [{ slice.json: { slice: true }, with: [] }]
    r-a:
      - makefile: { all: true }
        clash.json: { style: compact }
        escaped.txt: !copy ../../../../../x.txt
        kept.txt: !copy \${parameter.nowhere}/x.txt
        \${parameter.nowhere}/lost.json: {}
        ruff.toml:
          max-lines: \${parameter.max-lines}
          place: !regex \${marker.src-file}
          quote: double
          src: ["\${marker.src-file}"]
        \${unit.leaf}/leaf.json: { leaf: true }
        split.json: { files: ["\${marker.src-file.include}"] }
        tagged.json: !text { kept: true }
        \${unit.top}/top.json: { ignore: ["/\${unit.members}/**"] }
        twice.txt: !copy a.txt
        x.txt: !copy ../../presets/x.txt
        with: []
      - clash.json: { style: roomy }
        empty.json: ["\${marker.nothing}"]
        split.json: { ignores: ["!gen/**"] }
        twice.txt: !copy b.txt
        x.txt: [listed]
        with: []
      - { folder.json: { folder: "\${parameter.folder-name}" }, with: [python, toml] }
    r-off: [{ off.json: { off: true }, with: [] }]
  `),
};

// Why: each unit reads its library apart, so a unit's books are read anew for it.
const readLibrary = (): readonly ReadBook[] => [
  buildReadBook('std', stdPresetFiles),
];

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

const buildUnit = (folder: string, chapters: readonly string[]): ProjectUnit => ({
  folder: buildFolder(folder),
  library: readLibrary(),
  record: buildRecord(chapters),
});

export {
  BASE_FILE,
  buildFolder,
  buildRecord,
  buildUnit,
  CORE_BASE_FILE,
  ENTRY_FILE,
  readLibrary,
  stdPresetFiles,
};
