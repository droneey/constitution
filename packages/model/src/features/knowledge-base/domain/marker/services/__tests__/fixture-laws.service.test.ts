import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { writeVariable } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { presetsVariable } from '../../../preset/value-objects';
import type { TreeRun } from '../../value-objects';
import { FixtureOutcome } from '../../value-objects';
import { listFixtureFindings, listTreeQueries } from '../fixture-laws.service';
import type { MarkerOf } from './marker-book.fixtures';
import { buildMarker, readMarkerBook } from './marker-book.fixtures';

const extWord = writeVariable('parameter.ext-word');
const ghostWord = writeVariable('parameter.ghost-word');

const findFixtures = (
  marker: MarkerOf,
  trees: ReadonlyMap<string, TreeRun> = new Map(),
): readonly Finding[] => {
  const { read, values } = readMarkerBook({
    markers: {
      core: [
        buildMarker(marker),
      ],
    },
  });

  return listFixtureFindings(values, {
    markers: read.markers,
    trees,
  });
};

describe('listFixtureFindings', () => {
  it.each<{
    readonly condition: string;
    readonly marker: MarkerOf;
  }>([
    {
      condition: 'the marker is an event, which owes no fixtures',
      marker: {
        concept: 'spoon',
        form: {
          event: 'stop',
        },
        id: 'spoon.stop',
      },
    },
    {
      condition: 'the marker is a glob that marks its positives and none of its negatives',
      marker: {
        concept: 'spoon',
        form: {
          glob: [
            '**/*.spn',
            `**/*.${extWord}`,
          ],
        },
        id: 'spoon.path',
        neg: [
          'a.py',
        ],
        pos: [
          'a.spn',
          'a.txt',
        ],
      },
    },
    {
      condition:
        'the marker is a glob through the presets folder, which marks it under either name',
      marker: {
        concept: 'spoon',
        form: {
          glob: [
            `${presetsVariable}/**`,
          ],
        },
        id: 'spoon.presets',
        neg: [
          'presets/biome/biome.jsonc',
        ],
        pos: [
          `${presetsVariable}/biome/biome.jsonc`,
        ],
      },
    },
    {
      condition: 'the marker is a regex that marks its positives and none of its negatives',
      marker: {
        concept: 'spoon',
        form: {
          host: undefined,
          regex: String.raw`\bspoon\.${extWord}\b`,
        },
        id: 'spoon.content',
        neg: [
          'a fork',
        ],
        pos: [
          'a spoon.txt',
        ],
      },
    },
  ])('should find nothing when $condition', ({ marker }) => {
    // Act
    const findings = findFixtures(marker);

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it('should find a marker when it has no fixture on either side', () => {
    // Act
    const findings = findFixtures({
      concept: 'spoon',
      form: {
        glob: [
          '**/*.spn',
        ],
      },
      id: 'spoon.path',
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.MarkerWithoutFixtures,
        'spoon',
        'spoon.path',
        'pos',
      ],
      [
        FindingCode.MarkerWithoutFixtures,
        'spoon',
        'spoon.path',
        'neg',
      ],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly marker: MarkerOf;
  }>([
    {
      condition: 'the marker is a glob',
      marker: {
        concept: 'spoon',
        form: {
          glob: [
            '**/*.spn',
          ],
        },
        id: 'spoon.path',
        neg: [
          'b.spn',
        ],
        pos: [
          'a.txt',
        ],
      },
    },
    {
      condition: 'the marker is a regex',
      marker: {
        concept: 'spoon',
        form: {
          host: undefined,
          regex: String.raw`\bspoon\b`,
        },
        id: 'spoon.path',
        neg: [
          'a spoon',
        ],
        pos: [
          'a fork',
        ],
      },
    },
  ])('should find a positive it misses and a negative it marks when $condition', ({ marker }) => {
    // Act
    const findings = findFixtures(marker);

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.PositiveFixtureMissed,
        'spoon',
        'spoon.path',
        '1',
      ],
      [
        FindingCode.NegativeFixtureMatched,
        'spoon',
        'spoon.path',
        '1',
      ],
    ]);
  });

  it("should run a glob that reads another marker's place through the join", () => {
    // Arrange
    const { read, values } = readMarkerBook({
      markers: {
        core: [
          buildMarker({
            concept: 'fork',
            form: {
              glob: [
                '**/*.frk',
              ],
            },
            id: 'fork.path',
            neg: [
              'a.txt',
            ],
            pos: [
              'a.frk',
            ],
          }),
          buildMarker({
            concept: 'spoon',
            form: {
              glob: [
                writeVariable('marker.fork'),
              ],
            },
            id: 'spoon.forks',
            neg: [
              'a.frk',
            ],
            pos: [
              'b.frk',
            ],
          }),
        ],
      },
    });

    // Act
    const findings = listFixtureFindings(values, {
      markers: read.markers,
      trees: new Map(),
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.NegativeFixtureMatched,
        'spoon',
        'spoon.forks',
        '1',
      ],
    ]);
  });

  it('should find a positive a glob misses when the presets folder is renamed, its folder copied as text', () => {
    // Act
    const findings = findFixtures({
      concept: 'spoon',
      form: {
        glob: [
          '.droneey/constitution/presets.gen/**',
        ],
      },
      id: 'spoon.presets',
      neg: [
        'a.txt',
      ],
      pos: [
        `${presetsVariable}/ruff/ruff.toml`,
      ],
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.PositiveFixtureMissed,
        'spoon',
        'spoon.presets',
        '1 renamed',
      ],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly form: MarkerOf['form'];
  }>([
    {
      condition: 'the marker has a glob of no item',
      form: {
        glob: [],
      },
    },
    {
      condition: 'the marker has a glob that reads a parameter of no value',
      form: {
        glob: [
          `**/${ghostWord}`,
        ],
      },
    },
    {
      condition: 'the marker has a glob one of whose items reads a parameter of no value',
      form: {
        glob: [
          '**/*.spn',
          `**/${ghostWord}`,
        ],
      },
    },
    {
      condition: 'the marker has a regex that reads a parameter of no value',
      form: {
        host: undefined,
        regex: ghostWord,
      },
    },
    {
      condition: 'the marker has a regex that does not compile',
      form: {
        host: undefined,
        regex: '(spoon',
      },
    },
    {
      condition: 'the marker has a tree-sitter query no grammar ran',
      form: {
        host: undefined,
        'tree-sitter': buildMap({
          grammars: [
            'python',
          ],
          query: '(call)',
        }),
      },
    },
    {
      condition: 'the marker has no form',
      form: {},
    },
    {
      condition: 'the marker has a regex that writes no text',
      form: {
        regex: 3,
      },
    },
  ])('should find each fixture not run when $condition', ({ form }) => {
    // Act
    const findings = findFixtures({
      concept: 'spoon',
      form,
      id: 'spoon.path',
      neg: [
        'b',
      ],
      pos: [
        'a',
      ],
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.FixtureNotRun,
        'spoon',
        'spoon.path',
        'pos[1]',
      ],
      [
        FindingCode.FixtureNotRun,
        'spoon',
        'spoon.path',
        'neg[1]',
      ],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly marker: MarkerOf;
  }>([
    {
      condition: 'a glob reads it, which reads only an atom',
      found: [
        [
          FindingCode.FixtureNotRun,
          'spoon',
          'spoon.path',
          'pos[1]',
        ],
        [
          FindingCode.FixtureNotRun,
          'spoon',
          'spoon.path',
          'neg[1]',
        ],
      ],
      marker: {
        concept: 'spoon',
        form: {
          glob: [
            `**/*.${extWord}`,
          ],
        },
        id: 'spoon.path',
        neg: [
          'a.c',
        ],
        pos: [
          'a.a',
        ],
      },
    },
    {
      condition: 'a regex reads it as the alternation of its items',
      found: [],
      marker: {
        concept: 'spoon',
        form: {
          host: undefined,
          regex: `^${extWord}$`,
        },
        id: 'spoon.content',
        neg: [
          'c',
        ],
        pos: [
          'b',
        ],
      },
    },
  ])(
    'should run a marker whose parameter its chapter sets to a list when $condition',
    ({ found, marker }) => {
      // Arrange
      const { read, values } = readMarkerBook({
        markers: {
          ruff: [
            buildMarker(marker),
          ],
        },
        sets: {
          ruff: buildMap({
            'ext-word': buildMap({
              in: [],
              value: [
                'a',
                'b',
              ],
            }),
          }),
        },
      });

      // Act
      const findings = listFixtureFindings(values, {
        markers: read.markers,
        trees: new Map(),
      });

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );

  it("should read a tree-sitter marker's fixtures from its run", () => {
    // Arrange
    const trees = new Map<string, TreeRun>([
      [
        'spoon.call',
        {
          missingGrammars: [],
          negatives: [
            FixtureOutcome.Unmarked,
            FixtureOutcome.Marked,
          ],
          positives: [
            FixtureOutcome.Unmarked,
          ],
        },
      ],
    ]);

    // Act
    const findings = findFixtures(
      {
        concept: 'spoon',
        form: {
          host: undefined,
          'tree-sitter': buildMap({
            grammars: [
              'python',
            ],
            query: '(call)',
          }),
        },
        id: 'spoon.call',
        neg: [
          'x = 1',
          'spoon()',
        ],
        pos: [
          'spoon()',
        ],
      },
      trees,
    );

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.PositiveFixtureMissed,
        'spoon',
        'spoon.call',
        '1',
      ],
      [
        FindingCode.NegativeFixtureMatched,
        'spoon',
        'spoon.call',
        '2',
      ],
    ]);
  });

  it('should find each grammar a run misses, and no fixture not run beside it', () => {
    // Arrange
    const trees = new Map<string, TreeRun>([
      [
        'spoon.call',
        {
          missingGrammars: [
            'ghost',
          ],
          negatives: [
            FixtureOutcome.Error,
          ],
          positives: [],
        },
      ],
    ]);

    // Act
    const findings = findFixtures(
      {
        concept: 'spoon',
        form: {
          host: undefined,
          'tree-sitter': buildMap({
            grammars: [
              'ghost',
            ],
            query: '(call)',
          }),
        },
        id: 'spoon.call',
        neg: [
          'x = 1',
        ],
      },
      trees,
    );

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.MarkerWithoutFixtures,
        'spoon',
        'spoon.call',
        'pos',
      ],
      [
        FindingCode.GrammarMissing,
        'spoon',
        'spoon.call',
        'ghost',
      ],
    ]);
  });
});

describe('listTreeQueries', () => {
  it('should ask the query of each tree-sitter marker that writes grammars and a query, its parameters rendered', () => {
    // Arrange
    const { read, values } = readMarkerBook({
      markers: {
        core: [
          buildMarker({
            concept: 'spoon',
            form: {
              host: undefined,
              'tree-sitter': buildMap({
                grammars: [
                  'python',
                ],
                query: `((identifier) @name (#eq? @name "${extWord}"))`,
              }),
            },
            id: 'spoon.call',
            neg: [
              'x = 1',
            ],
            pos: [
              'txt',
            ],
          }),
          buildMarker({
            concept: 'spoon',
            form: {
              glob: [
                '**/*.spn',
              ],
            },
            id: 'spoon.path',
          }),
          buildMarker({
            concept: 'spoon',
            form: {
              host: undefined,
              'tree-sitter': '(call)',
            },
            id: 'spoon.bare',
          }),
          buildMarker({
            concept: 'spoon',
            form: {
              host: undefined,
              'tree-sitter': buildMap({
                grammars: [
                  'python',
                ],
                query: '  ',
              }),
            },
            id: 'spoon.blank',
          }),
          buildMarker({
            concept: 'spoon',
            form: {
              host: undefined,
              'tree-sitter': buildMap({
                grammars: [
                  'python',
                ],
                query: ghostWord,
              }),
            },
            id: 'spoon.ghost',
          }),
          buildMarker({
            concept: 'spoon',
            form: {},
            id: 'spoon.unformed',
          }),
          buildMarker({
            concept: 'spoon',
            form: {
              host: undefined,
              'tree-sitter': buildMap({
                grammars: [],
                query: '(call)',
              }),
            },
            id: 'spoon.grammarless',
          }),
          buildMarker({
            concept: 'spoon',
            form: {
              host: undefined,
              'tree-sitter': buildMap({
                grammars: [
                  'python',
                ],
                query: undefined,
              }),
            },
            id: 'spoon.queryless',
          }),
        ],
      },
    });

    // Act
    const queries = listTreeQueries(values, read.markers);

    // Assert
    expect(queries).toStrictEqual([
      {
        grammars: [
          'python',
        ],
        marker: 'spoon.call',
        negatives: [
          'x = 1',
        ],
        positives: [
          'txt',
        ],
        query: '((identifier) @name (#eq? @name "txt"))',
      },
    ]);
  });
});
