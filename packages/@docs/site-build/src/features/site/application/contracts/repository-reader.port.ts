import type { SiteLayout } from '../../domain/layout/types';
import type { AbsolutePath } from '../../domain/source/value-objects';

interface RepositoryReaderPort {
  readonly findDocumentIcon: (file: AbsolutePath) => string | undefined;
  readonly findGuideIcon: (file: AbsolutePath) => string | undefined;
  /** @throws {SourceError} when the README has no Documentation section */
  readonly readEntryDescription: (page: string) => string | undefined;
  /** @throws {SourceError} when the README has no Documentation section */
  readonly readLayout: () => SiteLayout;
  readonly readMarkdown: (file: AbsolutePath) => string | undefined;
  /** @throws {SourceError} when the standard book's package names no release version */
  readonly readRelease: () => string;
  readonly readSectionSummary: (title: string) => string | undefined;
  /** @throws {SourceError} when the brand holds no tagline */
  readonly readTagline: () => string;
  readonly resolveLink: (from: AbsolutePath, url: string) => string | undefined;
}

export type { RepositoryReaderPort };
