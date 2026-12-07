import type { PageAddress } from '../value-objects';

// Why: the collection and the path name where the page's compiled body lies, since two
// collections hold the README under one path.
export interface Page {
  readonly address: PageAddress;
  readonly collection: string;
  readonly description: string;
  readonly path: string;
  readonly title: string;
}
