import type { ProgramErrorInput } from '#/kernel/errors';
import { ProgramError } from '#/kernel/errors';

enum ReleasesFailure {
  Unreachable = 'releases-unreachable',
  NoFile = 'releases-no-file',
  Malformed = 'releases-malformed',
}

interface ReleasesAddress {
  readonly address: string;
}

interface ReleasesAnswer extends ReleasesAddress {
  readonly status: number;
}

interface MalformedReleases extends ReleasesAddress {
  readonly problems: readonly string[];
}

type ReleasesFailed =
  | ProgramErrorInput<ReleasesFailure.Unreachable, ReleasesAddress>
  | ProgramErrorInput<ReleasesFailure.NoFile, ReleasesAnswer>
  | ProgramErrorInput<ReleasesFailure.Malformed, MalformedReleases>;

class ReleasesError extends ProgramError<ReleasesFailure, ReleasesFailed['details']> {
  public constructor(input: ReleasesFailed, options?: ErrorOptions) {
    super(input, options);
    // Stryker disable next-line StringLiteral: the name only labels the error in a trace
    this.name = 'ReleasesError';
  }
}

export { ReleasesError, ReleasesFailure };
