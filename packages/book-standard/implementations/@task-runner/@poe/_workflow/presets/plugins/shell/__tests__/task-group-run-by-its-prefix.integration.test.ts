import path from 'node:path';

import { describe, expect, it } from 'bun:test';

import {
  callsOf,
  layFakes,
  runScript,
  stdinOf,
} from '../../../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';

const script = path.resolve(import.meta.dir, '..', 'task-group-run-by-its-prefix.sh');

function runGroup(
  bodies: readonly string[],
  { prefix = 'check', stdin = '' } = {},
): {
  readonly calls: readonly string[];
  readonly status: number | null;
  readonly taskStdin: string;
} {
  const fakes = layFakes({
    poe: `case "$1" in\n${bodies.map((body) => `  ${body} ;;\n`).join('')}esac`,
  });
  const { status } = runScript(script, prefix, {
    fakes,
    stdin,
  });

  return {
    calls: callsOf(fakes, 'poe').map((call) => call.join(' ')),
    status,
    taskStdin: stdinOf(fakes, 'poe'),
  };
}

describe('task-group-run-by-its-prefix.sh', () => {
  it.each([
    {
      condition: 'names of other groups are listed beside its own',
      listed: 'check:lint checked:x\\ncheck test:unit\\nchecks\\n',
      ran: [
        'check:lint',
      ],
    },
    {
      condition: 'its names are listed out of order',
      listed: 'check:types\\ncheck:format check:lint\\n',
      ran: [
        'check:format',
        'check:lint',
        'check:types',
      ],
    },
    {
      condition: 'the prefix holds a glob character that would match a name',
      listed: 'ab:x\\n',
      prefix: 'a*',
      ran: [],
    },
    {
      condition: 'no name carries the prefix',
      listed: 'test:unit\\nbuild\\n',
      ran: [],
    },
  ])('should run the tasks $ran of the group when $condition', ({ listed, prefix, ran }) => {
    // Act
    const { calls, status } = runGroup(
      [
        `_list_tasks) printf '${listed}'`,
      ],
      {
        prefix,
      },
    );

    // Assert
    expect(status).toBe(0);
    expect(calls).toEqual([
      '_list_tasks',
      ...ran,
    ]);
  });

  it('should stop and fail as the task does when one fails', () => {
    // Act
    const { calls, status } = runGroup([
      "_list_tasks) printf 'check:a\\ncheck:b\\ncheck:c\\n'",
      'check:b) exit 3',
    ]);

    // Assert
    expect(status).toBe(3);
    expect(calls).toEqual([
      '_list_tasks',
      'check:a',
      'check:b',
    ]);
  });

  it('should fail when the tasks cannot be listed', () => {
    // Act
    const { calls, status } = runGroup([
      '_list_tasks) exit 4',
    ]);

    // Assert
    expect(status).toBe(4);
    expect(calls).toEqual([
      '_list_tasks',
    ]);
  });

  it('should hand a task the standard input and run every task after it when it reads all of it', () => {
    // Act
    const { calls, status, taskStdin } = runGroup(
      [
        "_list_tasks) printf 'check:a\\ncheck:b\\ncheck:c\\n'",
        'check:a) cat > "$LOG/poe.stdin"',
      ],
      {
        stdin: 'the standard input\n',
      },
    );

    // Assert
    expect(status).toBe(0);
    expect(taskStdin).toBe('the standard input\n');
    expect(calls).toEqual([
      '_list_tasks',
      'check:a',
      'check:b',
      'check:c',
    ]);
  });
});
