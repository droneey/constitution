import { rmSync } from 'node:fs';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import {
  argumentsOf,
  callsOf,
  layFakes,
  layRepo,
  removeLaidFolders,
  runScript,
} from './shell-script.fixtures.ts';

const script = path.resolve(import.meta.dir, '..', 'run-on-files.sh');

afterEach(removeLaidFolders);

describe('run-on-files.sh', () => {
  it.each([
    {
      args: [],
      condition: 'it is given no argument',
    },
    {
      args: [
        '*.sh',
      ],
      condition: 'it is given patterns but no separator',
    },
    {
      args: [
        '--',
        'tool',
      ],
      condition: 'it is given no pattern',
    },
    {
      args: [
        '*.sh',
        '--',
      ],
      condition: 'it is given no command',
    },
    {
      args: [
        '*.sh',
        '--',
        '--',
        'vendor',
      ],
      condition: 'it is given an empty command before the folders',
    },
  ])('should refuse with a usage error when $condition', ({ args }) => {
    // Arrange
    const repo = layRepo({}, []);
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(script, args, {
      cwd: repo,
      fakes,
    });

    // Assert
    expect(run.status).toBe(2);
    expect(run.stderr).toContain('usage');
    expect(callsOf(fakes, 'tool')).toEqual([]);
  });

  it('should refuse with a usage error when a pattern list holds no pattern', () => {
    // Arrange
    const repo = layRepo(
      {
        'empty.list': '\n\n',
      },
      [],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '@empty.list',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(2);
    expect(callsOf(fakes, 'tool')).toEqual([]);
  });

  it('should run the command on the files git keeps that match the pattern', () => {
    // Arrange
    const repo = layRepo(
      {
        'a.sh': '',
        'b.txt': '',
        'sub/c.sh': '',
      },
      [
        'a.sh',
        'b.txt',
        'sub/c.sh',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(argumentsOf(fakes, 'tool')).toEqual([
      'a.sh',
      'sub/c.sh',
    ]);
  });

  it('should run the command on the files of every pattern', () => {
    // Arrange
    const repo = layRepo(
      {
        'a.bash': '',
        'b.sh': '',
        'c.txt': '',
      },
      [
        'a.bash',
        'b.sh',
        'c.txt',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '*.bash',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(argumentsOf(fakes, 'tool')).toEqual([
      'a.bash',
      'b.sh',
    ]);
  });

  it('should hand the command its own arguments before the files', () => {
    // Arrange
    const repo = layRepo(
      {
        'a.sh': '',
      },
      [
        'a.sh',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '--',
        'tool',
        '-d',
        '--color',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'tool')).toEqual([
      [
        '-d',
        '--color',
        'a.sh',
      ],
    ]);
  });

  it('should keep a file name with a space whole', () => {
    // Arrange
    const repo = layRepo(
      {
        'a b.sh': '',
      },
      [
        'a b.sh',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'tool')).toEqual([
      [
        'a b.sh',
      ],
    ]);
  });

  it.each([
    {
      condition: 'the list ends with a newline',
      list: '*.sh\n*.bash\n',
    },
    {
      condition: 'the list ends with no newline',
      list: '*.sh\n*.bash',
    },
    {
      condition: 'the list holds blank lines',
      list: '\n*.sh\n\n\n*.bash\n\n',
    },
  ])('should read the patterns of a list file when $condition', ({ list }) => {
    // Arrange
    const repo = layRepo(
      {
        'a.bash': '',
        'b.sh': '',
        'c.txt': '',
        'patterns.list': list,
      },
      [
        'a.bash',
        'b.sh',
        'c.txt',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '@patterns.list',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(argumentsOf(fakes, 'tool')).toEqual([
      'a.bash',
      'b.sh',
    ]);
  });

  it('should read the patterns of a list file beside those it is given directly', () => {
    // Arrange
    const repo = layRepo(
      {
        'a.bash': '',
        'b.sh': '',
        'c.txt': '',
        'patterns.list': '*.bash\n',
      },
      [
        'a.bash',
        'b.sh',
        'c.txt',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '*.txt',
        '@patterns.list',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(argumentsOf(fakes, 'tool')).toEqual([
      'a.bash',
      'c.txt',
    ]);
  });

  it('should leave out the files of the folders after the second separator', () => {
    // Arrange
    const repo = layRepo(
      {
        'a.sh': '',
        'generated/b.sh': '',
        'vendor/c.sh': '',
      },
      [
        'a.sh',
        'generated/b.sh',
        'vendor/c.sh',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '--',
        'tool',
        '--',
        'generated',
        'vendor',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(argumentsOf(fakes, 'tool')).toEqual([
      'a.sh',
    ]);
  });

  it('should leave out the files of a unit below it', () => {
    // Arrange
    const repo = layRepo(
      {
        'a.sh': '',
        'constitution.yaml': '',
        'packages/inner/b.sh': '',
        'packages/inner/constitution.yaml': '',
        'packages/inner/deeper/c.sh': '',
        'packages/outer/d.sh': '',
      },
      [
        'a.sh',
        'constitution.yaml',
        'packages/inner/b.sh',
        'packages/inner/constitution.yaml',
        'packages/inner/deeper/c.sh',
        'packages/outer/d.sh',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(argumentsOf(fakes, 'tool')).toEqual([
      'a.sh',
      'packages/outer/d.sh',
    ]);
  });

  it('should leave out the files of a unit that is not yet tracked', () => {
    // Arrange
    const repo = layRepo(
      {
        'a.sh': '',
        'inner/b.sh': '',
        'inner/constitution.yaml': '',
      },
      [
        'a.sh',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(argumentsOf(fakes, 'tool')).toEqual([
      'a.sh',
    ]);
  });

  it('should include a file that is untracked and not ignored', () => {
    // Arrange
    const repo = layRepo(
      {
        'new.sh': '',
        'old.sh': '',
      },
      [
        'old.sh',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(argumentsOf(fakes, 'tool')).toEqual([
      'new.sh',
      'old.sh',
    ]);
  });

  it('should leave out a file that git ignores', () => {
    // Arrange
    const repo = layRepo(
      {
        '.gitignore': 'ignored.sh\nbuild/\n',
        'build/b.sh': '',
        'ignored.sh': '',
        'kept.sh': '',
      },
      [
        '.gitignore',
        'kept.sh',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(argumentsOf(fakes, 'tool')).toEqual([
      'kept.sh',
    ]);
  });

  it('should skip a file deleted but not yet committed', () => {
    // Arrange
    const repo = layRepo(
      {
        'gone.sh': '',
        'kept.sh': '',
      },
      [
        'gone.sh',
        'kept.sh',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });

    rmSync(path.join(repo, 'gone.sh'));
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(argumentsOf(fakes, 'tool')).toEqual([
      'kept.sh',
    ]);
  });

  it('should not run the command when no file matches', () => {
    // Arrange
    const repo = layRepo(
      {
        'a.txt': '',
      },
      [
        'a.txt',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'tool')).toEqual([]);
  });

  it('should not run the command when every file that matches is deleted', () => {
    // Arrange
    const repo = layRepo(
      {
        'gone.sh': '',
      },
      [
        'gone.sh',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 0',
    });

    rmSync(path.join(repo, 'gone.sh'));
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'tool')).toEqual([]);
  });

  it('should fail when the command fails', () => {
    // Arrange
    const repo = layRepo(
      {
        'a.sh': '',
      },
      [
        'a.sh',
      ],
    );
    const fakes = layFakes({
      tool: 'exit 1',
    });
    // Act
    const run = runScript(
      script,
      [
        '*.sh',
        '--',
        'tool',
      ],
      {
        cwd: repo,
        fakes,
      },
    );

    // Assert
    expect(run.status).not.toBe(0);
  });
});
