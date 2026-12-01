import type { MetaFile, SidebarFolder, SiteLayout } from '#/shared/types';

import { LAYER_FOLDERS } from './folders.constants';
import { sidebarOf } from './navigation.adapter';
import { GLOSSARY, QUICK_START, siteDocuments } from './repository.constants';

const metaFile = (path: string, sidebarFolder: SidebarFolder): MetaFile => ({
  data: sidebarFolder,
  path,
  type: 'meta',
});

/** @throws {SourceError} when the README has no Documentation section */
const siteLayoutOf = (baseUrl: string): SiteLayout => ({
  documents: siteDocuments,
  folders: [
    metaFile('meta.json', {
      pages: sidebarOf(baseUrl).pages,
      title: 'Constitution',
    }),
    ...Object.entries(LAYER_FOLDERS).map(([layer, heading]) =>
      metaFile(`${layer}/meta.json`, heading),
    ),
  ],
  glossary: GLOSSARY,
  quickStart: QUICK_START,
});

export { siteLayoutOf };
