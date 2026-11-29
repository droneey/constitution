import { describe, expect, it } from 'bun:test';

import {
  conceptOf,
  mapOf,
  readBookOf,
  readJoinedBookOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  chapterOf,
  markersOf,
  vocabularyOf,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import type { YamlValue } from '../../../document/value-objects';
import { MarkerForm, writeVariable } from '../../../document/value-objects';
import { FindingCode, FindingReason } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { bookIdOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import {
  listAtomFindings,
  listCycleFindings,
  listHostAndEventFindings,
  listRestatedFindings,
  listUnmarkedValueFindings,
} from '../marker-laws.service';
import type { MarkerBookOf } from './marker-book.fixtures';
import { markerOf, readMarkerBook } from './marker-book.fixtures';

const extWord = writeVariable('parameter.ext-word');
const folderWord = writeVariable('parameter.folder-word');
const ghostWord = writeVariable('parameter.ghost-word');

const globOf = (id: string, concept: string, globs: readonly string[]): YamlValue =>
  markerOf({
    concept,
    form: {
      glob: globs,
    },
    id,
  });

const contentOf = (id: string, form: Readonly<Record<string, YamlValue>>): YamlValue =>
  markerOf({
    concept: 'spoon',
    form,
    id,
  });

const callQuery = mapOf({
  grammars: [
    'python',
  ],
  query: '(call)',
});

describe('listCycleFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly markers: readonly YamlValue[];
  }>([
    {
      condition: 'a glob reads a place which reads none of its own',
      found: [],
      markers: [
        globOf('spoon.forks', 'spoon', [
          writeVariable('marker.fork'),
        ]),
        globOf('fork.path', 'fork', [
          '**/*.frk',
        ]),
        contentOf('spoon.content', {
          host: undefined,
          regex: 'spoon',
        }),
        contentOf('spoon.unformed', {}),
      ],
    },
    {
      condition: "a glob reads a place whose globs read only another concept's",
      found: [],
      markers: [
        globOf('spoon.forks', 'spoon', [
          writeVariable('marker.fork'),
        ]),
        globOf('code.spoons', 'code', [
          writeVariable('marker.spoon'),
        ]),
      ],
    },
    {
      condition: 'a glob of no concept reads a place no glob holds',
      found: [],
      markers: [
        mapOf({
          glob: [
            writeVariable('marker.spoon'),
          ],
          id: 'nameless.path',
        }),
        globOf('spoon.path', 'spoon', [
          '**/*.spn',
        ]),
      ],
    },
    {
      condition: 'a glob reads its own place',
      found: [
        [
          FindingCode.ReferenceCycle,
          'spoon.self',
          'spoon',
        ],
      ],
      markers: [
        globOf('spoon.self', 'spoon', [
          writeVariable('marker.spoon'),
        ]),
      ],
    },
    {
      condition: 'a glob reads the place of its genus',
      found: [
        [
          FindingCode.ReferenceCycle,
          'file.code',
          'code',
        ],
      ],
      markers: [
        globOf('file.code', 'file', [
          writeVariable('marker.code'),
        ]),
      ],
    },
    {
      condition: 'two globs read each other',
      found: [
        [
          FindingCode.ReferenceCycle,
          'spoon.forks',
          'fork',
        ],
        [
          FindingCode.ReferenceCycle,
          'fork.spoons',
          'spoon',
        ],
      ],
      markers: [
        globOf('spoon.forks', 'spoon', [
          writeVariable('marker.fork'),
        ]),
        globOf('fork.spoons', 'fork', [
          writeVariable('marker.spoon'),
        ]),
      ],
    },
  ])('should find each glob in a reference cycle when $condition', ({ found, markers }) => {
    // Arrange
    const { read, values } = readMarkerBook({
      markers: {
        core: markers,
      },
    });

    // Act
    const findings = listCycleFindings(values, read.markers);

    // Assert
    expect(readMeanings(findings)).toStrictEqual(found);
  });
});

describe('listRestatedFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly markers: MarkerBookOf['markers'];
  }>([
    {
      condition: 'two globs of one chapter mark one path in any order',
      found: [
        [
          FindingCode.MarkerRestated,
          'spoon.b',
          'spoon.a',
        ],
      ],
      markers: {
        core: [
          globOf('spoon.a', 'spoon', [
            '**/*.spn',
            '**/*.spoon',
          ]),
          globOf('spoon.b', 'spoon', [
            '**/*.spoon',
            '**/*.spn',
            '**/*.spn',
          ]),
        ],
      },
    },
    {
      condition: 'two globs of one concept mark other paths',
      found: [],
      markers: {
        core: [
          globOf('spoon.a', 'spoon', [
            '**/*.spn',
          ]),
          globOf('spoon.b', 'spoon', [
            '**/*.spoon',
          ]),
        ],
      },
    },
    {
      condition: 'two globs write their excluding items in another order',
      found: [],
      markers: {
        core: [
          globOf('spoon.a', 'spoon', [
            '**/*.spn',
            '!a.spn',
          ]),
          globOf('spoon.b', 'spoon', [
            '!a.spn',
            '**/*.spn',
          ]),
        ],
      },
    },
    {
      condition: 'two globs read a parameter of no value, kept as written',
      found: [
        [
          FindingCode.MarkerRestated,
          'spoon.b',
          'spoon.a',
        ],
      ],
      markers: {
        core: [
          globOf('spoon.a', 'spoon', [
            `**/${ghostWord}`,
          ]),
          globOf('spoon.b', 'spoon', [
            `**/${ghostWord}`,
          ]),
        ],
      },
    },
    {
      condition: 'a chapter that sees a query restates it',
      found: [
        [
          FindingCode.MarkerRestated,
          'spoon.call.ruff',
          'spoon.call',
        ],
      ],
      markers: {
        python: [
          contentOf('spoon.call', {
            host: 'code',
            'tree-sitter': callQuery,
          }),
          contentOf('spoon.event', {
            event: 'stop',
          }),
          contentOf('spoon.unformed', {}),
        ],
        ruff: [
          contentOf('spoon.call.ruff', {
            host: 'code',
            'tree-sitter': callQuery,
          }),
          contentOf('spoon.unformed.ruff', {}),
        ],
      },
    },
    {
      condition: 'two regexes of one host match other texts',
      found: [],
      markers: {
        core: [
          contentOf('spoon.a', {
            host: 'code',
            regex: 'spoon',
          }),
          contentOf('spoon.b', {
            host: 'code',
            regex: 'spork',
          }),
        ],
      },
    },
    {
      condition: 'one regex is written over two hosts',
      found: [],
      markers: {
        core: [
          contentOf('spoon.code', {
            host: 'code',
            regex: 'spoon',
          }),
          contentOf('spoon.any', {
            host: undefined,
            regex: 'spoon',
          }),
        ],
      },
    },
  ])(
    'should find each marker that restates an earlier one when $condition',
    ({ found, markers }) => {
      // Arrange
      const { read, values } = readMarkerBook({
        markers,
      });

      // Act
      const findings = listRestatedFindings(values, {
        book: bookIdOf('std'),
        markers: read.markers,
      });

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );

  it("should find the book's marker restating a required book's, which sees nothing of the book", () => {
    // Arrange
    const required = readBookOf('zed', {
      'book.yaml': {
        yaml: mapOf({
          id: 'zed',
          requires: [],
        }),
      },
      'core/chapter.yaml': chapterOf({}),
      'core/markers.yaml': markersOf([
        globOf('spoon.a', 'spoon', [
          '**/*.spn',
        ]),
      ]),
      'core/vocabulary.yaml': vocabularyOf({
        concepts: [
          conceptOf({
            id: 'spoon',
            definition: 'A **spoon** is a thing.',
          }),
        ],
      }),
    });
    const own = readBookOf('std', {
      'book.yaml': {
        yaml: mapOf({
          id: 'std',
          requires: [
            'zed',
          ],
        }),
      },
      'core/chapter.yaml': chapterOf({}),
      'core/markers.yaml': markersOf([
        globOf('spoon.b', 'zed/spoon', [
          '**/*.spn',
        ]),
      ]),
      'core/vocabulary.yaml': vocabularyOf({}),
    });
    const { read } = readJoinedBookOf(own, [
      required,
    ]);

    // Act
    const findings = listRestatedFindings(BookValues.create(read), {
      book: bookIdOf('std'),
      markers: read.markers,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.MarkerRestated,
        'spoon.b',
        'zed/spoon.a',
      ],
    ]);
  });
});

describe('listHostAndEventFindings', () => {
  it('should find a content marker whose host no glob marks, and an event in core', () => {
    // Arrange
    const { read, values } = readMarkerBook({
      markers: {
        core: [
          globOf('file.path', 'file', [
            '**/*',
          ]),
          contentOf('spoon.in-spoon', {
            host: 'spoon',
            regex: 'spoon',
          }),
          contentOf('spoon.in-code', {
            host: 'code',
            'tree-sitter': callQuery,
          }),
          contentOf('spoon.in-ghost', {
            host: 'ghost',
            regex: 'spoon',
          }),
          contentOf('spoon.anywhere', {
            host: undefined,
            regex: 'spoon',
          }),
          contentOf('spoon.stop', {
            event: 'stop',
          }),
          contentOf('spoon.unformed', {}),
          markerOf({
            concept: 'fork',
            form: {
              glob: [
                '**/*.frk',
              ],
              host: 'spoon',
            },
            id: 'fork.hosted',
          }),
        ],
        ruff: [
          contentOf('spoon.ruff-stop', {
            event: 'stop',
          }),
        ],
      },
    });

    // Act
    const findings = listHostAndEventFindings(values, read.markers);

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.HostMarksNoFile,
        'spoon.in-spoon',
        'spoon',
      ],
      [
        FindingCode.EventInCore,
        'spoon.stop',
        'spoon',
      ],
    ]);
  });
});

describe('listUnmarkedValueFindings', () => {
  const setsRff = mapOf({
    'ext-word': mapOf({
      in: [
        'py-file',
      ],
      value: 'rff',
    }),
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly js: readonly YamlValue[];
    readonly ruff: readonly YamlValue[];
    readonly sets: NonNullable<MarkerBookOf['sets']>;
  }>([
    {
      condition: "a value is set in a place that changes only a required chapter's marker",
      found: [
        [
          FindingCode.ValueMarksNothing,
          'ruff',
          'ext-word',
          'py-file.ext',
        ],
      ],
      js: [],
      ruff: [],
      sets: {
        ruff: mapOf({
          'ext-word': mapOf({
            in: [
              'py-file',
            ],
            value: 'rff',
          }),
          'folder-word': mapOf({
            in: [],
            value: 'lib',
          }),
        }),
      },
    },
    {
      condition: 'its own chapter marks the value too',
      found: [],
      js: [],
      ruff: [
        globOf('py-file.ruff', 'py-file', [
          `**/*.${extWord}`,
        ]),
      ],
      sets: {
        ruff: setsRff,
      },
    },
    {
      condition: 'its own chapter marks the value only for another concept',
      found: [
        [
          FindingCode.ValueMarksNothing,
          'ruff',
          'ext-word',
          'py-file.ext',
        ],
      ],
      js: [],
      ruff: [
        globOf('spoon.ruff', 'spoon', [
          `**/*.${extWord}`,
        ]),
      ],
      sets: {
        ruff: setsRff,
      },
    },
    {
      condition: 'a chapter the setting one does not require marks the value too',
      found: [
        [
          FindingCode.ValueMarksNothing,
          'ruff',
          'ext-word',
          'py-file.ext',
        ],
      ],
      js: [
        globOf('py-file.js', 'py-file', [
          `**/*.${extWord}`,
        ]),
      ],
      ruff: [],
      sets: {
        ruff: setsRff,
      },
    },
    {
      condition: 'the value changes no rendering',
      found: [],
      js: [],
      ruff: [],
      sets: {
        ruff: mapOf({
          'ext-word': mapOf({
            in: [
              'py-file',
            ],
            value: 'txt',
          }),
        }),
      },
    },
    {
      condition: 'a list, which renders no glob, is set over a list',
      found: [],
      js: [],
      ruff: [],
      sets: {
        python: mapOf({
          'ext-word': mapOf({
            in: [
              'py-file',
            ],
            value: [
              'py',
              'pyi',
            ],
          }),
        }),
        ruff: mapOf({
          'ext-word': mapOf({
            in: [
              'py-file',
            ],
            value: [
              'rff',
            ],
          }),
        }),
      },
    },
  ])('should find each value that marks nothing when $condition', ({ found, js, ruff, sets }) => {
    // Arrange
    const { read, values } = readMarkerBook({
      markers: {
        js,
        python: [
          globOf('py-file.ext', 'py-file', [
            `**/*.${extWord}`,
            '**/*.pyc',
          ]),
          globOf('py-file.folder', 'py-file', [
            `**/${folderWord}/*.py`,
          ]),
          contentOf('spoon.content', {
            host: undefined,
            regex: extWord,
          }),
          contentOf('spoon.unformed', {}),
        ],
        ruff,
      },
      sets,
    });

    // Act
    const findings = listUnmarkedValueFindings(values, read.markers);

    // Assert
    expect(readMeanings(findings)).toStrictEqual(found);
  });
});

describe('listAtomFindings', () => {
  it("should find each default and set value of a glob's parameter that is no atom", () => {
    // Arrange
    const { read, values } = readMarkerBook({
      markers: {
        core: [
          globOf('spoon.path', 'spoon', [
            `**/${folderWord}/*.${extWord}`,
            `**/${writeVariable('parameter.nope')}`,
          ]),
          contentOf('spoon.content', {
            host: undefined,
            regex: folderWord,
          }),
          contentOf('spoon.unformed', {}),
        ],
      },
    });

    // Act
    const findings = listAtomFindings(values, {
      defaults: new Map<string, unknown>([
        [
          'ext-word',
          'txt',
        ],
        [
          'folder-word',
          'src/lib',
        ],
      ]),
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
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.BadValue,
        'spoon.path',
        FindingReason.GlobReadsNoAtom,
        MarkerForm.Glob,
        'folder-word',
      ],
      [
        FindingCode.BadValue,
        'spoon.path',
        FindingReason.GlobReadsNoAtom,
        MarkerForm.Glob,
        'ext-word',
      ],
    ]);
  });
});
