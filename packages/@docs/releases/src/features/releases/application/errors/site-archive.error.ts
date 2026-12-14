enum SiteArchiveFailure {
  EntryOutside = 'entry-outside',
  TooLarge = 'too-large',
  Unreadable = 'unreadable',
}

class SiteArchiveError extends Error {
  public readonly code: SiteArchiveFailure;

  public constructor(code: SiteArchiveFailure, options?: ErrorOptions) {
    super(code, options);
    this.name = new.target.name;
    this.code = code;
  }
}

export { SiteArchiveError, SiteArchiveFailure };
