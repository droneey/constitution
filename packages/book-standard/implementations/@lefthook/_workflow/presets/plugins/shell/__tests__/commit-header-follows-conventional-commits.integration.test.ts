import path from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import {
  layFolder,
  removeLaidFolders,
  runScript,
} from '../../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';

const script = path.resolve(import.meta.dir, '..', 'commit-header-follows-conventional-commits.sh');

afterEach(removeLaidFolders);

describe('commit-header-follows-conventional-commits.sh', () => {
  it.each([
    {
      condition: 'its type is feat',
      header: 'feat: Add the thing',
    },
    {
      condition: 'its type is fix',
      header: 'fix: Mend the thing',
    },
    {
      condition: 'its type is refactor',
      header: 'refactor: Split the thing',
    },
    {
      condition: 'its type is chore',
      header: 'chore: Release the thing',
    },
    {
      condition: 'it marks a breaking change with an exclamation mark',
      header: 'feat!: Drop the old thing',
    },
    {
      condition: 'its subject starts with an uppercase letter and holds a colon',
      header: 'fix: Mend this: the thing',
    },
  ])('should accept the header when $condition', ({ header }) => {
    // Arrange
    const folder = layFolder({
      message: `${header}\n`,
    });
    // Act
    const run = runScript(script, [
      path.join(folder, 'message'),
    ]);

    // Assert
    expect(run.status).toBe(0);
    expect(run.stderr).toBe('');
  });

  it('should read only the header when the lines below it follow no format', () => {
    // Arrange
    const folder = layFolder({
      message: 'feat: Add the thing\n\nlowercase body: wip\n',
    });
    // Act
    const run = runScript(script, [
      path.join(folder, 'message'),
    ]);

    // Assert
    expect(run.status).toBe(0);
  });

  it.each([
    {
      condition: 'it has no type',
      header: 'Add the thing',
    },
    {
      condition: 'its type is empty',
      header: ': Add the thing',
    },
    {
      condition: 'no space follows the colon',
      header: 'feat:Add the thing',
    },
    {
      condition: 'its subject is empty',
      header: 'feat: ',
    },
    {
      condition: 'its type has an uppercase letter',
      header: 'Feat: Add the thing',
    },
    {
      condition: 'its exclamation mark comes after the colon',
      header: 'feat:! Add the thing',
    },
    {
      condition: 'it marks a breaking change twice',
      header: 'feat!!: Add the thing',
    },
    {
      condition: 'the message is empty',
      header: '',
    },
  ])('should refuse the header and say the format is wrong when $condition', ({ header }) => {
    // Arrange
    const folder = layFolder({
      message: `${header}\n`,
    });
    // Act
    const run = runScript(script, [
      path.join(folder, 'message'),
    ]);

    // Assert
    expect(run.status).toBe(1);
    expect(run.stderr).toContain('format');
  });

  it.each([
    {
      condition: 'it is docs',
      header: 'docs: Add the thing',
      type: 'docs',
    },
    {
      condition: 'it is wip and the change is breaking',
      header: 'wip!: Add the thing',
      type: 'wip',
    },
  ])('should refuse the header and name the type when $condition', ({ header, type }) => {
    // Arrange
    const folder = layFolder({
      message: `${header}\n`,
    });
    // Act
    const run = runScript(script, [
      path.join(folder, 'message'),
    ]);

    // Assert
    expect(run.status).toBe(1);
    expect(run.stderr).toContain(type);
    expect(run.stderr).toContain('feat, fix, refactor, chore');
  });

  it.each([
    {
      condition: 'it starts with a lowercase letter',
      header: 'feat: add the thing',
    },
    {
      condition: 'it starts with a digit',
      header: 'fix: 3 things',
    },
    {
      condition: 'it starts with a space',
      header: 'fix:  Mend the thing',
    },
  ])(
    'should refuse the header and say the subject is not capitalised when $condition',
    ({ header }) => {
      // Arrange
      const folder = layFolder({
        message: `${header}\n`,
      });
      // Act
      const run = runScript(script, [
        path.join(folder, 'message'),
      ]);

      // Assert
      expect(run.status).toBe(1);
      expect(run.stderr).toContain('uppercase');
    },
  );
});
