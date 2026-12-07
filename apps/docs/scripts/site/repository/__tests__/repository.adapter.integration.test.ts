import { afterEach, beforeEach, describe, expect, it } from 'bun:test';

import { RepositoryPath } from '../../domain/source/value-objects';
import {
  findBookLayer,
  formatAddress,
  resolveLinkTarget,
  resolveRepositoryPath,
} from '../repository.adapter';
import { enterRepository } from './repository.fixtures';

const GITHUB = 'https://github.com/droneey/constitution';

const repository = {
  leave: (): void => undefined,
};

beforeEach(() => {
  repository.leave = enterRepository({
    files: {
      'LICENSE.md': 'Licence.',
    },
    folders: [
      'packages/book-standard/core/_code/presets',
    ],
  }).leave;
});

afterEach(() => {
  repository.leave();
});

describe('formatAddress', () => {
  it.each([
    {
      address: '/docs',
      condition: 'the link leads to the README',
      hash: '',
      path: 'README.md',
    },
    {
      address: '/docs/quick-start',
      condition: 'the link leads to the quick start of the README',
      hash: 'quick-start',
      path: 'README.md',
    },
    {
      address: '/docs/quick-start',
      condition:
        "the link leads to the quick start by GitHub's anchor, which keeps the heading's mark as a hyphen",
      hash: '-quick-start',
      path: 'README.md',
    },
    {
      address: '/docs#documentation',
      condition: 'the link leads to another section of the README',
      hash: 'documentation',
      path: 'README.md',
    },
    {
      address: '/docs#documentation',
      condition: "the link leads to another section of the README by GitHub's anchor",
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
      hash: '',
      path: 'docs/guides/upgrade.md',
    },
    {
      address: '/docs/guides/upgrade#steps',
      condition: 'the link leads to a section of a guide',
      hash: 'steps',
      path: 'docs/guides/upgrade.md',
    },
    {
      address: `${GITHUB}/blob/main/docs/notes.txt`,
      condition: 'the link leads to a file of the guides that is not Markdown',
      hash: '',
      path: 'docs/notes.txt',
    },
    {
      address: `${GITHUB}/blob/main/notes/docs/guide.md`,
      condition: 'the link leads to a guide of another folder',
      hash: '',
      path: 'notes/docs/guide.md',
    },
    {
      address: '/docs/glossary',
      condition: 'the link leads to the glossary of the project',
      hash: 'glossary',
      path: 'PROJECT.md',
    },
    {
      address: `${GITHUB}/blob/main/PROJECT.md#entities`,
      condition: 'the link leads to another section of the project',
      hash: 'entities',
      path: 'PROJECT.md',
    },
    {
      address: `${GITHUB}/blob/main/LICENSE.md#glossary`,
      condition: 'the link leads to a section named glossary in another file',
      hash: 'glossary',
      path: 'LICENSE.md',
    },
    {
      address: '/docs/contributing',
      condition: 'the link leads to a document the site renders',
      hash: '',
      path: 'CONTRIBUTING.md',
    },
    {
      address: '/docs/decisions#adr-0001',
      condition: 'the link leads to a section of a document the site renders',
      hash: 'adr-0001',
      path: 'DECISIONS.md',
    },
    {
      address: '/docs/core',
      condition: "the link leads to core's folder, the page of its chapter",
      hash: '',
      path: 'packages/book-standard/core',
    },
    {
      address: '/docs/platforms',
      condition: "the link leads to a layer's folder, the page of its chapters",
      hash: '',
      path: 'packages/book-standard/platforms',
    },
    {
      address: '/docs/core:code',
      condition: 'the link leads to a slice of core, a page of its own',
      hash: '',
      path: 'packages/book-standard/core/_code',
    },
    {
      address: '/docs/core:code',
      condition: 'the link leads to the rules of a slice of core',
      hash: '',
      path: 'packages/book-standard/core/_code/rules',
    },
    {
      address: '/docs/core:authoring#rule-placed',
      condition: "the link leads to a rule of core, an anchor of its slice's page",
      hash: '',
      path: 'packages/book-standard/core/_authoring/rules/rule-placed.md',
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
      hash: '',
      path: 'packages/book-standard/capabilities/@contracts/@api/_code/rules/contract-published.md',
    },
    {
      address: `${GITHUB}/blob/main/packages/book-standard/core/vocabulary.yaml`,
      condition: 'the link leads to a file of a chapter that no page shows',
      hash: '',
      path: 'packages/book-standard/core/vocabulary.yaml',
    },
    {
      address: `${GITHUB}/tree/main/packages/book-standard/core/_code/presets`,
      condition: 'the link leads to a folder of a slice that is not its rules',
      hash: '',
      path: 'packages/book-standard/core/_code/presets',
    },
    {
      address: `${GITHUB}/blob/main/packages/book-standard/core/_code/rules/notes.txt`,
      condition: "the link leads to a file of a slice's rules that is not Markdown",
      hash: '',
      path: 'packages/book-standard/core/_code/rules/notes.txt',
    },
    {
      address: `${GITHUB}/blob/main/packages/book-standard/core/_code/rules/old.md/a.md`,
      condition: "the link leads below a slice's rules",
      hash: '',
      path: 'packages/book-standard/core/_code/rules/old.md/a.md',
    },
    {
      address: `${GITHUB}/blob/main/packages/book-standard/book.yaml`,
      condition: "the link leads to a file of the book's top",
      hash: '',
      path: 'packages/book-standard/book.yaml',
    },
    {
      address: `${GITHUB}/blob/main/packs/book-standard/core`,
      condition: 'the link leads to a book outside the packages',
      hash: '',
      path: 'packs/book-standard/core',
    },
    {
      address: `${GITHUB}/blob/main/LICENSE.md#terms`,
      condition: 'the link leads to a file the site does not render',
      hash: 'terms',
      path: 'LICENSE.md',
    },
    {
      address: `${GITHUB}/blob/main/MISSING.md`,
      condition: 'the link leads to no file',
      hash: '',
      path: 'MISSING.md',
    },
  ])('should give the address when $condition', ({ address, hash, path }) => {
    // Arrange
    const baseUrl = '/docs';
    const repositoryPath = RepositoryPath.create(path);

    // Act
    const found = formatAddress(baseUrl, repositoryPath, hash);

    // Assert
    expect(found).toBe(address);
  });
});

describe('resolveLinkTarget', () => {
  it.each([
    {
      condition: 'a guide links to a sibling',
      from: 'docs/guides/upgrade.md',
      target: {
        hash: '',
        path: 'docs/guides/write-a-book.md',
      },
      url: 'write-a-book.md',
    },
    {
      condition: 'a guide links to a section of a file above it',
      from: 'docs/guides/upgrade.md',
      target: {
        hash: 'install',
        path: 'docs/reference/plugin.md',
      },
      url: '../reference/plugin.md#install',
    },
    {
      condition: 'a file links to a section of its own',
      from: 'docs/guides/upgrade.md',
      target: {
        hash: 'steps',
        path: 'docs/guides/upgrade.md',
      },
      url: '#steps',
    },
    {
      condition: 'a guide links to a folder',
      from: 'docs/guides/upgrade.md',
      target: {
        hash: '',
        path: 'docs/guides',
      },
      url: './',
    },
    {
      condition: 'a folder holds a colon in its name',
      from: 'README.md',
      target: {
        hash: '',
        path: 'docs/a:b.md',
      },
      url: 'docs/a:b.md',
    },
  ])('should read the path when $condition', ({ from, target, url }) => {
    // Arrange
    const fromFilePath = resolveRepositoryPath(RepositoryPath.create(from));
    const expected = {
      hash: target.hash,
      path: RepositoryPath.create(target.path),
    };

    // Act
    const found = resolveLinkTarget(fromFilePath, url);

    // Assert
    expect(found).toStrictEqual(expected);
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
    const fromFilePath = resolveRepositoryPath(RepositoryPath.create('README.md'));

    // Act
    const found = resolveLinkTarget(fromFilePath, url);

    // Assert
    expect(found).toBeUndefined();
  });
});

describe('findBookLayer', () => {
  it.each([
    {
      folder: 'core',
      path: 'packages/book-standard/core',
    },
    {
      folder: 'capabilities',
      path: 'packages/book-standard/capabilities',
    },
    {
      folder: 'implementations',
      path: 'packages/book-standard/implementations',
    },
    {
      folder: 'languages',
      path: 'packages/book-standard/languages',
    },
    {
      folder: undefined,
      path: 'packages/book-standard/capabilities/@ai',
    },
    {
      folder: undefined,
      path: 'packages/book-standard/book.yaml',
    },
  ])('should give $folder as the sidebar folder of $path', ({ folder, path }) => {
    // Arrange
    const repositoryPath = RepositoryPath.create(path);

    // Act
    const layer = findBookLayer(repositoryPath);

    // Assert
    expect(layer).toBe(folder);
  });
});
