import path from 'node:path';

import { describe, expect, it } from 'bun:test';

import {
  callsOf,
  layFakes,
  layFolder,
  runScript,
} from '../../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';

const script = path.resolve(import.meta.dir, '..', 'invariants-checked-by-a-simulation-run.sh');

const withInvariants = 'module m {\n  val invariants = and { true }\n}\n';

function runInvariants(
  commandLine: string,
  {
    evaluator = 'rust-evaluator-v0.30.0/quint_evaluator',
    files = {
      'model.qnt': withInvariants,
    },
    isHomeSet = true,
    quint = 'exit 0',
  }: {
    readonly evaluator?: string;
    readonly files?: Readonly<Record<string, string>>;
    readonly isHomeSet?: boolean;
    readonly quint?: string;
  } = {},
): {
  readonly calls: readonly (readonly string[])[];
  readonly status: number | null;
  readonly stderr: string;
} {
  const fakes = layFakes({
    quint,
  });
  const home = layFolder({
    [evaluator]: '',
  });
  const { status, stderr } = runScript(script, commandLine, {
    cwd: layFolder(files),
    env: [
      [
        'QUINT_HOME',
        isHomeSet ? home : '',
      ],
    ],
    fakes,
  });

  return {
    calls: callsOf(fakes, 'quint'),
    status,
    stderr,
  };
}

function simulationOf(file: string, traces: number, steps: number): string[] {
  return [
    'run',
    file,
    '--backend=rust',
    '--invariant=invariants',
    `--max-samples=${traces}`,
    `--max-steps=${steps}`,
    '--verbosity=1',
  ];
}

describe('invariants-checked-by-a-simulation-run.sh', () => {
  it.each(
    Object.entries({
      'no argument': '',
      'no file': '100 20',
      'the traces only': '100',
    }),
  )('should refuse with a usage error when it is given %s', (_condition, commandLine) => {
    // Act
    const { calls, status, stderr } = runInvariants(commandLine);

    // Assert
    expect(status).toBe(2);
    expect(stderr).toContain('usage');
    expect(calls).toEqual([]);
  });

  it('should run quint on a file that holds its invariants, with the traces and steps given', () => {
    // Act
    const { calls, status } = runInvariants('7 11 model.qnt');

    // Assert
    expect(status).toBe(0);
    expect(calls).toEqual([
      simulationOf('model.qnt', 7, 11),
    ]);
  });

  it.each(
    Object.entries({
      'a tab separates the words': 'val\tinvariants =\n  and { true }\n',
      'no space comes before the equals sign': 'val invariants= and { true }\n',
    }),
  )('should run quint when %s', (_condition, text) => {
    // Act
    const { calls, status } = runInvariants('1 1 model.qnt', {
      files: {
        'model.qnt': text,
      },
    });

    // Assert
    expect(status).toBe(0);
    expect(calls).toHaveLength(1);
  });

  it.each(
    Object.entries({
      'it holds a test only': 'module m {\n  run oneStep = init.then(step)\n}\n',
      'it is empty': '',
      'its invariants are a def': 'def invariants = and { true }\n',
      'its name only starts with invariants': 'val invariantsOfTheBank = and { true }\n',
    }),
  )('should leave a file to quint test when %s', (_condition, text) => {
    // Act
    const { calls, status } = runInvariants('1 1 model.qnt', {
      files: {
        'model.qnt': text,
      },
    });

    // Assert
    expect(status).toBe(0);
    expect(calls).toEqual([]);
  });

  it('should run quint on each file that holds invariants and on no other', () => {
    // Act
    const { calls, status } = runInvariants('1 1 a.qnt b.qnt c.qnt', {
      files: {
        'a.qnt': withInvariants,
        'b.qnt': 'module b {}\n',
        'c.qnt': withInvariants,
      },
    });

    // Assert
    expect(status).toBe(0);
    expect(calls).toEqual([
      simulationOf('a.qnt', 1, 1),
      simulationOf('c.qnt', 1, 1),
    ]);
  });

  it('should stop and fail with the status of quint when a run fails', () => {
    // Act
    const { calls, status } = runInvariants('1 1 a.qnt b.qnt', {
      files: {
        'a.qnt': withInvariants,
        'b.qnt': withInvariants,
      },
      quint: 'exit 5',
    });

    // Assert
    expect(status).toBe(5);
    expect(calls).toHaveLength(1);
  });

  it.each([
    {
      condition: 'QUINT_HOME holds no evaluator',
      evaluator: '.keep',
    },
    {
      condition: 'the folder of the evaluator holds no quint_evaluator',
      evaluator: 'rust-evaluator-v0.30.0/other',
    },
    {
      condition: 'only a folder of another name holds the evaluator',
      evaluator: 'evaluator-v0.30.0/quint_evaluator',
    },
    {
      condition: 'QUINT_HOME is not set',
      isHomeSet: false,
    },
  ])('should refuse with the missing evaluator when $condition', (home) => {
    // Act
    const { calls, status, stderr } = runInvariants('1 1 model.qnt', home);

    // Assert
    expect(status).toBe(2);
    expect(stderr).toContain('QUINT_HOME');
    expect(calls).toEqual([]);
  });

  it('should ask for no evaluator when no file holds invariants', () => {
    // Act
    const { calls, status } = runInvariants('1 1 model.qnt', {
      files: {
        'model.qnt': 'module m {}\n',
      },
      isHomeSet: false,
    });

    // Assert
    expect(status).toBe(0);
    expect(calls).toEqual([]);
  });
});
