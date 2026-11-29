import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import {
  gitEnv,
  layCase,
  listCases,
  nameCase,
  removeFolders,
  runAcceptanceCase,
} from './acceptance-cases.fixtures';

const CASE_TIMEOUT_MS = 120_000;

const mainScript = join(import.meta.dir, '..', '..', 'src', 'main.ts');

const cases = listCases();

const [firstCase] = cases.filter((each) => nameCase(each) === 'one/write');

const layFirstCase = (): string => (firstCase === undefined ? '' : layCase(firstCase));

const runBinary = (project: string): ReturnType<typeof spawnSync> =>
  spawnSync(
    'bun',
    [
      mainScript,
      ...[
        'presets',
        'check',
      ],
      '--project',
      project,
    ],
    {
      encoding: 'utf8',
      env: gitEnv,
    },
  );

describe('the acceptance cases of tests/acceptance', () => {
  it('should hold 21 cases when the 4 fixture projects are listed', () => {
    // Act
    const listed = listCases();

    // Assert
    expect(listed).toHaveLength(21);
  });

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
    CASE_TIMEOUT_MS,
  );
});

describe('the constitution binary', () => {
  it('should exit 1 with the differences when presets check runs on a project never written', () => {
    // Arrange
    const project = layFirstCase();

    // Act
    const run = runBinary(project);

    // Assert
    expect([
      run.status,
      String(run.stdout).includes('constitution presets write'),
      String(run.stderr),
    ]).toStrictEqual([
      1,
      true,
      '',
    ]);
    removeFolders([
      project,
    ]);
  });
});
