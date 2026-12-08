import path from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import {
  layFolder,
  removeLaidFolders,
  runScript,
} from '../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';

const script = path.resolve(import.meta.dir, '..', 'commit-header-length.sh');

afterEach(removeLaidFolders);

describe('commit-header-length.sh', () => {
  it.each([
    {
      condition: 'the header is 100 characters long',
      message: `${'a'.repeat(100)}\n`,
    },
    {
      condition: 'the header is shorter and no newline ends it',
      message: 'feat: Add the thing',
    },
    {
      condition: 'only a line below the header is longer than 100 characters',
      message: `feat: Add the thing\n\n${'a'.repeat(300)}\n`,
    },
    {
      condition: 'the message is empty',
      message: '',
    },
  ])('should accept the message when $condition', ({ message }) => {
    // Arrange
    const folder = layFolder({
      message: message,
    });
    // Act
    const run = runScript(script, [
      path.join(folder, 'message'),
    ]);

    // Assert
    expect(run.status).toBe(0);
    expect(run.stderr).toBe('');
  });

  it('should refuse the message and name both lengths when the header is 101 characters long', () => {
    // Arrange
    const folder = layFolder({
      message: `${'a'.repeat(101)}\n\nA body.\n`,
    });
    // Act
    const run = runScript(script, [
      path.join(folder, 'message'),
    ]);

    // Assert
    expect(run.status).toBe(1);
    expect(run.stderr).toMatch(/\b100\b.*\b101\b/u);
  });
});
