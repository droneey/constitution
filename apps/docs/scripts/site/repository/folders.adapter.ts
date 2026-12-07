import type { MetaFile, SidebarFolder, SiteLayout } from '#/shared/types';

import { LAYER_FOLDERS } from './folders.constants';
import { buildSidebar } from './navigation.adapter';
import { GLOSSARY, QUICK_START, siteDocuments } from './repository.constants';

const createMetaFile = (path: string, sidebarFolder: SidebarFolder): MetaFile => ({
  data: sidebarFolder,
  path,
  type: 'meta',
});

/** @throws {SourceError} when the README has no Documentation section */
const buildSiteLayout = (baseUrl: string): SiteLayout => ({
  documents: siteDocuments,
  folders: [
    createMetaFile('meta.json', {
      pages: buildSidebar(baseUrl).pages,
      title: 'Constitution',
    }),
    ...Object.entries(LAYER_FOLDERS).map(([layer, heading]) =>
      createMetaFile(`${layer}/meta.json`, heading),
    ),
  ],
  glossary: GLOSSARY,
  quickStart: QUICK_START,
});

export { buildSiteLayout };
