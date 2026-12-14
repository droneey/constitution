import type { ProgramErrorInput } from '#/kernel/errors';
import { ProgramError } from '#/kernel/errors';

enum SourceFailure {
  BookUnreadable = 'book-unreadable',
  FileMalformed = 'file-malformed',
  IncludeCycle = 'include-cycle',
  IncludeUnresolved = 'include-unresolved',
  ReadmeSectionMissing = 'readme-section-missing',
}

interface UnreadableBook {
  readonly findings: readonly string[];
  readonly path: string;
}

interface IncludeChain {
  readonly paths: readonly string[];
}

interface IncludeTarget {
  readonly anchor: string;
  readonly path: string;
}

interface MalformedFile {
  readonly path: string;
}

interface MissingSection {
  readonly path: string;
  readonly section: string;
}

type SourceFailed =
  | ProgramErrorInput<SourceFailure.BookUnreadable, UnreadableBook>
  | ProgramErrorInput<SourceFailure.FileMalformed, MalformedFile>
  | ProgramErrorInput<SourceFailure.IncludeCycle, IncludeChain>
  | ProgramErrorInput<SourceFailure.IncludeUnresolved, IncludeTarget>
  | ProgramErrorInput<SourceFailure.ReadmeSectionMissing, MissingSection>;

class SourceError extends ProgramError<SourceFailure, SourceFailed['details']> {
  public constructor(input: SourceFailed, options?: ErrorOptions) {
    super(input, options);
    // Stryker disable next-line StringLiteral: the name only labels the error in a trace
    this.name = 'SourceError';
  }
}

export { SourceError, SourceFailure };
