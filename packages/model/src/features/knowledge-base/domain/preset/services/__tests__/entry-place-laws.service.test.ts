import { describe, expect, it } from 'bun:test';

import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import {
  createFinding,
  FindingCode,
  FindingReason,
  LawFamily,
} from '../../../finding/value-objects';
import { presetsVariable } from '../../value-objects';
import {
  listEntryNameFindings,
  listFileFindings,
  listMisplacedFindings,
  listSliceFindings,
  listWithImpliedFindings,
} from '../entry-place-laws.service';
import {
  buildBase,
  buildEntry,
  buildJoinedPresetBook,
  buildPresetBook,
  buildRule,
  buildRuleEntry,
  emptyVocabularyFile,
  noMarkers,
} from './preset-laws.fixtures';

const CORE_ENTRY = 'core/_code/presets/tool.yaml#r-a';

const RUFF_ENTRY = 'ruff/_code/presets/tool.yaml#r-a';

const book = buildPresetBook({});

const prepareFinding =
  (family: LawFamily, code: FindingCode) =>
  (subject: string, ...detail: readonly string[]): Finding =>
    createFinding(family, code, {
      detail,
      subject,
    });

const buildMisplacedRecord = prepareFinding(LawFamily.Books, FindingCode.RecordMisplaced);

const buildMisplaced = prepareFinding(LawFamily.Books, FindingCode.Misplaced);

const buildWithImplied = prepareFinding(LawFamily.With, FindingCode.WithImplied);

const buildLayoutRestated = prepareFinding(LawFamily.Lints, FindingCode.LayoutRestated);

describe('listSliceFindings', () => {
  it('should find an entry at a chapter level or in another slice than its rule, and a base in a slice', () => {
    // Arrange
    const presets = {
      bases: [
        buildBase({
          slice: '_code',
        }),
        buildBase({}),
      ],
      entries: [
        buildEntry({
          slice: undefined,
        }),
        buildEntry({}),
        buildEntry({
          slice: '_other',
        }),
        buildEntry({
          rule: 'r-nope',
          slice: '_other',
        }),
      ],
    };

    // Act
    const findings = listSliceFindings(book, presets);

    // Assert
    expect(findings).toStrictEqual([
      buildMisplacedRecord('core/presets/tool.yaml#r-a', 'r-a', FindingReason.ChapterLevel),
      buildMisplacedRecord('core/_other/presets/tool.yaml#r-a', 'r-a', 'code'),
      buildMisplacedRecord('core/_code/presets/tool.yaml#', '*', 'code'),
    ]);
  });
});

describe('listMisplacedFindings', () => {
  it('should find an entry or a base whose condition is more specific than its chapter, never less', () => {
    // Arrange
    const onPython = {
      with: [
        'python',
      ],
    };
    const presets = {
      bases: [
        buildBase(onPython),
        buildBase({
          ...onPython,
          slice: '_code',
        }),
        buildBase({
          ...onPython,
          chapter: 'ruff',
        }),
      ],
      entries: [
        buildEntry({
          with: [
            'python',
            'nope',
          ],
        }),
        buildEntry({
          ...onPython,
          chapter: 'ruff',
        }),
      ],
    };

    // Act
    const findings = listMisplacedFindings(book, presets);

    // Assert
    expect(findings).toStrictEqual([
      buildMisplaced(CORE_ENTRY, 'r-a', 'core', 'python'),
      buildMisplaced('core/presets/tool.yaml#python', '*', 'core', 'python'),
    ]);
  });
});

describe('listWithImpliedFindings', () => {
  it('should find each condition its chapter or another condition already implies once, and no other', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'ruff',
        with: [
          'python',
          'ruff',
          'toml',
        ],
      }),
      buildEntry({
        with: [
          'ruff',
          'python',
          'toml',
        ],
      }),
    ];

    // Act
    const findings = listWithImpliedFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([
      buildWithImplied(RUFF_ENTRY, 'r-a', 'python', 'ruff'),
      buildWithImplied(RUFF_ENTRY, 'r-a', 'ruff', 'ruff'),
      buildWithImplied(CORE_ENTRY, 'r-a', 'python', 'ruff'),
    ]);
  });
});

describe('listEntryNameFindings', () => {
  it('should find each rule, parameter, marker and chapter an entry or a base names that the book lacks', () => {
    // Arrange
    const presets = {
      bases: [
        buildBase({
          with: [
            'ghost',
          ],
        }),
      ],
      entries: [
        buildEntry({
          files: readYamlMap(`
            a.json:
              k: \${parameter.max-lines} \${parameter.nope}
              l: \${marker.src-file}
              m: \${marker.nope}
          `),
          rule: 'r-nope',
          with: [
            'python',
            'gone',
          ],
        }),
      ],
    };

    // Act
    const findings = listEntryNameFindings(book, presets);

    // Assert
    expect(findings).toStrictEqual([
      prepareFinding(LawFamily.Names, FindingCode.NamesNothing)('core', 'tool', 'entry', 'r-nope'),
      prepareFinding(LawFamily.Parameters, FindingCode.NamesNothing)(
        'core',
        'tool',
        'preset',
        'nope',
      ),
      prepareFinding(LawFamily.Terms, FindingCode.NamesNothing)('core', 'tool', 'preset', 'nope'),
      prepareFinding(LawFamily.Names, FindingCode.NamesNothing)('core', 'tool', 'with', 'gone'),
      prepareFinding(LawFamily.Names, FindingCode.NamesNothing)('core', 'tool', 'with', 'ghost'),
    ]);
  });

  it("should find an entry of a required book's rule that lies outside what its place sees", () => {
    // Arrange
    const joined = buildJoinedPresetBook(
      {},
      {
        'core/_code/rules/r-in.md': buildRule({
          statement: 'Keep it in.',
        }),
        'core/_other/markers.yaml': noMarkers,
        'core/_other/rules/r-out.md': buildRule({
          statement: 'Keep it out.',
        }),
        'core/_other/vocabulary.yaml': emptyVocabularyFile,
      },
    );
    const presets = {
      bases: [],
      entries: [
        buildEntry({
          rule: 'lib/r-in',
        }),
        buildEntry({
          rule: 'lib/r-out',
        }),
        buildEntry({}),
      ],
    };

    // Act
    const findings = listEntryNameFindings(joined, presets);

    // Assert
    expect(findings).toStrictEqual([
      prepareFinding(LawFamily.Names, FindingCode.EntryOutsideScope)(
        'core/_code/presets/tool.yaml#lib/r-out',
        'lib/r-out',
        'lib/core:other',
      ),
    ]);
  });
});

describe('listFileFindings', () => {
  it("should find a file under another chapter's presets and a text that restates the presets layout", () => {
    // Arrange
    const presets = {
      bases: [
        buildBase({
          chapter: 'ruff',
          files: readYamlMap('a.txt: [see .droneey here, 3]'),
        }),
        buildBase({
          chapter: 'ruff',
          files: readYamlMap('b.txt: .droneey'),
          slice: '_code',
        }),
      ],
      entries: [
        buildEntry({
          chapter: 'ruff',
          files: readYamlMap(`
            ${presetsVariable}/python/x.json !json: {}
            ${presetsVariable}/ruff/y.json: { .droneey: !regex .droneey }
          `),
        }),
      ],
    };

    // Act
    const findings = listFileFindings(presets);

    // Assert
    expect(findings).toStrictEqual([
      prepareFinding(LawFamily.Books, FindingCode.PresetFileMisplaced)(
        RUFF_ENTRY,
        'r-a',
        `${presetsVariable}/python/x.json`,
      ),
      buildLayoutRestated('r-a', 'entry', '.droneey', RUFF_ENTRY),
      buildLayoutRestated(
        'ruff/presets/tool.yaml#',
        'base',
        'see .droneey here',
        'ruff/presets/tool.yaml#',
      ),
    ]);
  });

  it('should show the first 80 characters of a long text that restates the presets layout', () => {
    // Arrange
    const presets = {
      bases: [],
      entries: [
        buildRuleEntry('r-a', `a.txt: .droneey ${'x'.repeat(80)}`),
      ],
    };

    // Act
    const findings = listFileFindings(presets);

    // Assert
    expect(findings).toStrictEqual([
      buildLayoutRestated('r-a', 'entry', `.droneey ${'x'.repeat(71)}`, CORE_ENTRY),
    ]);
  });
});
