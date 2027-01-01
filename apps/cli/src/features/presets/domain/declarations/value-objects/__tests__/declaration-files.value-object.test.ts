import { describe, expect, it } from 'bun:test';

import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { DeclarationFiles } from '../declaration-files.value-object';

describe('DeclarationFiles', () => {
  it('should list each `constitution.yaml` by its folder, wherever it lies', () => {
    // Act
    const declarations = DeclarationFiles.list(
      [
        'constitution.yaml',
        'apps/a/constitution.yaml',
        '.droneey/constitution/books/b/constitution.yaml',
        'not-constitution.yaml',
      ].map(buildPath),
    ).map(({ folder }) => String(folder));

    // Assert
    expect(declarations).toStrictEqual([
      '',
      'apps/a',
      '.droneey/constitution/books/b',
    ]);
  });
});
