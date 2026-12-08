import path from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import {
  callsOf,
  layFakes,
  layFolder,
  removeLaidFolders,
  runScript,
} from '../../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';

const script = path.resolve(import.meta.dir, '..', 'invariants-checked-by-a-simulation-run.sh');

const withInvariants = 'module m {\n  val invariants = and { true }\n}\n';

afterEach(removeLaidFolders);

describe('invariants-checked-by-a-simulation-run.sh', () => {
  it.each([
    {
      args: [],
      condition: 'it is given no argument',
    },
    {
      args: [
        '100',
      ],
      condition: 'it is given the traces only',
    },
    {
      args: [
        '100',
        '20',
      ],
      condition: 'it is given no file',
    },
  ])('should refuse with a usage error when $condition', ({ args }) => {
    // Arrange
    const fakes = layFakes({
      quint: 'exit 0',
    });
    // Act
    const run = runScript(script, args, {
      env: [
        [
          'QUINT_HOME',
          '',
        ],
      ],
      fakes,
    });

    // Assert
    expect(run.status).toBe(2);
    expect(run.stderr).toContain('usage');
    expect(callsOf(fakes, 'quint')).toEqual([]);
  });

  it('should run quint on a file that holds its invariants, with the traces and steps given', () => {
    // Arrange
    const folder = layFolder({
      'model.qnt': withInvariants,
      'home/rust-evaluator-v0.30.0/quint_evaluator': '',
    });
    const fakes = layFakes({
      quint: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '7',
        '11',
        path.join(folder, 'model.qnt'),
      ],
      {
        env: [
          [
            'QUINT_HOME',
            path.join(folder, 'home'),
          ],
        ],
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'quint')).toEqual([
      [
        'run',
        path.join(folder, 'model.qnt'),
        '--backend=rust',
        '--invariant=invariants',
        '--max-samples=7',
        '--max-steps=11',
        '--verbosity=1',
      ],
    ]);
  });

  it.each([
    {
      condition: 'the name is indented',
      text: '  val invariants = and { true }\n',
    },
    {
      condition: 'no space comes before the equals sign',
      text: 'val invariants= and { true }\n',
    },
    {
      condition: 'a tab separates the words',
      text: 'val\tinvariants =\n  and { true }\n',
    },
  ])('should run quint when $condition', ({ text }) => {
    // Arrange
    const folder = layFolder({
      'model.qnt': text,
      'home/rust-evaluator-v0.30.0/quint_evaluator': '',
    });
    const fakes = layFakes({
      quint: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '1',
        '1',
        path.join(folder, 'model.qnt'),
      ],
      {
        env: [
          [
            'QUINT_HOME',
            path.join(folder, 'home'),
          ],
        ],
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'quint')).toHaveLength(1);
  });

  it.each([
    {
      condition: 'it holds a test only',
      text: 'module m {\n  run oneStep = init.then(step)\n}\n',
    },
    {
      condition: 'its name only starts with invariants',
      text: 'val invariantsOfTheBank = and { true }\n',
    },
    {
      condition: 'its invariants are a def',
      text: 'def invariants = and { true }\n',
    },
    {
      condition: 'it is empty',
      text: '',
    },
  ])('should leave a file to quint test when $condition', ({ text }) => {
    // Arrange
    const folder = layFolder({
      'model.qnt': text,
      'home/rust-evaluator-v0.30.0/quint_evaluator': '',
    });
    const fakes = layFakes({
      quint: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '1',
        '1',
        path.join(folder, 'model.qnt'),
      ],
      {
        env: [
          [
            'QUINT_HOME',
            path.join(folder, 'home'),
          ],
        ],
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'quint')).toEqual([]);
  });

  it('should run quint on each file that holds invariants and on no other', () => {
    // Arrange
    const folder = layFolder({
      'a.qnt': withInvariants,
      'b.qnt': 'module b {}\n',
      'c.qnt': withInvariants,
      'home/rust-evaluator-v0.30.0/quint_evaluator': '',
    });
    const fakes = layFakes({
      quint: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '1',
        '1',
        path.join(folder, 'a.qnt'),
        path.join(folder, 'b.qnt'),
        path.join(folder, 'c.qnt'),
      ],
      {
        env: [
          [
            'QUINT_HOME',
            path.join(folder, 'home'),
          ],
        ],
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'quint')).toEqual([
      [
        'run',
        path.join(folder, 'a.qnt'),
        '--backend=rust',
        '--invariant=invariants',
        '--max-samples=1',
        '--max-steps=1',
        '--verbosity=1',
      ],
      [
        'run',
        path.join(folder, 'c.qnt'),
        '--backend=rust',
        '--invariant=invariants',
        '--max-samples=1',
        '--max-steps=1',
        '--verbosity=1',
      ],
    ]);
  });

  it('should stop and fail with the status of quint when a run fails', () => {
    // Arrange
    const folder = layFolder({
      'a.qnt': withInvariants,
      'b.qnt': withInvariants,
      'home/rust-evaluator-v0.30.0/quint_evaluator': '',
    });
    const fakes = layFakes({
      quint: 'exit 5',
    });
    // Act
    const run = runScript(
      script,
      [
        '1',
        '1',
        path.join(folder, 'a.qnt'),
        path.join(folder, 'b.qnt'),
      ],
      {
        env: [
          [
            'QUINT_HOME',
            path.join(folder, 'home'),
          ],
        ],
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(5);
    expect(callsOf(fakes, 'quint')).toHaveLength(1);
  });

  it.each([
    {
      condition: 'QUINT_HOME holds no evaluator',
      files: {
        'home/.keep': '',
      },
    },
    {
      condition: 'the folder of the evaluator holds no quint_evaluator',
      files: {
        'home/rust-evaluator-v0.30.0/other': '',
      },
    },
    {
      condition: 'only a folder of another name holds the evaluator',
      files: {
        'home/evaluator-v0.30.0/quint_evaluator': '',
      },
    },
  ])('should refuse with the missing evaluator when $condition', ({ files }) => {
    // Arrange
    const folder = layFolder({
      'model.qnt': withInvariants,
      ...files,
    });
    const fakes = layFakes({
      quint: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '1',
        '1',
        path.join(folder, 'model.qnt'),
      ],
      {
        env: [
          [
            'QUINT_HOME',
            path.join(folder, 'home'),
          ],
        ],
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(2);
    expect(run.stderr).toContain('QUINT_HOME');
    expect(callsOf(fakes, 'quint')).toEqual([]);
  });

  it('should refuse with the missing evaluator when QUINT_HOME is not set', () => {
    // Arrange
    const folder = layFolder({
      'model.qnt': withInvariants,
    });
    const fakes = layFakes({
      quint: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '1',
        '1',
        path.join(folder, 'model.qnt'),
      ],
      {
        env: [
          [
            'QUINT_HOME',
            '',
          ],
        ],
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(2);
    expect(run.stderr).toContain('QUINT_HOME');
    expect(callsOf(fakes, 'quint')).toEqual([]);
  });

  it('should ask for no evaluator when no file holds invariants', () => {
    // Arrange
    const folder = layFolder({
      'model.qnt': 'module m {}\n',
    });
    const fakes = layFakes({
      quint: 'exit 0',
    });
    // Act
    const run = runScript(
      script,
      [
        '1',
        '1',
        path.join(folder, 'model.qnt'),
      ],
      {
        env: [
          [
            'QUINT_HOME',
            '',
          ],
        ],
        fakes,
      },
    );

    // Assert
    expect(run.status).toBe(0);
    expect(callsOf(fakes, 'quint')).toEqual([]);
  });
});
