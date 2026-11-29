import { describe, expect, it } from 'bun:test';

import { FileFormat } from '@droneey/constitution-model';

import { pathOf } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { Confinement, PathKind } from '../confinement.value-object';
import { DeclarationFiles } from '../declaration-files.value-object';
import type { Refusal } from '../refusal.value-object';
import { RefusalCode } from '../refusal.value-object';

/** A path a case inspects: what lies there, whether it is a synced folder, and where it really lies. */
type Inspected = Parameters<typeof Confinement.check>[0][number];

interface Seen {
  readonly isFolder?: boolean;
  readonly kind: PathKind;
  readonly path: string;
  readonly realPath?: string;
}

const inspected = ({ isFolder = false, kind, path, realPath = path }: Seen): Inspected => ({
  inspection: {
    kind,
    realPath: pathOf(realPath),
  },
  isFolder,
  path: pathOf(path),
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
            path: pathOf('p/a.js'),
            unit: pathOf(''),
          },
        ],
        roots: [
          {
            answer: undefined,
            declined: undefined,
            format: FileFormat.Json,
            path: pathOf('b'),
            unit: pathOf(''),
          },
        ],
      },
      [
        pathOf('p'),
      ],
    );

    // Assert
    expect(paths).toStrictEqual([
      {
        isFolder: true,
        path: pathOf('p'),
      },
      {
        isFolder: false,
        path: pathOf('p/a.js'),
      },
      {
        isFolder: false,
        path: pathOf('b'),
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
        inspected({
          isFolder: true,
          kind: PathKind.Other,
          path: 'p',
        }),
        inspected({
          kind: PathKind.File,
          path: 'a.json',
        }),
        inspected({
          kind: PathKind.Absent,
          path: 'b.json',
        }),
      ],
      refusal: undefined,
    },
    {
      condition: 'when a synced folder is a link and a file lies past one',
      inspections: [
        inspected({
          isFolder: true,
          kind: PathKind.Link,
          path: 'p',
          realPath: 'elsewhere',
        }),
        inspected({
          kind: PathKind.File,
          path: 'q/a.json',
          realPath: 'r/a.json',
        }),
        inspected({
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
        inspected({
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
      ].map(pathOf),
    ).map(({ folder }) => [
      folder,
      DeclarationFiles.nameOf(folder),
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
