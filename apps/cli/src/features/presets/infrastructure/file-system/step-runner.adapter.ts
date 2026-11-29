import { randomUUID } from 'node:crypto';
import {
  chmodSync,
  existsSync,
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
import { FileTooLargeError } from '../../domain/generation/errors';
import { Refusal, RefusalCode } from '../../domain/generation/value-objects';
import type { Step } from '../../domain/protocol/value-objects';
import { StepKind } from '../../domain/protocol/value-objects';
import { holdDescriptor, readDiskText } from './disk-text.utils';

// Why: a file grown past the read bound since it was read is no longer the text the step expects.
const checkIsUnchanged = (project: string, step: Step): boolean => {
  try {
    return readDiskText(project, step.path) === step.expected;
  } catch (error) {
    if (error instanceof FileTooLargeError) {
      return false;
    }

    throw error;
  }
};

// Why: the staged text reaches the disk before its rename, so a power loss cannot leave the target empty (inv. 26).
const writeDurably = (path: string, text: string): void => {
  using file = holdDescriptor(openSync(path, 'w'));

  writeSync(file.descriptor, text);
  fsyncSync(file.descriptor);
};

const readMode = (path: string): number | undefined =>
  statSync(path, {
    throwIfNoEntry: false,
  })?.mode;

/** How the runner reads the device a path lies on; the disk's own by default. */
interface StepRunnerSettings {
  readonly readDevice: (path: string) => number;
}

const diskSettings: StepRunnerSettings = {
  readDevice: (path) => statSync(path).dev,
};

// Why: a file renamed in from another device is copied, never renamed whole, so the step refuses it (V#8, §4).
const writeThroughTemp = (
  project: string,
  step: Step,
  settings: StepRunnerSettings,
): readonly RefusalCode[] => {
  const target = join(project, step.path);
  const folder = join(project, step.tempFolder);
  const staged = join(folder, randomUUID());

  mkdirSync(folder, {
    recursive: true,
  });
  mkdirSync(dirname(target), {
    recursive: true,
  });
  writeDurably(staged, step.text ?? '');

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

  const mode = readMode(target);

  // Why: a root file keeps its own mode, a 0600 `.npmrc` staying unreadable to others.
  if (mode !== undefined) {
    chmodSync(staged, mode);
  }

  renameSync(staged, target);

  return [];
};

// Why: a link in a synced folder is no text to compare, so it goes as it is; any other file only while unchanged.
const removeChecked = (project: string, step: Step): readonly RefusalCode[] => {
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
  project: string,
  steps: readonly Step[],
  settings: StepRunnerSettings,
): StepsRun => {
  const run: Step[] = [];

  for (const step of steps) {
    const [code] =
      step.kind === StepKind.WriteFile
        ? writeThroughTemp(project, step, settings)
        : removeChecked(project, step);

    if (code !== undefined) {
      return {
        isRun: false,
        refusal: Refusal.of(code, [
          step.path,
        ]),
        run,
      };
    }

    run.push(step);
  }

  return {
    isRun: true,
    run,
  };
};

// Why: a unit's `.tmp/` holds a staged file only while its step runs, so a run leaves no empty one behind.
const removeEmptyTemps = (project: string, steps: readonly Step[]): void => {
  for (const folder of new Set(steps.map(({ tempFolder }) => join(project, tempFolder)))) {
    if (existsSync(folder) && readdirSync(folder).length === 0) {
      rmdirSync(folder);
    }
  }
};

/** Creates the step runner over the disk: each write through its unit's `.tmp/`, read again, then renamed (V#8). */
const createStepRunner = (settings: StepRunnerSettings = diskSettings): StepRunner => ({
  run: (project, steps): StepsRun => {
    const run = runSteps(project, steps, settings);

    removeEmptyTemps(project, steps);

    return run;
  },
});

export { createStepRunner };
