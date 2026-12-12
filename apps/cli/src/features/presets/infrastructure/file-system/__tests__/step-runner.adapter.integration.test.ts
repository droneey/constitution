import { chmodSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { afterAll, describe, expect, it } from 'bun:test';

import { layFolder, readFolderText, removeLaidFolders } from '#/__tests__/temp-folder.fixtures';

import type { StepsRun } from '../../../application/contracts';
import { RunStatus } from '../../../application/contracts';
import { runStepRunnerSuite } from '../../../application/contracts/__tests__/step-runner.suite';
import { MAX_TEXT_BYTES } from '../../../domain/generation/errors';
import { Refusal, RefusalCode } from '../../../domain/generation/value-objects';
import { StepKind } from '../../../domain/protocol/value-objects';
import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { createStepRunner } from '../step-runner.adapter';

afterAll(removeLaidFolders);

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

describe('the step runner adapter over the disk, staging', () => {
  it("should stage a file at its target's mode in a `.tmp/` only its owner opens when the target is 0600", () => {
    // Arrange
    const project = layFolder({
      files: {
        'a.txt': 'a',
      },
    });
    const modes: number[] = [];

    chmodSync(join(project, 'a.txt'), 0o600);

    // Act
    createStepRunner({
      readDevice: recordStagedModes(modes),
    }).run(project, [
      {
        expected: 'a',
        kind: StepKind.WriteFile,
        path: buildPath('a.txt'),
        temporaryFolder: buildPath('.tmp'),
        text: 'b',
      },
    ]);

    // Assert
    expect(modes).toStrictEqual([
      0o600,
      0o700,
    ]);
  });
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
    const stopped = summarizeRun(
      runner.run(project, [
        {
          expected: undefined,
          kind: StepKind.WriteFile,
          path: buildPath('a.txt'),
          temporaryFolder: buildPath('.tmp'),
          text: 'a',
        },
      ]),
    );

    // Assert
    expect([
      stopped,
      readFolderText(project, 'a.txt'),
      existsSync(join(project, '.tmp')),
    ]).toStrictEqual([
      'path-outside',
      undefined,
      false,
    ]);
  });

  it('should refuse a write and drop its staged file when its file changed since it was read', () => {
    // Arrange
    const project = layFolder({
      files: {
        'a.txt': 'x',
      },
    });

    // Act
    const run = createStepRunner().run(project, [
      {
        expected: 'a',
        kind: StepKind.WriteFile,
        path: buildPath('a.txt'),
        temporaryFolder: buildPath('.tmp'),
        text: 'b',
      },
    ]);

    // Assert
    expect([
      run,
      readFolderText(project, 'a.txt'),
      existsSync(join(project, '.tmp')),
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

  it('should refuse a removal as changed when its file is gone', () => {
    // Arrange
    const project = layFolder({
      files: {},
    });

    // Act
    const stopped = summarizeRun(
      createStepRunner().run(project, [
        {
          expected: 'a',
          kind: StepKind.RemoveFile,
          path: buildPath('a.txt'),
          temporaryFolder: buildPath('.tmp'),
        },
      ]),
    );

    // Assert
    expect(stopped).toBe('changed-during-write');
  });

  it('should refuse a step as changed when its file grew past the read bound since it was read', () => {
    // Arrange
    const project = layFolder({
      files: {
        'a.txt': 'a'.repeat(MAX_TEXT_BYTES + 1),
      },
    });

    // Act
    const stopped = summarizeRun(
      createStepRunner().run(project, [
        {
          expected: 'a',
          kind: StepKind.RemoveFile,
          path: buildPath('a.txt'),
          temporaryFolder: buildPath('.tmp'),
        },
      ]),
    );

    // Assert
    expect(stopped).toBe('changed-during-write');
  });

  it('should fail when the file cannot be read again before its rename', () => {
    // Arrange
    const project = layFolder({
      files: {
        'a.txt': 'a',
      },
    });

    chmodSync(join(project, 'a.txt'), 0);

    // Act
    const runSteps = (): unknown =>
      createStepRunner().run(project, [
        {
          expected: 'a',
          kind: StepKind.WriteFile,
          path: buildPath('a.txt'),
          temporaryFolder: buildPath('.tmp'),
          text: 'b',
        },
      ]);

    // Assert
    expect(runSteps).toThrow();
  });
});

describe('the step runner adapter over the disk, keeping', () => {
  it("should keep a file's mode and remove a link as it is when a write changes them (protocol #2, #5)", () => {
    // Arrange
    const project = layFolder({
      files: {
        'a.txt': 'a',
      },
      links: {
        link: 'nowhere',
      },
    });

    chmodSync(join(project, 'a.txt'), 0o600);

    // Act
    const run = createStepRunner().run(project, [
      {
        expected: 'a',
        kind: StepKind.WriteFile,
        path: buildPath('a.txt'),
        temporaryFolder: buildPath('.tmp'),
        text: 'b',
      },
      {
        expected: undefined,
        kind: StepKind.RemoveFile,
        path: buildPath('link'),
        temporaryFolder: buildPath('.tmp'),
      },
    ]);

    // Assert
    expect([
      summarizeRun(run),
      statSync(join(project, 'a.txt')).mode % 0o1000,
      existsSync(join(project, 'link')),
      readFolderText(project, 'a.txt'),
      existsSync(join(project, '.tmp')),
    ]).toStrictEqual([
      'run',
      0o600,
      false,
      'b',
      false,
    ]);
  });

  it('should keep a mode the umask would narrow when a write changes its file', () => {
    // Arrange
    const project = layFolder({
      files: {
        'a.txt': 'a',
      },
    });

    chmodSync(join(project, 'a.txt'), 0o666);

    // Act
    createStepRunner().run(project, [
      {
        expected: 'a',
        kind: StepKind.WriteFile,
        path: buildPath('a.txt'),
        temporaryFolder: buildPath('.tmp'),
        text: 'b',
      },
    ]);

    // Assert
    expect(statSync(join(project, 'a.txt')).mode & PERMISSION_BITS).toBe(0o666);
  });

  it('should remove a link to a file as it is when the step expects no text', () => {
    // Arrange
    const project = layFolder({
      files: {
        'a.txt': 'a',
      },
      links: {
        link: 'a.txt',
      },
    });

    // Act
    const run = summarizeRun(
      createStepRunner().run(project, [
        {
          expected: undefined,
          kind: StepKind.RemoveFile,
          path: buildPath('link'),
          temporaryFolder: buildPath('.tmp'),
        },
      ]),
    );

    // Assert
    expect([
      run,
      existsSync(join(project, 'link')),
      readFolderText(project, 'a.txt'),
    ]).toStrictEqual([
      'run',
      false,
      'a',
    ]);
  });

  it('should keep a temp folder that still holds a file when a run ends', () => {
    // Arrange
    const project = layFolder({
      files: {
        '.tmp/left': 'l',
      },
    });

    // Act
    createStepRunner().run(project, [
      {
        expected: undefined,
        kind: StepKind.WriteFile,
        path: buildPath('a.txt'),
        temporaryFolder: buildPath('.tmp'),
        text: 'a',
      },
    ]);

    // Assert
    expect(readFolderText(project, '.tmp/left')).toBe('l');
  });
});
