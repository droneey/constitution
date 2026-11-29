import { describe, expect, it } from 'bun:test';

import { conceptOf, mapOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlMap } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { createJoin } from '../../../place/value-objects';
import { markerOf, regexOf } from '../../value-objects/__tests__/preset-settings.fixtures';
import { listPlaceFindings } from '../place-laws.service';
import { entryOf, globMarkerOf, presetBookOf } from './preset-laws.fixtures';

const FILE_A = 'core/_code/presets/tool.yaml#r-a';

const book = presetBookOf({
  'core/_code/markers.yaml': {
    yaml: [
      globMarkerOf({
        concept: 'pkg',
        globs: [
          'packages/*/',
        ],
        id: 'pkg.path',
        negatives: [],
        positives: [],
      }),
      globMarkerOf({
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
      globMarkerOf({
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
      globMarkerOf({
        concept: 'mixed',
        globs: [
          'x/',
          'y.ts',
        ],
        id: 'mixed.path',
        negatives: [],
        positives: [],
      }),
      globMarkerOf({
        concept: 'unranked',
        globs: [
          'a/*/',
          'b/*/c/',
        ],
        id: 'unranked.path',
        negatives: [],
        positives: [],
      }),
      globMarkerOf({
        concept: 'negged',
        globs: [
          'src/**',
          '!src/gen/**',
        ],
        id: 'negged.path',
        negatives: [],
        positives: [],
      }),
      globMarkerOf({
        concept: 'twice',
        globs: [
          'a/**',
          '!a/b/**',
        ],
        id: 'twice.one',
        negatives: [],
        positives: [],
      }),
      globMarkerOf({
        concept: 'twice',
        globs: [
          'c/**',
          '!c/d/**',
        ],
        id: 'twice.two',
        negatives: [],
        positives: [],
      }),
      globMarkerOf({
        concept: 'inexact',
        globs: [
          'src/**',
          markerOf('negged'),
        ],
        id: 'inexact.path',
        negatives: [],
        positives: [],
      }),
      globMarkerOf({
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
      globMarkerOf({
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
      globMarkerOf({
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
      globMarkerOf({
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
      globMarkerOf({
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
    yaml: mapOf({
      concepts: [
        conceptOf({
          id: 'pkg',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'module',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'deep-module',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'empty-c',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'mixed',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'unranked',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'negged',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'twice',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'inexact',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'pack',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'unit',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'lone',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'outer',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'stray',
          kindOf: 'artefact',
        }),
      ],
      'fact-types': [],
      parameters: [],
    }),
  },
});

const findingOf = (code: FindingCode, detail: readonly string[]): Finding => ({
  code,
  detail,
  family: LawFamily.PresetEntries,
  subject: 'r-a',
});

describe('listPlaceFindings', () => {
  it.each<{
    readonly condition: string;
    readonly files: YamlMap;
    readonly found: readonly Finding[];
  }>([
    {
      condition: 'it writes places that join nothing and a part never tested inside its instance',
      files: mapOf({
        'a.json': mapOf({
          e: regexOf(markerOf('empty-c')),
          p: regexOf(`${markerOf('pkg')}/${markerOf('module')}`),
          q: regexOf(`${markerOf('pkg')}/${markerOf('deep-module')}`),
          c: regexOf(`${markerOf('module')}/${markerOf('pkg')}`),
          n: 'plain',
        }),
      }),
      found: [
        findingOf(FindingCode.JoinEmpty, [
          'empty-c',
          FILE_A,
        ]),
        findingOf(FindingCode.PartInInstanceUntested, [
          'pkg',
          'module',
          FILE_A,
        ]),
        findingOf(FindingCode.JoinEmpty, [
          'module/pkg',
          FILE_A,
        ]),
      ],
    },
    {
      condition: 'it writes instances read of concepts that have none, are mixed or are unranked',
      files: mapOf({
        'a.json': mapOf({
          f: regexOf(
            mapOf({
              instance: '$2',
              of: markerOf('empty-c'),
            }),
          ),
          g: regexOf(markerOf('pkg')),
          h: regexOf(markerOf('mixed')),
          i: regexOf(markerOf('unranked')),
          l: regexOf(`${markerOf('pkg')}/${markerOf('deep-module')}`),
        }),
      }),
      found: [
        findingOf(FindingCode.JoinEmpty, [
          'empty-c',
          FILE_A,
        ]),
        findingOf(FindingCode.BackreferenceWithoutInstance, [
          'mixed',
          FILE_A,
        ]),
        findingOf(FindingCode.JoinUnwritable, [
          'unranked',
          FindingReason.Instance,
          FILE_A,
        ]),
        findingOf(FindingCode.BackreferenceWithoutInstance, [
          'empty-c',
          FILE_A,
        ]),
      ],
    },
    {
      condition: 'it writes a backreference where no place captures an instance',
      files: mapOf({
        'a.json': mapOf({
          k: regexOf(markerOf('module')),
          n: 3,
          t: 'plain',
          v: [
            '$1/x',
          ],
        }),
      }),
      found: [
        findingOf(FindingCode.BackreferenceWithoutInstance, [
          FindingReason.NoInstance,
          FILE_A,
        ]),
      ],
    },
    {
      condition: 'it writes splices that join nothing or that no flat list writes',
      files: mapOf({
        [`${markerOf('negged')}/x`]: [
          `!${markerOf('negged')}`,
          markerOf('negged'),
          markerOf('twice'),
          markerOf('inexact'),
          markerOf('empty-c'),
        ],
      }),
      found: [
        findingOf(FindingCode.JoinUnwritable, [
          'negged',
          'key',
          FILE_A,
        ]),
        findingOf(FindingCode.JoinUnwritable, [
          'negged',
          'negated',
          FILE_A,
        ]),
        findingOf(FindingCode.JoinUnwritable, [
          'twice',
          'plain',
          FILE_A,
        ]),
        findingOf(FindingCode.JoinUnwritable, [
          'inexact',
          'plain',
          FILE_A,
        ]),
        findingOf(FindingCode.JoinEmpty, [
          'empty-c',
          FILE_A,
        ]),
      ],
    },
    {
      condition:
        'it writes a part tested inside and outside its instance, a fixture it must not mark among them',
      files: mapOf({
        'a.json': mapOf({
          u: regexOf(`${markerOf('pack')}/${markerOf('unit')}`),
        }),
      }),
      found: [],
    },
    {
      condition:
        "it writes parts tested only inside or only outside their instance, whatever another marker's fixtures hold",
      files: mapOf({
        'a.json': mapOf({
          l: regexOf(`${markerOf('pack')}/${markerOf('lone')}`),
          o: regexOf(`${markerOf('pack')}/${markerOf('outer')}`),
        }),
      }),
      found: [
        findingOf(FindingCode.PartInInstanceUntested, [
          'pack',
          'lone',
          FILE_A,
        ]),
        findingOf(FindingCode.PartInInstanceUntested, [
          'pack',
          'outer',
          FILE_A,
        ]),
      ],
    },
    {
      condition: 'it captures an instance and reads the same instance of a concept that has one',
      files: mapOf({
        'a.json': mapOf({
          f: regexOf(
            mapOf({
              instance: '$2',
              of: markerOf('pkg'),
            }),
          ),
          g: regexOf(markerOf('pkg')),
        }),
      }),
      found: [],
    },
    {
      condition: 'it writes a backreference and no place',
      files: mapOf({
        'a.json': mapOf({
          v: [
            '$1/x',
          ],
        }),
      }),
      found: [],
    },
    {
      condition: "it captures an instance by a part's whole, which is mixed",
      files: mapOf({
        'a.json': mapOf({
          m: regexOf(`${markerOf('mixed')}/${markerOf('module')}`),
          v: [
            '$1/x',
          ],
        }),
      }),
      found: [
        findingOf(FindingCode.PartInInstanceUntested, [
          'mixed',
          'module',
          FILE_A,
        ]),
      ],
    },
  ])('should find what an entry breaks when $condition', ({ files, found }) => {
    // Arrange
    const entries = [
      entryOf({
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
      entryOf({
        chapter: 'core',
        files: mapOf({
          'a.json': [
            markerOf('module'),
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
      findingOf(FindingCode.JoinEmpty, [
        'module',
        FILE_A,
      ]),
    ]);
  });
});
