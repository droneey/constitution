import type { BookFiles, CopyReference, Finding } from '@droneey/constitution-model';

import type { GeneratedChange } from '../../../../domain/drift/value-objects';
import { FileTooLargeError } from '../../../../domain/generation/errors';
import type { GenerationPlan as Plan } from '../../../../domain/generation/value-objects';
import {
  Confinement,
  Failure,
  GenerationPlan,
  Refusal,
  RefusalCode,
  SyncedFolders,
  SyncedText,
} from '../../../../domain/generation/value-objects';
import type { Removal } from '../../../../domain/protocol/value-objects';
import type { RootFileOutcome, RootWrite } from '../../../../domain/root-files/value-objects';
import { RootFileWrite } from '../../../../domain/root-files/value-objects';
import type { ProjectPath } from '../../../../domain/shared/value-objects';
import { ProjectPath as Paths, Tree } from '../../../../domain/shared/value-objects';
import type { FormatPorts } from './format-texts';
import { createFormatTexts } from './format-texts';
import type { CallContext } from './outcome';
import { Outcome } from './outcome';
import type { ProjectRead, ReadingDependencies } from './read-project';
import { readProject } from './read-project';

/** The ports generating needs: the project's reading ones and the formats a library reads and writes. */
interface GenerateDependencies extends ReadingDependencies, FormatPorts {}

/**
 * What a write would make of the project, computed in memory: each generated file and root file, the synced folders'
 * files nothing generates, and the declarations' notes.
 */
interface Generation {
  readonly extras: readonly Removal[];
  readonly generated: readonly GeneratedChange[];
  readonly notes: readonly Finding[];
  readonly roots: readonly RootFileOutcome[];
}

/** The synced folders, and the files they hold on the disk. */
interface Synced {
  readonly files: readonly ProjectPath[];
  readonly folders: readonly ProjectPath[];
}

interface Generating {
  readonly context: CallContext;
  readonly dependencies: GenerateDependencies;
}

const readText = ({ context, dependencies }: Generating, path: ProjectPath): string | undefined =>
  dependencies.projectFiles.readText(context.project, path);

const readCopy =
  (library: readonly BookFiles[]) =>
  (reference: CopyReference): string | undefined =>
    library
      .find(({ name }) => name === reference.book)
      ?.files.find(({ path }) => path === reference.path)?.text;

const checkIsUnderData =
  ({ dependencies }: Generating, project: ProjectRead) =>
  (path: ProjectPath): boolean =>
    dependencies.modelQueries.checkIsUnderData({
      declarations: project.input.declarations,
      path,
    });

// Why: the synced folders are read from the disk (Q#2), every current unit's and every former unit's (§1 #9).
const readSynced = (generating: Generating, project: ProjectRead): Synced => {
  const folders = SyncedFolders.listFolders(
    project.input.declarations.map(({ folder }) => Paths.require(folder)),
    SyncedFolders.listFormer({
      checkIsUnderData: checkIsUnderData(generating, project),
      files: project.files,
      units: project.input.declarations.map(({ folder }) => folder),
    }),
  );
  const files = folders.flatMap((folder) =>
    generating.dependencies.projectFiles.listFolder(generating.context.project, folder),
  );

  return {
    files,
    folders,
  };
};

const confine = (
  { context, dependencies }: Generating,
  plan: Plan,
  synced: Synced,
): Refusal | undefined =>
  Confinement.check(
    Confinement.listPaths(plan, synced.folders).map((confined) => ({
      ...confined,
      inspection: dependencies.projectFiles.inspect(context.project, confined.path),
    })),
  );

const renderGenerated = (
  generating: Generating,
  plan: Plan,
): Outcome<readonly GeneratedChange[]> => {
  const formats = createFormatTexts(generating.dependencies);
  const rendered = plan.generated.map((file) => ({
    file,
    rendered: formats(file.format).render(Tree.materialize(file.content)),
  }));
  const unrenderable = rendered
    .filter(({ rendered: each }) => !each.isRendered)
    .map(({ file }) => file.path);

  if (unrenderable.length > 0) {
    return Outcome.failed(Failure.refused(Refusal.of(RefusalCode.Unrenderable, unrenderable)));
  }

  return Outcome.done(
    rendered.map(({ file, rendered: each }) => {
      const now = readText(generating, file.path);

      return {
        file,
        // Why: every file is rendered by now, so each holds its text.
        next: SyncedText.settle(now, each.isRendered ? each.text : '') ?? '',
        now,
        path: file.path,
        tempFolder: GenerationPlan.tempFolderOf(file.unit),
      };
    }),
  );
};

// Why: several refused root files refuse together, by the first one's code, naming each path and leaf it gives.
const readRoots = (
  generating: Generating,
  plan: Plan,
): Outcome<
  readonly Extract<
    RootWrite,
    {
      isWritten: true;
    }
  >[]
> => {
  const formats = createFormatTexts(generating.dependencies);
  const writes = plan.roots.map((root) =>
    RootFileWrite.of({
      formats,
      now: readText(generating, root.path),
      plan: root,
    }),
  );
  const written = writes.flatMap((write) =>
    write.isWritten
      ? [
          write,
        ]
      : [],
  );
  const refusals = writes.flatMap((write) =>
    write.isWritten
      ? []
      : [
          write.refusal,
        ],
  );
  const [first] = refusals;

  if (first === undefined) {
    return Outcome.done(written);
  }

  const same = refusals.filter(({ code }) => code === first.code);

  return Outcome.failed(
    Failure.refused(
      Refusal.of(
        first.code,
        same.flatMap(({ paths }) => paths),
        same.flatMap(({ leaves }) => leaves),
      ),
    ),
  );
};

const listExtras = (
  generating: Generating,
  synced: Synced,
  generated: ReadonlySet<string>,
): readonly Removal[] => {
  const { context, dependencies } = generating;
  const foreign = synced.files.filter(
    (path) =>
      !SyncedFolders.checkIsOwn(
        {
          folders: synced.folders,
          generated,
        },
        path,
      ),
  );

  return SyncedFolders.listExtras({
    files: synced.files,
    folders: synced.folders,
    generated,
    ignored: new Set(dependencies.versionControl.listIgnored(context.project, foreign)),
  }).map((extra) => ({
    ...extra,
    now: readText(generating, extra.path),
  }));
};

const generate = (generating: Generating): Outcome<Generation> => {
  const { context, dependencies } = generating;
  const project = readProject(dependencies, context);

  if (!project.isDone) {
    return project;
  }

  const synced = readSynced(generating, project.value);
  const planned = GenerationPlan.of({
    checkIsUnderData: checkIsUnderData(generating, project.value),
    readCopy: readCopy(project.value.input.library),
    syncedFolders: synced.folders,
    units: project.value.unitFiles.units,
  });

  if (!planned.isPlanned) {
    return Outcome.failed(Failure.refused(planned.refusal));
  }

  const outside = confine(generating, planned.plan, synced);

  if (outside !== undefined) {
    return Outcome.failed(Failure.refused(outside));
  }

  const generated = renderGenerated(generating, planned.plan);

  if (!generated.isDone) {
    return generated;
  }

  const generatedPaths = new Set<string>(generated.value.map(({ path }) => path));
  const roots = readRoots(generating, planned.plan);

  if (!roots.isDone) {
    return roots;
  }

  return Outcome.done({
    extras: listExtras(generating, synced, generatedPaths),
    generated: generated.value,
    notes: project.value.notes,
    roots: roots.value.map(({ root }) => root),
  });
};

/**
 * Computes in memory what `constitution presets write` would make of a project (CLI-PRESETS-DESIGN §4, step
 * `generate`): the project and its books read, the declarations checked, the units' files planned and confined, the
 * generated files rendered, and each root file read, targeted and spliced; or the failure that refuses it.
 */
const createGenerate =
  (dependencies: GenerateDependencies) =>
  (context: CallContext): Outcome<Generation> => {
    // Why: a file over the read bound refuses the project by its path, whichever read reached it (outside-read-bounded).
    try {
      return generate({
        context,
        dependencies,
      });
    } catch (error) {
      if (error instanceof FileTooLargeError) {
        return Outcome.failed(
          Failure.refused(
            Refusal.of(RefusalCode.FileTooLarge, [
              error.path,
            ]),
          ),
        );
      }

      throw error;
    }
  };

export type { GenerateDependencies };
export { createGenerate };
