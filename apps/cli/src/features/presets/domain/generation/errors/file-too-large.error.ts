// Why: the model's YAML reader holds a text to 1 MiB,
// and a book's largest file holds a few hundred kilobytes;
// every file the CLI reads from the project keeps the same bound.
const MAX_TEXT_BYTES = 1_048_576;

class FileTooLargeError extends Error {
  public readonly path: string;

  public constructor(path: string) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    super(`${path} holds more than ${MAX_TEXT_BYTES} bytes`);
    // Stryker disable next-line StringLiteral: the name only labels the error in a trace
    this.name = 'FileTooLargeError';
    this.path = path;
  }
}

export { FileTooLargeError, MAX_TEXT_BYTES };
