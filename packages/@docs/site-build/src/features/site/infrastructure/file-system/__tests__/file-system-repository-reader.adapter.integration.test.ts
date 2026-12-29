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
  '## Documentation',
  '### Start',
  '- [Glossary](PROJECT.md#glossary) — the words the rules use',
].join('\n\n');

describeRepositoryReader('the file-system repository reader', () => {
  const repository = enterRepository({
    'DECISIONS.md': '# Decisions\n',
    'README.md': readmeText,
    'docs/guides/write-a-book.md': '# Write a book\n',
    'packages/book-standard/package.json': '{ "version": "1.2.3" }',
  });
  const { root } = repository;
  const brand = parse(
    readFileSync(
      fileURLToPath(import.meta.resolve('@droneey/constitution-brand/brand.yaml')),
      'utf8',
    ),
  );
  const guide = AbsolutePath.create(join(root, 'docs/guides/write-a-book.md'));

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
      answer: 'Package',
      asked: guide,
    },
    layout: buildSiteLayout(repository),
    link: {
      address: '/docs/decisions',
      from: guide,
      url: '../../DECISIONS.md',
    },
    markdown: {
      file: guide,
      text: '# Write a book\n',
    },
    missingFile: AbsolutePath.create(join(root, 'docs/missing.md')),
    release: '1.2.3',
    repositoryReader: createFileSystemRepositoryReader(repository),
    tagline: brand.tagline,
  };
});
