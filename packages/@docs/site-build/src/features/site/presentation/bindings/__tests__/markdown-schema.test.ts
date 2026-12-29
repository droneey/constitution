import { describe, expect, it } from 'bun:test';

import type { ReadPageMarkdownUseCase } from '../../../application/use-cases/queries';
import { createMarkdownSchema } from '../markdown-schema';

const ROOT = '/repository';

const markdowns = new Map(
  Object.entries({
    [`${ROOT}/bare.md`]: 'Only a body.\n',
    [`${ROOT}/fenced.md`]: '```md\n# In code\n\n> In code.\n```\n\n# Names\n\n> Governs names.\n',
    [`${ROOT}/names.md`]:
      '# Names\n\n> Governs **names**\n> and `code`.\n>\n> And more.\n\nBody.\n',
  }),
);

const readPageMarkdown: ReadPageMarkdownUseCase = (file) => markdowns.get(file);

const readPage = (
  path: string,
  given: Readonly<Record<string, string>> = {},
): Readonly<Record<string, unknown>> =>
  createMarkdownSchema(readPageMarkdown, (file) =>
    file === `${ROOT}/names.md` ? 'Tag' : undefined,
  )({
    path,
  }).parse(given);

describe('createMarkdownSchema', () => {
  it('should default the title, summary and icon from the file when the page gives none', () => {
    // Act
    const page = readPage(`${ROOT}/names.md`);

    // Assert
    expect(page).toStrictEqual({
      description: 'Governs names and code.',
      icon: 'Tag',
      title: 'Names',
    });
  });

  it('should read the title and the summary outside a fence when a fence holds lines like them', () => {
    // Act
    const page = readPage(`${ROOT}/fenced.md`);

    // Assert
    expect(page).toStrictEqual({
      description: 'Governs names.',
      title: 'Names',
    });
  });

  it.each([
    {
      condition: 'the file has no heading and no quote',
      path: `${ROOT}/bare.md`,
    },
    {
      condition: 'the repository holds no such file',
      path: `${ROOT}/missing.md`,
    },
  ])('should default the title to the path when $condition', ({ path }) => {
    // Act
    const page = readPage(path);

    // Assert
    expect(page).toStrictEqual({
      description: '',
      title: path,
    });
  });

  it('should keep what the page gives when it gives its own', () => {
    // Arrange
    const given = {
      description: 'Given.',
      icon: 'Other',
      title: 'Given',
    };

    // Act
    const page = readPage(`${ROOT}/names.md`, given);

    // Assert
    expect(page).toStrictEqual(given);
  });
});
