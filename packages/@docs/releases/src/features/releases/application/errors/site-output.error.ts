enum SiteOutputFailure {
  DocumentTooLarge = 'document-too-large',
  EntryClash = 'entry-clash',
  ManifestUnreadable = 'manifest-unreadable',
  OutputExists = 'output-exists',
  ScriptOutside = 'script-outside',
}

interface SiteOutputProblem {
  readonly code: SiteOutputFailure;
  readonly path: string;
}

class SiteOutputError extends Error {
  public readonly code: SiteOutputFailure;
  public readonly path: string;

  public constructor({ code, path }: SiteOutputProblem, options?: ErrorOptions) {
    super(code, options);
    this.name = new.target.name;
    this.code = code;
    this.path = path;
  }
}

export { SiteOutputError, SiteOutputFailure };
