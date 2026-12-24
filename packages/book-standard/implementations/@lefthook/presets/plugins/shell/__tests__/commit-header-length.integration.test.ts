import path from 'node:path';

import { describe, expect, it } from 'bun:test';

import type { ScriptRun } from '../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';
import {
  layFolder,
  runScript,
} from '../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';

const script = path.resolve(import.meta.dir, '..', 'commit-header-length.sh');

function checkMessage(message: string): ScriptRun {
  return runScript(script, 'message', {
    cwd: layFolder({
      message,
    }),
  });
}

describe('commit-header-length.sh', () => {
  it.each(
    Object.entries({
      'only a line below the header is longer than 100 characters': `feat: Add the thing\n\n${'a'.repeat(300)}\n`,
      'the header is 100 characters long': `${'a'.repeat(100)}\n`,
      'the header is shorter and no newline ends it': 'feat: Add the thing',
      'the message is empty': '',
    }),
  )('should accept the message when %s', (_condition, message) => {
    // Act
    const run = checkMessage(message);

    // Assert
    expect(run.status).toBe(0);
    expect(run.stderr).toBe('');
  });

  it('should refuse the message and name both lengths when the header is 101 characters long', () => {
    // Act
    const run = checkMessage(`${'a'.repeat(101)}\n\nA body.\n`);

    // Assert
    expect(run.status).toBe(1);
    expect(run.stderr).toMatch(/\b100\b.*\b101\b/u);
  });
});
