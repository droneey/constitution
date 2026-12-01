import { describe, expect, it } from 'bun:test';

import {
  buildConcept,
  buildJoinedBook,
  buildMap,
  buildReadBook,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapter,
  buildMarkers,
  buildVocabulary,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import type { YamlValue } from '../../../document/value-objects';
import { MarkerForm, writeVariable } from '../../../document/value-objects';
import { FindingCode, FindingReason } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import {
  listAtomFindings,
  listCycleFindings,
  listHostAndEventFindings,
  listRestatedFindings,
  listUnmarkedValueFindings,
} from '../marker-laws.service';
import type { MarkerBookOf } from './marker-book.fixtures';
import { buildMarker, readMarkerBook } from './marker-book.fixtures';

const extWord = writeVariable('parameter.ext-word');
const folderWord = writeVariable('parameter.folder-word');
const ghostWord = writeVariable('parameter.ghost-word');

const buildGlob = (id: string, concept: string, globs: readonly string[]): YamlValue =>
  buildMarker({
    concept,
    form: {
      glob: globs,
    },
    id,
  });

const buildContent = (id: string, form: Readonly<Record<string, YamlValue>>): YamlValue =>
  buildMarker({
    concept: 'spoon',
    form,
    id,
  });

const callQuery = buildMap({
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
        buildGlob('spoon.forks', 'spoon', [
          writeVariable('marker.fork'),
        ]),
        buildGlob('fork.path', 'fork', [
          '**/*.frk',
        ]),
        buildContent('spoon.content', {
          host: undefined,
          regex: 'spoon',
        }),
        buildContent('spoon.unformed', {}),
      ],
    },
    {
      condition: "a glob reads a place whose globs read only another concept's",
      found: [],
      markers: [
        buildGlob('spoon.forks', 'spoon', [
          writeVariable('marker.fork'),
        ]),
        buildGlob('code.spoons', 'code', [
          writeVariable('marker.spoon'),
        ]),
      ],
    },
    {
      condition: 'a glob of no concept reads a place no glob holds',
      found: [],
      markers: [
        buildMap({
          glob: [
            writeVariable('marker.spoon'),
          ],
          id: 'nameless.path',
        }),
        buildGlob('spoon.path', 'spoon', [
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
        buildGlob('spoon.self', 'spoon', [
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
        buildGlob('file.code', 'file', [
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
        buildGlob('spoon.forks', 'spoon', [
          writeVariable('marker.fork'),
        ]),
        buildGlob('fork.spoons', 'fork', [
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
          buildGlob('spoon.a', 'spoon', [
            '**/*.spn',
            '**/*.spoon',
          ]),
          buildGlob('spoon.b', 'spoon', [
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
          buildGlob('spoon.a', 'spoon', [
            '**/*.spn',
          ]),
          buildGlob('spoon.b', 'spoon', [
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
          buildGlob('spoon.a', 'spoon', [
            '**/*.spn',
            '!a.spn',
          ]),
          buildGlob('spoon.b', 'spoon', [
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
          buildGlob('spoon.a', 'spoon', [
            `**/${ghostWord}`,
          ]),
          buildGlob('spoon.b', 'spoon', [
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
          buildContent('spoon.call', {
            host: 'code',
            'tree-sitter': callQuery,
          }),
          buildContent('spoon.event', {
            event: 'stop',
          }),
          buildContent('spoon.unformed', {}),
        ],
        ruff: [
          buildContent('spoon.call.ruff', {
            host: 'code',
            'tree-sitter': callQuery,
          }),
          buildContent('spoon.unformed.ruff', {}),
        ],
      },
    },
    {
      condition: 'two regexes of one host match other texts',
      found: [],
      markers: {
        core: [
          buildContent('spoon.a', {
            host: 'code',
            regex: 'spoon',
          }),
          buildContent('spoon.b', {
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
          buildContent('spoon.code', {
            host: 'code',
            regex: 'spoon',
          }),
          buildContent('spoon.any', {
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
        book: buildBookId('std'),
        markers: read.markers,
      });

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );

  it("should find the book's marker restating a required book's, which sees nothing of the book", () => {
    // Arrange
    const required = buildReadBook('zed', {
      'book.yaml': {
        yaml: buildMap({
          id: 'zed',
          requires: [],
        }),
      },
      'core/chapter.yaml': buildChapter({}),
      'core/markers.yaml': buildMarkers([
        buildGlob('spoon.a', 'spoon', [
          '**/*.spn',
        ]),
      ]),
      'core/vocabulary.yaml': buildVocabulary({
        concepts: [
          buildConcept({
            id: 'spoon',
            definition: 'A **spoon** is a thing.',
          }),
        ],
      }),
    });
    const own = buildReadBook('std', {
      'book.yaml': {
        yaml: buildMap({
          id: 'std',
          requires: [
            'zed',
          ],
        }),
      },
      'core/chapter.yaml': buildChapter({}),
      'core/markers.yaml': buildMarkers([
        buildGlob('spoon.b', 'zed/spoon', [
          '**/*.spn',
        ]),
      ]),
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
          buildGlob('file.path', 'file', [
            '**/*',
          ]),
          buildContent('spoon.in-spoon', {
            host: 'spoon',
            regex: 'spoon',
          }),
          buildContent('spoon.in-code', {
            host: 'code',
            'tree-sitter': callQuery,
          }),
          buildContent('spoon.in-ghost', {
            host: 'ghost',
            regex: 'spoon',
          }),
          buildContent('spoon.anywhere', {
            host: undefined,
            regex: 'spoon',
          }),
          buildContent('spoon.stop', {
            event: 'stop',
          }),
          buildContent('spoon.unformed', {}),
          buildMarker({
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
          buildContent('spoon.ruff-stop', {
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
  const setsRff = buildMap({
    'ext-word': buildMap({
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
        ruff: buildMap({
          'ext-word': buildMap({
            in: [
              'py-file',
            ],
            value: 'rff',
          }),
          'folder-word': buildMap({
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
        buildGlob('py-file.ruff', 'py-file', [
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
        buildGlob('spoon.ruff', 'spoon', [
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
        buildGlob('py-file.js', 'py-file', [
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
        ruff: buildMap({
          'ext-word': buildMap({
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
        python: buildMap({
          'ext-word': buildMap({
            in: [
              'py-file',
            ],
            value: [
              'py',
              'pyi',
            ],
          }),
        }),
        ruff: buildMap({
          'ext-word': buildMap({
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
          buildGlob('py-file.ext', 'py-file', [
            `**/*.${extWord}`,
            '**/*.pyc',
          ]),
          buildGlob('py-file.folder', 'py-file', [
            `**/${folderWord}/*.py`,
          ]),
          buildContent('spoon.content', {
            host: undefined,
            regex: extWord,
          }),
          buildContent('spoon.unformed', {}),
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
          buildGlob('spoon.path', 'spoon', [
            `**/${folderWord}/*.${extWord}`,
            `**/${writeVariable('parameter.nope')}`,
          ]),
          buildContent('spoon.content', {
            host: undefined,
            regex: folderWord,
          }),
          buildContent('spoon.unformed', {}),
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
