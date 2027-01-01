import type { Finding } from '@droneey/constitution-model';

import type { LeafPath } from './leaf-path.value-object';

enum RefusalCode {
  AlreadyDeclared = 'already-declared',
  BookNotFound = 'book-not-found',
  ChangedDuringWrite = 'changed-during-write',
  FileTooLarge = 'file-too-large',
  Findings = 'findings',
  PathIgnored = 'path-ignored',
  PathOutside = 'path-outside',
  PathWrittenTwice = 'path-written-twice',
  RootFileUneditable = 'root-file-uneditable',
  RootFileUnreadable = 'root-file-unreadable',
  Unrenderable = 'unrenderable',
}

interface Refusal {
  readonly code: RefusalCode;
  readonly findings: readonly Finding[];
  readonly leaves: readonly LeafPath[];
  readonly paths: readonly string[];
}

const create = (
  code: RefusalCode,
  paths: readonly string[],
  leaves: readonly LeafPath[] = [],
): Refusal => ({
  code,
  findings: [],
  leaves,
  paths: [
    ...new Set(paths),
  ].toSorted(),
});

interface AbsentBook {
  readonly book: string;
  readonly declaration: string;
}

interface FaultyDeclarations {
  readonly absent: readonly AbsentBook[];
  readonly findings: readonly Finding[];
  readonly unreadable: readonly string[];
}

const chooseCode = ({ absent, unreadable }: FaultyDeclarations): RefusalCode => {
  if (unreadable.length > 0) {
    return RefusalCode.RootFileUnreadable;
  }

  return absent.length > 0 ? RefusalCode.BookNotFound : RefusalCode.Findings;
};

// Why: one refusal tells all that is wrong with a project's declarations,
// by the code of what hides the most: a declaration nobody can read, then a book found nowhere,
// whose line then says so itself.
const createFromDeclarations = (faulty: FaultyDeclarations): Refusal | undefined => {
  const { absent, findings, unreadable } = faulty;

  return absent.length === 0 && findings.length === 0 && unreadable.length === 0
    ? undefined
    : {
        ...create(chooseCode(faulty), [
          ...unreadable,
          ...absent.map(({ book, declaration }) =>
            unreadable.length > 0
              ? `${declaration}: ${RefusalCode.BookNotFound} ${book}`
              : `${declaration}: ${book}`,
          ),
        ]),
        findings,
      };
};

// Why: a refusal carries one code, so those of another wait until the first code's are mended.
const merge = (refusals: readonly Refusal[]): Refusal | undefined => {
  const [first] = refusals;

  if (first === undefined) {
    return;
  }

  const same = refusals.filter(({ code }) => code === first.code);

  return create(
    first.code,
    same.flatMap(({ paths }) => paths),
    same.flatMap(({ leaves }) => leaves),
  );
};

const Refusal = {
  create,
  createForPaths: (code: RefusalCode, paths: readonly string[]): Refusal | undefined =>
    paths.length === 0 ? undefined : create(code, paths),
  createFromDeclarations,
  merge,
};

export type { AbsentBook };
export { Refusal, RefusalCode };
