// Stryker disable next-line StringLiteral: no caller branches on the code yet, so no behaviour tells a changed one apart
const MALFORMED_TOKEN = 'malformed-token';

class MalformedTokenError extends Error {
  public readonly code = MALFORMED_TOKEN;
  public readonly tokenName: string;

  public constructor(tokenName: string) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    super(`${MALFORMED_TOKEN}: ${tokenName}`);
    this.tokenName = tokenName;
  }
}

export { MalformedTokenError };
