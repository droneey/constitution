import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';

import type { BookFiles } from '@droneey/constitution-model';

import { FIXTURES } from './acceptance.fixtures';

const declarationsFolder = join(FIXTURES, 'declarations');

const listFiles = (folder: string): string[] =>
  readdirSync(folder).flatMap((name) => {
    const full = join(folder, name);

    return statSync(full).isDirectory()
      ? listFiles(full)
      : [
          full,
        ];
  });

const readFiles = (folder: string): BookFiles => ({
  files: listFiles(folder).map((full) => ({
    path: relative(folder, full),
    text: readFileSync(full, 'utf8'),
  })),
  name: basename(folder),
});

const readLibrary = (folder: string): readonly BookFiles[] =>
  readdirSync(dirname(folder))
    .map((name) => join(dirname(folder), name))
    .filter((other) => other !== folder && existsSync(join(other, 'book.yaml')))
    .map(readFiles);

const checkIsTriples = (raw: unknown): raw is readonly (readonly string[])[] =>
  Array.isArray(raw) &&
  raw.every(
    (triple: unknown) =>
      Array.isArray(triple) && triple.every((word: unknown) => typeof word === 'string'),
  );

enum Side {
  Findings = 'findings',
  Notes = 'notes',
}

const readExpectedKey = (key: string): unknown => {
  const parsed: unknown = Bun.YAML.parse(readFileSync(join(FIXTURES, 'expected.yaml'), 'utf8'));

  return typeof parsed === 'object' && parsed !== null ? Reflect.get(parsed, key) : undefined;
};

const readTriples = (key: string): readonly (readonly string[])[] => {
  const triples = readExpectedKey(key);

  return checkIsTriples(triples) ? triples : [];
};

const readExpectedEntries = (key: string): readonly unknown[] => {
  const entries = readExpectedKey(key);

  return Array.isArray(entries) ? entries : [];
};

const declarationNames: readonly string[] = readdirSync(declarationsFolder).sort((a, b) =>
  a.localeCompare(b),
);

export {
  declarationNames,
  declarationsFolder,
  readExpectedEntries,
  readFiles,
  readLibrary,
  readTriples,
  Side,
};
