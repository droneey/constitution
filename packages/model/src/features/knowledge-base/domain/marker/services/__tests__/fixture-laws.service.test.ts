import { describe, expect, it } from 'bun:test';

import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { TreeRun } from '../../value-objects';
import { FixtureOutcome } from '../../value-objects';
import { listFixtureFindings, listTreeQueries } from '../fixture-laws.service';
import type { ChapterMarkers, ChapterSets } from './marker-book.fixtures';
import { readMarkerBook } from './marker-book.fixtures';

const buildWithoutFixtures = prepareFinding(LawFamily.Markers, FindingCode.MarkerWithoutFixtures);

const buildMissed = prepareFinding(LawFamily.Markers, FindingCode.PositiveFixtureMissed);

const buildMatched = prepareFinding(LawFamily.Markers, FindingCode.NegativeFixtureMatched);

const buildNotRun = prepareFinding(LawFamily.Markers, FindingCode.FixtureNotRun);

const neitherRun = [
  buildNotRun('spoon', 'spoon.path', 'pos[1]'),
  buildNotRun('spoon', 'spoon.path', 'neg[1]'),
];

const findFixtures = (
  markers: ChapterMarkers,
  sets: ChapterSets = {},
  trees: ReadonlyMap<string, TreeRun> = new Map(),
): readonly Finding[] => {
  const { read, values } = readMarkerBook(markers, sets);

  return listFixtureFindings(values, {
    markers: read.markers,
    trees,
  });
};

const findTreeFixtures = (marker: string, run: TreeRun): readonly Finding[] =>
  findFixtures(
    {
      core: marker,
    },
    {},
    new Map([
      [
        'spoon.call',
        run,
      ],
    ]),
  );

describe('listFixtureFindings', () => {
  it.each([
    {
      condition: 'the marker is an event, which owes no fixtures',
      core: '- { id: spoon.stop, concept: spoon, event: stop }',
    },
    {
      condition: 'the marker is a glob that marks its positives and none of its negatives',
      core: `
        - id: spoon.path
          concept: spoon
          glob: ["**/*.spn", "**/*.\${parameter.ext-word}"]
          pos: [a.spn, a.txt]
          neg: [a.py]
      `,
    },
    {
      condition:
        'the marker is a glob through the presets folder, which marks it under either name',
      core: `
        - id: spoon.presets
          concept: spoon
          glob: ["\${constitution.presets}/**"]
          pos: ["\${constitution.presets}/biome/biome.jsonc"]
          neg: [presets/biome/biome.jsonc]
      `,
    },
    {
      condition: 'the marker is a regex that marks its positives and none of its negatives',
      core: `
        - id: spoon.content
          concept: spoon
          regex: '\\bspoon\\.\${parameter.ext-word}\\b'
          pos: [a spoon.txt]
          neg: [a fork]
      `,
    },
  ])('should find nothing when $condition', ({ core }) => {
    // Act
    const findings = findFixtures({
      core,
    });

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it('should find a marker when it has no fixture on either side', () => {
    // Act
    const findings = findFixtures({
      core: '- { id: spoon.path, concept: spoon, glob: ["**/*.spn"], pos: [], neg: [] }',
    });

    // Assert
    expect(findings).toStrictEqual([
      buildWithoutFixtures('spoon', 'spoon.path', 'pos'),
      buildWithoutFixtures('spoon', 'spoon.path', 'neg'),
    ]);
  });

  it.each([
    {
      condition: 'a glob',
      core: '- { id: spoon.path, concept: spoon, glob: ["**/*.spn"], pos: [a.txt], neg: [b.spn] }',
    },
    {
      condition: 'a regex',
      core: '- { id: spoon.path, concept: spoon, regex: spoon, pos: [a fork], neg: [a spoon] }',
    },
  ])(
    'should find a positive it misses and a negative it marks when it is $condition',
    ({ core }) => {
      // Act
      const findings = findFixtures({
        core,
      });

      // Assert
      expect(findings).toStrictEqual([
        buildMissed('spoon', 'spoon.path', '1'),
        buildMatched('spoon', 'spoon.path', '1'),
      ]);
    },
  );

  it("should run a glob that reads another marker's place through the join", () => {
    // Act
    const findings = findFixtures({
      core: `
        - { id: fork.path, concept: fork, glob: ["**/*.frk"], pos: [a.frk], neg: [a.txt] }
        - { id: spoon.forks, concept: spoon, glob: ["\${marker.fork}"], pos: [b.frk], neg: [a.frk] }
      `,
    });

    // Assert
    expect(findings).toStrictEqual([
      buildMatched('spoon', 'spoon.forks', '1'),
    ]);
  });

  it('should find a positive a glob misses when the presets folder is renamed, its folder copied as text', () => {
    // Act
    const findings = findFixtures({
      core: `
        - id: spoon.presets
          concept: spoon
          glob: [.droneey/constitution/presets.gen/**]
          pos: ["\${constitution.presets}/ruff/ruff.toml"]
          neg: [a.txt]
      `,
    });

    // Assert
    expect(findings).toStrictEqual([
      buildMissed('spoon', 'spoon.presets', '1 renamed'),
    ]);
  });

  it.each([
    {
      condition: 'a glob of no item',
      form: 'glob: []',
    },
    {
      condition: 'a glob one of whose items reads a parameter of no value',
      form: `glob: ["**/*.spn", "**/\${parameter.ghost-word}"]`,
    },
    {
      condition: 'a regex that reads a parameter of no value',
      form: `regex: "\${parameter.ghost-word}"`,
    },
    {
      condition: 'a regex that does not compile',
      form: 'regex: (spoon',
    },
    {
      condition: 'a tree-sitter query no grammar ran',
      form: 'tree-sitter: { grammars: [python], query: (call) }',
    },
    {
      condition: 'no form',
      form: 'host: ~',
    },
    {
      condition: 'a regex that writes no text',
      form: 'regex: 3',
    },
  ])('should find each fixture not run when the marker has $condition', ({ form }) => {
    // Act
    const findings = findFixtures({
      core: `- { id: spoon.path, concept: spoon, ${form}, pos: [a], neg: [b] }`,
    });

    // Assert
    expect(findings).toStrictEqual(neitherRun);
  });

  it.each([
    {
      condition: 'a glob reads it, which reads only an atom',
      found: neitherRun,
      ruff: `- { id: spoon.path, concept: spoon, glob: ["**/*.\${parameter.ext-word}"], pos: [a.a], neg: [a.c] }`,
    },
    {
      condition: 'a regex reads it as the alternation of its items',
      found: [],
      ruff: `- { id: spoon.path, concept: spoon, regex: "^\${parameter.ext-word}$", pos: [b], neg: [c] }`,
    },
  ])(
    'should run a marker whose parameter its chapter sets to a list when $condition',
    ({ found, ruff }) => {
      // Act
      const findings = findFixtures(
        {
          ruff,
        },
        {
          ruff: '{ ext-word: { value: [a, b], in: [] } }',
        },
      );

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );

  it("should read a tree-sitter marker's fixtures from its run", () => {
    // Act
    const findings = findTreeFixtures(
      `
        - id: spoon.call
          concept: spoon
          tree-sitter: { grammars: [python], query: (call) }
          pos: [spoon()]
          neg: [x = 1, spoon()]
      `,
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
    );

    // Assert
    expect(findings).toStrictEqual([
      buildMissed('spoon', 'spoon.call', '1'),
      buildMatched('spoon', 'spoon.call', '2'),
    ]);
  });

  it('should find each grammar a run misses, and no fixture not run beside it', () => {
    // Act
    const findings = findTreeFixtures(
      `
        - id: spoon.call
          concept: spoon
          tree-sitter: { grammars: [ghost], query: (call) }
          neg: [x = 1]
      `,
      {
        missingGrammars: [
          'ghost',
        ],
        negatives: [
          FixtureOutcome.Error,
        ],
        positives: [],
      },
    );

    // Assert
    expect(findings).toStrictEqual([
      buildWithoutFixtures('spoon', 'spoon.call', 'pos'),
      prepareFinding(LawFamily.Markers, FindingCode.GrammarMissing)('spoon', 'spoon.call', 'ghost'),
    ]);
  });
});

describe('listTreeQueries', () => {
  it('should ask the query of each tree-sitter marker that writes grammars and a query, its parameters rendered', () => {
    // Arrange
    const { read, values } = readMarkerBook({
      core: `
        - id: spoon.call
          concept: spoon
          tree-sitter:
            grammars: [python]
            query: '((identifier) @name (#eq? @name "\${parameter.ext-word}"))'
          pos: [txt]
          neg: [x = 1]
        - { id: spoon.path, concept: spoon, glob: ["**/*.spn"] }
        - { id: spoon.bare, concept: spoon, tree-sitter: (call) }
        - { id: spoon.blank, concept: spoon, tree-sitter: { grammars: [python], query: "  " } }
        - { id: spoon.ghost, concept: spoon, tree-sitter: { grammars: [python], query: "\${parameter.ghost-word}" } }
        - { id: spoon.unformed, concept: spoon }
        - { id: spoon.grammarless, concept: spoon, tree-sitter: { grammars: [], query: (call) } }
        - { id: spoon.queryless, concept: spoon, tree-sitter: { grammars: [python] } }
      `,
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
