interface SiteFile {
  readonly content: Uint8Array;
  readonly path: string;
}

interface SiteArchivePort {
  /**
   * @throws {SiteArchiveError} when the archive is unreadable, too large, or names a path outside
   * itself
   */
  readonly unpack: (archive: Uint8Array) => Promise<readonly SiteFile[]>;
}

export type { SiteArchivePort, SiteFile };
