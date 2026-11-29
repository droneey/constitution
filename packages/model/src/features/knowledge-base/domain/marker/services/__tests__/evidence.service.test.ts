import { describe, expect, it } from 'bun:test';

import type { DeclarationRecord } from '../../../declaration/value-objects';
import { MarkerForm } from '../../../document/value-objects';
import { requireDefined } from '../../../shared/utils';
import { ChapterId } from '../../../shelf/value-objects';
import type { MarkerRecord } from '../../value-objects';
import type { Evidence } from '../evidence.service';
import { checkEvidence, EvidenceStatus, readEvidenceRun } from '../evidence.service';
import type { ProjectFile, UnitMarking } from '../unit-marking.service';
import { globsUnit, pythonUnit, readMarking, toolUnit } from './unit-marking.fixtures';

const codeJs = requireDefined(
  readMarking(toolUnit).markers.find(({ id }) => id === 'mark/code.js'),
  'a fixture marker is in the book',
);

const codeGlobOf = (id: string, chapter: string, glob: string): MarkerRecord => ({
  ...codeJs,
  id,
  pattern: {
    form: MarkerForm.Glob,
    globs: [
      glob,
    ],
  },
  place: {
    ...codeJs.place,
    chapter: ChapterId.of(chapter),
  },
});

describe('checkEvidence', () => {
  it.each<{
    readonly condition: string;
    readonly evidence: Evidence;
    readonly extra: readonly MarkerRecord[];
    readonly files: readonly ProjectFile[];
    readonly record: DeclarationRecord;
  }>([
    {
      condition: "a declared chapter no glob evidence covers reads every file's text",
      evidence: {
        paths: [
          'README.md',
          'src/a.py',
        ],
        status: EvidenceStatus.TextsNeeded,
      },
      extra: [],
      files: [
        {
          path: 'src/a.py',
          text: undefined,
        },
        {
          path: 'README.md',
          text: undefined,
        },
      ],
      record: toolUnit,
    },
    {
      condition:
        "the texts are given, the tool's text evidence and another language's file among them",
      evidence: {
        status: EvidenceStatus.Decided,
        undeclared: [
          {
            chapter: ChapterId.of('js'),
            evidence: [
              {
                marker: 'mark/code.js',
                paths: [
                  'lib/b.js',
                ],
              },
            ],
          },
        ],
        unevidenced: [],
        unmarked: [
          'README.md',
          'lib/b.js',
        ],
      },
      extra: [],
      files: [
        {
          path: 'src/a.py',
          text: 'tool = 1',
        },
        {
          path: 'lib/b.js',
          text: 'b',
        },
        {
          path: 'README.md',
          text: 'readme',
        },
      ],
      record: toolUnit,
    },
    {
      condition: 'no file evidences the chapter the unit declares, and `data` leaves one out',
      evidence: {
        status: EvidenceStatus.Decided,
        undeclared: [],
        unevidenced: [
          ChapterId.of('python'),
        ],
        unmarked: [
          'README.md',
        ],
      },
      extra: [],
      files: [
        {
          path: 'README.md',
          text: 'readme',
        },
        {
          path: 'vendor/a.py',
          text: undefined,
        },
      ],
      record: pythonUnit,
    },
    {
      condition:
        "two chapters the unit does not hold mark its files, a chapter's markers and their paths out of order",
      evidence: {
        status: EvidenceStatus.Decided,
        undeclared: [
          {
            chapter: ChapterId.of('js'),
            evidence: [
              {
                marker: 'mark/code.js',
                paths: [
                  'lib/b.js',
                  'lib/c.js',
                ],
              },
              {
                marker: 'mark/x.mjs',
                paths: [
                  'lib/x.mjs',
                ],
              },
            ],
          },
          {
            chapter: ChapterId.of('tool'),
            evidence: [
              {
                marker: 'mark/z.ts',
                paths: [
                  'lib/z.ts',
                ],
              },
            ],
          },
        ],
        unevidenced: [
          ChapterId.of('python'),
        ],
        unmarked: [
          'lib/b.js',
          'lib/c.js',
          'lib/x.mjs',
          'lib/z.ts',
        ],
      },
      extra: [
        codeGlobOf('mark/z.ts', 'tool', '**/*.ts'),
        codeGlobOf('mark/x.mjs', 'js', '**/*.mjs'),
      ],
      files: [
        {
          path: 'lib/c.js',
          text: 'c',
        },
        {
          path: 'lib/b.js',
          text: 'b',
        },
        {
          path: 'lib/x.mjs',
          text: 'x',
        },
        {
          path: 'lib/z.ts',
          text: 'z',
        },
      ],
      record: pythonUnit,
    },
    {
      condition:
        'only a chapter the unit does not hold, which requires the declared one, is evidenced',
      evidence: {
        status: EvidenceStatus.Decided,
        undeclared: [
          {
            chapter: ChapterId.of('tool'),
            evidence: [
              {
                marker: 'mark/dependency.tool',
                paths: [
                  'notes.md',
                ],
              },
            ],
          },
        ],
        unevidenced: [
          ChapterId.of('python'),
        ],
        unmarked: [
          'notes.md',
        ],
      },
      extra: [],
      files: [
        {
          path: 'notes.md',
          text: 'tool',
        },
      ],
      record: pythonUnit,
    },
    {
      condition:
        'globs cover the declared chapter and evidence one it does not hold, so no content marker needs a text',
      evidence: {
        status: EvidenceStatus.Decided,
        undeclared: [
          {
            chapter: ChapterId.of('tool'),
            evidence: [
              {
                marker: 'mark/stop.glob',
                paths: [
                  'x.tool',
                ],
              },
            ],
          },
        ],
        unevidenced: [],
        unmarked: [
          'x.tool',
        ],
      },
      extra: [
        codeGlobOf('mark/stop.glob', 'tool', '**/*.tool'),
      ],
      files: [
        {
          path: 'src/a.py',
          text: undefined,
        },
        {
          path: 'x.tool',
          text: 'x',
        },
      ],
      record: pythonUnit,
    },
    {
      condition:
        'nothing evidences the declared chapters of globs, in code-point order, nor one of an event alone',
      evidence: {
        status: EvidenceStatus.Decided,
        undeclared: [],
        unevidenced: [
          ChapterId.of('js'),
          ChapterId.of('python'),
        ],
        unmarked: [],
      },
      extra: [
        {
          ...codeJs,
          id: 'mark/unformed',
          pattern: undefined,
        },
        {
          ...codeJs,
          id: 'mark/zed.stop',
          pattern: {
            form: MarkerForm.Event,
            name: 'Stop',
          },
          place: {
            ...codeJs.place,
            chapter: ChapterId.of('zed'),
          },
        },
      ],
      files: [],
      record: globsUnit,
    },
  ])('should answer $evidence.status when $condition', ({ evidence, extra, files, record }) => {
    // Arrange
    const read = readMarking(record);
    const marking: UnitMarking = {
      ...read,
      markers: [
        ...extra,
        ...read.markers,
      ],
    };

    // Act
    const answer = checkEvidence(marking, readEvidenceRun(marking, files), new Map());

    // Assert
    expect(answer).toStrictEqual(evidence);
  });
});

describe('readEvidenceRun', () => {
  it('should ask the query of every tree-sitter marker of the declared books whose host holds a read file', () => {
    // Act
    const { queries } = readEvidenceRun(readMarking(pythonUnit), [
      {
        path: 'src/a.py',
        text: '# a',
      },
    ]);

    // Assert
    expect(
      queries.map(({ marker, positives }) => [
        marker,
        positives,
      ]),
    ).toStrictEqual([
      [
        'mark/code.header',
        [
          '# a',
        ],
      ],
    ]);
  });
});
