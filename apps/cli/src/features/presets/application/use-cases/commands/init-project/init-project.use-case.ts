import { FirstDeclaration } from '../../../../domain/declarations/value-objects';
import {
  Confinement,
  GeneratedFolders,
  PathUse,
} from '../../../../domain/generation/value-objects';
import { Protocol } from '../../../../domain/protocol/value-objects';
import type { ProjectFolder } from '../../../../domain/shared/value-objects';
import { ProjectPath, Refusal, RefusalCode } from '../../../../domain/shared/value-objects';
import type { StepRunner } from '../../../contracts';
import { RunStatus } from '../../../contracts';
import { FailureKind, Outcome } from '../../shared/outcome';
import type { PresetsInput } from '../../shared/presets-input';
import type { ReadingDependencies } from '../../shared/read-units';
import { readUnit } from '../../shared/read-units';

interface InitDependencies extends ReadingDependencies {
  readonly stepRunner: StepRunner;
}

interface ProjectInit {
  readonly declaration: ProjectPath;
}

const { path, text } = FirstDeclaration;

const rootUnit = ProjectPath.require('');
const stagingFolder = GeneratedFolders.buildTemporaryFolder(rootUnit);

// Why: a declaration no command sees or no write accepts would start no project,
// so all that can refuse it is asked before anything is written.
// What stands in the way of the file itself is asked first, as it needs no book read.
const findRefusal = (
  dependencies: InitDependencies,
  project: ProjectFolder,
): Refusal | undefined => {
  const { projectFiles, versionControl } = dependencies;
  const blocked =
    FirstDeclaration.refuseTaken(projectFiles.inspect(project, path)) ??
    Refusal.createForPaths(
      RefusalCode.PathIgnored,
      versionControl.listIgnored(project, [
        path,
      ]),
    ) ??
    Confinement.check([
      {
        inspection: projectFiles.inspect(project, stagingFolder),
        path: stagingFolder,
        use: PathUse.WriteInto,
      },
    ]);

  if (blocked !== undefined) {
    return blocked;
  }

  const { absent, checked } = readUnit(
    {
      dependencies,
      project,
    },
    {
      folder: rootUnit,
      text,
    },
  );

  return Refusal.createFromDeclarations({
    absent,
    findings: checked.findings,
    unreadable: [],
  });
};

const initProject = (
  dependencies: InitDependencies,
  { project }: PresetsInput,
): Outcome<ProjectInit> => {
  if (dependencies.versionControl.listFiles(project) === undefined) {
    return Outcome.createFailed({
      kind: FailureKind.NoRepository,
    });
  }

  const refusal = findRefusal(dependencies, project);

  if (refusal !== undefined) {
    return Outcome.createRefused(refusal);
  }

  const run = dependencies.stepRunner.run(
    project,
    Protocol.listSteps({
      removals: [],
      writes: [
        {
          next: text,
          now: undefined,
          path,
          temporaryFolder: stagingFolder,
        },
      ],
    }),
  );

  return run.status === RunStatus.Run
    ? Outcome.createDone({
        declaration: path,
      })
    : Outcome.createRefused(run.refusal);
};

const createInitProject =
  (dependencies: InitDependencies) =>
  (input: PresetsInput): Outcome<ProjectInit> =>
    Outcome.refuseLargeFiles(() => initProject(dependencies, input));

export type { ProjectInit };
export { createInitProject };
