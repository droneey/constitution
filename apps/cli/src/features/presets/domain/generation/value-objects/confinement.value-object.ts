import type { ProjectPath } from '../../shared/value-objects';
import type { GenerationPlan } from './generation-plan.value-object';
import { Refusal, RefusalCode } from './refusal.value-object';

/** What lies at a path, each member's value its name: nothing, a file, a link, or anything else, a folder among them. */
enum PathKind {
  Absent = 'absent',
  File = 'file',
  Link = 'link',
  Other = 'other',
}

/** What the file system says of a path: what lies there, and where it really lies, none when outside the project. */
interface Inspection {
  readonly kind: PathKind;
  readonly realPath: ProjectPath | undefined;
}

/** A path a write may change: a synced folder, or a file it writes. */
interface Confined {
  readonly isFolder: boolean;
  readonly path: ProjectPath;
}

/** A path a write may change, and what the file system says of it. */
interface Inspected extends Confined {
  readonly inspection: Inspection;
}

/** Lists every path a write may change: each synced folder, each generated file and each root file. */
const listPaths = (plan: GenerationPlan, folders: readonly ProjectPath[]): readonly Confined[] => [
  ...folders.map((path) => ({
    isFolder: true,
    path,
  })),
  ...[
    ...plan.generated,
    ...plan.roots,
  ].map(({ path }) => ({
    isFolder: false,
    path,
  })),
];

// Why: a path that is a link, or lies past one, could change what lies outside the project, so it refuses before
// anything is written (V#7, V#8, inv. 19); a file's path holding a folder or a device can never be written.
const check = (inspected: readonly Inspected[]): Refusal | undefined => {
  const outside = inspected.filter(
    ({ inspection, path }) => inspection.kind === PathKind.Link || inspection.realPath !== path,
  );
  const unreadable = inspected.filter(
    ({ inspection, isFolder }) => !isFolder && inspection.kind === PathKind.Other,
  );

  if (outside.length > 0) {
    return Refusal.of(
      RefusalCode.PathOutside,
      outside.map(({ path }) => path),
    );
  }

  return unreadable.length > 0
    ? Refusal.of(
        RefusalCode.RootFileUnreadable,
        unreadable.map(({ path }) => path),
      )
    : undefined;
};

const Confinement = {
  check,
  listPaths,
};

export type { Inspection };
export { Confinement, PathKind };
