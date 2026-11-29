import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

type Files = Readonly<Record<string, string>>;

const repository = join(import.meta.dir, '..', '..');

const python = (...lines: readonly string[]): string => `${lines.join('\n')}\n`;

const SHOP_PACKAGE: Files = {
  'src/shop/__init__.py': '',
} as const;

const writeFiles = (folder: string, files: Files): void => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), {
      recursive: true,
    });
    writeFileSync(join(folder, path), text);
  }
};

const linkConstitution = (folder: string): void => {
  const constitution = join(folder, '.droneey', 'constitution');

  mkdirSync(constitution, {
    recursive: true,
  });

  for (const entry of [
    'presets',
    'templates',
  ]) {
    symlinkSync(join(repository, entry), join(constitution, entry));
  }
};

const fillPythonProject = (
  folder: string,
  input: {
    files: Files;
  },
): void => {
  linkConstitution(folder);
  writeFiles(folder, {
    ...SHOP_PACKAGE,
    ...input.files,
  });
};

interface PythonProjectRun<TResult> {
  readonly files: Files;
  readonly run: (folder: string) => TResult;
}

const inPythonProjectAsync = async <TResult>(
  input: PythonProjectRun<Promise<TResult>>,
): Promise<TResult> => {
  const folder = mkdtempSync(join(tmpdir(), 'constitution-python-'));

  try {
    fillPythonProject(folder, input);

    return await input.run(folder);
  } finally {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  }
};

export type { Files };
export { inPythonProjectAsync, python, writeFiles };
