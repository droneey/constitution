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

const RULES = '.droneey/constitution/presets.gen/ast-grep/rules';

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

// Why: YAML reads JSON, so the rule is written as the settings the model gives, nothing added.
const writeRule = (name: string): string => {
  const file = rootFiles.find(({ key }) => 'path' in key && key.path === `${RULES}/${name}.yaml`);

  if (file === undefined || file.body.kind === FileBodyKind.Copy) {
    throw new Error(`The standard book writes no settings for the rule ${name}`);
  }

  return JSON.stringify(writePlain(file.body.settings));
};

const writeFiles = (folder: string, files: Files): void => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), {
      recursive: true,
    });
    writeFileSync(join(folder, path), text);
  }
};

const listRefused = (name: string, files: Files): readonly string[] => {
  const folder = mkdtempSync(join(tmpdir(), 'model-ast-grep-'));

  try {
    writeFiles(folder, {
      ...files,
      [`rules/${name}.yaml`]: writeRule(name),
      'sgconfig.yml': 'ruleDirs: [rules]\nlanguageGlobs: {tsx: ["*.ts"]}\n',
    });

    const scan = Bun.spawnSync(
      [
        'ast-grep',
        'scan',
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
    const findings: unknown = JSON.parse(scan.stdout.toString());

    return [
      ...new Set(readList(findings).map((finding) => String(readField(finding, 'file')))),
    ].toSorted();
  } finally {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  }
};

export { listRefused };
