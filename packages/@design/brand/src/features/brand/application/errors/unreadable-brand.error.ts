const UNREADABLE_BRAND = 'unreadable-brand';

class UnreadableBrandError extends Error {
  public readonly code = UNREADABLE_BRAND;
  public readonly path: string;

  public constructor(path: string, options?: ErrorOptions) {
    super(path, options);
    this.name = new.target.name;
    this.path = path;
  }
}

export { UnreadableBrandError };
