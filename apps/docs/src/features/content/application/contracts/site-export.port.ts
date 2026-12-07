import type { Page } from '../../domain/page/entities';
import type { PageAddress } from '../../domain/page/value-objects';

// Why: what the server alone exports, from the pages it reads at build time.
export interface SiteExportPort {
  readonly findMarkdown: (address: PageAddress, signal: AbortSignal) => Promise<string | undefined>;
  readonly listPages: (signal: AbortSignal) => Promise<readonly Page[]>;
  readonly readLlmsIndex: (signal: AbortSignal) => Promise<string>;
  readonly readLlmsText: (signal: AbortSignal) => Promise<string>;
  // Why: the search engine's own index, which crosses as the JSON text it exports.
  readonly readSearchIndex: (signal: AbortSignal) => Promise<string>;
}
