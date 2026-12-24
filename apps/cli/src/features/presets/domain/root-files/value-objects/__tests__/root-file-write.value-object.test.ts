import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';
import { FileFormat } from '@droneey/constitution-model';

import { DifferenceKind } from '../../../drift/value-objects';
import { readAt } from '../../../shared/value-objects/__tests__/leaf-path.fixtures';
import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { readTree } from '../../../shared/value-objects/__tests__/tree.fixtures';
import { WholeText } from '../../../splice/value-objects';
import type { RootFileOutcome } from '..';
import { RootFileWrite, WriteStatus } from '..';

const path = buildPath('a.json');

const writeAbsent = (answer: YamlValue | undefined): readonly unknown[] => {
  const written = RootFileWrite.create({
    formats: () => WholeText,
    generated: [],
    now: undefined,
    plan: {
      answer,
      declined: undefined,
      format: FileFormat.Text,
      path,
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

const buildRoot = (
  current: YamlValue,
  target: Partial<RootFileOutcome['target']>,
): RootFileOutcome => ({
  current,
  next: undefined,
  now: undefined,
  path,
  shadowed: [],
  target: {
    edits: [],
    isCreated: false,
    left: [],
    reports: [],
    tree: undefined,
    ...target,
  },
  temporaryFolder: buildPath('t'),
});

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
    const root = buildRoot(undefined, {
      reports: [
        {
          kind: DifferenceKind.Missing,
          leaf: readAt('a'),
        },
        {
          kind: DifferenceKind.Overwrite,
          leaf: readAt('b'),
        },
      ],
    });

    // Act
    const differences = RootFileWrite.listDifferences(root);

    // Assert
    expect(differences).toStrictEqual([
      {
        kind: DifferenceKind.Missing,
        leaves: [
          readAt('a'),
        ],
        path,
      },
      {
        kind: DifferenceKind.Overwrite,
        leaves: [
          readAt('b'),
        ],
        path,
      },
    ]);
  });
});

describe('RootFileWrite.listReported', () => {
  it("should give each overwritten leaf with the project's value and the books', and each leaf left, when a write overwrites and leaves leaves", () => {
    // Arrange
    const root = buildRoot(readTree('{a: 1, b: x}'), {
      left: [
        readAt('z'),
      ],
      reports: [
        {
          kind: DifferenceKind.Overwrite,
          leaf: readAt('a'),
        },
        {
          kind: DifferenceKind.Overwrite,
          leaf: readAt('b', 'c'),
        },
        {
          kind: DifferenceKind.Missing,
          leaf: readAt('d'),
        },
      ],
      tree: readTree('{a: 2, b: {c: 3}}'),
    });

    // Act
    const reported = RootFileWrite.listReported([
      root,
    ]);

    // Assert
    expect(reported).toStrictEqual({
      left: [
        {
          leaf: readAt('z'),
          path,
        },
      ],
      overwritten: [
        {
          leaf: readAt('a'),
          after: 2,
          before: 1,
          path,
        },
        {
          leaf: readAt('b', 'c'),
          after: 3,
          before: undefined,
          path,
        },
      ],
    });
  });
});
