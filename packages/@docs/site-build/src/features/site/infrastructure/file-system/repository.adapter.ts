import { statSync } from 'node:fs';
import { relative, resolve } from 'node:path';

import { parseBookTarget, stripMarkdownExtension } from '../../domain/page/utils';
import { MARKDOWN_EXTENSION } from '../../domain/shared/constants';
import {
  bookFolderPath,
  docsFolderPath,
  GLOSSARY,
  projectFilePath,
  QUICK_START,
  readmeFilePath,
  siteDocuments,
  siteLayers,
} from '../../domain/source/constants';
import { AbsolutePath, RepositoryPath } from '../../domain/source/value-objects';

interface Repository {
  readonly docsRoute: string;
  readonly root: AbsolutePath;
  readonly url: string;
}

const resolveRepositoryPath = (
  repository: Repository,
  repositoryPath: RepositoryPath,
): AbsolutePath => AbsolutePath.create(resolve(repository.root, repositoryPath));

const findBookLayer = (repositoryPath: RepositoryPath): string | undefined => {
  const layer = RepositoryPath.findPathBelow(bookFolderPath, repositoryPath);

  return siteLayers.find((siteLayer) => siteLayer === layer);
};

interface LinkTarget {
  hash: string;
  path: RepositoryPath;
}

const formatGithubAddress = (repository: Repository, repositoryPath: RepositoryPath): string => {
  const view = statSync(resolveRepositoryPath(repository, repositoryPath), {
    throwIfNoEntry: false,
  })?.isDirectory()
    ? 'tree'
    : 'blob';

  return `${repository.url}/${view}/main/${repositoryPath}`;
};

const formatAddress = (
  repository: Repository,
  repositoryPath: RepositoryPath,
  hash: string,
): string => {
  const baseUrl = repository.docsRoute;
  const anchor = hash === '' ? '' : `#${hash}`;

  if (repositoryPath === readmeFilePath) {
    // Why: a heading of the README opens with the brand's mark, which GitHub's anchor keeps as a
    // hyphen.
    const section = hash.replace(/^-/, '');

    if (section === QUICK_START) {
      return `${baseUrl}/${QUICK_START}`;
    }

    return section === '' ? baseUrl : `${baseUrl}#${section}`;
  }

  const guidePath = RepositoryPath.findPathBelow(docsFolderPath, repositoryPath);

  if (guidePath?.endsWith(MARKDOWN_EXTENSION)) {
    return `${baseUrl}/${stripMarkdownExtension(guidePath)}${anchor}`;
  }

  if (repositoryPath === projectFilePath && hash === GLOSSARY) {
    return `${baseUrl}/${GLOSSARY}`;
  }

  if (Object.hasOwn(siteDocuments, repositoryPath)) {
    return `${baseUrl}/${siteDocuments[repositoryPath]}${anchor}`;
  }

  const bookPath = RepositoryPath.findPathBelow(bookFolderPath, repositoryPath);
  const bookTarget = bookPath === undefined ? undefined : parseBookTarget(bookPath, hash);

  if (bookTarget !== undefined) {
    return `${baseUrl}/${bookTarget.page}${bookTarget.hash === '' ? '' : `#${bookTarget.hash}`}`;
  }

  return formatGithubAddress(repository, repositoryPath) + anchor;
};

const resolveLinkTarget = (
  repository: Repository,
  fromFilePath: AbsolutePath,
  url: string,
): LinkTarget | undefined => {
  if (/^[a-z]+:/i.test(url) || url.startsWith('/')) {
    return;
  }

  const [
    // Stryker disable next-line StringLiteral: a split holds at least one part, so the linked path's default is never read
    linkedPath = '',
    hash = '',
  ] = url.split('#');
  const path = relative(
    repository.root,
    linkedPath === '' ? fromFilePath : resolve(fromFilePath, '..', linkedPath),
  );

  return RepositoryPath.checkIsRepositoryPath(path)
    ? {
        hash,
        path,
      }
    : undefined;
};

export type { Repository };
export { findBookLayer, formatAddress, resolveLinkTarget, resolveRepositoryPath };
