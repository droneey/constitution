const MALFORMED_ACCENT = 'malformed-accent';

/**
 * Thrown by `AccentScale.create` when the value passed to it holds no well-formed accent scale.
 * `paths` names each token at fault by its dotted path, such as `color.brand.500`, or `color.brand`
 * alone when it holds no step.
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
