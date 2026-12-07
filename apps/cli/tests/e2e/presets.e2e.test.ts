import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import { readTree } from './acceptance.fixtures';
import {
  gitEnvironment,
  layCase,
  listCases,
  nameCase,
  removeFolders,
  runAcceptanceCase,
} from './acceptance-cases.fixtures';

const CASE_TIMEOUT_MILLISECONDS = 120_000;

const mainScript = join(import.meta.dir, '..', '..', 'src', 'main.ts');

const cases = listCases();

const [firstCase] = cases.filter((each) => nameCase(each) === 'one/write');

const layFirstCase = (): string => (firstCase === undefined ? '' : layCase(firstCase));

const CHECK = [
  'presets',
  'check',
] as const;

const ESCAPE = '\u001B[';

const FORCE_COLOR = 'FORCE_COLOR';

const NO_COLOR = 'NO_COLOR';

const runBinary = (
  project: string,
  command: readonly string[] = CHECK,
  env: Readonly<Record<string, string>> = {},
): ReturnType<typeof spawnSync> =>
  spawnSync(
    'bun',
    [
      mainScript,
      ...command,
      '--project',
      project,
    ],
    {
      encoding: 'utf8',
      env: {
        ...gitEnvironment,
        ...env,
      },
    },
  );

const countLines = (text: unknown): number =>
  String(text)
    .split('\n')
    .filter((line) => line !== '').length;

describe('the acceptance cases of tests/acceptance', () => {
  it.each(
    cases.map((each) => [
      nameCase(each),
      each,
    ]),
  )(
    'should give what the fixture writes when the case %s runs',
    async (_name, each) => {
      // Act
      const { actual, expected } = await runAcceptanceCase(each);

      // Assert
      expect(actual).toStrictEqual(expected);
    },
    CASE_TIMEOUT_MILLISECONDS,
  );
});

describe('the constitution binary', () => {
  const laid: string[] = [];

  afterEach(() => {
    removeFolders(laid.splice(0));
  });

  it('should exit with the code of a difference and print one a line when presets check runs on a project never written', () => {
    // Arrange
    const project = layFirstCase();

    laid.push(project);

    // Act
    const run = runBinary(project);

    // Assert
    expect([
      run.status,
      countLines(run.stdout),
    ]).toStrictEqual([
      3,
      9,
    ]);
  });

  it('should write nothing, print what it held as JSON and name --force when presets write runs with no terminal on a project never committed', () => {
    // Arrange
    const project = layFirstCase();
    const before = readTree(project, []);

    laid.push(project);

    // Act
    const run = runBinary(project, [
      'presets',
      'write',
      '--json',
    ]);

    // Assert
    expect([
      run.status,
      JSON.parse(String(run.stdout)).held.map(({ path }: { readonly path: string }) => path),
      String(run.stderr).includes('--force'),
      readTree(project, []),
    ]).toStrictEqual([
      1,
      [
        'pyproject.toml',
        '.droneey/constitution/presets.gen/jtool/old.json',
      ],
      true,
      before,
    ]);
  });

  it("should run the root's command after a write in its folder, then fail and name it when the command fails", () => {
    // Arrange
    const project = layFirstCase();

    laid.push(project);
    writeFileSync(join(project, 'fixed.sh'), 'echo fixed > fixed.txt\necho broken\nexit 4\n');
    appendFileSync(
      join(project, 'constitution.yaml'),
      'hooks:\n  presets-written: sh ./fixed.sh\n',
    );

    // Act
    const run = runBinary(project, [
      'presets',
      'write',
      '--force',
      '--json',
    ]);

    // Assert
    expect([
      run.status,
      JSON.parse(String(run.stdout)).failedHooks,
      existsSync(join(project, 'fixed.txt')),
    ]).toStrictEqual([
      1,
      [
        {
          code: 4,
          command: 'sh ./fixed.sh',
          output: 'broken\n',
          unit: '',
        },
      ],
      true,
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly env: Readonly<Record<string, string>>;
    readonly isPainted: boolean;
  }>([
    {
      condition: 'when no terminal reads it',
      env: {},
      isPainted: false,
    },
    {
      condition: 'when NO_COLOR is set, even with FORCE_COLOR',
      env: {
        [FORCE_COLOR]: '3',
        [NO_COLOR]: '1',
      },
      isPainted: false,
    },
    {
      condition: 'when FORCE_COLOR is 0',
      env: {
        [FORCE_COLOR]: '0',
      },
      isPainted: false,
    },
    {
      condition: 'when FORCE_COLOR asks for colour',
      env: {
        [FORCE_COLOR]: '3',
      },
      isPainted: true,
    },
  ])(
    'should print its report in colour only when colour is asked for, with the same exit, $condition',
    ({ env, isPainted }) => {
      // Arrange
      const project = layFirstCase();

      laid.push(project);

      // Act
      const run = runBinary(project, CHECK, env);

      // Assert
      expect([
        run.status,
        countLines(run.stdout),
        String(run.stdout).includes(ESCAPE),
        String(run.stderr).includes(ESCAPE),
      ]).toStrictEqual([
        3,
        9,
        isPainted,
        isPainted,
      ]);
    },
  );

  it('should print its JSON with no colour when FORCE_COLOR asks for colour', () => {
    // Arrange
    const project = layFirstCase();

    laid.push(project);

    // Act
    const run = runBinary(
      project,
      [
        ...CHECK,
        '--json',
      ],
      {
        [FORCE_COLOR]: '3',
      },
    );

    // Assert
    expect([
      run.status,
      JSON.parse(String(run.stdout)).differences.length,
    ]).toStrictEqual([
      3,
      9,
    ]);
  });
});
