import { describe, expect, it } from 'bun:test';

import type { YamlRead } from '../../../document/value-objects';
import { YamlReadStatus, YamlRefusal } from '../../../document/value-objects';
import {
  readYaml,
  readYamlMap,
} from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { readPresets } from '../preset-reading.service';
import { buildRecordFinding } from './preset-laws.fixtures';

const CORE_FILE = 'core/presets/agents.yaml';

const SLICE_FILE = 'languages/@python/_code/presets/python.yaml';

const corePlace = {
  chapter: ChapterId.create('core'),
  slice: undefined,
};

const slicePlace = {
  chapter: ChapterId.create('python'),
  slice: '_code',
};

const buildRead = (text: string): YamlRead => ({
  status: YamlReadStatus.Read,
  value: readYaml(text),
});

const unparsable: YamlRead = {
  cause: YamlRefusal.Unparsable,
  status: YamlReadStatus.Refused,
};

const readCoreFile = (
  decoded: YamlRead | undefined,
  chapters: readonly string[] = [
    'python',
  ],
): ReturnType<typeof readPresets> =>
  readPresets({
    chapters: new Set(chapters),
    decoded: new Map(
      decoded === undefined
        ? []
        : [
            [
              CORE_FILE,
              decoded,
            ],
          ],
    ),
    files: [
      {
        path: CORE_FILE,
        place: corePlace,
      },
    ],
    texts: new Map(),
  });

const regexPlaceExpected = buildRecordFinding(
  FindingCode.WrongType,
  'r-a',
  FindingReason.RegexPlaceExpected,
  '!regex',
);

describe('readPresets', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly text: string;
  }>([
    {
      condition: 'is no map',
      found: [
        buildRecordFinding(FindingCode.WrongType, CORE_FILE, FindingReason.PresetMapExpected),
      ],
      text: 'x',
    },
    {
      condition: 'gives a rule no list',
      found: [
        buildRecordFinding(FindingCode.WrongType, 'r-a', FindingReason.EntriesExpected, CORE_FILE),
      ],
      text: 'r-a: x',
    },
    {
      condition: 'writes an entry that is no map',
      found: [
        buildRecordFinding(FindingCode.WrongType, 'r-a', FindingReason.EntryExpected, CORE_FILE),
      ],
      text: 'r-a: [x]',
    },
    {
      condition: 'tags an entry',
      found: [
        buildRecordFinding(FindingCode.BadValue, 'r-a', FindingReason.TagOnEntry, 'json'),
      ],
      text: 'r-a: [!json { with: [] }]',
    },
    {
      condition: 'writes a chapter as a key of an entry',
      found: [
        buildRecordFinding(FindingCode.BadValue, 'r-a', FindingReason.ChapterAsKey, 'python'),
      ],
      text: 'r-a: [{ python: [x] }]',
    },
    {
      condition: 'gives with no list',
      found: [
        buildRecordFinding(FindingCode.WrongType, 'r-a', FindingReason.ChaptersExpected, 'with'),
      ],
      text: 'r-a: [{ with: python }]',
    },
    {
      condition: 'lists a chapter that is no text',
      found: [
        buildRecordFinding(
          FindingCode.WrongType,
          'r-a',
          FindingReason.ChapterIdExpected,
          'with[2]',
        ),
      ],
      text: 'r-a: [{ with: [python, 3] }]',
    },
    {
      condition: 'gives whole no boolean',
      found: [
        buildRecordFinding(FindingCode.WrongType, 'r-a', FindingReason.BooleanExpected, 'whole'),
      ],
      text: 'r-a: [{ whole: "yes" }]',
    },
    {
      condition: 'writes a regex that is no place, in a map, a list or a copy',
      found: [
        regexPlaceExpected,
        regexPlaceExpected,
        regexPlaceExpected,
        buildRecordFinding(FindingCode.BadValue, 'r-a', FindingReason.CopyNotWhole),
      ],
      text: `
        r-a:
          - a.json:
              k: !regex bad
              l: [!regex "\${marker.a}", !regex bad]
              m: !copy { n: !regex {} }
      `,
    },
    {
      condition: "writes a regex of the unit's exclude",
      found: [],
      text: `r-a: [{ a.json: { l: [!regex "\${unit.exclude}"] } }]`,
    },
    {
      condition: 'writes a regex text that reads a parameter, and one that also reads a place',
      found: [
        regexPlaceExpected,
        regexPlaceExpected,
      ],
      text: `
        r-a:
          - a.json:
              k: !regex ^\${parameter.words}$
              l:
                - !regex \${marker.a}\${parameter.words}
                - !regex \${unit.members}\${parameter.words}
      `,
    },
    {
      condition: 'writes a regex over a part of a place',
      found: [
        buildRecordFinding(
          FindingCode.BadValue,
          'r-a',
          FindingReason.SplitNotWhole,
          `\${marker.a.exclude}`,
        ),
        buildRecordFinding(
          FindingCode.BadValue,
          'r-a',
          FindingReason.SplitNotWhole,
          `\${marker.b.include}`,
        ),
      ],
      text: `
        r-a:
          - a.json:
              k: !regex \${marker.a.exclude}
              l: !regex ["\${marker.a}", "\${marker.b.include}"]
      `,
    },
    {
      condition: 'writes a chapter as a key of a base',
      found: [],
      text: '"*": [{ python: [x] }]',
    },
  ])('should find what the preset file breaks when it $condition', ({ found, text }) => {
    // Act
    const read = readCoreFile(buildRead(text));

    // Assert
    expect(read.findings).toStrictEqual(found);
  });

  it('should find a preset file unreadable when it is not decoded', () => {
    // Act
    const read = readCoreFile(undefined);

    // Assert
    expect(read.findings).toStrictEqual([
      buildRecordFinding(FindingCode.Unreadable, CORE_FILE),
    ]);
  });

  it('should find a preset file unreadable, and read no base or entry of it, when its text is refused', () => {
    // Act
    const read = readCoreFile(unparsable);

    // Assert
    expect(read).toStrictEqual({
      bases: [],
      entries: [],
      findings: [
        buildRecordFinding(FindingCode.Unreadable, CORE_FILE, YamlRefusal.Unparsable),
      ],
      uncopied: [],
    });
  });

  it('should find no chapter as a key in the fields with and whole, when chapters are named so', () => {
    // Act
    const read = readCoreFile(buildRead('r-a: [{ whole: true, with: [] }]'), [
      'whole',
      'with',
    ]);

    // Assert
    expect(read.findings).toStrictEqual([]);
  });

  it("should read an entry of a chapter's preset file as of its chapter's tool, with the texts its with lists", () => {
    // Arrange
    const ruffFile = 'languages/@python/presets/ruff.yaml';
    const pythonPlace = {
      chapter: ChapterId.create('python'),
      slice: undefined,
    };

    // Act
    const read = readPresets({
      chapters: new Set(),
      decoded: new Map([
        [
          ruffFile,
          buildRead('r-a: [{ a.json: {}, with: [toml, 3] }]'),
        ],
      ]),
      files: [
        {
          path: ruffFile,
          place: pythonPlace,
        },
      ],
      texts: new Map(),
    });

    // Assert
    expect(read).toStrictEqual({
      bases: [],
      entries: [
        {
          file: ruffFile,
          files: readYamlMap('a.json: {}'),
          isWhole: false,
          place: pythonPlace,
          presetFile: ruffFile,
          rule: 'r-a',
          tool: 'python',
          with: [
            'toml',
          ],
        },
      ],
      findings: [
        buildRecordFinding(
          FindingCode.WrongType,
          'r-a',
          FindingReason.ChapterIdExpected,
          'with[2]',
        ),
      ],
      uncopied: [],
    });
  });

  it('should read the bases and entries of the preset files, and the files no entry copies', () => {
    // Act
    const read = readPresets({
      chapters: new Set([
        'python',
      ]),
      decoded: new Map([
        [
          CORE_FILE,
          buildRead(`
            "*":
              - { AGENTS.md: [x], whole: true }
            r-a:
              - { a.json: { k: 1 }, whole: true, with: [python] }
              - { x.toml: !copy copied/x.toml }
          `),
        ],
        [
          SLICE_FILE,
          buildRead('"*": [{ b.json: {} }]'),
        ],
      ]),
      files: [
        {
          path: CORE_FILE,
          place: corePlace,
        },
        {
          path: 'core/presets/copied/x.toml',
          place: corePlace,
        },
        {
          path: 'core/presets/stray.txt',
          place: corePlace,
        },
        {
          path: SLICE_FILE,
          place: slicePlace,
        },
      ],
      texts: new Map([
        [
          'core/presets/copied/x.toml',
          'plain',
        ],
      ]),
    });

    // Assert
    expect(read).toStrictEqual({
      bases: [
        {
          file: CORE_FILE,
          files: readYamlMap('AGENTS.md: [x]'),
          hasWhole: true,
          place: corePlace,
          presetFile: CORE_FILE,
          tool: 'agents',
          with: [],
        },
        {
          file: SLICE_FILE,
          files: new Map(),
          hasWhole: false,
          place: slicePlace,
          presetFile: SLICE_FILE,
          tool: 'python',
          with: [],
        },
      ],
      entries: [
        {
          file: `${CORE_FILE}#1`,
          files: readYamlMap('a.json: { k: 1 }'),
          isWhole: true,
          place: corePlace,
          presetFile: CORE_FILE,
          rule: 'r-a',
          tool: 'agents',
          with: [
            'python',
          ],
        },
        {
          file: `${CORE_FILE}#2`,
          files: readYamlMap('x.toml: !copy copied/x.toml'),
          isWhole: false,
          place: corePlace,
          presetFile: CORE_FILE,
          rule: 'r-a',
          tool: 'agents',
          with: [],
        },
      ],
      findings: [
        {
          code: FindingCode.UnknownFile,
          detail: [
            FindingReason.FileNotCopied,
          ],
          family: LawFamily.Books,
          subject: 'core/presets/stray.txt',
        },
      ],
      uncopied: [
        'core/presets/stray.txt',
      ],
    });
  });
});
