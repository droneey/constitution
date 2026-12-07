import { describe, expect, it } from 'bun:test';

import { buildConcept, buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlMap } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { createJoin } from '../../../place/value-objects';
import { join as placeJoin } from '../../../place/value-objects/__tests__/join.fixtures';
import { SpliceForm } from '../../value-objects';
import { buildMarker, buildRegex } from '../../value-objects/__tests__/preset-settings.fixtures';
import { listPlaceFindings, listSplitFindings } from '../place-laws.service';
import { buildEntry, buildGlobMarker, buildPresetBook } from './preset-laws.fixtures';

const FILE_A = 'core/_code/presets/tool.yaml#r-a';

const book = buildPresetBook({
  'core/_code/markers.yaml': {
    yaml: [
      buildGlobMarker({
        concept: 'pkg',
        globs: [
          'packages/*/',
        ],
        id: 'pkg.path',
        negatives: [],
        positives: [],
      }),
      buildGlobMarker({
        concept: 'module',
        globs: [
          '**/*.ts',
        ],
        id: 'module.path',
        negatives: [],
        positives: [
          'packages/a/x.ts',
          'x.ts',
        ],
      }),
      buildGlobMarker({
        concept: 'deep-module',
        globs: [
          '**/*.py',
        ],
        id: 'deep-module.path',
        negatives: [
          'top.py',
        ],
        positives: [
          'packages/a/x.py',
          'packages/a/sub/y.py',
        ],
      }),
      buildGlobMarker({
        concept: 'mixed',
        globs: [
          'x/',
          'y.ts',
        ],
        id: 'mixed.path',
        negatives: [],
        positives: [],
      }),
      buildGlobMarker({
        concept: 'unranked',
        globs: [
          'a/*/',
          'b/*/c/',
        ],
        id: 'unranked.path',
        negatives: [],
        positives: [],
      }),
      buildGlobMarker({
        concept: 'negged',
        globs: [
          'src/**',
          '!src/gen/**',
        ],
        id: 'negged.path',
        negatives: [],
        positives: [],
      }),
      buildGlobMarker({
        concept: 'twice',
        globs: [
          'a/**',
          '!a/b/**',
        ],
        id: 'twice.one',
        negatives: [],
        positives: [],
      }),
      buildGlobMarker({
        concept: 'twice',
        globs: [
          'c/**',
          '!c/d/**',
        ],
        id: 'twice.two',
        negatives: [],
        positives: [],
      }),
      buildGlobMarker({
        concept: 'inexact',
        globs: [
          'src/**',
          buildMarker('negged'),
        ],
        id: 'inexact.path',
        negatives: [],
        positives: [],
      }),
      buildGlobMarker({
        concept: 'pack',
        globs: [
          'packs/*/',
        ],
        id: 'pack.path',
        negatives: [],
        positives: [
          'packs/b/c/z.txt',
        ],
      }),
      buildGlobMarker({
        concept: 'unit',
        globs: [
          '**/*.u',
        ],
        id: 'unit.path',
        negatives: [
          'packs/a/sub/y.u',
        ],
        positives: [
          'packs/a/x.u',
        ],
      }),
      buildGlobMarker({
        concept: 'lone',
        globs: [
          '**/*.l',
        ],
        id: 'lone.path',
        negatives: [],
        positives: [
          'packs/a/x.l',
        ],
      }),
      buildGlobMarker({
        concept: 'outer',
        globs: [
          '**/*.o',
        ],
        id: 'outer.path',
        negatives: [],
        positives: [
          'packs/a/sub/y.o',
        ],
      }),
      buildGlobMarker({
        concept: 'stray',
        globs: [
          'nothing/',
        ],
        id: 'stray.path',
        negatives: [],
        positives: [
          'packs/b/c/w.l',
        ],
      }),
    ],
  },
  'core/_code/vocabulary.yaml': {
    yaml: buildMap({
      concepts: [
        buildConcept({
          id: 'pkg',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'module',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'deep-module',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'empty-c',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'mixed',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'unranked',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'negged',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'twice',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'inexact',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'pack',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'unit',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'lone',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'outer',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'stray',
          kindOf: 'artefact',
        }),
      ],
      'fact-types': [],
      parameters: [],
    }),
  },
});

const createFinding = (code: FindingCode, detail: readonly string[]): Finding => ({
  code,
  detail,
  family: LawFamily.PresetEntries,
  subject: 'r-a',
});

const buildSplit = (name: string, reason: FindingReason): Finding =>
  createFinding(FindingCode.JoinUnwritable, [
    name,
    reason,
    FILE_A,
  ]);

describe('listPlaceFindings', () => {
  it.each<{
    readonly condition: string;
    readonly files: YamlMap;
    readonly found: readonly Finding[];
  }>([
    {
      condition: 'it writes places that join nothing and a part never tested inside its instance',
      files: buildMap({
        'a.json': buildMap({
          e: buildRegex(buildMarker('empty-c')),
          p: buildRegex(`${buildMarker('pkg')}/${buildMarker('module')}`),
          q: buildRegex(`${buildMarker('pkg')}/${buildMarker('deep-module')}`),
          c: buildRegex(`${buildMarker('module')}/${buildMarker('pkg')}`),
          n: 'plain',
        }),
      }),
      found: [
        createFinding(FindingCode.JoinEmpty, [
          'empty-c',
          FILE_A,
        ]),
        createFinding(FindingCode.PartInInstanceUntested, [
          'pkg',
          'module',
          FILE_A,
        ]),
        createFinding(FindingCode.JoinEmpty, [
          'module/pkg',
          FILE_A,
        ]),
      ],
    },
    {
      condition:
        'it writes module names of a place, one that holds a `!` and no split law judging them beside paths',
      files: buildMap({
        'a.json': buildMap({
          sources: [
            buildMarker('deep-module.module'),
            buildMarker('negged.module'),
          ],
        }),
      }),
      found: [
        createFinding(FindingCode.JoinUnwritable, [
          'negged',
          SpliceForm.Module,
          FILE_A,
        ]),
      ],
    },
    {
      condition: 'it writes instances read of concepts that have none, are mixed or are unranked',
      files: buildMap({
        'a.json': buildMap({
          f: buildRegex(buildMarker('empty-c')),
          g: buildRegex(buildMarker('pkg')),
          h: buildRegex(buildMarker('mixed')),
          i: buildRegex(buildMarker('unranked')),
          l: buildRegex(`${buildMarker('pkg')}/${buildMarker('deep-module')}`),
          v: [
            '^$1',
          ],
        }),
      }),
      found: [
        createFinding(FindingCode.JoinEmpty, [
          'empty-c',
          FILE_A,
        ]),
        createFinding(FindingCode.BackreferenceWithoutInstance, [
          'mixed',
          FILE_A,
        ]),
        createFinding(FindingCode.JoinUnwritable, [
          'unranked',
          FindingReason.Instance,
          FILE_A,
        ]),
      ],
    },
    {
      condition: 'it writes a backreference where no place captures an instance',
      files: buildMap({
        'a.json': buildMap({
          k: buildRegex(buildMarker('module')),
          n: 3,
          t: 'plain',
          v: [
            '$1/x',
          ],
        }),
      }),
      found: [
        createFinding(FindingCode.BackreferenceWithoutInstance, [
          FindingReason.NoInstance,
          FILE_A,
        ]),
      ],
    },
    {
      condition: 'it writes splices that join nothing or that no flat list writes',
      files: buildMap({
        [`${buildMarker('negged')}/x`]: [
          `!${buildMarker('negged')}`,
          buildMarker('negged'),
          buildMarker('twice'),
          buildMarker('inexact'),
          buildMarker('empty-c'),
        ],
      }),
      found: [
        createFinding(FindingCode.JoinUnwritable, [
          'negged',
          'key',
          FILE_A,
        ]),
        createFinding(FindingCode.JoinUnwritable, [
          'negged',
          'negated',
          FILE_A,
        ]),
        createFinding(FindingCode.JoinUnwritable, [
          'twice',
          'plain',
          FILE_A,
        ]),
        createFinding(FindingCode.JoinUnwritable, [
          'inexact',
          'plain',
          FILE_A,
        ]),
        createFinding(FindingCode.JoinEmpty, [
          'empty-c',
          FILE_A,
        ]),
      ],
    },
    {
      condition:
        'it writes a part tested inside and outside its instance, a fixture it must not mark among them',
      files: buildMap({
        'a.json': buildMap({
          u: buildRegex(`${buildMarker('pack')}/${buildMarker('unit')}`),
        }),
      }),
      found: [],
    },
    {
      condition:
        "it writes parts tested only inside or only outside their instance, whatever another marker's fixtures hold",
      files: buildMap({
        'a.json': buildMap({
          l: buildRegex(`${buildMarker('pack')}/${buildMarker('lone')}`),
          o: buildRegex(`${buildMarker('pack')}/${buildMarker('outer')}`),
        }),
      }),
      found: [
        createFinding(FindingCode.PartInInstanceUntested, [
          'pack',
          'lone',
          FILE_A,
        ]),
        createFinding(FindingCode.PartInInstanceUntested, [
          'pack',
          'outer',
          FILE_A,
        ]),
      ],
    },
    {
      condition: 'it writes a backreference and no place',
      files: buildMap({
        'a.json': buildMap({
          v: [
            '$1/x',
          ],
        }),
      }),
      found: [],
    },
    {
      condition: "it captures an instance by a part's whole, which is mixed",
      files: buildMap({
        'a.json': buildMap({
          m: buildRegex(`${buildMarker('mixed')}/${buildMarker('module')}`),
          v: [
            '$1/x',
          ],
        }),
      }),
      found: [
        createFinding(FindingCode.PartInInstanceUntested, [
          'mixed',
          'module',
          FILE_A,
        ]),
      ],
    },
    {
      condition: 'it splits places into two lists of a map',
      files: buildMap({
        'a.yml': buildMap({
          ok: buildMap({
            files: [
              buildMarker('negged.include'),
              3,
            ],
            ignores: [
              buildMarker('negged.exclude'),
              buildMarker('module'),
            ],
          }),
          leak: buildMap({
            files: [
              buildMarker('twice.include'),
            ],
            ignores: [
              buildMarker('twice.exclude'),
            ],
          }),
          pair: buildMap({
            files: [
              buildMarker('negged.include'),
              buildMarker('module.include'),
              buildMarker('negged.include'),
            ],
            ignores: [
              buildMarker('negged.exclude'),
            ],
          }),
          'beside-place': buildMap({
            files: [
              buildMarker('negged.include'),
              buildMarker('module'),
            ],
            ignores: [
              buildMarker('negged.exclude'),
            ],
          }),
          'beside-glob': buildMap({
            files: [
              buildMarker('negged.include'),
              'lib/**',
            ],
            ignores: [
              buildMarker('negged.exclude'),
            ],
          }),
          half: buildMap({
            files: [
              buildMarker('negged.include'),
            ],
          }),
          'exclude-alone': buildMap({
            ignores: [
              buildMarker('negged.exclude'),
            ],
          }),
          free: buildMap({
            files: [
              buildMarker('module.include'),
            ],
          }),
          mixed: buildMap({
            files: [
              buildMarker('negged.include'),
              '!keep/**',
            ],
            ignores: [
              buildMarker('negged.exclude'),
              buildMarker('negged'),
              `!${buildMarker('module')}`,
            ],
          }),
          'stray-exclude': buildMap({
            files: [
              buildMarker('negged.include'),
              buildMarker('twice.exclude'),
            ],
            ignores: [
              buildMarker('negged.exclude'),
            ],
          }),
          'free-beside': buildMap({
            files: [
              buildMarker('module.include'),
              'lib/**',
            ],
          }),
          'both-and-more': buildMap({
            files: [
              buildMarker('negged.include'),
              buildMarker('negged.exclude'),
            ],
            ignores: [
              buildMarker('negged.include'),
            ],
          }),
          'one-half': buildMap({
            files: [
              buildMarker('negged.include'),
              buildMarker('twice.include'),
            ],
            ignores: [
              buildMarker('negged.exclude'),
            ],
          }),
        }),
        lines: [
          buildMarker('negged.include'),
          buildMarker('negged.exclude'),
        ],
        'lines-include': [
          buildMarker('negged.include'),
        ],
      }),
      found: [
        buildSplit('twice', FindingReason.Leak),
        buildSplit('negged, module', FindingReason.Leak),
        buildSplit('negged', FindingReason.Leak),
        buildSplit('negged', FindingReason.Leak),
        buildSplit('negged', FindingReason.Partial),
        buildSplit('negged', FindingReason.Partial),
        buildSplit('!keep/**', FindingReason.Mixed),
        buildSplit(buildMarker('negged'), FindingReason.Mixed),
        buildSplit(`!${buildMarker('module')}`, FindingReason.Mixed),
        buildSplit('twice', FindingReason.Partial),
        buildSplit('negged', FindingReason.Partial),
        buildSplit('negged, twice', FindingReason.Leak),
        buildSplit('twice', FindingReason.Partial),
        buildSplit('negged', FindingReason.Partial),
        buildSplit('negged', FindingReason.Partial),
      ],
    },
  ])('should find what an entry breaks when $condition', ({ files, found }) => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files,
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listPlaceFindings(book, entries, undefined);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});

describe('listPlaceFindings with a join of its own', () => {
  it("should read each entry's places in the join it is given, as a unit's declared chapters give it", () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'a.json': [
            buildMarker('module'),
          ],
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
    ];
    const join = createJoin({
      kindsOf: (concept) =>
        new Set([
          concept,
        ]),
      markers: new Map(),
      scope: new Set(),
    });

    // Act
    const findings = listPlaceFindings(book, entries, {
      join,
      markers: [],
    });

    // Assert
    expect(findings).toStrictEqual([
      createFinding(FindingCode.JoinEmpty, [
        'module',
        FILE_A,
      ]),
    ]);
  });
});

describe('listPlaceFindings of a unit', () => {
  it('should leave a split to the unit, which judges it after merge', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'core',
        files: buildMap({
          'sg.yml': buildMap({
            files: [
              buildMarker('area.include'),
            ],
          }),
        }),
        rule: 'r-a',
        slice: '_code',
        with: [],
      }),
    ];

    // Act
    const findings = listPlaceFindings(book, entries, {
      join: placeJoin,
      markers: [],
    });

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

describe('listSplitFindings', () => {
  it('should judge a map once over every write that writes it, each finding on the entry that writes its item', () => {
    // Arrange
    const buildWrite = (rule: string, files: ReturnType<typeof buildMap>) => ({
      file: `core/_code/presets/tool.yaml#${rule}`,
      files,
      join: placeJoin,
      rule,
    });

    // Act
    const findings = listSplitFindings([
      buildWrite(
        'r-a',
        buildMap({
          'sg.yml': buildMap({
            files: [
              buildMarker('area.include'),
            ],
          }),
        }),
      ),
      buildWrite(
        'r-b',
        buildMap({
          'sg.yml': buildMap({
            files: [
              'lib/**',
            ],
            ignores: [
              buildMarker('area.exclude'),
              '!x/**',
            ],
          }),
        }),
      ),
    ]);

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.JoinUnwritable,
        detail: [
          'area',
          FindingReason.Leak,
          'core/_code/presets/tool.yaml#r-a',
        ],
        family: LawFamily.PresetEntries,
        subject: 'r-a',
      },
      {
        code: FindingCode.JoinUnwritable,
        detail: [
          '!x/**',
          FindingReason.Mixed,
          'core/_code/presets/tool.yaml#r-b',
        ],
        family: LawFamily.PresetEntries,
        subject: 'r-b',
      },
    ]);
  });
});
