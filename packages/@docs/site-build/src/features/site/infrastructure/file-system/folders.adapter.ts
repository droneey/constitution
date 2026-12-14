import type { MetaFile, SidebarFolder, SiteLayout } from '../../domain/layout/types';
import { GLOSSARY, QUICK_START, siteDocuments } from '../../domain/source/constants';
import { LAYER_FOLDERS } from './folders.constants';
import { buildSidebar } from './navigation.adapter';
import type { Repository } from './repository.adapter';

const createMetaFile = (path: string, sidebarFolder: SidebarFolder): MetaFile => ({
  data: sidebarFolder,
  path,
  type: 'meta',
});

/** @throws {SourceError} when the README has no Documentation section */
const buildSiteLayout = (repository: Repository): SiteLayout => ({
  documents: siteDocuments,
  folders: [
    createMetaFile('meta.json', {
      pages: buildSidebar(repository).pages,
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
