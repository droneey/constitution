interface SidebarFolder {
  icon?: string;
  pages?: string[];
  title?: string;
}

interface MetaFile {
  data: SidebarFolder;
  path: string;
  type: 'meta';
}

/** the sidebar's layout, built from the repository's README */
interface SiteLayout {
  readonly documents: Readonly<Record<string, string>>;
  readonly folders: readonly MetaFile[];
  readonly glossary: string;
  readonly quickStart: string;
}

export type { MetaFile, SidebarFolder, SiteLayout };
