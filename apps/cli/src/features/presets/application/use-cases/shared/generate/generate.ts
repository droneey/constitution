import type { CopyReference, Finding, UnitDeclaration } from '@droneey/constitution-model';

import type { GeneratedChange } from '../../../../domain/drift/value-objects';
import { FileTooLargeError } from '../../../../domain/generation/errors';
import type { GenerationPlan as Plan } from '../../../../domain/generation/value-objects';
import {
  Confinement,
  DeclarationFiles,
  Failure,
  GenerationPlan,
  PlanStatus,
  Refusal,
  RefusalCode,
  SyncedFolders,
  SyncedText,
} from '../../../../domain/generation/value-objects';
import type { Removal } from '../../../../domain/protocol/value-objects';
import type { RootFileOutcome } from '../../../../domain/root-files/value-objects';
import { RootFileWrite, WriteStatus } from '../../../../domain/root-files/value-objects';
import type { ProjectFolder, ProjectPath } from '../../../../domain/shared/value-objects';
import { ProjectPath as Paths, Tree } from '../../../../domain/shared/value-objects';
import { RenderStatus } from '../../../../domain/splice/value-objects';
import type { PresetsInput } from '../presets-input';
import type { FormatPorts } from './format-texts';
import { createFormatTexts } from './format-texts';
import { Outcome, OutcomeStatus } from './outcome';
import type { ProjectRead, ReadingDependencies } from './steps';
import { readProject } from './steps';

interface GenerateDependencies extends ReadingDependencies, FormatPorts {}

interface UnitHook {
  readonly command: string;
  readonly unit: ProjectPath;
}

interface Generation {
  readonly extras: readonly Removal[];
  readonly generated: readonly GeneratedChange[];
  readonly hooks: readonly UnitHook[];
  readonly notes: readonly Finding[];
  readonly roots: readonly RootFileOutcome[];
}

interface Synced {
  readonly files: readonly ProjectPath[];
  readonly folders: readonly ProjectPath[];
}

interface Generating {
  readonly dependencies: GenerateDependencies;
  readonly project: ProjectFolder;
}

const readText = ({ dependencies, project }: Generating, path: ProjectPath): string | undefined =>
  dependencies.projectFiles.readText(project, path);

// Why: a book is found under the path a unit names it by,
// so a copy is read from the book of its unit's library whose `book.yaml` gives the copy's book id.
const readCopy = ({ dependencies }: Generating, declarations: readonly UnitDeclaration[]) => {
  const libraries = new Map(
    declarations.map(({ folder, library }) => [
      Paths.require(folder),
      library,
    ]),
  );

  return (unit: ProjectPath, reference: CopyReference): string | undefined =>
    // Stryker disable next-line ArrayDeclaration: every unit a plan reads a copy for is a declaration's, with a library
    (libraries.get(unit) ?? [])
      .find((book) => dependencies.modelQueries.readBookId(book) === reference.book)
      ?.files.find(({ path }) => path === reference.path)?.text;
};

const listHooks = (
  { dependencies }: Generating,
  declarations: readonly UnitDeclaration[],
): readonly UnitHook[] =>
  declarations
    .flatMap(({ folder, text }) => {
      const command = dependencies.modelQueries.readUnitHooks({
        name: DeclarationFiles.buildName(folder),
        text,
      }).presetsWritten;

      return command === undefined
        ? []
        : [
            {
              command,
              unit: Paths.require(folder),
            },
          ];
    })
    .toSorted((a, b) => Paths.compare(a.unit, b.unit));

const checkIsExcluded =
  ({ dependencies }: Generating, project: ProjectRead) =>
  (path: ProjectPath): boolean =>
    dependencies.modelQueries.checkIsExcluded({
      declarations: project.input.declarations,
      path,
    });

const readSynced = (generating: Generating, project: ProjectRead): Synced => {
  const folders = SyncedFolders.listFolders({
    former: SyncedFolders.listFormer({
      checkIsExcluded: checkIsExcluded(generating, project),
      files: project.files,
      // Stryker disable next-line ArrowFunction: a current unit's folder is among the units' folders below anyway
      units: project.input.declarations.map(({ folder }) => folder),
    }),
    units: project.input.declarations.map(({ folder }) => Paths.require(folder)),
  });
  const files = folders.flatMap((folder) =>
    generating.dependencies.projectFiles.listFolder(generating.project, folder),
  );

  return {
    files,
    folders,
  };
};

const confine = (
  { dependencies, project }: Generating,
  plan: Plan,
  synced: Synced,
): Refusal | undefined =>
  Confinement.check(
    Confinement.listPaths(plan, synced.folders).map((confined) => ({
      ...confined,
      inspection: dependencies.projectFiles.inspect(project, confined.path),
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
  const texts = rendered.flatMap(({ file, rendered: each }) =>
    // Stryker disable next-line ConditionalExpression: an unrendered file refuses the plan before a text is read
    each.status === RenderStatus.Rendered
      ? [
          {
            file,
            text: each.text,
          },
        ]
      : // Stryker disable next-line ArrayDeclaration: an unrendered file refuses the plan before a text is read
        [],
  );
  const refusal = Refusal.createForPaths(
    RefusalCode.Unrenderable,
    rendered.flatMap(({ file, rendered: each }) =>
      each.status === RenderStatus.Rendered
        ? []
        : [
            file.path,
          ],
    ),
  );

  if (refusal !== undefined) {
    return Outcome.createFailed(Failure.createRefused(refusal));
  }

  return Outcome.createDone(
    texts.map(({ file, text }) => {
      const now = readText(generating, file.path);

      return {
        file,
        next: SyncedText.settle({
          next: text,
          now,
        }),
        now,
        path: file.path,
        temporaryFolder: GenerationPlan.buildTemporaryFolder(file.unit),
      };
    }),
  );
};

const readRoots = (generating: Generating, plan: Plan): Outcome<readonly RootFileOutcome[]> => {
  const formats = createFormatTexts(generating.dependencies);
  const writes = plan.roots.map((root) =>
    RootFileWrite.create({
      formats,
      generated: plan.generated,
      now: readText(generating, root.path),
      plan: root,
    }),
  );
  const written = writes.flatMap((write) =>
    // Stryker disable next-line ConditionalExpression: a refused write refuses the plan before a root is read
    write.status === WriteStatus.Written
      ? [
          write.root,
        ]
      : // Stryker disable next-line ArrayDeclaration: a refused write refuses the plan before a root is read
        [],
  );
  const refusal = Refusal.merge(
    writes.flatMap((write) =>
      write.status === WriteStatus.Written
        ? []
        : [
            write.refusal,
          ],
    ),
  );

  return refusal === undefined
    ? Outcome.createDone(written)
    : Outcome.createFailed(Failure.createRefused(refusal));
};

const listExtras = (
  generating: Generating,
  synced: Synced,
  generated: ReadonlySet<string>,
): readonly Removal[] => {
  const { dependencies, project } = generating;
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
    ignored: new Set(dependencies.versionControl.listIgnored(project, foreign)),
  }).map((extra) => ({
    ...extra,
    now: readText(generating, extra.path),
  }));
};

const generate = (generating: Generating): Outcome<Generation> => {
  const { dependencies, project } = generating;
  const read = readProject(dependencies, project);

  if (read.status !== OutcomeStatus.Done) {
    return read;
  }

  const synced = readSynced(generating, read.value);
  const planned = GenerationPlan.create({
    checkIsExcluded: checkIsExcluded(generating, read.value),
    readCopy: readCopy(generating, read.value.input.declarations),
    syncedFolders: synced.folders,
    units: read.value.unitFiles.units,
  });

  if (planned.status !== PlanStatus.Planned) {
    return Outcome.createFailed(Failure.createRefused(planned.refusal));
  }

  const outside = confine(generating, planned.plan, synced);

  if (outside !== undefined) {
    return Outcome.createFailed(Failure.createRefused(outside));
  }

  const generated = renderGenerated(generating, planned.plan);

  if (generated.status !== OutcomeStatus.Done) {
    return generated;
  }

  const generatedPaths = new Set<string>(generated.value.map(({ path }) => path));
  const roots = readRoots(generating, planned.plan);

  if (roots.status !== OutcomeStatus.Done) {
    return roots;
  }

  return Outcome.createDone({
    extras: listExtras(generating, synced, generatedPaths),
    generated: generated.value,
    hooks: listHooks(generating, read.value.input.declarations),
    notes: read.value.notes,
    roots: roots.value,
  });
};

const createGenerate =
  (dependencies: GenerateDependencies) =>
  ({ project }: PresetsInput): Outcome<Generation> => {
    try {
      return generate({
        dependencies,
        project,
      });
    } catch (error) {
      if (error instanceof FileTooLargeError) {
        return Outcome.createFailed(
          Failure.createRefused(
            Refusal.create(RefusalCode.FileTooLarge, [
              error.path,
            ]),
          ),
        );
      }

      throw error;
    }
  };

export type { GenerateDependencies, UnitHook };
export { createGenerate };
