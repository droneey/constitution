import { describe, expect, it } from 'bun:test';

import { FileFormat } from '@droneey/constitution-model';

import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { Confinement, PathKind } from '../confinement.value-object';
import { DeclarationFiles } from '../declaration-files.value-object';
import type { Refusal } from '../refusal.value-object';
import { RefusalCode } from '../refusal.value-object';

type Inspected = Parameters<typeof Confinement.check>[0][number];

interface Seen {
  readonly isFolder?: boolean;
  readonly kind: PathKind;
  readonly path: string;
  readonly realPath?: string;
}

const buildInspected = ({ isFolder = false, kind, path, realPath = path }: Seen): Inspected => ({
  inspection: {
    kind,
    realPath: buildPath(realPath),
  },
  isFolder,
  path: buildPath(path),
});

describe('Confinement', () => {
  it('should list every synced folder, generated file and root file when a plan is confined', () => {
    // Act
    const paths = Confinement.listPaths(
      {
        generated: [
          {
            content: 'x',
            format: FileFormat.Text,
            path: buildPath('p/a.js'),
            unit: buildPath(''),
          },
        ],
        roots: [
          {
            answer: undefined,
            declined: undefined,
            format: FileFormat.Json,
            path: buildPath('b'),
            unit: buildPath(''),
          },
        ],
      },
      [
        buildPath('p'),
      ],
    );

    // Assert
    expect(paths).toStrictEqual([
      {
        isFolder: true,
        path: buildPath('p'),
      },
      {
        isFolder: false,
        path: buildPath('p/a.js'),
      },
      {
        isFolder: false,
        path: buildPath('b'),
      },
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly inspections: readonly Inspected[];
    readonly refusal: Refusal | undefined;
  }>([
    {
      condition: 'when every path lies where it is and holds a file or a folder',
      inspections: [
        buildInspected({
          isFolder: true,
          kind: PathKind.Other,
          path: 'p',
        }),
        buildInspected({
          kind: PathKind.File,
          path: 'a.json',
        }),
        buildInspected({
          kind: PathKind.Absent,
          path: 'b.json',
        }),
      ],
      refusal: undefined,
    },
    {
      condition: 'when a synced folder is a link and a file lies past one',
      inspections: [
        buildInspected({
          isFolder: true,
          kind: PathKind.Link,
          path: 'p',
        }),
        buildInspected({
          kind: PathKind.File,
          path: 'q/a.json',
          realPath: 'r/a.json',
        }),
        buildInspected({
          kind: PathKind.Other,
          path: 'x',
        }),
      ],
      refusal: {
        code: RefusalCode.PathOutside,
        findings: [],
        leaves: [],
        paths: [
          'p',
          'q/a.json',
        ],
      },
    },
    {
      condition: "when a file's path holds a folder",
      inspections: [
        buildInspected({
          kind: PathKind.Other,
          path: '.jtoolrc',
        }),
      ],
      refusal: {
        code: RefusalCode.RootFileUnreadable,
        findings: [],
        leaves: [],
        paths: [
          '.jtoolrc',
        ],
      },
    },
  ])('should refuse a write $condition', ({ inspections, refusal }) => {
    // Act
    const refused = Confinement.check(inspections);

    // Assert
    expect(refused).toStrictEqual(refusal);
  });
});

describe('DeclarationFiles', () => {
  it('should list the declarations git lists outside every .droneey folder, each named by its path', () => {
    // Act
    const declarations = DeclarationFiles.list(
      [
        'constitution.yaml',
        'apps/a/constitution.yaml',
        '.droneey/constitution/books/b/constitution.yaml',
        'not-constitution.yaml',
      ].map(buildPath),
    ).map(({ folder }) => [
      folder,
      DeclarationFiles.buildName(folder),
    ]);

    // Assert
    expect(declarations).toStrictEqual([
      [
        '',
        'constitution.yaml',
      ],
      [
        'apps/a',
        'apps/a/constitution.yaml',
      ],
    ]);
  });
});
