import { afterEach, describe, expect, it } from 'bun:test';

import { captureFailure, enterRepository } from '../../../__tests__/repository.fixtures';
import { SourceFailure } from '../../../domain/source/errors';
import { AbsolutePath, RepositoryPath } from '../../../domain/source/value-objects';
import {
  buildSidebar,
  findDocumentIcon,
  findGuideIcon,
  readSectionSummary,
} from '../navigation.adapter';
import { resolveRepositoryPath } from '../repository.adapter';

const MARK = '<img src=".brand/diamond.svg" width="18" height="18" alt="">';

const readmeText = [
  '<p align="center"><img src=".brand/banner-light.svg" alt="Constitution"></p>',
  '',
  'The Constitution is one set of rules.',
  '',
  `## ${MARK} Quick start`,
  '',
  '> Install, pin, **ratify**.',
  '>',
  '> Then start.',
  '',
  '- [Not an entry](docs/quick.md)',
  '',
  `## ${MARK} Documentation`,
  '',
  '- [Before any group](docs/before.md)',
  '',
  '### Start',
  '',
  '- [How it works](docs/how-it-works.md) — the layers and the axes',
  '- [Core](packages/book-standard/core)',
  '- [Glossary](PROJECT.md#glossary) — the words the rules use',
  '',
  '### Reference',
  '',
  "- [Presets](packages/book-standard/core/_code/presets) — core's settings, on GitHub",
  '- [Placement](packages/book-standard/core/_authoring/rules/rule-placed-in-the-slice-of-what-it-governs.md) — where a rule goes',
  '- [Code](packages/book-standard/core/_code)',
  '- [Capabilities](packages/book-standard/capabilities) — every chapter of the layer',
  '- [AI](packages/book-standard/capabilities/@ai) — a chapter of a layer',
  '- [Site](https://example.com/site) — not a file of the repository',
  '- An entry without a link',
  '- **[Strong](docs/strong.md)** — a link inside emphasis',
  '-',
  '',
  `## ${MARK} Licence`,
  '',
  '- [Licence](LICENSE.md)',
].join('\n');

const entered = {
  leave: (): void => undefined,
};

afterEach(() => {
  entered.leave();
  entered.leave = (): void => undefined;
});

describe('buildSidebar', () => {
  it('should list the pages of the Documentation section in their groups', () => {
    // Arrange
    const { leave, repository } = enterRepository({
      files: {
        'README.md': readmeText,
      },
    });
    entered.leave = leave;

    // Act
    const { pages } = buildSidebar(repository);

    // Assert
    expect(pages).toStrictEqual([
      '---Start---',
      'index',
      'quick-start',
      './how-it-works',
      'core',
      './glossary',
      '---Reference---',
      '[Presets](https://github.com/droneey/constitution/blob/main/packages/book-standard/core/_code/presets)',
      '[MapPin][Placement](/docs/core:authoring#rule-placed-in-the-slice-of-what-it-governs)',
      '[Code](/docs/core:code)',
      'capabilities',
      '[AI](/docs/capabilities/ai)',
    ]);
  });

  it('should describe each entry by its note when the README gives one', () => {
    // Arrange
    const { leave, repository } = enterRepository({
      files: {
        'README.md': readmeText,
      },
    });
    entered.leave = leave;

    // Act
    const { descriptions } = buildSidebar(repository);

    // Assert
    expect([
      ...descriptions,
    ]).toStrictEqual([
      [
        'how-it-works',
        'The layers and the axes.',
      ],
      [
        'core',
        '',
      ],
      [
        'glossary',
        'The words the rules use.',
      ],
      [
        'https://github.com/droneey/constitution/blob/main/packages/book-standard/core/_code/presets',
        "Core's settings, on GitHub.",
      ],
      [
        '/core:authoring#rule-placed-in-the-slice-of-what-it-governs',
        'Where a rule goes.',
      ],
      [
        '/core:code',
        '',
      ],
      [
        'capabilities',
        'Every chapter of the layer.',
      ],
      [
        'capabilities/ai',
        'A chapter of a layer.',
      ],
    ]);
  });

  it('should list the last group when the Documentation section ends the README', () => {
    // Arrange
    const { leave, repository } = enterRepository({
      files: {
        'README.md': '## Documentation\n\n### Guides\n\n- [Upgrade](docs/guides/upgrade.md)',
      },
    });
    entered.leave = leave;

    // Act
    const { pages } = buildSidebar({
      ...repository,
      docsRoute: '/site',
    });

    // Assert
    expect(pages).toStrictEqual([
      '---Guides---',
      'index',
      'quick-start',
      './guides/upgrade',
    ]);
  });

  it('should fail when the README has no Documentation section', () => {
    // Arrange
    const { leave, repository } = enterRepository({
      files: {
        'README.md': '# The Constitution\n\n### Documentation\n\n- [Upgrade](docs/upgrade.md)',
      },
    });
    entered.leave = leave;

    // Act
    const failure = captureFailure(() => buildSidebar(repository));

    // Assert
    expect(failure).toStrictEqual({
      cause: undefined,
      code: SourceFailure.ReadmeSectionMissing,
      details: {
        path: 'README.md',
        section: 'Documentation',
      },
    });
  });
});

describe('readSectionSummary', () => {
  it('should read the first paragraph of the quote under the heading as plain text', () => {
    // Arrange
    const { leave, repository } = enterRepository({
      files: {
        'README.md': readmeText,
      },
    });
    entered.leave = leave;

    // Act
    const summary = readSectionSummary(repository, 'Quick start');

    // Assert
    expect(summary).toBe('Install, pin, ratify.');
  });

  it.each([
    {
      condition: 'the README has no such section and opens with a quote',
      readme: '> A quote first.\n\n## Licence\n\nFree.',
    },
    {
      condition: 'no quote follows the heading',
      readme: '## Quick start\n\nInstall it.\n\n> Later.',
    },
    {
      condition: 'the quote is empty',
      readme: '## Quick start\n\n>\n\nInstall it.',
    },
    {
      condition: 'the quote opens with a heading',
      readme: '## Quick start\n\n> ## Install\n>\n> Then.',
    },
  ])('should read no summary when $condition', ({ readme }) => {
    // Arrange
    const { leave, repository } = enterRepository({
      files: {
        'README.md': readme,
      },
    });
    entered.leave = leave;

    // Act
    const summary = readSectionSummary(repository, 'Quick start');

    // Assert
    expect(summary).toBeUndefined();
  });
});

describe('findGuideIcon', () => {
  it.each([
    {
      condition: 'the guide has an icon',
      icon: 'CircleArrowUp',
      path: 'docs/guides/upgrade.md',
    },
    {
      condition: 'the guide has none',
      icon: undefined,
      path: 'docs/guides/notes.md',
    },
  ])('should give the icon when $condition', ({ icon, path }) => {
    // Arrange
    const { leave, repository } = enterRepository({});
    entered.leave = leave;

    const filePath = resolveRepositoryPath(repository, RepositoryPath.create(path));

    // Act
    const found = findGuideIcon(repository, filePath);

    // Assert
    expect(found).toBe(icon);
  });
});

describe('findDocumentIcon', () => {
  it.each([
    {
      condition: 'the document has an icon',
      icon: 'Scale',
      path: '/repository/DECISIONS.md',
    },
    {
      condition: 'the document has none',
      icon: undefined,
      path: '/repository/CONTRIBUTING.md',
    },
    {
      condition: 'the site does not render the document',
      icon: undefined,
      path: '/repository/README.md',
    },
  ])('should give the icon when $condition', ({ icon, path }) => {
    // Arrange
    const filePath = AbsolutePath.create(path);

    // Act
    const found = findDocumentIcon(filePath);

    // Assert
    expect(found).toBe(icon);
  });
});
