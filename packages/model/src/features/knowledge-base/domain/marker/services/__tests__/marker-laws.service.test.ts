import { describe, expect, it } from 'bun:test';

import {
  buildConcept,
  buildJoinedBook,
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildVocabulary } from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import {
  listAtomFindings,
  listCycleFindings,
  listHostAndEventFindings,
  listRestatedFindings,
  listUnmarkedValueFindings,
} from '../marker-laws.service';
import type { ChapterMarkers, ChapterSets } from './marker-book.fixtures';
import { readMarkerBook } from './marker-book.fixtures';

const buildCycle = prepareFinding(LawFamily.Marking, FindingCode.ReferenceCycle);

const buildRestated = prepareFinding(LawFamily.Marking, FindingCode.MarkerRestated);

const buildNoAtom = prepareFinding(LawFamily.Records, FindingCode.BadValue);

describe('listCycleFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly markers: string;
  }>([
    {
      condition: 'a glob reads a place which reads none of its own',
      found: [],
      markers: `
        - { id: spoon.forks, concept: spoon, glob: ["\${marker.fork}"] }
        - { id: fork.path, concept: fork, glob: ["**/*.frk"] }
        - { id: spoon.content, concept: spoon, regex: spoon }
        - { id: spoon.unformed, concept: spoon }
      `,
    },
    {
      condition: "a glob reads a place whose globs read only another concept's",
      found: [],
      markers: `
        - { id: spoon.forks, concept: spoon, glob: ["\${marker.fork}"] }
        - { id: code.spoons, concept: code, glob: ["\${marker.spoon}"] }
      `,
    },
    {
      condition: 'a glob of no concept reads a place no glob holds',
      found: [],
      markers: `
        - { id: nameless.path, glob: ["\${marker.spoon}"] }
        - { id: spoon.path, concept: spoon, glob: ["**/*.spn"] }
      `,
    },
    {
      condition: 'a glob reads its own place',
      found: [
        buildCycle('spoon.self', 'spoon'),
      ],
      markers: `
        - { id: spoon.self, concept: spoon, glob: ["\${marker.spoon}"] }
      `,
    },
    {
      condition: 'a glob reads the place of its genus',
      found: [
        buildCycle('file.code', 'code'),
      ],
      markers: `
        - { id: file.code, concept: file, glob: ["\${marker.code}"] }
      `,
    },
    {
      condition: 'two globs read each other',
      found: [
        buildCycle('spoon.forks', 'fork'),
        buildCycle('fork.spoons', 'spoon'),
      ],
      markers: `
        - { id: spoon.forks, concept: spoon, glob: ["\${marker.fork}"] }
        - { id: fork.spoons, concept: fork, glob: ["\${marker.spoon}"] }
      `,
    },
  ])('should find each glob in a reference cycle when $condition', ({ found, markers }) => {
    // Arrange
    const { read, values } = readMarkerBook({
      core: markers,
    });

    // Act
    const findings = listCycleFindings(values, read.markers);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});

describe('listRestatedFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly markers: ChapterMarkers;
  }>([
    {
      condition: 'two globs of one chapter mark one path in any order',
      found: [
        buildRestated('spoon.b', 'spoon.a'),
      ],
      markers: {
        core: `
          - { id: spoon.a, concept: spoon, glob: ["**/*.spn", "**/*.spoon"] }
          - { id: spoon.b, concept: spoon, glob: ["**/*.spoon", "**/*.spn", "**/*.spn"] }
        `,
      },
    },
    {
      condition: 'two globs of one concept mark other paths',
      found: [],
      markers: {
        core: `
          - { id: spoon.a, concept: spoon, glob: ["**/*.spn"] }
          - { id: spoon.b, concept: spoon, glob: ["**/*.spoon"] }
        `,
      },
    },
    {
      condition: 'two globs write their excluding items in another order',
      found: [],
      markers: {
        core: `
          - { id: spoon.a, concept: spoon, glob: ["**/*.spn", "!a.spn"] }
          - { id: spoon.b, concept: spoon, glob: ["!a.spn", "**/*.spn"] }
        `,
      },
    },
    {
      condition: 'two globs read a parameter of no value, kept as written',
      found: [
        buildRestated('spoon.b', 'spoon.a'),
      ],
      markers: {
        core: `
          - { id: spoon.a, concept: spoon, glob: ["**/\${parameter.ghost-word}"] }
          - { id: spoon.b, concept: spoon, glob: ["**/\${parameter.ghost-word}"] }
        `,
      },
    },
    {
      condition: 'a chapter that sees a query restates it',
      found: [
        buildRestated('spoon.call.ruff', 'spoon.call'),
      ],
      markers: {
        python: `
          - { id: spoon.call, concept: spoon, host: code, tree-sitter: { grammars: [python], query: (call) } }
          - { id: spoon.event, concept: spoon, event: stop }
          - { id: spoon.unformed, concept: spoon }
        `,
        ruff: `
          - { id: spoon.call.ruff, concept: spoon, host: code, tree-sitter: { grammars: [python], query: (call) } }
          - { id: spoon.unformed.ruff, concept: spoon }
        `,
      },
    },
    {
      condition: 'two regexes of one host match other texts',
      found: [],
      markers: {
        core: `
          - { id: spoon.a, concept: spoon, host: code, regex: spoon }
          - { id: spoon.b, concept: spoon, host: code, regex: spork }
        `,
      },
    },
    {
      condition: 'one regex is written over two hosts',
      found: [],
      markers: {
        core: `
          - { id: spoon.code, concept: spoon, host: code, regex: spoon }
          - { id: spoon.any, concept: spoon, regex: spoon }
        `,
      },
    },
  ])(
    'should find each marker that restates an earlier one when $condition',
    ({ found, markers }) => {
      // Arrange
      const { read, values } = readMarkerBook(markers);

      // Act
      const findings = listRestatedFindings(values, {
        book: buildBookId('std'),
        markers: read.markers,
      });

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );

  it("should find the book's marker restating a required book's, which sees nothing of the book", () => {
    // Arrange
    const required = buildReadBook('zed', {
      'book.yaml': buildYamlFile('{ id: zed, requires: [] }'),
      'core/chapter.yaml': buildYamlFile('{ requires: [], sets: {} }'),
      'core/markers.yaml': buildYamlFile('- { id: spoon.a, concept: spoon, glob: ["**/*.spn"] }'),
      'core/vocabulary.yaml': buildVocabulary({
        concepts: [
          buildConcept({
            id: 'spoon',
          }),
        ],
      }),
    });
    const own = buildReadBook('std', {
      'book.yaml': buildYamlFile('{ id: std, requires: [zed] }'),
      'core/chapter.yaml': buildYamlFile('{ requires: [], sets: {} }'),
      'core/markers.yaml': buildYamlFile(
        '- { id: spoon.b, concept: zed/spoon, glob: ["**/*.spn"] }',
      ),
      'core/vocabulary.yaml': buildVocabulary({}),
    });
    const { read } = buildJoinedBook(own, [
      required,
    ]);

    // Act
    const findings = listRestatedFindings(BookValues.create(read), {
      book: buildBookId('std'),
      markers: read.markers,
    });

    // Assert
    expect(findings).toStrictEqual([
      buildRestated('spoon.b', 'zed/spoon.a'),
    ]);
  });
});

describe('listHostAndEventFindings', () => {
  it('should find a content marker whose host no glob marks, and an event in core', () => {
    // Arrange
    const { read, values } = readMarkerBook({
      core: `
        - { id: file.path, concept: file, glob: ["**/*"] }
        - { id: spoon.in-spoon, concept: spoon, host: spoon, regex: spoon }
        - { id: spoon.in-code, concept: spoon, host: code, tree-sitter: { grammars: [python], query: (call) } }
        - { id: spoon.in-ghost, concept: spoon, host: ghost, regex: spoon }
        - { id: spoon.anywhere, concept: spoon, regex: spoon }
        - { id: spoon.stop, concept: spoon, event: stop }
        - { id: spoon.unformed, concept: spoon }
        - { id: fork.hosted, concept: fork, host: spoon, glob: ["**/*.frk"] }
      `,
      ruff: '- { id: spoon.ruff-stop, concept: spoon, event: stop }',
    });

    // Act
    const findings = listHostAndEventFindings(values, read.markers);

    // Assert
    expect(findings).toStrictEqual([
      prepareFinding(LawFamily.Marking, FindingCode.HostMarksNoFile)('spoon.in-spoon', 'spoon'),
      prepareFinding(LawFamily.Marking, FindingCode.EventInCore)('spoon.stop', 'spoon'),
    ]);
  });
});

describe('listUnmarkedValueFindings', () => {
  const setsRff = {
    ruff: '{ ext-word: { value: rff, in: [py-file] } }',
  };

  const marksNothing = [
    prepareFinding(LawFamily.Marking, FindingCode.ValueMarksNothing)(
      'ruff',
      'ext-word',
      'py-file.ext',
    ),
  ];

  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly markers: ChapterMarkers;
    readonly sets: ChapterSets;
  }>([
    {
      condition: "a value is set in a place that changes only a required chapter's marker",
      found: marksNothing,
      markers: {},
      sets: {
        ruff: '{ ext-word: { value: rff, in: [py-file] }, folder-word: { value: lib, in: [] } }',
      },
    },
    {
      condition: 'its own chapter marks the value too',
      found: [],
      markers: {
        ruff: `- { id: py-file.ruff, concept: py-file, glob: ["**/*.\${parameter.ext-word}"] }`,
      },
      sets: setsRff,
    },
    {
      condition: 'its own chapter marks the value only for another concept',
      found: marksNothing,
      markers: {
        ruff: `- { id: spoon.ruff, concept: spoon, glob: ["**/*.\${parameter.ext-word}"] }`,
      },
      sets: setsRff,
    },
    {
      condition: 'a chapter the setting one does not require marks the value too',
      found: marksNothing,
      markers: {
        js: `- { id: py-file.js, concept: py-file, glob: ["**/*.\${parameter.ext-word}"] }`,
      },
      sets: setsRff,
    },
    {
      condition: 'the value changes no rendering',
      found: [],
      markers: {},
      sets: {
        ruff: '{ ext-word: { value: txt, in: [py-file] } }',
      },
    },
    {
      condition: 'a list, which renders no glob, is set over a list',
      found: [],
      markers: {},
      sets: {
        python: '{ ext-word: { value: [py, pyi], in: [py-file] } }',
        ruff: '{ ext-word: { value: [rff], in: [py-file] } }',
      },
    },
  ])('should find each value that marks nothing when $condition', ({ found, markers, sets }) => {
    // Arrange
    const { read, values } = readMarkerBook(
      {
        ...markers,
        python: `
          - { id: py-file.ext, concept: py-file, glob: ["**/*.\${parameter.ext-word}", "**/*.pyc"] }
          - { id: py-file.folder, concept: py-file, glob: ["**/\${parameter.folder-word}/*.py"] }
          - { id: spoon.content, concept: spoon, regex: "\${parameter.ext-word}" }
          - { id: spoon.unformed, concept: spoon }
        `,
      },
      sets,
    );

    // Act
    const findings = listUnmarkedValueFindings(values, read.markers);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});

describe('listAtomFindings', () => {
  it("should find each default and set value of a glob's parameter that is no atom", () => {
    // Arrange
    const { read, values } = readMarkerBook({
      core: `
        - id: spoon.path
          concept: spoon
          glob: ["**/\${parameter.folder-word}/*.\${parameter.ext-word}", "**/\${parameter.nope}"]
        - { id: spoon.content, concept: spoon, regex: "\${parameter.folder-word}" }
        - { id: spoon.unformed, concept: spoon }
      `,
    });

    // Act
    const findings = listAtomFindings(values, {
      defaults: new Map(
        Object.entries({
          'ext-word': 'txt',
          'folder-word': 'src/lib',
        }),
      ),
      markers: read.markers,
      sets: [
        [
          'ext-word',
          3,
        ],
        [
          'ext-word',
          'py',
        ],
        [
          'nope',
          'a/b',
        ],
      ],
    });

    // Assert
    expect(findings).toStrictEqual([
      buildNoAtom('spoon.path', FindingReason.GlobReadsNoAtom, 'glob', 'folder-word'),
      buildNoAtom('spoon.path', FindingReason.GlobReadsNoAtom, 'glob', 'ext-word'),
    ]);
  });
});
