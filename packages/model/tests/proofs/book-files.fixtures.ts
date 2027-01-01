import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

import type { BookFiles } from '@droneey/constitution-model';
import { readBookFolder } from '@droneey/constitution-model/book-folder';

import { FIXTURES } from './acceptance.fixtures';

const declarationsFolder = join(FIXTURES, 'declarations');

// Why: a fixture book is written as text alone, so it is lent the standard book's grammars
// as its own, save one of a name it brings itself.
const lentGrammars = readBookFolder('../book-standard', 'book-standard')?.grammars ?? [];

const lendGrammars = (book: BookFiles): BookFiles => ({
  ...book,
  grammars: [
    ...new Map(
      [
        ...lentGrammars,
        ...book.grammars,
      ].map((grammar) => [
        grammar.path,
        grammar,
      ]),
    ).values(),
  ],
});

const readFiles = (folder: string): BookFiles => {
  const book = readBookFolder(folder, basename(folder));

  if (book === undefined) {
    throw new Error(`no book lies in ${folder}`);
  }

  return folder.startsWith(FIXTURES) ? lendGrammars(book) : book;
};

const readLibrary = (folder: string): readonly BookFiles[] =>
  readdirSync(dirname(folder))
    .map((name) => join(dirname(folder), name))
    .filter((other) => other !== folder && existsSync(join(other, 'book.yaml')))
    .map(readFiles);

// Why: expected.yaml writes a finding as {law, code, subject};
// one that misses a field fails the read,
// so a misspelled row is never left out of a compare unseen.
const readTriple = (raw: unknown): readonly string[] =>
  [
    'law',
    'code',
    'subject',
  ].map((field) => {
    const word: unknown =
      typeof raw === 'object' && raw !== null ? Reflect.get(raw, field) : undefined;

    if (typeof word !== 'string') {
      throw new TypeError(
        `expected.yaml writes a finding without its ${field}: ${JSON.stringify(raw)}`,
      );
    }

    return word;
  });

enum Side {
  Findings = 'findings',
  Notes = 'notes',
}

const readExpectedKey = (key: string): unknown => {
  const parsed: unknown = Bun.YAML.parse(readFileSync(join(FIXTURES, 'expected.yaml'), 'utf8'));

  return typeof parsed === 'object' && parsed !== null ? Reflect.get(parsed, key) : undefined;
};

const readTriples = (key: string): readonly (readonly string[])[] => {
  const findings = readExpectedKey(key);

  return Array.isArray(findings) ? findings.map(readTriple) : [];
};

const readExpectedEntries = (key: string): readonly unknown[] => {
  const entries = readExpectedKey(key);

  return Array.isArray(entries) ? entries : [];
};

const declarationNames: readonly string[] = readdirSync(declarationsFolder).sort();

export {
  declarationNames,
  declarationsFolder,
  readExpectedEntries,
  readFiles,
  readLibrary,
  readTriples,
  Side,
};
