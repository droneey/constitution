import { describe, expect, it } from 'bun:test';

import type { Step } from '../../../domain/protocol/value-objects';
import { StepKind } from '../../../domain/protocol/value-objects';
import type { ProjectFolder } from '../../../domain/shared/value-objects';
import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { RunStatus } from '..';
import type { StepRunner } from '../step-runner.port';

interface LaidRunner {
  readonly project: ProjectFolder;
  readonly readText: (path: string) => string | undefined;
  readonly runner: StepRunner;
}

interface StepRunnerSuiteInput {
  readonly lay: (files: Readonly<Record<string, string>>) => LaidRunner;
  readonly name: string;
}

const temporaryFolder = buildPath('.droneey/constitution/presets.gen/.tmp');

const writeStep = (path: string, expected: string | undefined, text: string): Step => ({
  expected,
  kind: StepKind.WriteFile,
  path: buildPath(path),
  temporaryFolder,
  text,
});

const removeStep = (path: string, expected: string): Step => ({
  expected,
  kind: StepKind.RemoveFile,
  path: buildPath(path),
  temporaryFolder,
});

const runAndRead = (laid: LaidRunner, steps: readonly Step[]): readonly unknown[] => {
  const run = laid.runner.run(laid.project, steps);

  return [
    run.status === RunStatus.Run ? 'run' : run.refusal.code,
    run.done.length,
    laid.readText('a.txt'),
    laid.readText('n/new.txt'),
    laid.readText('gone.txt'),
  ];
};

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
