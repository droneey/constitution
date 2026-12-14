import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parse } from 'yaml';

import { enterRepository } from '../../../__tests__/repository.fixtures';
import { describeRepositoryReader } from '../../../application/contracts/__tests__/repository-reader.suite';
import { AbsolutePath } from '../../../domain/source/value-objects';
import { createFileSystemRepositoryReader } from '../file-system-repository-reader.adapter';
import { buildSiteLayout } from '../folders.adapter';

const readmeText = [
  '# Constitution',
  '',
  '## Quick start',
  '',
  '> Install, pin, ratify.',
  '',
  '## Documentation',
  '',
  '### Start',
  '',
  '- [Glossary](PROJECT.md#glossary) — the words the rules use',
].join('\n');

describeRepositoryReader('the file-system repository reader', () => {
  const { leave, repository, root } = enterRepository({
    files: {
      'DECISIONS.md': '# Decisions\n',
      'README.md': readmeText,
      'docs/guides/upgrade.md': '# Upgrade\n',
      'packages/book-standard/package.json': '{ "version": "1.2.3" }',
    },
  });
  const brand = parse(
    readFileSync(
      fileURLToPath(import.meta.resolve('@droneey/constitution-brand/brand.yaml')),
      'utf8',
    ),
  );
  const guide = AbsolutePath.create(join(root, 'docs/guides/upgrade.md'));

  return {
    description: {
      answer: 'The words the rules use.',
      asked: 'glossary',
    },
    documentIcon: {
      answer: 'Scale',
      asked: AbsolutePath.create(join(root, 'DECISIONS.md')),
    },
    guideIcon: {
      answer: 'CircleArrowUp',
      asked: guide,
    },
    layout: buildSiteLayout(repository),
    leave,
    link: {
      address: '/docs/decisions',
      from: guide,
      url: '../../DECISIONS.md',
    },
    markdown: {
      file: guide,
      text: '# Upgrade\n',
    },
    missingFile: AbsolutePath.create(join(root, 'docs/missing.md')),
    release: '1.2.3',
    repositoryReader: createFileSystemRepositoryReader({
      docsRoute: repository.docsRoute,
      root,
      url: repository.url,
    }),
    summary: {
      answer: 'Install, pin, ratify.',
      asked: 'Quick start',
    },
    tagline: brand.tagline,
  };
});
