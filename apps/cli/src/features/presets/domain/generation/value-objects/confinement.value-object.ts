import type { ProjectPath } from '../../shared/value-objects';
import { Refusal, RefusalCode } from '../../shared/value-objects';
import { GeneratedFolders } from './generated-folders.value-object';
import type { GenerationPlan } from './generation-plan.value-object';

// Why: a path is blocked where a file lies in the place of a folder above it.
enum PathKind {
  Absent = 'absent',
  Blocked = 'blocked',
  File = 'file',
  Folder = 'folder',
  Link = 'link',
  Other = 'other',
}

interface Inspection {
  readonly kind: PathKind;
  readonly realPath: ProjectPath | undefined;
}

enum PathUse {
  Read = 'read',
  WriteFile = 'write-file',
  WriteInto = 'write-into',
}

interface Confined {
  readonly path: ProjectPath;
  readonly use: PathUse;
}

interface Inspected extends Confined {
  readonly inspection: Inspection;
}

const writableKinds: Readonly<Record<Exclude<PathUse, PathUse.Read>, readonly PathKind[]>> = {
  [PathUse.WriteFile]: [
    PathKind.Absent,
    PathKind.File,
  ],
  [PathUse.WriteInto]: [
    PathKind.Absent,
    PathKind.Folder,
  ],
};

// Why: each step is staged in `.tmp/` or clears it,
// so in each generated folder it is a folder or nothing, whatever the run would do.
const listPaths = (plan: GenerationPlan, folders: readonly ProjectPath[]): readonly Confined[] => [
  ...folders.flatMap((path) => [
    {
      path,
      use: PathUse.Read,
    },
    {
      path: GeneratedFolders.buildTemporaryFolderIn(path),
      use: PathUse.WriteInto,
    },
  ]),
  ...plan.generated.map(({ path }) => ({
    path,
    use: PathUse.WriteFile,
  })),
  // Why: a file only a declined rule names is edited where it is one and never made,
  // so whatever else lies there may stay.
  ...plan.roots.map(({ answer, path }) => ({
    path,
    use: answer === undefined ? PathUse.Read : PathUse.WriteFile,
  })),
];

// Why: a link on a path could change what lies outside the project,
// and a write over anything but a file, or into anything but a folder, would stop half done,
// so the path refuses before anything is written.
const check = (inspected: readonly Inspected[]): Refusal | undefined => {
  const outside = inspected.filter(
    ({ inspection, path }) => inspection.kind === PathKind.Link || inspection.realPath !== path,
  );
  const unwritable = inspected.filter(
    ({ inspection, use }) => use !== PathUse.Read && !writableKinds[use].includes(inspection.kind),
  );

  return (
    Refusal.createForPaths(
      RefusalCode.PathOutside,
      outside.map(({ path }) => path),
    ) ??
    Refusal.createForPaths(
      RefusalCode.RootFileUnreadable,
      unwritable.map(({ path }) => path),
    )
  );
};

const Confinement = {
  check,
  listPaths,
};

export type { Inspection };
export { Confinement, PathKind, PathUse };
