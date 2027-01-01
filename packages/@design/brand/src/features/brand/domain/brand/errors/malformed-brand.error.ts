const MALFORMED_BRAND = 'malformed-brand';

class MalformedBrandError extends Error {
  public readonly code = MALFORMED_BRAND;
  public readonly paths: readonly string[];

  public constructor(paths: readonly string[]) {
    // Stryker disable next-line StringLiteral: the message only a person reads; the paths are what a caller reads
    super(paths.join(', '));
    this.name = new.target.name;
    this.paths = paths;
  }
}

export { MalformedBrandError };
