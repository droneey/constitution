import type { Finding } from '@droneey/constitution-model';
import { LawFamily } from '@droneey/constitution-model';

import type { LeafPath } from '../../shared/value-objects';

enum RefusalCode {
  BookNotFound = 'book-not-found',
  ChangedDuringWrite = 'changed-during-write',
  FileTooLarge = 'file-too-large',
  Findings = 'findings',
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

const createFromFindings = (findings: readonly Finding[]): Refusal | undefined =>
  findings.length === 0
    ? undefined
    : {
        code: RefusalCode.Findings,
        findings,
        leaves: [],
        paths: [],
      };

const createFromRecordFindings = (findings: readonly Finding[]): Refusal | undefined =>
  createFromFindings(findings.filter(({ family }) => family === LawFamily.Records));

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
  createFromFindings,
  createFromRecordFindings,
  merge,
};

export { Refusal, RefusalCode };
