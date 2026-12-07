import { ProgramError } from '#/kernel/errors';

enum VersionFailure {
  NotSemantic = 'version-not-semantic',
}

class VersionError extends ProgramError<VersionFailure, object> {
  public constructor() {
    super({
      code: VersionFailure.NotSemantic,
      details: {},
    });
    // Stryker disable next-line StringLiteral: the name only labels the error in a trace
    this.name = 'VersionError';
  }
}

export { VersionError, VersionFailure };
