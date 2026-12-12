import type { Page } from '../../domain/page/entities';
import type { PageAddress } from '../../domain/page/value-objects';

enum NavigationEntryKind {
  Folder = 'folder',
  Link = 'link',
  Page = 'page',
  Separator = 'separator',
}

interface NavigationPage {
  readonly icon?: string | undefined;
  readonly kind: NavigationEntryKind.Page;
  readonly title: string;
  readonly url: string;
}

interface NavigationLink {
  readonly icon?: string | undefined;
  readonly kind: NavigationEntryKind.Link;
  readonly title: string;
  readonly url: string;
}

interface NavigationFolder {
  readonly entries: readonly NavigationEntry[];
  readonly icon?: string | undefined;
  readonly index?: NavigationPage | undefined;
  readonly kind: NavigationEntryKind.Folder;
  readonly title: string;
}

interface NavigationSeparator {
  readonly kind: NavigationEntryKind.Separator;
  readonly title: string;
}

type NavigationEntry = NavigationFolder | NavigationLink | NavigationPage | NavigationSeparator;

interface Navigation {
  readonly entries: readonly NavigationEntry[];
  readonly title: string;
}

interface PageReaderPort {
  /**
   * @throws {ExportError} when the site serves no list of its pages in time, or none it can read
   */
  readonly find: (address: PageAddress, signal: AbortSignal) => Promise<Page | undefined>;
  /** @throws {ExportError} when the site serves no navigation in time, or none it can read */
  readonly readNavigation: (signal: AbortSignal) => Promise<Navigation>;
}

export type {
  Navigation,
  NavigationEntry,
  NavigationFolder,
  NavigationLink,
  NavigationPage,
  NavigationSeparator,
  PageReaderPort,
};
export { NavigationEntryKind };
