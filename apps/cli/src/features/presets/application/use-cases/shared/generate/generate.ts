import type { CopyReference, Finding, UnitDeclaration } from '@droneey/constitution-model';

import { DeclarationFiles } from '../../../../domain/declarations/value-objects';
import type { GeneratedChange } from '../../../../domain/drift/value-objects';
import {
  Confinement,
  GeneratedFolders,
  GeneratedText,
  GenerationPlan,
  PathKind,
  PlanStatus,
} from '../../../../domain/generation/value-objects';
import type { Removal } from '../../../../domain/protocol/value-objects';
import type { RootFileOutcome } from '../../../../domain/root-files/value-objects';
import { RootFileWrite, WriteStatus } from '../../../../domain/root-files/value-objects';
import { ProjectPath, Refusal, RefusalCode, Tree } from '../../../../domain/shared/value-objects';
import { RenderStatus } from '../../../../domain/splice/value-objects';
import { Outcome, OutcomeStatus } from '../outcome';
import type { PresetsInput } from '../presets-input';
import type { Reading, ReadingDependencies } from '../read-units';
import type { FormatPorts } from './format-texts';
import { createFormatTexts } from './format-texts';
import type { ProjectRead } from './steps';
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

interface Generating extends Reading {
  readonly dependencies: GenerateDependencies;
}

const readText = ({ dependencies, project }: Generating, path: ProjectPath): string | undefined =>
  dependencies.projectFiles.readText(project, path);

// Why: a book is found under the path a unit names it by,
// so a copy is read from the book of its unit's library whose `book.yaml` gives the copy's book id.
const readCopy = ({ dependencies }: Generating, declarations: readonly UnitDeclaration[]) => {
  const libraries = new Map(
    declarations.map(({ folder, library }) => [
      ProjectPath.require(folder),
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
      const command = dependencies.modelQueries.readUnitHooks(
        DeclarationFiles.buildDeclaration({
          folder,
          text,
        }),
      ).presetsWritten;

      return command === undefined
        ? []
        : [
            {
              command,
              unit: ProjectPath.require(folder),
            },
          ];
    })
    .toSorted((a, b) => ProjectPath.compare(a.unit, b.unit));

const checkIsExcluded =
  ({ dependencies }: Generating, project: ProjectRead) =>
  (path: ProjectPath): boolean =>
    dependencies.modelQueries.checkIsExcluded({
      declarations: project.input.declarations,
      path,
    });

const listGeneratedFolders = (
  generating: Generating,
  project: ProjectRead,
): readonly ProjectPath[] => {
  const isExcluded = checkIsExcluded(generating, project);

  return GeneratedFolders.list({
    // Why: git lists a removed unit's files until that is staged, though its folder is gone.
    checkIsPassedOver: (folder) =>
      isExcluded(folder) ||
      ![
        PathKind.Folder,
        PathKind.Link,
      ].includes(generating.dependencies.projectFiles.inspect(generating.project, folder).kind),
    files: project.files,
    units: project.input.declarations.map(({ folder }) => ProjectPath.require(folder)),
  });
};

const refusePaths = (
  { dependencies, project }: Generating,
  plan: GenerationPlan,
  folders: readonly ProjectPath[],
): Refusal | undefined =>
  Confinement.check(
    Confinement.listPaths(plan, folders).map((confined) => ({
      ...confined,
      inspection: dependencies.projectFiles.inspect(project, confined.path),
    })),
  );

const renderGenerated = (
  generating: Generating,
  plan: GenerationPlan,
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
    return Outcome.createRefused(refusal);
  }

  return Outcome.createDone(
    texts.map(({ file, text }) => {
      const now = readText(generating, file.path);

      return {
        file,
        next: GeneratedText.settle({
          next: text,
          now,
        }),
        now,
        path: file.path,
        temporaryFolder: GeneratedFolders.buildTemporaryFolder(file.unit),
      };
    }),
  );
};

const readRoots = (
  generating: Generating,
  plan: GenerationPlan,
): Outcome<readonly RootFileOutcome[]> => {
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

  return refusal === undefined ? Outcome.createDone(written) : Outcome.createRefused(refusal);
};

// Why: a folder is listed once its path is known to stay in the project,
// so nothing past a link is read.
const listExtras = (
  generating: Generating,
  folders: readonly ProjectPath[],
  generated: ReadonlySet<string>,
): readonly Removal[] => {
  const { dependencies, project } = generating;
  const files = folders.flatMap((folder) => dependencies.projectFiles.listFolder(project, folder));
  const foreign = files.filter(
    (path) =>
      !GeneratedFolders.checkIsOwn(
        {
          folders,
          generated,
        },
        path,
      ),
  );

  return GeneratedFolders.listExtras({
    files,
    folders,
    generated,
    ignored: new Set(dependencies.versionControl.listIgnored(project, foreign)),
  }).map((extra) => ({
    ...extra,
    now: readText(generating, extra.path),
  }));
};

const generate = (generating: Generating): Outcome<Generation> => {
  const read = readProject(generating);

  if (read.status !== OutcomeStatus.Done) {
    return read;
  }

  const folders = listGeneratedFolders(generating, read.value);
  const planned = GenerationPlan.create({
    checkIsExcluded: checkIsExcluded(generating, read.value),
    readCopy: readCopy(generating, read.value.input.declarations),
    generatedFolders: folders,
    units: read.value.unitFiles.units,
  });

  if (planned.status !== PlanStatus.Planned) {
    return Outcome.createRefused(planned.refusal);
  }

  const refusal = refusePaths(generating, planned.plan, folders);

  if (refusal !== undefined) {
    return Outcome.createRefused(refusal);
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
    extras: listExtras(generating, folders, generatedPaths),
    generated: generated.value,
    hooks: listHooks(generating, read.value.input.declarations),
    notes: read.value.notes,
    roots: roots.value,
  });
};

const createGenerate =
  (dependencies: GenerateDependencies) =>
  ({ project }: PresetsInput): Outcome<Generation> =>
    Outcome.refuseLargeFiles(() =>
      generate({
        dependencies,
        project,
      }),
    );

export type { GenerateDependencies, UnitHook };
export { createGenerate };
