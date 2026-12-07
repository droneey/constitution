// Stryker disable next-line StringLiteral: no caller branches on the code yet, so no behaviour tells a changed one apart
const MALFORMED_ACCENT = 'malformed-accent';

/**
 * Thrown by `AccentScale.create`. `paths` names every place in the brand file that holds no scale
 * or no colour, each as its keys joined by dots, such as `color.brand.600`.
 */
class MalformedAccentError extends Error {
  public readonly code = MALFORMED_ACCENT;
  public readonly paths: readonly string[];

  public constructor(paths: readonly string[]) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    super(`${MALFORMED_ACCENT}: ${paths.join(', ')}`);
    this.paths = paths;
  }
}

export { MalformedAccentError };
