import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { writeVariable } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import {
  buildMarker,
  buildParameter,
  buildRegex,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import {
  listLeafClashFindings,
  listLiteralFindings,
  listReadFindings,
} from '../entry-laws.service';
import { buildEntry, buildGlobMarker, buildPresetBook, buildRule } from './preset-laws.fixtures';

const FILE_A = 'core/_code/presets/tool.yaml#r-a';

const checkNamesOnlyCodeOfRuleA = ({
  concept,
  rule,
}: {
  readonly concept: string;
  readonly rule: string;
}): boolean => rule === 'r-a' && concept === 'code';

const FILE_B = 'core/_code/presets/tool.yaml#r-b';

const book = buildPresetBook({
  'core/_code/markers.yaml': {
    yaml: [
      buildGlobMarker({
        concept: 'src-file',
        globs: [
          'src/**',
          'lib/',
          '!src/gen/**',
        ],
        id: 'src-file.path',
        negatives: [],
        positives: [],
      }),
    ],
  },
  'core/_code/rules/r-b.md': buildRule({
    about: 'code',
    statement: `Keep ${buildParameter('keep-list')} in ${buildParameter('folder-name')}, never ${buildParameter('ghost')}.`,
    with: [],
  }),
});

const createFinding = (code: FindingCode, subject: string, detail: readonly string[]): Finding => ({
  code,
  detail,
  family: LawFamily.PresetEntries,
  subject,
});

describe('listReadFindings', () => {
  it('should find each parameter its rule never reads and each marker its rule never names', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: `${buildParameter('max-lines')} ${buildParameter('keep-list')}`,
            l: [
              buildMarker('src-file'),
              buildMarker('code'),
            ],
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildParameter('keep-list'),
        }),
        rule: 'r-nope',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listReadFindings(book, {
      checkNames: checkNamesOnlyCodeOfRuleA,
      entries,
    });

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.PresetReadsForeignParameter, 'r-a', [
        'keep-list',
        FILE_A,
      ]),
      createFinding(FindingCode.PresetReadsForeignMarker, 'r-a', [
        'src-file',
        FILE_A,
      ]),
    ]);
  });

  it('should find the foreign parameters and markers of an entry in code-point order when it reads them out of order', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: `${buildParameter('keep-list')} ${buildParameter('folder-name')}`,
            l: [
              buildMarker('src-file'),
              buildMarker('code'),
            ],
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listReadFindings(book, {
      checkNames: () => false,
      entries,
    });

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.PresetReadsForeignParameter, 'r-a', [
        'folder-name',
        FILE_A,
      ]),
      createFinding(FindingCode.PresetReadsForeignParameter, 'r-a', [
        'keep-list',
        FILE_A,
      ]),
      createFinding(FindingCode.PresetReadsForeignMarker, 'r-a', [
        'code',
        FILE_A,
      ]),
      createFinding(FindingCode.PresetReadsForeignMarker, 'r-a', [
        'src-file',
        FILE_A,
      ]),
    ]);
  });
});

describe('listLeafClashFindings', () => {
  it('should find two entries that write a scalar leaf apart under the same conditions, once a pair', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: 1,
            list: [
              1,
            ],
            m: buildMap({}),
            r: buildRegex([
              'x',
            ]),
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: 1,
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: 2,
            list: [
              2,
            ],
            r: buildRegex([
              'y',
            ]),
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: 5,
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: 3,
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [
          'python',
        ],
      }),
    ];

    // Act
    const findings = listLeafClashFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:k',
        FILE_A,
      ]),
      createFinding(FindingCode.LeafClash, 'r-b', [
        'r-b',
        'a.json:k',
        FILE_B,
      ]),
      createFinding(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:r',
        FILE_A,
      ]),
    ]);
  });

  it('should find two entries that give one place two shapes under the same conditions', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            shape: buildMap({
              a: 1,
            }),
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            shape: 3,
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listLeafClashFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:shape',
        FILE_A,
      ]),
    ]);
  });

  it('should find the clashes of an entry in code-point order of their leaves when it writes them out of order', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            z: 1,
            b: 1,
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            z: 2,
            b: 2,
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listLeafClashFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:b',
        FILE_A,
      ]),
      createFinding(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:z',
        FILE_A,
      ]),
    ]);
  });

  it('should find each pair of entries that write a leaf apart once, in the order the entries come', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: 1,
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: 2,
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: 3,
          }),
        }),
        rule: 'r-c',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listLeafClashFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:k',
        FILE_A,
      ]),
      createFinding(FindingCode.LeafClash, 'r-a', [
        'r-c',
        'a.json:k',
        FILE_A,
      ]),
      createFinding(FindingCode.LeafClash, 'r-b', [
        'r-c',
        'a.json:k',
        FILE_B,
      ]),
    ]);
  });

  it('should find a clash of a leaf written from a unit start and without one once, by the first name', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          [`${writeVariable('unit.top')}/a.json`]: buildMap({
            k: 1,
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: 2,
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listLeafClashFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.LeafClash, 'r-a', [
        'r-b',
        `${writeVariable('unit.top')}/a.json:k`,
        FILE_A,
      ]),
    ]);
  });

  it('should find an empty map against a scalar once, as a clash of shapes', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            m: buildMap({}),
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            m: 3,
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listLeafClashFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:m',
        FILE_A,
      ]),
    ]);
  });

  it('should name the clash by the rule that sorts first when its entry comes later from a file that sorts later', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: 2,
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
      {
        ...buildEntry({
          chapter: 'core',
          files: buildMap({
            'a.json': buildMap({
              k: 1,
            }),
          }),
          rule: 'r-a',
          slice: '_code',
          with: [],
        }),
        file: 'core/_code/presets/z-tool.yaml#r-a',
      },
    ];

    // Act
    const findings = listLeafClashFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:k',
        'core/_code/presets/z-tool.yaml#r-a',
      ]),
    ]);
  });
});

describe('listLiteralFindings', () => {
  it("should find a literal that writes a value in force of its rule's parameters, or a glob of a concept it names", () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            l: 101,
            k: '100',
            globs: [
              'src/**',
              '!lib/**',
              'lib/',
              `${buildMarker('src-file')}/**`,
              'other/*',
            ],
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'b.json': buildMap({
            k: [
              'kb',
              'ka',
            ],
            n: [],
            p: 'src/shared',
            q: 'x',
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'c.json': 100,
        }),
        rule: 'r-nope',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listLiteralFindings(book, {
      entries,
      named: new Map([
        [
          'r-a',
          new Set([
            'code',
          ]),
        ],
      ]),
    });

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.EntryLiteralIsParameter, 'r-a', [
        'max-lines',
        '100',
        FILE_A,
      ]),
      createFinding(FindingCode.EntryLiteralIsPlace, 'r-a', [
        'code',
        'src/**',
        FILE_A,
      ]),
      createFinding(FindingCode.EntryLiteralIsPlace, 'r-a', [
        'code',
        '!lib/**',
        FILE_A,
      ]),
      createFinding(FindingCode.EntryLiteralIsParameter, 'r-b', [
        'folder-name',
        'shared',
        FILE_B,
      ]),
      createFinding(FindingCode.EntryLiteralIsParameter, 'r-b', [
        'keep-list',
        JSON.stringify([
          'ka',
          'kb',
        ]),
        FILE_B,
      ]),
    ]);
  });

  it("should find no literal in a list that holds a word of its rule's parameter inside a list", () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            k: [
              'ka',
              [
                'kb',
              ],
            ],
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listLiteralFindings(book, {
      entries,
      named: new Map(),
    });

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it("should find a list of numbers that writes the words of its rule's list parameter", () => {
    // Arrange
    const portBook = buildPresetBook({
      'core/_code/rules/r-c.md': buildRule({
        about: 'code',
        statement: `Listen on ${buildParameter('port-list')}.`,
        with: [],
      }),
      'core/_code/vocabulary.yaml': {
        yaml: buildMap({
          concepts: [],
          'fact-types': [],
          parameters: [
            buildMap({
              default: [
                '80',
                '443',
              ],
              id: 'port-list',
              tighten: 'subset',
              type: 'list',
            }),
          ],
        }),
      },
    });
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'c.json': buildMap({
            ports: [
              443,
              80,
            ],
          }),
        }),
        rule: 'r-c',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listLiteralFindings(portBook, {
      entries,
      named: new Map(),
    });

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.EntryLiteralIsParameter, 'r-c', [
        'port-list',
        JSON.stringify([
          '443',
          '80',
        ]),
        'core/_code/presets/tool.yaml#r-c',
      ]),
    ]);
  });

  it("should find a number or a padded text that writes its rule's number parameter, and no other number or a list", () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            l: 100,
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'b.json': buildMap({
            l: ' 100 ',
          }),
        }),
        rule: 'r-a',
        slice: undefined,
        with: [],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'c.json': buildMap({
            l: 101,
            m: [],
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listLiteralFindings(book, {
      entries,
      named: new Map(),
    });

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.EntryLiteralIsParameter, 'r-a', [
        'max-lines',
        '100',
        FILE_A,
      ]),
      createFinding(FindingCode.EntryLiteralIsParameter, 'r-a', [
        'max-lines',
        '100',
        'core/presets/tool.yaml#r-a',
      ]),
    ]);
  });

  it("should find no list that holds only some of its rule's list parameter's words or a word it lacks", () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            some: [
              'ka',
            ],
            other: [
              'ka',
              'kx',
            ],
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listLiteralFindings(book, {
      entries,
      named: new Map(),
    });

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it("should find a list in any order or a text with slashes that writes its rule's parameter, and no empty list or blank text", () => {
    // Arrange
    const valueBook = buildPresetBook({
      'core/_code/rules/r-c.md': buildRule({
        about: 'code',
        statement: `Keep ${buildParameter('loose-list')}, ${buildParameter('none-list')}, ${buildParameter('blank-name')} and ${buildParameter('folder-path')}.`,
        with: [],
      }),
      'core/_code/vocabulary.yaml': {
        yaml: buildMap({
          concepts: [],
          'fact-types': [],
          parameters: [
            buildMap({
              default: [
                'kb',
                'ka',
              ],
              id: 'loose-list',
              tighten: undefined,
              type: 'list',
            }),
            buildMap({
              default: [],
              id: 'none-list',
              tighten: 'subset',
              type: 'list',
            }),
            buildMap({
              default: ' ',
              id: 'blank-name',
              tighten: undefined,
              type: 'text',
            }),
            buildMap({
              default: 'src/lib',
              id: 'folder-path',
              tighten: undefined,
              type: 'text',
            }),
          ],
        }),
      },
    });
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'c.json': buildMap({
            blank: ' ',
            folder: 'src/lib',
            loose: [
              'ka',
              'kb',
            ],
            none: [],
          }),
        }),
        rule: 'r-c',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listLiteralFindings(valueBook, {
      entries,
      named: new Map(),
    });

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.EntryLiteralIsParameter, 'r-c', [
        'folder-path',
        'src/lib',
        'core/_code/presets/tool.yaml#r-c',
      ]),
      createFinding(FindingCode.EntryLiteralIsParameter, 'r-c', [
        'loose-list',
        JSON.stringify([
          'kb',
          'ka',
        ]),
        'core/_code/presets/tool.yaml#r-c',
      ]),
    ]);
  });

  it('should find a key that writes a glob of each concept its rule names, in code-point order of the concepts', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': buildMap({
            'src/**': 1,
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listLiteralFindings(book, {
      entries,
      named: new Map([
        [
          'r-a',
          new Set([
            'src-file',
            'code',
          ]),
        ],
      ]),
    });

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.EntryLiteralIsPlace, 'r-a', [
        'code',
        'src/**',
        FILE_A,
      ]),
      createFinding(FindingCode.EntryLiteralIsPlace, 'r-a', [
        'src-file',
        'src/**',
        FILE_A,
      ]),
    ]);
  });
});
