import { describe, expect, it } from 'bun:test';

import { FileFormat } from '@droneey/constitution-model';

import type { Refusal } from '../../../shared/value-objects';
import { RefusalCode } from '../../../shared/value-objects';
import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { Confinement, PathKind, PathUse } from '../confinement.value-object';

type Inspected = Parameters<typeof Confinement.check>[0][number];

const inspectAs =
  (use: PathUse) =>
  (kind: PathKind, path: string, realPath = path): Inspected => ({
    inspection: {
      kind,
      realPath: buildPath(realPath),
    },
    path: buildPath(path),
    use,
  });

const inspectFile = inspectAs(PathUse.WriteFile);

const inspectFolder = inspectAs(PathUse.WriteInto);

const inspectRead = inspectAs(PathUse.Read);

describe('Confinement', () => {
  it('should list every generated folder, its `.tmp/`, and each file by whether a rule writes it, when a plan is confined', () => {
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
            answer: 'x',
            declined: undefined,
            format: FileFormat.Json,
            path: buildPath('b'),
            unit: buildPath(''),
          },
          {
            answer: undefined,
            declined: 'x',
            format: FileFormat.Json,
            path: buildPath('u/c'),
            unit: buildPath('u'),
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
        path: buildPath('p'),
        use: PathUse.Read,
      },
      {
        path: buildPath('p/.tmp'),
        use: PathUse.WriteInto,
      },
      {
        path: buildPath('p/a.js'),
        use: PathUse.WriteFile,
      },
      {
        path: buildPath('b'),
        use: PathUse.WriteFile,
      },
      {
        path: buildPath('u/c'),
        use: PathUse.Read,
      },
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly inspections: readonly Inspected[];
    readonly refusal: Refusal | undefined;
  }>([
    {
      condition: 'when each path lies where it is and may be written, or is only read',
      inspections: [
        inspectFolder(PathKind.Folder, 'p'),
        inspectFolder(PathKind.Absent, 'q'),
        inspectFile(PathKind.File, 'a.json'),
        inspectFile(PathKind.Absent, 'b.json'),
        inspectRead(PathKind.Blocked, 'a.json/c.json'),
        inspectRead(PathKind.Folder, 'd.json'),
      ],
      refusal: undefined,
    },
    {
      condition: 'when a generated folder is a link and a file lies past one',
      inspections: [
        inspectRead(PathKind.Link, 'p'),
        inspectFile(PathKind.File, 'q/a.json', 'r/a.json'),
        inspectFile(PathKind.Folder, 'x'),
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
      condition: 'when files lie in the place of a folder and above another',
      inspections: [
        inspectFolder(PathKind.File, 'p'),
        inspectFolder(PathKind.Blocked, 'q/p'),
        inspectFile(PathKind.Blocked, 'conf/a.json'),
      ],
      refusal: {
        code: RefusalCode.RootFileUnreadable,
        findings: [],
        leaves: [],
        paths: [
          'conf/a.json',
          'p',
          'q/p',
        ],
      },
    },
    {
      condition: "when a file's path holds a folder",
      inspections: [
        inspectFile(PathKind.Folder, '.jtoolrc'),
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
  ])('should judge a write by its paths $condition', ({ inspections, refusal }) => {
    // Act
    const refused = Confinement.check(inspections);

    // Assert
    expect(refused).toStrictEqual(refusal);
  });
});
