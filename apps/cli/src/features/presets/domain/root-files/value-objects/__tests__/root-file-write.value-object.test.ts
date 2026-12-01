import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';
import { FileFormat } from '@droneey/constitution-model';

import { DifferenceKind } from '../../../drift/value-objects';
import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { WholeText } from '../../../splice/value-objects';
import type { RootFileOutcome } from '..';
import { RootFileWrite, WriteStatus } from '..';

const writeAbsent = (answer: YamlValue | undefined): readonly unknown[] => {
  const written = RootFileWrite.create({
    formats: () => WholeText,
    generated: [],
    now: undefined,
    plan: {
      answer,
      declined: undefined,
      format: FileFormat.Text,
      path: buildPath('a.txt'),
      unit: buildPath(''),
    },
  });

  return written.status === WriteStatus.Written
    ? [
        written.status,
        written.root.next,
      ]
    : [
        written.status,
      ];
};

describe('RootFileWrite.create', () => {
  it.each<{
    readonly answer: YamlValue | undefined;
    readonly condition: string;
    readonly next: string | undefined;
  }>([
    {
      answer: 'book\n',
      condition: 'when the books write it',
      next: 'book\n',
    },
    {
      answer: undefined,
      condition: 'when the books write nothing',
      next: undefined,
    },
  ])('should give the text an absent root file is created with $condition', ({ answer, next }) => {
    // Act
    const written = writeAbsent(answer);

    // Assert
    expect(written).toStrictEqual([
      WriteStatus.Written,
      next,
    ]);
  });
});

describe('RootFileWrite.listDifferences', () => {
  it('should give one difference per kind with its leaves when a root file differs in two kinds', () => {
    // Arrange
    const root: RootFileOutcome = {
      current: undefined,
      next: undefined,
      now: undefined,
      path: buildPath('a.json'),
      shadowed: [],
      target: {
        edits: [],
        isCreated: false,
        left: [],
        reports: [
          {
            kind: DifferenceKind.Missing,
            leaf: [
              {
                k: 'a',
              },
            ],
          },
          {
            kind: DifferenceKind.Overwrite,
            leaf: [
              {
                k: 'b',
              },
            ],
          },
        ],
        tree: undefined,
      },
      temporaryFolder: buildPath('t'),
    };

    // Act
    const differences = RootFileWrite.listDifferences(root);

    // Assert
    expect(differences).toStrictEqual([
      {
        kind: DifferenceKind.Missing,
        leaves: [
          [
            {
              k: 'a',
            },
          ],
        ],
        path: buildPath('a.json'),
      },
      {
        kind: DifferenceKind.Overwrite,
        leaves: [
          [
            {
              k: 'b',
            },
          ],
        ],
        path: buildPath('a.json'),
      },
    ]);
  });
});

describe('RootFileWrite.listReported', () => {
  it("should give each overwritten leaf with the project's value and the books', and each leaf left, when a write overwrites and leaves leaves", () => {
    // Arrange
    const root: RootFileOutcome = {
      current: new Map<string, YamlValue>([
        [
          'a',
          1,
        ],
        [
          'b',
          'x',
        ],
      ]),
      next: undefined,
      now: undefined,
      path: buildPath('a.json'),
      shadowed: [],
      target: {
        edits: [],
        isCreated: false,
        left: [
          [
            {
              k: 'z',
            },
          ],
        ],
        reports: [
          {
            kind: DifferenceKind.Overwrite,
            leaf: [
              {
                k: 'a',
              },
            ],
          },
          {
            kind: DifferenceKind.Overwrite,
            leaf: [
              {
                k: 'b',
              },
              {
                k: 'c',
              },
            ],
          },
          {
            kind: DifferenceKind.Missing,
            leaf: [
              {
                k: 'd',
              },
            ],
          },
        ],
        tree: new Map<string, YamlValue>([
          [
            'a',
            2,
          ],
          [
            'b',
            new Map([
              [
                'c',
                3,
              ],
            ]),
          ],
        ]),
      },
      temporaryFolder: buildPath('t'),
    };

    // Act
    const reported = RootFileWrite.listReported([
      root,
    ]);

    // Assert
    expect(reported).toStrictEqual({
      left: [
        {
          leaf: [
            {
              k: 'z',
            },
          ],
          path: buildPath('a.json'),
        },
      ],
      overwritten: [
        {
          leaf: [
            {
              k: 'a',
            },
          ],
          after: 2,
          before: 1,
          path: buildPath('a.json'),
        },
        {
          leaf: [
            {
              k: 'b',
            },
            {
              k: 'c',
            },
          ],
          after: 3,
          before: undefined,
          path: buildPath('a.json'),
        },
      ],
    });
  });
});
