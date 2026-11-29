import type { Finding } from '@droneey/constitution-model';

import type { LeafPath } from '../../shared/value-objects';

/** Why a write, or a check, refuses the project, each member's value the code it reports. */
enum RefusalCode {
  BookNotFound = 'book-not-found',
  ChangedDuringWrite = 'changed-during-write',
  DefaultUnderPresets = 'default-under-presets',
  FileTooLarge = 'file-too-large',
  Findings = 'findings',
  PathOutside = 'path-outside',
  PathWrittenTwice = 'path-written-twice',
  RootFileUneditable = 'root-file-uneditable',
  RootFileUnreadable = 'root-file-unreadable',
  Unrenderable = 'unrenderable',
}

/** A refusal: its code, the failing findings, and the paths and leaves it names; a refused write writes nothing. */
interface Refusal {
  readonly code: RefusalCode;
  readonly findings: readonly Finding[];
  readonly leaves: readonly LeafPath[];
  readonly paths: readonly string[];
}

const Refusal = {
  // Why: a refusal names each path once, in code-point order, whatever order the project was read in.
  of: (code: RefusalCode, paths: readonly string[], leaves: readonly LeafPath[] = []): Refusal => ({
    code,
    findings: [],
    leaves,
    paths: [
      ...new Set(paths),
    ].toSorted((left, right) => (left < right ? -1 : Number(left > right))),
  }),
  ofFindings: (findings: readonly Finding[]): Refusal => ({
    code: RefusalCode.Findings,
    findings,
    leaves: [],
    paths: [],
  }),
};

export { Refusal, RefusalCode };
