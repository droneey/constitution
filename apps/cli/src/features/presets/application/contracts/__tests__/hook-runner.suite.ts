import { describe, expect, it } from 'bun:test';

import type { ProjectFolder } from '../../../domain/shared/value-objects';
import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { HookStatus } from '..';
import type { HookRun, HookRunner } from '../hook-runner.port';

interface LaidHooks {
  readonly project: ProjectFolder;
  readonly runner: HookRunner;
}

interface HookRunnerSuiteInput {
  readonly lay: () => LaidHooks;
  readonly name: string;
}

const readCode = (run: HookRun): number | undefined =>
  run.status === HookStatus.Failed ? run.code : 0;

const readOutput = (run: HookRun): string => (run.status === HookStatus.Failed ? run.output : '');

const runHookRunnerSuite = ({ lay, name }: HookRunnerSuiteInput): void => {
  describe(name, () => {
    it('should pass a command that exits 0 in its folder', () => {
      // Arrange
      const { project, runner } = lay();

      // Act
      const run = runner.run(project, buildPath('unit'), 'sh ./pass');

      // Assert
      expect(run).toStrictEqual({
        status: HookStatus.Passed,
      });
    });

    it('should fail a command that exits otherwise, with its code and what it printed', () => {
      // Arrange
      const { project, runner } = lay();

      // Act
      const run = runner.run(project, buildPath('unit'), '  sh   ./fail  ');

      // Assert
      expect(run).toStrictEqual({
        code: 3,
        output: 'failed\n',
        status: HookStatus.Failed,
      });
    });

    it('should fail a command that never starts, with no code and why it never started', () => {
      // Arrange
      const { project, runner } = lay();

      // Act
      const run = runner.run(project, buildPath('unit'), 'no-such-command-anywhere');

      // Assert
      expect([
        run.status,
        readCode(run),
        readOutput(run).includes('no-such-command-anywhere'),
      ]).toStrictEqual([
        HookStatus.Failed,
        undefined,
        true,
      ]);
    });
  });
};

export { runHookRunnerSuite };
