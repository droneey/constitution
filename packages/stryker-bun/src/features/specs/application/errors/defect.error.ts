// Why: a failure of a dependency the program does not recognise crosses a port as the program's own
// defect, never as the dependency's type.
class DefectError extends Error {
  public constructor(message: string, options: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
  }
}

export { DefectError };
