import path from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import {
  callsOf,
  layFakes,
  removeLaidFolders,
  runScript,
  stdinOf,
} from '../../../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';

const script = path.resolve(import.meta.dir, '..', 'task-group-run-by-its-prefix.sh');

afterEach(removeLaidFolders);

describe('task-group-run-by-its-prefix.sh', () => {
  it('should run the tasks of the group and no other', () => {
    // Arrange
    const fakes = layFakes({
      poe: `case "$1" in
  _list_tasks) printf 'check:lint checked:x\\ncheck test:unit\\nchecks\\n' ;;
esac`,
    });
    // Act
    const run = runScript(
      script,
      [
        'check',
      ],
      {
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'poe')).toEqual([
      [
        '_list_tasks',
      ],
      [
        'check:lint',
      ],
    ]);
  });

  it('should run the tasks of the group in the order of their names', () => {
    // Arrange
    const fakes = layFakes({
      poe: `case "$1" in
  _list_tasks) printf 'check:types\\ncheck:format check:lint\\n' ;;
esac`,
    });
    // Act
    const run = runScript(
      script,
      [
        'check',
      ],
      {
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'poe')).toEqual([
      [
        '_list_tasks',
      ],
      [
        'check:format',
      ],
      [
        'check:lint',
      ],
      [
        'check:types',
      ],
    ]);
  });

  it('should match the prefix as written when it holds a glob character', () => {
    // Arrange
    const fakes = layFakes({
      poe: `case "$1" in
  _list_tasks) printf 'ab:x\\n' ;;
esac`,
    });
    // Act
    const run = runScript(
      script,
      [
        'a*',
      ],
      {
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'poe')).toEqual([
      [
        '_list_tasks',
      ],
    ]);
  });

  it('should run no task when none carries the prefix', () => {
    // Arrange
    const fakes = layFakes({
      poe: `case "$1" in
  _list_tasks) printf 'test:unit\\nbuild\\n' ;;
esac`,
    });
    // Act
    const run = runScript(
      script,
      [
        'check',
      ],
      {
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'poe')).toEqual([
      [
        '_list_tasks',
      ],
    ]);
  });

  it('should stop and fail when a task fails', () => {
    // Arrange
    const fakes = layFakes({
      poe: `case "$1" in
  _list_tasks) printf 'check:a\\ncheck:b\\ncheck:c\\n' ;;
  check:b) exit 3 ;;
esac`,
    });
    // Act
    const run = runScript(
      script,
      [
        'check',
      ],
      {
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(1);
    expect(callsOf(fakes, 'poe')).toEqual([
      [
        '_list_tasks',
      ],
      [
        'check:a',
      ],
      [
        'check:b',
      ],
    ]);
  });

  it('should fail when the tasks cannot be listed', () => {
    // Arrange
    const fakes = layFakes({
      poe: `case "$1" in
  _list_tasks) exit 4 ;;
esac`,
    });
    // Act
    const run = runScript(
      script,
      [
        'check',
      ],
      {
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(4);
    expect(callsOf(fakes, 'poe')).toEqual([
      [
        '_list_tasks',
      ],
    ]);
  });

  it('should hand a task the standard input the script was given', () => {
    // Arrange
    const fakes = layFakes({
      poe: `case "$1" in
  _list_tasks) printf 'check:a\\ncheck:b\\n' ;;
  check:a) cat > "$LOG/poe.stdin" ;;
esac`,
    });
    // Act
    const run = runScript(
      script,
      [
        'check',
      ],
      {
        fakes,
        stdin: 'the standard input\n',
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(stdinOf(fakes, 'poe')).toBe('the standard input\n');
  });

  it('should run every task of the group when one reads all of the standard input', () => {
    // Arrange
    const fakes = layFakes({
      poe: `case "$1" in
  _list_tasks) printf 'check:a\\ncheck:b\\ncheck:c\\n' ;;
  check:a) cat > "$LOG/poe.stdin" ;;
esac`,
    });
    // Act
    const run = runScript(
      script,
      [
        'check',
      ],
      {
        fakes,
        stdin: 'check:b\ncheck:c\n',
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'poe')).toEqual([
      [
        '_list_tasks',
      ],
      [
        'check:a',
      ],
      [
        'check:b',
      ],
      [
        'check:c',
      ],
    ]);
  });
});
