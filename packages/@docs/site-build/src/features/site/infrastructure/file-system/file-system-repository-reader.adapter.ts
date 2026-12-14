import { existsSync, readFileSync } from 'node:fs';

import type { RepositoryReaderPort } from '../../application/contracts';
import { AbsolutePath } from '../../domain/source/value-objects';
import { readTagline } from './brand.adapter';
import { buildSiteLayout } from './folders.adapter';
import {
  buildSidebar,
  findDocumentIcon,
  findGuideIcon,
  readSectionSummary,
} from './navigation.adapter';
import { readRelease } from './release.adapter';
import { formatAddress, resolveLinkTarget } from './repository.adapter';

interface FileSystemRepositorySettings {
  readonly docsRoute: string;
  readonly root: string;
  readonly url: string;
}

/** @throws {InvalidValueError} when the repository's root is not an absolute path */
const createFileSystemRepositoryReader = ({
  docsRoute,
  root,
  url,
}: FileSystemRepositorySettings): RepositoryReaderPort => {
  const repository = {
    docsRoute,
    root: AbsolutePath.create(root),
    url,
  };

  return {
    findDocumentIcon,
    findGuideIcon: (file) => findGuideIcon(repository, file),
    readEntryDescription: (page) => buildSidebar(repository).descriptions.get(page),
    readLayout: () => buildSiteLayout(repository),
    // Stryker disable next-line StringLiteral: Bun reads text whatever the encoding names
    readMarkdown: (file) => (existsSync(file) ? readFileSync(file, 'utf8') : undefined),
    readRelease: () => readRelease(repository),
    readSectionSummary: (title) => readSectionSummary(repository, title),
    readTagline: () => readTagline(repository),
    resolveLink: (from, url) => {
      const target = resolveLinkTarget(repository, from, url);

      return target === undefined ? undefined : formatAddress(repository, target.path, target.hash);
    },
  };
};

export { createFileSystemRepositoryReader };
