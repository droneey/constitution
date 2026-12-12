import { randomUUID } from 'node:crypto';
import {
  existsSync,
  fchmodSync,
  fsyncSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  renameSync,
  rmdirSync,
  statSync,
  unlinkSync,
  writeSync,
} from 'node:fs';
import { dirname, join } from 'node:path';

import type { StepRunner, StepsRun } from '../../application/contracts';
import { RunStatus } from '../../application/contracts';
import { FileTooLargeError } from '../../domain/generation/errors';
import { Refusal, RefusalCode } from '../../domain/generation/value-objects';
import type { Step } from '../../domain/protocol/value-objects';
import { StepKind } from '../../domain/protocol/value-objects';
import type { ProjectFolder } from '../../domain/shared/value-objects';
import { holdDescriptor, readDiskText } from './disk-text.utils';

// Why: a file grown past the read bound since it was read is no longer the text the step expects.
const checkIsUnchanged = (project: ProjectFolder, step: Step): boolean => {
  try {
    return readDiskText(project, step.path) === step.expected;
  } catch (error) {
    if (error instanceof FileTooLargeError) {
      return false;
    }

    throw error;
  }
};

// Why: a new file takes the mode the process's umask leaves of this one, as any file it creates.
const NEW_FILE_MODE = 0o666;

// Why: `.tmp/` holds a file of the project only while its step runs, which no other user reads.
const TEMPORARY_FOLDER_MODE = 0o700;

const PERMISSION_BITS = 0o7777;

interface StagedFile {
  readonly mode: number | undefined;
  readonly path: string;
  readonly text: string;
}

// Why: the staged file is made anew, never one planted at its name,
// with its target's mode from the start, so a 0600 file is never readable by others;
// its text reaches the disk before its rename, so a power loss cannot leave the target empty.
const writeDurably = ({ mode, path, text }: StagedFile): void => {
  // Stryker disable next-line LogicalOperator: the mode is set again below before any byte lands, so only another user racing the open could tell
  using file = holdDescriptor(openSync(path, 'wx', mode ?? NEW_FILE_MODE));

  if (mode !== undefined) {
    fchmodSync(file.descriptor, mode);
  }

  // Stryker disable next-line StringLiteral: an empty encoding is read as utf8, the encoding named, so no text tells them apart
  writeSync(file.descriptor, text, undefined, 'utf8');
  // Stryker disable next-line CallExpression: only a power loss between the write and the rename could tell
  fsyncSync(file.descriptor);
};

const readMode = (path: string): number | undefined => {
  const stats = statSync(path, {
    throwIfNoEntry: false,
  });

  return stats === undefined ? undefined : stats.mode & PERMISSION_BITS;
};

interface StepRunnerSettings {
  readonly readDevice: (path: string) => number;
}

const diskSettings = {
  // Stryker disable next-line ArrowFunction: a spec lays a project on one device only, so every device it reads is the same
  readDevice: (path) => statSync(path).dev,
} satisfies StepRunnerSettings;

// Why: a file renamed in from another device is copied, never renamed whole,
// so the step refuses it.
const writeThroughTemporaryFolder = (
  project: ProjectFolder,
  step: Extract<
    Step,
    {
      kind: StepKind.WriteFile;
    }
  >,
  settings: StepRunnerSettings,
): readonly RefusalCode[] => {
  const target = join(project, step.path);
  const folder = join(project, step.temporaryFolder);
  const staged = join(folder, randomUUID());

  mkdirSync(dirname(folder), {
    recursive: true,
  });
  mkdirSync(folder, {
    mode: TEMPORARY_FOLDER_MODE,
    recursive: true,
  });
  mkdirSync(dirname(target), {
    recursive: true,
  });
  writeDurably({
    mode: readMode(target),
    path: staged,
    text: step.text,
  });

  if (settings.readDevice(staged) !== settings.readDevice(dirname(target))) {
    unlinkSync(staged);

    return [
      RefusalCode.PathOutside,
    ];
  }

  if (!checkIsUnchanged(project, step)) {
    unlinkSync(staged);

    return [
      RefusalCode.ChangedDuringWrite,
    ];
  }

  renameSync(staged, target);

  return [];
};

// Why: a link in a synced folder is no text to compare, so it goes as it is;
// any other file only while unchanged.
const removeChecked = (project: ProjectFolder, step: Step): readonly RefusalCode[] => {
  const target = join(project, step.path);
  const isLink = lstatSync(target, {
    throwIfNoEntry: false,
  })?.isSymbolicLink();

  if (isLink !== true && !checkIsUnchanged(project, step)) {
    return [
      RefusalCode.ChangedDuringWrite,
    ];
  }

  unlinkSync(target);

  return [];
};

const runSteps = (
  project: ProjectFolder,
  steps: readonly Step[],
  settings: StepRunnerSettings,
): StepsRun => {
  const done: Step[] = [];

  for (const step of steps) {
    const [code] =
      step.kind === StepKind.WriteFile
        ? writeThroughTemporaryFolder(project, step, settings)
        : removeChecked(project, step);

    if (code !== undefined) {
      return {
        status: RunStatus.Stopped,
        refusal: Refusal.create(code, [
          step.path,
        ]),
        done,
      };
    }

    done.push(step);
  }

  return {
    status: RunStatus.Run,
    done,
  };
};

const removeEmptyTemporaryFolders = (project: ProjectFolder, steps: readonly Step[]): void => {
  for (const folder of new Set(
    steps.map(({ temporaryFolder }) => join(project, temporaryFolder)),
  )) {
    if (existsSync(folder) && readdirSync(folder).length === 0) {
      rmdirSync(folder);
    }
  }
};

const createStepRunner = (settings: StepRunnerSettings = diskSettings): StepRunner => ({
  run: (project, steps): StepsRun => {
    const run = runSteps(project, steps, settings);

    removeEmptyTemporaryFolders(project, steps);

    return run;
  },
});

export { createStepRunner };
