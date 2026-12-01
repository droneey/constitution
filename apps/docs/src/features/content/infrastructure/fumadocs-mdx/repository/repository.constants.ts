import type { Layer } from '@droneey/constitution-model';

import { RepositoryPath } from '../../../domain/source/value-objects';

const bookFolderPath = RepositoryPath.create('packages/book-standard');

const bookManifestPath = RepositoryPath.create('packages/book-standard/package.json');

const docsFolderPath = RepositoryPath.create('docs');

const readmeFilePath = RepositoryPath.create('README.md');

const projectFilePath = RepositoryPath.create('PROJECT.md');

const QUICK_START = 'quick-start';

const GLOSSARY = 'glossary';

const siteDocuments: Readonly<Record<string, string>> = {
  'CONTRIBUTING.md': 'contributing',
  'DECISIONS.md': 'decisions',
};

// Why: the book's layers are its pages' top folders; written out, so the site's server holds none of the model.
const siteLayers: readonly string[] = [
  'core',
  'capabilities',
  'platforms',
  'languages',
  'implementations',
] satisfies readonly `${Layer}`[];

export {
  bookFolderPath,
  bookManifestPath,
  docsFolderPath,
  GLOSSARY,
  projectFilePath,
  QUICK_START,
  readmeFilePath,
  siteDocuments,
  siteLayers,
};
