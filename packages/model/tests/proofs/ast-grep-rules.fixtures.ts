import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { FileBodyKind } from '@droneey/constitution-model';

import {
  readField,
  readList,
  readStandardProject,
  runProject,
  writePlain,
} from './unit-files.fixtures';

const GENERATED = '.droneey/constitution/presets.gen/ast-grep';

const PROJECT_CONFIG = 'sgconfig.yaml';

type Files = Readonly<Record<string, string>>;

const listRootFiles = (): ReturnType<typeof runProject>['units'][number]['files'] => {
  const project = readStandardProject();
  const { units } = runProject({
    ...project,
    declarations: project.declarations.filter(({ folder }) => folder === ''),
  });

  return units.flatMap(({ files }) => files);
};

// Why: listing the book's files takes a second, and each case reads one of them.
const rootFiles = listRootFiles();

interface RuleRun {
  readonly files: readonly string[];
  readonly isPassed: boolean;
}

// Why: YAML reads JSON, so a file is written as the settings the model gives, nothing added.
const writeSettings = (path: string): Files => {
  const file = rootFiles.find(({ key }) => 'path' in key && key.path === path);

  if (file === undefined || file.body.kind === FileBodyKind.Copy) {
    throw new Error(`The standard book writes no settings at ${path}`);
  }

  return {
    [path]: JSON.stringify(writePlain(file.body.settings)),
  };
};

const writeFiles = (folder: string, files: Files): void => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), {
      recursive: true,
    });
    writeFileSync(join(folder, path), text);
  }
};

const runRule = (name: string, files: Files): RuleRun => {
  const folder = mkdtempSync(join(tmpdir(), 'model-ast-grep-'));

  try {
    writeFiles(folder, {
      ...files,
      ...writeSettings(PROJECT_CONFIG),
      ...writeSettings(`${GENERATED}/rules/${name}.yaml`),
    });
    // Why: ast-grep stops at a folder its project names and that is not there,
    // and none of these rules brings a util to put in this one.
    mkdirSync(join(folder, GENERATED, 'utils'));

    const scan = Bun.spawnSync(
      [
        'ast-grep',
        'scan',
        `--config=${PROJECT_CONFIG}`,
        '--json=compact',
      ],
      {
        cwd: folder,
        // Why: ast-grep needs only its own binary on PATH.
        env: Object.fromEntries([
          [
            'PATH',
            process.env.PATH ?? '',
          ],
        ]),
      },
    );
    const answer = scan.stdout.toString();

    if (answer === '') {
      throw new Error(scan.stderr.toString());
    }

    const findings: unknown = JSON.parse(answer);

    return {
      files: [
        ...new Set(readList(findings).map((finding) => String(readField(finding, 'file')))),
      ].toSorted(),
      isPassed: scan.success,
    };
  } finally {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  }
};

export { runRule };
