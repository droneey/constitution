import { describe, expect, it } from 'bun:test';

import { buildYamlFile } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildVocabulary } from '../../../book/value-objects/__tests__/std-book.fixtures';
import {
  readYaml,
  readYamlMap,
} from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { FindingCode } from '../../../finding/value-objects';
import {
  listLeafClashFindings,
  listLiteralFindings,
  listReadFindings,
} from '../entry-laws.service';
import {
  buildEntry,
  buildEntryFinding,
  buildPresetBook,
  buildRule,
  buildRuleEntry,
} from './preset-laws.fixtures';

const FILE_A = 'core/_code/presets/tool.yaml#r-a';

const FILE_B = 'core/_code/presets/tool.yaml#r-b';

const FILE_C = 'core/_code/presets/tool.yaml#r-c';

const book = buildPresetBook({
  'core/_code/markers.yaml': buildYamlFile(
    '- { id: src-file.path, concept: src-file, glob: [src/**, lib/, "!src/gen/**"], pos: [], neg: [] }',
  ),
  'core/_code/rules/r-b.md': buildRule({
    statement: `Keep \${parameter.keep-list} in \${parameter.folder-name}, never \${parameter.ghost}.`,
  }),
});

describe('listReadFindings', () => {
  it('should find each parameter its rule never reads and each marker its rule never names', () => {
    // Arrange
    const entries = [
      buildRuleEntry(
        'r-a',
        `a.json: { k: "\${parameter.max-lines} \${parameter.keep-list}", l: ["\${marker.src-file}", "\${marker.code}"] }`,
      ),
      buildRuleEntry('r-nope', `a.json: \${parameter.keep-list}`),
    ];

    // Act
    const findings = listReadFindings(book, {
      checkNames: ({ concept, rule }) => rule === 'r-a' && concept === 'code',
      entries,
    });

    // Assert
    expect(findings).toStrictEqual([
      buildEntryFinding(FindingCode.PresetReadsForeignParameter, 'r-a', 'keep-list', FILE_A),
      buildEntryFinding(FindingCode.PresetReadsForeignMarker, 'r-a', 'src-file', FILE_A),
    ]);
  });

  it('should find the foreign parameters and markers of an entry in code-point order when it reads them out of order', () => {
    // Arrange
    const entries = [
      buildRuleEntry(
        'r-a',
        `a.json: { k: "\${parameter.keep-list} \${parameter.folder-name}", l: ["\${marker.src-file}", "\${marker.code}"] }`,
      ),
    ];

    // Act
    const findings = listReadFindings(book, {
      checkNames: () => false,
      entries,
    });

    // Assert
    expect(findings).toStrictEqual([
      buildEntryFinding(FindingCode.PresetReadsForeignParameter, 'r-a', 'folder-name', FILE_A),
      buildEntryFinding(FindingCode.PresetReadsForeignParameter, 'r-a', 'keep-list', FILE_A),
      buildEntryFinding(FindingCode.PresetReadsForeignMarker, 'r-a', 'code', FILE_A),
      buildEntryFinding(FindingCode.PresetReadsForeignMarker, 'r-a', 'src-file', FILE_A),
    ]);
  });
});

describe('listLeafClashFindings', () => {
  it('should find two entries that write a scalar leaf apart under the same conditions, once a pair', () => {
    // Arrange
    const entries = [
      buildRuleEntry('r-a', 'a.json: { k: 1, list: [1], m: {}, r: !regex [x] }'),
      buildRuleEntry('r-a', 'a.json: { k: 1 }'),
      buildRuleEntry('r-b', 'a.json: { k: 2, list: [2], r: !regex [y] }'),
      buildRuleEntry('r-b', 'a.json: { k: 5 }'),
      {
        ...buildRuleEntry('r-a', 'a.json: { k: 3 }'),
        with: [
          'python',
        ],
      },
    ];

    // Act
    const findings = listLeafClashFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([
      buildEntryFinding(FindingCode.LeafClash, 'r-a', 'r-b', 'a.json:k', FILE_A),
      buildEntryFinding(FindingCode.LeafClash, 'r-b', 'r-b', 'a.json:k', FILE_B),
      buildEntryFinding(FindingCode.LeafClash, 'r-a', 'r-b', 'a.json:r', FILE_A),
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly name: string;
    readonly texts: readonly [
      string,
      string,
    ];
  }>([
    {
      condition: 'one gives the place a map and the other a scalar',
      name: 'a.json:shape',
      texts: [
        'a.json: { shape: { a: 1 } }',
        'a.json: { shape: 3 }',
      ],
    },
    {
      condition: 'one gives the place an empty map and the other a scalar',
      name: 'a.json:m',
      texts: [
        'a.json: { m: {} }',
        'a.json: { m: 3 }',
      ],
    },
    {
      condition:
        'one writes the leaf from a unit start and the other without one, by the first name',
      name: `\${unit.top}/a.json:k`,
      texts: [
        `\${unit.top}/a.json: { k: 1 }`,
        'a.json: { k: 2 }',
      ],
    },
  ])('should find the clash of two entries once when $condition', ({ name, texts }) => {
    // Act
    const findings = listLeafClashFindings(book, [
      buildRuleEntry('r-a', texts[0]),
      buildRuleEntry('r-b', texts[1]),
    ]);

    // Assert
    expect(findings).toStrictEqual([
      buildEntryFinding(FindingCode.LeafClash, 'r-a', 'r-b', name, FILE_A),
    ]);
  });

  it('should find the clashes of an entry in code-point order of their leaves when it writes them out of order', () => {
    // Arrange
    const entries = [
      buildRuleEntry('r-a', 'a.json: { z: 1, b: 1 }'),
      buildRuleEntry('r-b', 'a.json: { z: 2, b: 2 }'),
    ];

    // Act
    const findings = listLeafClashFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([
      buildEntryFinding(FindingCode.LeafClash, 'r-a', 'r-b', 'a.json:b', FILE_A),
      buildEntryFinding(FindingCode.LeafClash, 'r-a', 'r-b', 'a.json:z', FILE_A),
    ]);
  });

  it('should find each pair of entries that write a leaf apart once, in the order the entries come', () => {
    // Arrange
    const entries = [
      buildRuleEntry('r-a', 'a.json: { k: 1 }'),
      buildRuleEntry('r-b', 'a.json: { k: 2 }'),
      buildRuleEntry('r-c', 'a.json: { k: 3 }'),
    ];

    // Act
    const findings = listLeafClashFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([
      buildEntryFinding(FindingCode.LeafClash, 'r-a', 'r-b', 'a.json:k', FILE_A),
      buildEntryFinding(FindingCode.LeafClash, 'r-a', 'r-c', 'a.json:k', FILE_A),
      buildEntryFinding(FindingCode.LeafClash, 'r-b', 'r-c', 'a.json:k', FILE_B),
    ]);
  });

  it('should name the clash by the rule that sorts first when its entry comes later from a file that sorts later', () => {
    // Arrange
    const file = 'core/_code/presets/z-tool.yaml#r-a';
    const entries = [
      buildRuleEntry('r-b', 'a.json: { k: 2 }'),
      {
        ...buildRuleEntry('r-a', 'a.json: { k: 1 }'),
        file,
      },
    ];

    // Act
    const findings = listLeafClashFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([
      buildEntryFinding(FindingCode.LeafClash, 'r-a', 'r-b', 'a.json:k', file),
    ]);
  });
});

describe('listLiteralFindings', () => {
  it("should find a literal that writes a value in force of its rule's parameters, or a glob of a concept it names", () => {
    // Arrange
    const entries = [
      buildRuleEntry(
        'r-a',
        `a.json: { l: 101, k: "100", globs: [src/**, "!lib/**", lib/, "\${marker.src-file}/**", other/*] }`,
      ),
      buildRuleEntry('r-b', 'b.json: { k: [kb, ka], n: [], p: src/shared, q: x }'),
      buildRuleEntry('r-nope', 'c.json: 100'),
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
      buildEntryFinding(FindingCode.EntryLiteralIsParameter, 'r-a', 'max-lines', '100', FILE_A),
      buildEntryFinding(FindingCode.EntryLiteralIsPlace, 'r-a', 'code', 'src/**', FILE_A),
      buildEntryFinding(FindingCode.EntryLiteralIsPlace, 'r-a', 'code', '!lib/**', FILE_A),
      buildEntryFinding(
        FindingCode.EntryLiteralIsParameter,
        'r-b',
        'folder-name',
        'shared',
        FILE_B,
      ),
      buildEntryFinding(
        FindingCode.EntryLiteralIsParameter,
        'r-b',
        'keep-list',
        '["ka","kb"]',
        FILE_B,
      ),
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly files: string;
  }>([
    {
      condition: 'holds a word of it inside a list',
      files: 'a.json: { k: [ka, [kb]] }',
    },
    {
      condition: 'holds only some of its words, or a word it lacks',
      files: 'a.json: { some: [ka], other: [ka, kx] }',
    },
  ])(
    "should find no literal in a list that $condition, for its rule's list parameter",
    ({ files }) => {
      // Act
      const findings = listLiteralFindings(book, {
        entries: [
          buildRuleEntry('r-b', files),
        ],
        named: new Map(),
      });

      // Assert
      expect(findings).toStrictEqual([]);
    },
  );

  it("should find a number or a padded text that writes its rule's number parameter, and no other number or a list", () => {
    // Arrange
    const entries = [
      buildRuleEntry('r-a', 'a.json: { l: 100 }'),
      buildEntry({
        files: readYamlMap('b.json: { l: " 100 " }'),
        slice: undefined,
      }),
      buildRuleEntry('r-a', 'c.json: { l: 101, m: [] }'),
    ];

    // Act
    const findings = listLiteralFindings(book, {
      entries,
      named: new Map(),
    });

    // Assert
    expect(findings).toStrictEqual([
      buildEntryFinding(FindingCode.EntryLiteralIsParameter, 'r-a', 'max-lines', '100', FILE_A),
      buildEntryFinding(
        FindingCode.EntryLiteralIsParameter,
        'r-a',
        'max-lines',
        '100',
        'core/presets/tool.yaml#r-a',
      ),
    ]);
  });

  it("should find a list in any order, of numbers too, or a text with slashes that writes its rule's parameter, and no empty list or blank text", () => {
    // Arrange
    const valueBook = buildPresetBook({
      'core/_code/rules/r-c.md': buildRule({
        statement: `Keep \${parameter.loose-list}, \${parameter.none-list}, \${parameter.blank-name}, \${parameter.folder-path} and \${parameter.port-list}.`,
      }),
      'core/_code/vocabulary.yaml': buildVocabulary({
        parameters: readYaml(`
          - { id: loose-list, type: list, default: [kb, ka], tighten: ~ }
          - { id: none-list, type: list, default: [], tighten: subset }
          - { id: blank-name, type: text, default: " ", tighten: ~ }
          - { id: folder-path, type: text, default: src/lib, tighten: ~ }
          - { id: port-list, type: list, default: ["80", "443"], tighten: subset }
        `),
      }),
    });
    const entries = [
      buildRuleEntry(
        'r-c',
        'c.json: { blank: " ", folder: src/lib, loose: [ka, kb], none: [], ports: [443, 80] }',
      ),
    ];

    // Act
    const findings = listLiteralFindings(valueBook, {
      entries,
      named: new Map(),
    });

    // Assert
    expect(findings).toStrictEqual([
      buildEntryFinding(
        FindingCode.EntryLiteralIsParameter,
        'r-c',
        'folder-path',
        'src/lib',
        FILE_C,
      ),
      buildEntryFinding(
        FindingCode.EntryLiteralIsParameter,
        'r-c',
        'loose-list',
        '["kb","ka"]',
        FILE_C,
      ),
      buildEntryFinding(
        FindingCode.EntryLiteralIsParameter,
        'r-c',
        'port-list',
        '["443","80"]',
        FILE_C,
      ),
    ]);
  });

  it('should find a key that writes a glob of each concept its rule names, in code-point order of the concepts', () => {
    // Arrange
    const entries = [
      buildRuleEntry('r-a', 'a.json: { src/**: 1 }'),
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
      buildEntryFinding(FindingCode.EntryLiteralIsPlace, 'r-a', 'code', 'src/**', FILE_A),
      buildEntryFinding(FindingCode.EntryLiteralIsPlace, 'r-a', 'src-file', 'src/**', FILE_A),
    ]);
  });
});
