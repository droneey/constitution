import { afterAll, describe, expect, it } from 'bun:test';

import { enterRepository, REPOSITORY_URL } from '../../../__tests__/repository.fixtures';
import { RepositoryPath } from '../../../domain/source/value-objects';
import { formatAddress, resolveLinkTarget, resolveRepositoryPath } from '../repository.adapter';

const repository = enterRepository(
  {
    'LICENSE.md': 'Licence.',
    'packages/book-standard/core/_code/presets/biome.yaml': '',
  },
  afterAll,
);

describe('formatAddress', () => {
  it.each([
    {
      address: '/docs',
      condition: 'the link leads to the README',
      path: 'README.md',
    },
    {
      address: '/docs#documentation',
      condition:
        "the link leads to a section of the README by GitHub's anchor, which keeps the heading's mark as a hyphen",
      hash: '-documentation',
      path: 'README.md',
    },
    {
      address: '/docs#a-b',
      condition: 'the anchor of a section of the README holds a hyphen of its own',
      hash: 'a-b',
      path: 'README.md',
    },
    {
      address: '/docs/guides/upgrade',
      condition: 'the link leads to a guide',
      path: 'docs/guides/upgrade.md',
    },
    {
      address: '/docs/guides/upgrade#steps',
      condition: 'the link leads to a section of a guide',
      hash: 'steps',
      path: 'docs/guides/upgrade.md',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/docs/notes.txt`,
      condition: 'the link leads to a file of the guides that is not Markdown',
      path: 'docs/notes.txt',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/notes/docs/guide.md`,
      condition: 'the link leads to a guide of another folder',
      path: 'notes/docs/guide.md',
    },
    {
      address: '/docs/glossary',
      condition: 'the link leads to the glossary of the project',
      hash: 'glossary',
      path: 'PROJECT.md',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/PROJECT.md#entities`,
      condition: 'the link leads to another section of the project',
      hash: 'entities',
      path: 'PROJECT.md',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/LICENSE.md#glossary`,
      condition: 'the link leads to a section named glossary in another file',
      hash: 'glossary',
      path: 'LICENSE.md',
    },
    {
      address: '/docs/decisions#adr-0001',
      condition: 'the link leads to a section of a document the site renders',
      hash: 'adr-0001',
      path: 'DECISIONS.md',
    },
    {
      address: '/docs/platforms',
      condition: "the link leads to a layer's folder, the page of its chapters",
      path: 'packages/book-standard/platforms',
    },
    {
      address: '/docs/core:code',
      condition: 'the link leads to a slice of core, a page of its own',
      path: 'packages/book-standard/core/_code',
    },
    {
      address: '/docs/core:code',
      condition: 'the link leads to the rules of a slice of core',
      path: 'packages/book-standard/core/_code/rules',
    },
    {
      address: '/docs/capabilities/contracts#section',
      condition: "the link leads to a section of a chapter's page",
      hash: 'section',
      path: 'packages/book-standard/capabilities/@contracts',
    },
    {
      address: '/docs/capabilities/contracts/api:code#contract-published',
      condition:
        "the link leads to a rule of a chapter inside another, an anchor of its slice's page",
      path: 'packages/book-standard/capabilities/@contracts/@api/_code/rules/contract-published.md',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/packages/book-standard/core/vocabulary.yaml`,
      condition: 'the link leads to a vocabulary and names no term',
      path: 'packages/book-standard/core/vocabulary.yaml',
    },
    {
      address: '/docs/core#code',
      condition: "the link leads to a term of a chapter's vocabulary, an anchor of its page",
      hash: 'code',
      path: 'packages/book-standard/core/vocabulary.yaml',
    },
    {
      address: '/docs/capabilities/contracts/api:code#contract',
      condition:
        "the link leads to a term of a slice of a chapter inside another, an anchor of the slice's page",
      hash: 'contract',
      path: 'packages/book-standard/capabilities/@contracts/@api/_code/vocabulary.yaml',
    },
    {
      address: '/docs/core:authoring#slice',
      condition: 'the link leads to a term of a slice of core',
      hash: 'slice',
      path: 'packages/book-standard/core/_authoring/vocabulary.yaml',
    },
    {
      address: '/docs/languages/python#module',
      condition: 'the link leads to a term of a chapter with no chapter above it',
      hash: 'module',
      path: 'packages/book-standard/languages/@python/vocabulary.yaml',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/packages/book-standard/core/_code/rules/vocabulary.yaml#function`,
      condition: 'the link names a term in a folder that holds no vocabulary',
      hash: 'function',
      path: 'packages/book-standard/core/_code/rules/vocabulary.yaml',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/packages/book-acme/core/vocabulary.yaml#code`,
      condition: 'the link leads to a term of a book the site does not render',
      hash: 'code',
      path: 'packages/book-acme/core/vocabulary.yaml',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/packages/book-standard/core/markers.yaml#code`,
      condition: 'the link leads to a record that is not a term',
      hash: 'code',
      path: 'packages/book-standard/core/markers.yaml',
    },
    {
      address: `${REPOSITORY_URL}/tree/main/packages/book-standard/core/_code/presets`,
      condition: 'the link leads to a folder of a slice that is not its rules',
      path: 'packages/book-standard/core/_code/presets',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/packages/book-standard/core/_code/rules/notes.txt`,
      condition: "the link leads to a file of a slice's rules that is not Markdown",
      path: 'packages/book-standard/core/_code/rules/notes.txt',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/packages/book-standard/core/_code/rules/old.md/a.md`,
      condition: "the link leads below a slice's rules",
      path: 'packages/book-standard/core/_code/rules/old.md/a.md',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/packages/book-standard/book.yaml`,
      condition: "the link leads to a file of the book's top",
      path: 'packages/book-standard/book.yaml',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/packs/book-standard/core`,
      condition: 'the link leads to a book outside the packages',
      path: 'packs/book-standard/core',
    },
    {
      address: `${REPOSITORY_URL}/blob/main/MISSING.md`,
      condition: 'the link leads to no file',
      path: 'MISSING.md',
    },
  ])('should give the address when $condition', ({ address, hash = '', path }) => {
    // Arrange
    const repositoryPath = RepositoryPath.create(path);

    // Act
    const found = formatAddress(repository, repositoryPath, hash);

    // Assert
    expect(found).toBe(address);
  });
});

describe('resolveLinkTarget', () => {
  it.each([
    {
      condition: 'a guide links to a sibling',
      hash: '',
      path: 'docs/guides/write-a-book.md',
      url: 'write-a-book.md',
    },
    {
      condition: 'a guide links to a section of a file above it',
      hash: 'install',
      path: 'docs/reference/plugin.md',
      url: '../reference/plugin.md#install',
    },
    {
      condition: 'a file links to a section of its own',
      hash: 'steps',
      path: 'docs/guides/upgrade.md',
      url: '#steps',
    },
    {
      condition: 'the anchor holds a hash of its own',
      hash: 'slice#typo',
      path: 'docs/reference/vocabulary.yaml',
      url: '../reference/vocabulary.yaml#slice#typo',
    },
    {
      condition: 'a guide links to a folder',
      hash: '',
      path: 'docs/guides',
      url: './',
    },
    {
      condition: 'a folder holds a colon in its name',
      hash: '',
      path: 'docs/a:b.md',
      url: '../a:b.md',
    },
  ])('should read the path when $condition', ({ hash, path, url }) => {
    // Arrange
    const fromFilePath = resolveRepositoryPath(
      repository,
      RepositoryPath.create('docs/guides/upgrade.md'),
    );

    // Act
    const found = resolveLinkTarget(repository, fromFilePath, url);

    // Assert
    expect(found).toStrictEqual({
      hash,
      path: RepositoryPath.create(path),
    });
  });

  it.each([
    {
      condition: 'the link has a scheme',
      url: 'https://example.com/docs',
    },
    {
      condition: 'the link has a scheme in capitals',
      url: 'MAILTO:someone@example.com',
    },
    {
      condition: 'the link is absolute',
      url: '/docs/core',
    },
    {
      condition: 'the link leaves the repository',
      url: '../outside.md',
    },
  ])('should read no path when $condition', ({ url }) => {
    // Arrange
    const fromFilePath = resolveRepositoryPath(repository, RepositoryPath.create('README.md'));

    // Act
    const found = resolveLinkTarget(repository, fromFilePath, url);

    // Assert
    expect(found).toBeUndefined();
  });
});
