import { chmodSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { layFolder } from '#/__tests__/temp-folder.fixtures';

import { runProjectFilesSuite } from '../../../application/contracts/__tests__/project-files.suite';
import { pathOf } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { createProjectFiles } from '../project-files.adapter';

runProjectFilesSuite({
  lay: (start) => ({
    files: createProjectFiles(),
    project: layFolder(start),
  }),
  name: 'the project files adapter over the disk',
});

describe('the project files adapter over the disk, listing', () => {
  it('should list nothing in a synced folder whose only entry is an empty `.tmp/`', () => {
    // Arrange
    const project = layFolder({
      files: {},
    });

    mkdirSync(join(project, 'presets.gen/.tmp'), {
      recursive: true,
    });

    // Act
    const listed = createProjectFiles().listFolder(project, pathOf('presets.gen'));

    // Assert
    expect(listed).toStrictEqual([]);
  });
});

describe('the project files adapter over the disk, failing', () => {
  it('should fail when a file cannot be read', () => {
    // Arrange
    const project = layFolder({
      files: {
        'a.txt': 'a',
      },
    });

    chmodSync(join(project, 'a.txt'), 0);

    // Act
    const read = (): unknown => createProjectFiles().readText(project, pathOf('a.txt'));

    // Assert
    expect(read).toThrow();
  });

  it('should fail when a folder on the path cannot be searched', () => {
    // Arrange
    const project = layFolder({
      files: {
        'd/a.txt': 'a',
      },
    });

    chmodSync(join(project, 'd'), 0);

    // Act
    const inspect = (): unknown => createProjectFiles().inspect(project, pathOf('d/a.txt'));

    // Assert
    expect(inspect).toThrow();
  });
});
