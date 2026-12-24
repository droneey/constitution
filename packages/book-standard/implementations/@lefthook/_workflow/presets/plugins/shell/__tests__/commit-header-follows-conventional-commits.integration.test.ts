import path from 'node:path';

import { describe, expect, it } from 'bun:test';

import type { ScriptRun } from '../../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';
import {
  layFolder,
  runScript,
} from '../../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';

const script = path.resolve(import.meta.dir, '..', 'commit-header-follows-conventional-commits.sh');

function checkMessage(message: string): ScriptRun {
  return runScript(script, 'message', {
    cwd: layFolder({
      message: `${message}\n`,
    }),
  });
}

describe('commit-header-follows-conventional-commits.sh', () => {
  it.each(
    Object.entries({
      'it marks a breaking change with an exclamation mark': 'feat!: Drop the old thing',
      'its subject starts with an uppercase letter and holds a colon': 'fix: Mend this: the thing',
      'its type is chore': 'chore: Release the thing',
      'its type is feat': 'feat: Add the thing',
      'its type is fix': 'fix: Mend the thing',
      'its type is refactor': 'refactor: Split the thing',
      'the lines below it follow no format': 'feat: Add the thing\n\nlowercase body: wip',
    }),
  )('should accept the header when %s', (_condition, message) => {
    // Act
    const run = checkMessage(message);

    // Assert
    expect(run.status).toBe(0);
    expect(run.stderr).toBe('');
  });

  it.each(
    Object.entries({
      'it has no type': 'Add the thing',
      'it marks a breaking change twice': 'feat!!: Add the thing',
      'its exclamation mark comes after the colon': 'feat:! Add the thing',
      'its subject is empty': 'feat: ',
      'its type has an uppercase letter': 'Feat: Add the thing',
      'its type is empty': ': Add the thing',
      'no space follows the colon': 'feat:Add the thing',
      'the message is empty': '',
    }),
  )('should refuse the header and say the format is wrong when %s', (_condition, header) => {
    // Act
    const run = checkMessage(header);

    // Assert
    expect(run.status).toBe(1);
    expect(run.stderr).toContain('format');
  });

  it.each(
    Object.entries({
      docs: 'docs: Add the thing',
      wip: 'wip!: Add the thing',
    }),
  )('should refuse the header and name the type when it is %s', (type, header) => {
    // Act
    const run = checkMessage(header);

    // Assert
    expect(run.status).toBe(1);
    expect(run.stderr).toContain(type);
    expect(run.stderr).toContain('feat, fix, refactor, chore');
  });

  it.each(
    Object.entries({
      'a digit': 'fix: 3 things',
      'a lowercase letter': 'feat: add the thing',
      'a space': 'fix:  Mend the thing',
    }),
  )(
    'should refuse the header and say the subject is not capitalised when it starts with %s',
    (_condition, header) => {
      // Act
      const run = checkMessage(header);

      // Assert
      expect(run.status).toBe(1);
      expect(run.stderr).toContain('uppercase');
    },
  );
});
