enum ReleaseSourceFailure {
  DigestMismatch = 'digest-mismatch',
  Forbidden = 'forbidden',
  Malformed = 'malformed',
  Redirected = 'redirected',
  Refused = 'refused',
  TimedOut = 'timed-out',
  TooLarge = 'too-large',
  Unauthenticated = 'unauthenticated',
  Unreachable = 'unreachable',
}

class ReleaseSourceError extends Error {
  public readonly code: ReleaseSourceFailure;

  public constructor(code: ReleaseSourceFailure, options?: ErrorOptions) {
    super(code, options);
    this.name = new.target.name;
    this.code = code;
  }
}

export { ReleaseSourceError, ReleaseSourceFailure };
