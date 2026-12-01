// Stryker disable next-line StringLiteral: no caller branches on the code yet, so no behaviour tells a changed one apart
const DEFAULT_MODE_UNKNOWN = 'default-mode-unknown';

class UnknownDefaultModeError extends Error {
  public readonly code = DEFAULT_MODE_UNKNOWN;
  public readonly modeName: string;

  public constructor(modeName: string) {
    super(
      // Stryker disable next-line StringLiteral: the message only a person reads
      `the theme modifier of the tokens names the default ${modeName}, which is none of its contexts`,
    );
    this.modeName = modeName;
  }
}

export { UnknownDefaultModeError };
