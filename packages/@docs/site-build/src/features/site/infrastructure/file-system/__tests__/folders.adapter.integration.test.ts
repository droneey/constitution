import { afterEach, describe, expect, it } from 'bun:test';

import { enterRepository } from '../../../__tests__/repository.fixtures';
import { buildSiteLayout } from '../folders.adapter';

const readmeText = [
  '## Documentation',
  '',
  '### Guides',
  '',
  '- [Upgrade](docs/guides/upgrade.md)',
  '',
  '### The book',
  '',
  '- [Core](packages/book-standard/core)',
].join('\n');

const entered = {
  leave: (): void => undefined,
};

afterEach(() => {
  entered.leave();
  entered.leave = (): void => undefined;
});

describe('buildSiteLayout', () => {
  it("should lay the root out by the README's sidebar and title each layer of the book with its icon", () => {
    // Arrange
    const { leave, repository } = enterRepository({
      files: {
        'README.md': readmeText,
      },
    });
    entered.leave = leave;

    // Act
    const layout = buildSiteLayout(repository);

    // Assert
    expect(layout).toStrictEqual({
      documents: {
        'CONTRIBUTING.md': 'contributing',
        'DECISIONS.md': 'decisions',
      },
      folders: [
        {
          data: {
            pages: [
              '---Guides---',
              'index',
              'quick-start',
              './guides/upgrade',
              '---The book---',
              'core',
            ],
            title: 'Constitution',
          },
          path: 'meta.json',
          type: 'meta',
        },
        {
          data: {
            icon: 'ScrollText',
            title: 'Core',
          },
          path: 'core/meta.json',
          type: 'meta',
        },
        {
          data: {
            icon: 'Shapes',
            title: 'Capabilities',
          },
          path: 'capabilities/meta.json',
          type: 'meta',
        },
        {
          data: {
            icon: 'Wrench',
            title: 'Implementations',
          },
          path: 'implementations/meta.json',
          type: 'meta',
        },
        {
          data: {
            icon: 'Code',
            title: 'Languages',
          },
          path: 'languages/meta.json',
          type: 'meta',
        },
        {
          data: {
            icon: 'MonitorSmartphone',
            title: 'Platforms',
          },
          path: 'platforms/meta.json',
          type: 'meta',
        },
      ],
      glossary: 'glossary',
      quickStart: 'quick-start',
    });
  });
});
