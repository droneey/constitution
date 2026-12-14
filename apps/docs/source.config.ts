import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { siteSource } from '@droneey/docs-site-build/fumadocs';

import { DOCS_ROUTE, REPOSITORY_URL } from '#/shared/constants';

const { config, documents, glossary, guide, overview, quickStart } = siteSource({
  docsRoute: DOCS_ROUTE,
  repositoryRoot: resolve(dirname(fileURLToPath(import.meta.url)), '../..'),
  repositoryUrl: REPOSITORY_URL,
});

export { documents, glossary, guide, overview, quickStart };

export default config;
