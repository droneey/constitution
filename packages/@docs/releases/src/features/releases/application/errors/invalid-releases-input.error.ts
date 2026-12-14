class InvalidReleasesInputError extends Error {
  public readonly problems: readonly string[];

  public constructor(problems: readonly string[]) {
    // Stryker disable next-line StringLiteral: the message only a person reads; the problems are what a caller reads
    super(problems.join(', '));
    this.name = new.target.name;
    this.problems = problems;
  }
}

export { InvalidReleasesInputError };
