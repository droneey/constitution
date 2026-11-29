import { describe, expect, it } from 'bun:test';

import type { Step } from '../../../domain/protocol/value-objects';
import { StepKind } from '../../../domain/protocol/value-objects';
import { pathOf } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import type { StepRunner } from '../step-runner.port';

/** A project laid for a case: its folder, the runner over it, and how to read a file of it. */
interface LaidSteps {
  readonly project: string;
  readonly readText: (path: string) => string | undefined;
  readonly runner: StepRunner;
}

/** The suite's input: its name and how it lays a project of files. */
interface StepRunnerSuiteInput {
  readonly lay: (files: Readonly<Record<string, string>>) => LaidSteps;
  readonly name: string;
}

const tempFolder = pathOf('.droneey/constitution/presets.gen/.tmp');

const writeStep = (path: string, expected: string | undefined, text: string): Step => ({
  expected,
  kind: StepKind.WriteFile,
  path: pathOf(path),
  tempFolder,
  text,
});

const removeStep = (path: string, expected: string): Step => ({
  expected,
  kind: StepKind.RemoveFile,
  path: pathOf(path),
  tempFolder,
  text: undefined,
});

const runAndRead = (laid: LaidSteps, steps: readonly Step[]): readonly unknown[] => {
  const run = laid.runner.run(laid.project, steps);

  return [
    run.isRun ? 'run' : run.refusal.code,
    run.run.length,
    laid.readText('a.txt'),
    laid.readText('n/new.txt'),
    laid.readText('gone.txt'),
  ];
};

/** Runs the contract every StepRunner keeps, over a project the input lays. */
const runStepRunnerSuite = ({ lay, name }: StepRunnerSuiteInput): void => {
  describe(name, () => {
    it.each<{
      readonly condition: string;
      readonly read: readonly unknown[];
      readonly steps: readonly Step[];
    }>([
      {
        condition: 'when every file holds what its step expects',
        read: [
          'run',
          3,
          'a2',
          'n',
          undefined,
        ],
        steps: [
          writeStep('a.txt', 'a', 'a2'),
          writeStep('n/new.txt', undefined, 'n'),
          removeStep('gone.txt', 'g'),
        ],
      },
      {
        condition: 'when a file changed since it was read',
        read: [
          'changed-during-write',
          1,
          'a2',
          undefined,
          'g',
        ],
        steps: [
          writeStep('a.txt', 'a', 'a2'),
          writeStep('gone.txt', 'other', 'x'),
          writeStep('n/new.txt', undefined, 'n'),
        ],
      },
      {
        condition: 'when a removed file changed since it was read',
        read: [
          'changed-during-write',
          0,
          'a',
          undefined,
          'g',
        ],
        steps: [
          removeStep('gone.txt', 'other'),
        ],
      },
    ])(
      'should run the steps in order, each only while its file holds what it expects, $condition',
      ({ read, steps }) => {
        // Act
        const done = runAndRead(
          lay({
            'a.txt': 'a',
            'gone.txt': 'g',
          }),
          steps,
        );

        // Assert
        expect(done).toStrictEqual(read);
      },
    );
  });
};

export { runStepRunnerSuite };
