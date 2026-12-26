import { chmodSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { layFolder, readFolderText } from '#/__tests__/temp-folder.fixtures';

import type { StepsRun } from '../../../application/contracts';
import { RunStatus } from '../../../application/contracts';
import { runStepRunnerSuite } from '../../../application/contracts/__tests__/step-runner.suite';
import { MAX_TEXT_BYTES } from '../../../domain/generation/errors';
import { Refusal, RefusalCode } from '../../../domain/generation/value-objects';
import {
  removeStep,
  TEMPORARY_FOLDER,
  writeStep,
} from '../../../domain/protocol/value-objects/__tests__/step.fixtures';
import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { createStepRunner } from '../step-runner.adapter';

const summarizeRun = (run: StepsRun): string =>
  run.status === RunStatus.Run ? 'run' : run.refusal.code;

const PERMISSION_BITS = 0o777;

// Why: the runner reads the staged file's device right after staging it,
// so the mode of the file and of its `.tmp/` are seen as they are while the step runs.
const recordStagedModes =
  (modes: number[]) =>
  (path: string): number => {
    if (path.includes('.tmp')) {
      modes.push(
        statSync(path).mode & PERMISSION_BITS,
        statSync(dirname(path)).mode & PERMISSION_BITS,
      );
    }

    return 0;
  };

runStepRunnerSuite({
  lay: (files) => {
    const project = layFolder({
      files,
    });

    return {
      project,
      readText: (path) => readFolderText(project, path),
      runner: createStepRunner(),
    };
  },
  name: 'the step runner adapter over the disk',
});

const layText = (text: string): ReturnType<typeof layFolder> =>
  layFolder({
    files: {
      'a.txt': text,
    },
  });

describe('the step runner adapter over the disk, refusing', () => {
  it('should refuse a step whose temp folder lies on another device than its file', () => {
    // Arrange
    const project = layFolder({
      files: {},
    });
    const runner = createStepRunner({
      readDevice: (path) => Number(path.includes('.tmp')),
    });

    // Act
    const run = runner.run(project, [
      writeStep('a.txt', undefined, 'a'),
    ]);

    // Assert
    expect([
      summarizeRun(run),
      readFolderText(project, 'a.txt'),
      existsSync(join(project, TEMPORARY_FOLDER)),
    ]).toStrictEqual([
      'path-outside',
      undefined,
      false,
    ]);
  });

  it('should refuse a write and drop its staged file when its file changed since it was read', () => {
    // Arrange
    const project = layText('x');

    // Act
    const run = createStepRunner().run(project, [
      writeStep('a.txt', 'a', 'b'),
    ]);

    // Assert
    expect([
      run,
      readFolderText(project, 'a.txt'),
      existsSync(join(project, TEMPORARY_FOLDER)),
    ]).toStrictEqual([
      {
        refusal: Refusal.create(RefusalCode.ChangedDuringWrite, [
          buildPath('a.txt'),
        ]),
        done: [],
        status: RunStatus.Stopped,
      },
      'x',
      false,
    ]);
  });

  it.each([
    {
      condition: 'when its file is gone',
      files: {},
    },
    {
      condition: 'when its file grew past the read bound since it was read',
      files: {
        'a.txt': 'a'.repeat(MAX_TEXT_BYTES + 1),
      },
    },
  ])('should refuse a removal as changed $condition', ({ files }) => {
    // Arrange
    const project = layFolder({
      files,
    });

    // Act
    const run = createStepRunner().run(project, [
      removeStep('a.txt', 'a'),
    ]);

    // Assert
    expect(summarizeRun(run)).toBe('changed-during-write');
  });

  it('should fail when the file cannot be read again before its rename', () => {
    // Arrange
    const project = layText('a');

    chmodSync(join(project, 'a.txt'), 0);

    // Act
    const runSteps = (): unknown =>
      createStepRunner().run(project, [
        writeStep('a.txt', 'a', 'b'),
      ]);

    // Assert
    expect(runSteps).toThrow();
  });
});

describe('the step runner adapter over the disk, keeping', () => {
  it("should stage a file at its target's mode in a `.tmp/` only its owner opens when the target is 0600", () => {
    // Arrange
    const project = layText('a');
    const modes: number[] = [];

    chmodSync(join(project, 'a.txt'), 0o600);

    // Act
    createStepRunner({
      readDevice: recordStagedModes(modes),
    }).run(project, [
      writeStep('a.txt', 'a', 'b'),
    ]);

    // Assert
    expect(modes).toStrictEqual([
      0o600,
      0o700,
    ]);
  });

  it.each([
    {
      condition: 'when only its owner reads it (protocol #5)',
      mode: 0o600,
    },
    {
      condition: 'when the umask would narrow it',
      mode: 0o666,
    },
  ])("should keep a file's mode and leave no temp folder $condition", ({ mode }) => {
    // Arrange
    const project = layText('a');

    chmodSync(join(project, 'a.txt'), mode);

    // Act
    createStepRunner().run(project, [
      writeStep('a.txt', 'a', 'b'),
    ]);

    // Assert
    expect([
      statSync(join(project, 'a.txt')).mode & PERMISSION_BITS,
      readFolderText(project, 'a.txt'),
      existsSync(join(project, TEMPORARY_FOLDER)),
    ]).toStrictEqual([
      mode,
      'b',
      false,
    ]);
  });

  it.each([
    {
      condition: 'when it leads nowhere (protocol #2)',
      target: 'nowhere',
    },
    {
      condition: 'when it leads to a file, which stays',
      target: 'a.txt',
    },
  ])('should remove a link as it is $condition', ({ target }) => {
    // Arrange
    const project = layFolder({
      files: {
        'a.txt': 'a',
      },
      links: {
        link: target,
      },
    });

    // Act
    const run = createStepRunner().run(project, [
      removeStep('link', undefined),
    ]);

    // Assert
    expect([
      summarizeRun(run),
      readdirSync(project),
      readFolderText(project, 'a.txt'),
    ]).toStrictEqual([
      'run',
      [
        'a.txt',
      ],
      'a',
    ]);
  });

  it('should keep a temp folder that still holds a file when a run ends', () => {
    // Arrange
    const left = `${TEMPORARY_FOLDER}/left`;
    const project = layFolder({
      files: {
        [left]: 'l',
      },
    });

    // Act
    createStepRunner().run(project, [
      writeStep('a.txt', undefined, 'a'),
    ]);

    // Assert
    expect(readFolderText(project, left)).toBe('l');
  });
});
