import { chmodSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { layFolder, readFolderText } from '#/__tests__/temp-folder.fixtures';

import type { StepsRun } from '../../../application/contracts';
import { runStepRunnerSuite } from '../../../application/contracts/__tests__/step-runner.suite';
import { MAX_TEXT_BYTES } from '../../../domain/generation/errors';
import { StepKind } from '../../../domain/protocol/value-objects';
import { pathOf } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { createStepRunner } from '../step-runner.adapter';

const summarizeRun = (run: StepsRun): string => (run.isRun ? 'run' : run.refusal.code);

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
          path: pathOf('a.txt'),
          tempFolder: pathOf('.tmp'),
          text: 'a',
        },
      ]),
    );

    // Assert
    expect([
      stopped,
      readFolderText(project, 'a.txt'),
    ]).toStrictEqual([
      'path-outside',
      undefined,
    ]);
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
          path: pathOf('a.txt'),
          tempFolder: pathOf('.tmp'),
          text: undefined,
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
          path: pathOf('a.txt'),
          tempFolder: pathOf('.tmp'),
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
        path: pathOf('a.txt'),
        tempFolder: pathOf('.tmp'),
        text: 'b',
      },
      {
        expected: undefined,
        kind: StepKind.RemoveFile,
        path: pathOf('link'),
        tempFolder: pathOf('.tmp'),
        text: undefined,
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
        path: pathOf('a.txt'),
        tempFolder: pathOf('.tmp'),
        text: 'a',
      },
    ]);

    // Assert
    expect(readFolderText(project, '.tmp/left')).toBe('l');
  });
});
