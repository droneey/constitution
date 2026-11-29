import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';

const acceptanceFolder = join(import.meta.dir, '..', 'acceptance');

const modelBooks = join(
  import.meta.dir,
  '..',
  '..',
  '..',
  '..',
  'packages',
  'model',
  'tests',
  'acceptance',
  'fixtures',
);

/** A book a project installs: its name, where it lies, and the layers copied there in order. */
interface BookSetup {
  readonly at: string;
  readonly layers: readonly string[];
  readonly name: string;
}

/** Files laid over a tree: a folder copied over it, paths removed, and links made, `path: target`. */
interface Given {
  readonly books?: Readonly<Record<string, readonly string[]>>;
  readonly links?: Readonly<Record<string, string>>;
  readonly put?: string;
  readonly remove?: readonly string[];
}

/** A case's project before its steps: the fixture, its start tree, its books and setup files, and its givens. */
interface CaseStart {
  readonly books: readonly BookSetup[];
  readonly create: readonly {
    readonly path: string;
    readonly text: string;
  }[];
  readonly fixture: string;
  readonly given: Given | undefined;
  readonly start: string;
}

const readField = (node: unknown, field: string): unknown =>
  typeof node === 'object' && node !== null ? Reflect.get(node, field) : undefined;

const readList = (node: unknown): readonly unknown[] => (Array.isArray(node) ? node : []);

const readText = (node: unknown): string => (typeof node === 'string' ? node : '');

const readCases = (fixture: string): unknown =>
  Bun.YAML.parse(readFileSync(join(acceptanceFolder, 'fixtures', fixture, 'cases.yaml'), 'utf8'));

const listFixtures = (): readonly string[] =>
  readdirSync(join(acceptanceFolder, 'fixtures')).filter((name) =>
    existsSync(join(acceptanceFolder, 'fixtures', name, 'cases.yaml')),
  );

const fixturePath = (fixture: string, path: string): string =>
  join(acceptanceFolder, 'fixtures', fixture, path);

const installBooks = (folder: string, books: readonly BookSetup[]): void => {
  for (const book of books) {
    const [base = '', ...overlays] = book.layers;
    const target = join(folder, book.at);

    rmSync(target, {
      force: true,
      recursive: true,
    });
    mkdirSync(dirname(target), {
      recursive: true,
    });
    cpSync(join(modelBooks, base), target, {
      recursive: true,
    });

    for (const overlay of overlays) {
      cpSync(join(acceptanceFolder, 'books', overlay), target, {
        force: true,
        recursive: true,
      });
    }
  }
};

const applyGiven = (folder: string, fixture: string, given: Given | undefined): void => {
  if (given?.put !== undefined) {
    cpSync(fixturePath(fixture, given.put), folder, {
      force: true,
      recursive: true,
    });
  }

  for (const path of given?.remove ?? []) {
    rmSync(join(folder, path), {
      force: true,
      recursive: true,
    });
  }

  for (const [path, target] of Object.entries(given?.links ?? {})) {
    symlinkSync(target, join(folder, path));
  }
};

const withBooks = (books: readonly BookSetup[], given: Given | undefined): readonly BookSetup[] =>
  books.map((book) => ({
    ...book,
    layers: given?.books?.[book.name] ?? book.layers,
  }));

const runGit = (folder: string, args: readonly string[]): void => {
  const run = spawnSync(
    'git',
    [
      '-C',
      folder,
      ...args,
    ],
    {
      encoding: 'utf8',
      env: Object.fromEntries([
        [
          'HOME',
          folder,
        ],
        [
          'PATH',
          process.env['PATH'] ?? '',
        ],
      ]),
    },
  );

  if (run.status !== 0) {
    throw new Error(`git ${args.join(' ')}: ${run.stderr}`);
  }
};

/** Lays a case's start tree in a new temp folder: its tree, books, setup files and givens, under `git init`. */
const layStart = (start: CaseStart): string => {
  const folder = mkdtempSync(join(tmpdir(), `cli-${start.fixture}-`));

  cpSync(fixturePath(start.fixture, start.start === 'expected' ? 'expected' : 'project'), folder, {
    recursive: true,
  });
  installBooks(folder, withBooks(start.books, start.given));

  for (const { path, text } of start.create) {
    mkdirSync(dirname(join(folder, path)), {
      recursive: true,
    });
    writeFileSync(join(folder, path), text);
  }

  applyGiven(folder, start.fixture, start.given);
  runGit(folder, [
    'init',
    '-q',
  ]);

  return folder;
};

/** A tree as a proof compares it: each file's bytes or a link's target, by its path. */
type Tree = ReadonlyMap<string, string>;

const LINK = 'link → ';

const readTree = (folder: string, skipped: readonly string[]): Tree => {
  const files = new Map<string, string>();

  const walk = (current: string): void => {
    for (const name of readdirSync(current)) {
      const full = join(current, name);
      const path = relative(folder, full);
      const stat = lstatSync(full);

      if (path === '.git' || skipped.includes(path)) {
        continue;
      }

      if (stat.isSymbolicLink()) {
        files.set(path, `${LINK}${readlinkSync(full)}`);
      } else if (stat.isDirectory()) {
        walk(full);
      } else {
        files.set(path, readFileSync(full, 'latin1'));
      }
    }
  };

  walk(folder);

  return files;
};

/** Builds a case's expected final tree in a temp folder: its base tree, then `put` over it, then `remove`. */
const layFinal = (base: string, finalSpec: unknown, fixture: string): string => {
  const folder = mkdtempSync(join(tmpdir(), `cli-final-${fixture}-`));
  const put = readField(finalSpec, 'put');

  cpSync(base, folder, {
    recursive: true,
    verbatimSymlinks: true,
  });
  applyGiven(folder, fixture, {
    ...(typeof put === 'string'
      ? {
          put,
        }
      : {}),
    remove: readList(readField(finalSpec, 'remove')).map(readText),
  });

  return folder;
};

export type { BookSetup, CaseStart, Given };
export {
  applyGiven,
  fixturePath,
  layFinal,
  layStart,
  listFixtures,
  readCases,
  readField,
  readList,
  readText,
  readTree,
};
