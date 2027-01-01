import path from 'node:path';

import { describe, expect, it } from 'bun:test';

import type { RepoState } from './shell-script.fixtures.ts';
import { callsOf, layFakes, layFolder, layRepo, runScript } from './shell-script.fixtures.ts';

const script = path.resolve(import.meta.dir, '..', 'run-on-files.sh');

function runOnFiles(
  commandLine: string,
  repo: RepoState,
  tool = 'exit 0',
): {
  readonly calls: readonly (readonly string[])[];
  readonly status: number | null;
  readonly stderr: string;
} {
  const fakes = layFakes({
    tool,
  });
  const { status, stderr } = runScript(script, commandLine, {
    cwd: layRepo(repo),
    fakes,
  });

  return {
    calls: callsOf(fakes, 'tool'),
    status,
    stderr,
  };
}

describe('run-on-files.sh', () => {
  it.each(
    Object.entries({
      'a pattern list holds no pattern': '@empty.list -- tool',
      'it is given an empty command before the folders': '*.sh -- -- vendor',
      'it is given no argument': '',
      'it is given no command': '*.sh --',
      'it is given no pattern': '-- tool',
      'it is given patterns but no separator': '*.sh',
    }),
  )('should refuse with a usage error when %s', (_condition, commandLine) => {
    // Act
    const { calls, status, stderr } = runOnFiles(commandLine, {
      files: {
        'a.sh': '',
        'empty.list': '\n\n',
      },
    });

    // Assert
    expect(status).toBe(2);
    expect(stderr).toContain('usage');
    expect(calls).toEqual([]);
  });

  it.each<
    RepoState & {
      readonly commandLine?: string;
      readonly condition: string;
      readonly handed: string[];
    }
  >([
    {
      condition: 'files of any folder match the pattern',
      files: {
        'a.sh': '',
        'b.txt': '',
        'sub/c.sh': '',
      },
      handed: [
        'a.sh',
        'sub/c.sh',
      ],
    },
    {
      commandLine: '*.sh *.bash -- tool',
      condition: 'it is given several patterns',
      files: {
        'a.bash': '',
        'b.sh': '',
        'c.txt': '',
      },
      handed: [
        'a.bash',
        'b.sh',
      ],
    },
    {
      commandLine: '*.txt @patterns.list -- tool',
      condition: 'a list file gives patterns beside those it is given directly',
      files: {
        'a.bash': '',
        'b.sh': '',
        'c.txt': '',
        'patterns.list': '*.bash\n',
      },
      handed: [
        'a.bash',
        'c.txt',
      ],
    },
    {
      condition: 'a file name holds a space',
      files: {
        'a b.sh': '',
      },
      handed: [
        'a b.sh',
      ],
    },
    {
      commandLine: '*.sh -- tool -- generated vendor',
      condition: 'folders come after the second separator',
      files: {
        'a.sh': '',
        'generated/b.sh': '',
        'vendor/c.sh': '',
      },
      handed: [
        'a.sh',
      ],
    },
    {
      condition: 'a unit lies below it',
      files: {
        'a.sh': '',
        'constitution.yaml': '',
        'packages/inner/b.sh': '',
        'packages/inner/constitution.yaml': '',
        'packages/inner/deeper/c.sh': '',
        'packages/outer/d.sh': '',
      },
      handed: [
        'a.sh',
        'packages/outer/d.sh',
      ],
    },
    {
      condition: 'the folder of a unit below it is named outside ASCII',
      files: {
        'a.sh': '',
        'café/b.sh': '',
        'café/constitution.yaml': '',
      },
      handed: [
        'a.sh',
      ],
    },
    {
      condition: 'a unit below it is not yet tracked',
      files: {
        'a.sh': '',
        'inner/b.sh': '',
        'inner/constitution.yaml': '',
      },
      handed: [
        'a.sh',
      ],
      tracked: [
        'a.sh',
      ],
    },
    {
      condition: 'a file is untracked and not ignored',
      files: {
        'new.sh': '',
        'old.sh': '',
      },
      handed: [
        'new.sh',
        'old.sh',
      ],
      tracked: [
        'old.sh',
      ],
    },
    {
      condition: 'git ignores a file',
      files: {
        '.gitignore': 'ignored.sh\nbuild/\n',
        'build/b.sh': '',
        'ignored.sh': '',
        'kept.sh': '',
      },
      handed: [
        'kept.sh',
      ],
      tracked: [
        '.gitignore',
        'kept.sh',
      ],
    },
    {
      condition: 'a file is deleted but not yet committed',
      deleted: [
        'gone.sh',
      ],
      files: {
        'gone.sh': '',
        'kept.sh': '',
      },
      handed: [
        'kept.sh',
      ],
    },
  ])(
    'should run the command on $handed when $condition',
    ({ commandLine = '*.sh -- tool', handed, ...repo }) => {
      // Act
      const { calls, status } = runOnFiles(commandLine, repo);

      // Assert
      expect(status).toBe(0);
      expect(calls.map((files) => files.toSorted())).toEqual([
        handed,
      ]);
    },
  );

  it.each(
    Object.entries({
      'ends with a newline': '*.sh\n*.bash\n',
      'ends with no newline': '*.sh\n*.bash',
      'holds blank lines': '\n*.sh\n\n\n*.bash\n\n',
    }),
  )('should read the patterns of a list file when the list %s', (_condition, list) => {
    // Act
    const { calls, status } = runOnFiles('@patterns.list -- tool', {
      files: {
        'a.bash': '',
        'b.sh': '',
        'c.txt': '',
        'patterns.list': list,
      },
    });

    // Assert
    expect(status).toBe(0);
    expect(calls.flat().sort()).toEqual([
      'a.bash',
      'b.sh',
    ]);
  });

  it('should hand the command its own arguments before the files', () => {
    // Act
    const { calls, status } = runOnFiles('*.sh -- tool -d --color', {
      files: {
        'a.sh': '',
      },
    });

    // Assert
    expect(status).toBe(0);
    expect(calls).toEqual([
      [
        '-d',
        '--color',
        'a.sh',
      ],
    ]);
  });

  it('should not run the command when no file matches', () => {
    // Act
    const { calls, status } = runOnFiles('*.sh -- tool', {
      files: {
        'a.txt': '',
      },
    });

    // Assert
    expect(status).toBe(0);
    expect(calls).toEqual([]);
  });

  it('should not run the command when every file that matches is deleted', () => {
    // Act
    const { calls, status } = runOnFiles('*.sh -- tool', {
      deleted: [
        'gone.sh',
      ],
      files: {
        'gone.sh': '',
      },
    });

    // Assert
    expect(status).toBe(0);
    expect(calls).toEqual([]);
  });

  it('should fail when the command fails', () => {
    // Arrange
    const repo = {
      files: {
        'a.sh': '',
      },
    };

    // Act
    const { status } = runOnFiles('*.sh -- tool', repo, 'exit 1');

    // Assert
    expect(status).not.toBe(0);
  });

  it('should fail when git fails to list the files', () => {
    // Arrange
    const fakes = layFakes({
      git: 'exit 128',
      tool: 'exit 0',
    });

    // Act
    const { status } = runScript(script, '*.sh -- tool', {
      cwd: layFolder(),
      fakes,
    });

    // Assert
    expect(status).toBe(128);
  });
});
