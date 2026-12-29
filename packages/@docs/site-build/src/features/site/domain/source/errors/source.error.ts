import type { ProgramErrorInput } from '#/kernel/errors';
import { ProgramError } from '#/kernel/errors';

enum SourceFailure {
  BookUnreadable = 'book-unreadable',
  FileMalformed = 'file-malformed',
  IncludeCycle = 'include-cycle',
  IncludeUnresolved = 'include-unresolved',
  ReadmeSectionMissing = 'readme-section-missing',
  TermUnresolved = 'term-unresolved',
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

interface MissingTerm {
  readonly from: string;
  readonly url: string;
}

type SourceFailed =
  | ProgramErrorInput<SourceFailure.BookUnreadable, UnreadableBook>
  | ProgramErrorInput<SourceFailure.FileMalformed, MalformedFile>
  | ProgramErrorInput<SourceFailure.IncludeCycle, IncludeChain>
  | ProgramErrorInput<SourceFailure.IncludeUnresolved, IncludeTarget>
  | ProgramErrorInput<SourceFailure.ReadmeSectionMissing, MissingSection>
  | ProgramErrorInput<SourceFailure.TermUnresolved, MissingTerm>;

class SourceError extends ProgramError<SourceFailure, SourceFailed['details']> {
  public constructor(input: SourceFailed, options?: ErrorOptions) {
    super(input, options);
    // Stryker disable next-line StringLiteral: the name only labels the error in a trace
    this.name = 'SourceError';
    // Why: Vite prints the message alone,
    // and the details hold only what the repository's own files say.
    this.message = `${input.code} ${JSON.stringify(input.details)}`;
  }
}

export { SourceError, SourceFailure };
