import { describe, expect, it } from 'bun:test';

import { mapOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { writeVariable } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import {
  markerOf,
  parameterOf,
  regexOf,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import {
  listLeafClashFindings,
  listLiteralFindings,
  listReadFindings,
} from '../entry-laws.service';
import { entryOf, globMarkerOf, presetBookOf, ruleOf } from './preset-laws.fixtures';

const FILE_A = 'core/_code/presets/tool.yaml#r-a';

const FILE_B = 'core/_code/presets/tool.yaml#r-b';

const book = presetBookOf({
  'core/_code/markers.yaml': {
    yaml: [
      globMarkerOf({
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
  'core/_code/rules/r-b.md': ruleOf({
    about: 'code',
    statement: `Keep ${parameterOf('keep-list')} in ${parameterOf('folder-name')}, never ${parameterOf('ghost')}.`,
    with: [],
  }),
});

const findingOf = (code: FindingCode, subject: string, detail: readonly string[]): Finding => ({
  code,
  detail,
  family: LawFamily.PresetEntries,
  subject,
});

describe('listReadFindings', () => {
  it('should find each parameter its rule never reads and each marker its rule never names', () => {
    // Arrange
    const entries = [
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            k: `${parameterOf('max-lines')} ${parameterOf('keep-list')}`,
            l: [
              markerOf('src-file'),
              markerOf('code'),
            ],
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': parameterOf('keep-list'),
        }),
        rule: 'r-nope',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listReadFindings(book, {
      checkNames: (rule, concept) => rule === 'r-a' && concept === 'code',
      entries,
    });

    // Assert
    expect(findings).toStrictEqual([
      findingOf(FindingCode.PresetReadsForeignParameter, 'r-a', [
        'keep-list',
        FILE_A,
      ]),
      findingOf(FindingCode.PresetReadsForeignMarker, 'r-a', [
        'src-file',
        FILE_A,
      ]),
    ]);
  });

  it('should find the foreign parameters and markers of an entry in code-point order when it reads them out of order', () => {
    // Arrange
    const entries = [
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            k: `${parameterOf('keep-list')} ${parameterOf('folder-name')}`,
            l: [
              markerOf('src-file'),
              markerOf('code'),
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
      findingOf(FindingCode.PresetReadsForeignParameter, 'r-a', [
        'folder-name',
        FILE_A,
      ]),
      findingOf(FindingCode.PresetReadsForeignParameter, 'r-a', [
        'keep-list',
        FILE_A,
      ]),
      findingOf(FindingCode.PresetReadsForeignMarker, 'r-a', [
        'code',
        FILE_A,
      ]),
      findingOf(FindingCode.PresetReadsForeignMarker, 'r-a', [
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
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            k: 1,
            list: [
              1,
            ],
            m: mapOf({}),
            r: regexOf([
              'x',
            ]),
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            k: 1,
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            k: 2,
            list: [
              2,
            ],
            r: regexOf([
              'y',
            ]),
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            k: 5,
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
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
      findingOf(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:k',
        FILE_A,
      ]),
      findingOf(FindingCode.LeafClash, 'r-b', [
        'r-b',
        'a.json:k',
        FILE_B,
      ]),
      findingOf(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:r',
        FILE_A,
      ]),
    ]);
  });

  it('should find two entries that give one place two shapes under the same conditions', () => {
    // Arrange
    const entries = [
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            shape: mapOf({
              a: 1,
            }),
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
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
      findingOf(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:shape',
        FILE_A,
      ]),
    ]);
  });

  it('should find the clashes of an entry in code-point order of their leaves when it writes them out of order', () => {
    // Arrange
    const entries = [
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            z: 1,
            b: 1,
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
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
      findingOf(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:b',
        FILE_A,
      ]),
      findingOf(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:z',
        FILE_A,
      ]),
    ]);
  });

  it('should find each pair of entries that write a leaf apart once, in the order the entries come', () => {
    // Arrange
    const entries = [
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            k: 1,
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            k: 2,
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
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
      findingOf(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:k',
        FILE_A,
      ]),
      findingOf(FindingCode.LeafClash, 'r-a', [
        'r-c',
        'a.json:k',
        FILE_A,
      ]),
      findingOf(FindingCode.LeafClash, 'r-b', [
        'r-c',
        'a.json:k',
        FILE_B,
      ]),
    ]);
  });

  it('should find a clash of a leaf written from a unit start and without one once, by the first name', () => {
    // Arrange
    const entries = [
      entryOf({
        chapter: 'core',
        files: mapOf({
          [`${writeVariable('unit.top')}/a.json`]: mapOf({
            k: 1,
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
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
      findingOf(FindingCode.LeafClash, 'r-a', [
        'r-b',
        `${writeVariable('unit.top')}/a.json:k`,
        FILE_A,
      ]),
    ]);
  });

  it('should find an empty map against a scalar once, as a clash of shapes', () => {
    // Arrange
    const entries = [
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            m: mapOf({}),
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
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
      findingOf(FindingCode.LeafClash, 'r-a', [
        'r-b',
        'a.json:m',
        FILE_A,
      ]),
    ]);
  });

  it('should name the clash by the rule that sorts first when its entry comes later from a file that sorts later', () => {
    // Arrange
    const entries = [
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            k: 2,
          }),
        }),
        rule: 'r-b',
        slice: '_code',
        with: [],
      }),
      {
        ...entryOf({
          chapter: 'core',
          files: mapOf({
            'a.json': mapOf({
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
      findingOf(FindingCode.LeafClash, 'r-a', [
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
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            l: 101,
            k: '100',
            globs: [
              'src/**',
              '!lib/**',
              'lib/',
              `${markerOf('src-file')}/**`,
              'other/*',
            ],
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'b.json': mapOf({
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
      entryOf({
        chapter: 'core',
        files: mapOf({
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
      findingOf(FindingCode.EntryLiteralIsParameter, 'r-a', [
        'max-lines',
        '100',
        FILE_A,
      ]),
      findingOf(FindingCode.EntryLiteralIsPlace, 'r-a', [
        'code',
        'src/**',
        FILE_A,
      ]),
      findingOf(FindingCode.EntryLiteralIsPlace, 'r-a', [
        'code',
        '!lib/**',
        FILE_A,
      ]),
      findingOf(FindingCode.EntryLiteralIsParameter, 'r-b', [
        'folder-name',
        'shared',
        FILE_B,
      ]),
      findingOf(FindingCode.EntryLiteralIsParameter, 'r-b', [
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
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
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
    const portBook = presetBookOf({
      'core/_code/rules/r-c.md': ruleOf({
        about: 'code',
        statement: `Listen on ${parameterOf('port-list')}.`,
        with: [],
      }),
      'core/_code/vocabulary.yaml': {
        yaml: mapOf({
          concepts: [],
          'fact-types': [],
          parameters: [
            mapOf({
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
      entryOf({
        chapter: 'core',
        files: mapOf({
          'c.json': mapOf({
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
      findingOf(FindingCode.EntryLiteralIsParameter, 'r-c', [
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
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
            l: 100,
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'b.json': mapOf({
            l: ' 100 ',
          }),
        }),
        rule: 'r-a',
        slice: undefined,
        with: [],
      }),
      entryOf({
        chapter: 'core',
        files: mapOf({
          'c.json': mapOf({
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
      findingOf(FindingCode.EntryLiteralIsParameter, 'r-a', [
        'max-lines',
        '100',
        FILE_A,
      ]),
      findingOf(FindingCode.EntryLiteralIsParameter, 'r-a', [
        'max-lines',
        '100',
        'core/presets/tool.yaml#r-a',
      ]),
    ]);
  });

  it("should find no list that holds only some of its rule's list parameter's words or a word it lacks", () => {
    // Arrange
    const entries = [
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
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
    const valueBook = presetBookOf({
      'core/_code/rules/r-c.md': ruleOf({
        about: 'code',
        statement: `Keep ${parameterOf('loose-list')}, ${parameterOf('none-list')}, ${parameterOf('blank-name')} and ${parameterOf('folder-path')}.`,
        with: [],
      }),
      'core/_code/vocabulary.yaml': {
        yaml: mapOf({
          concepts: [],
          'fact-types': [],
          parameters: [
            mapOf({
              default: [
                'kb',
                'ka',
              ],
              id: 'loose-list',
              tighten: undefined,
              type: 'list',
            }),
            mapOf({
              default: [],
              id: 'none-list',
              tighten: 'subset',
              type: 'list',
            }),
            mapOf({
              default: ' ',
              id: 'blank-name',
              tighten: undefined,
              type: 'text',
            }),
            mapOf({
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
      entryOf({
        chapter: 'core',
        files: mapOf({
          'c.json': mapOf({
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
      findingOf(FindingCode.EntryLiteralIsParameter, 'r-c', [
        'folder-path',
        'src/lib',
        'core/_code/presets/tool.yaml#r-c',
      ]),
      findingOf(FindingCode.EntryLiteralIsParameter, 'r-c', [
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
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': mapOf({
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
      findingOf(FindingCode.EntryLiteralIsPlace, 'r-a', [
        'code',
        'src/**',
        FILE_A,
      ]),
      findingOf(FindingCode.EntryLiteralIsPlace, 'r-a', [
        'src-file',
        'src/**',
        FILE_A,
      ]),
    ]);
  });
});
