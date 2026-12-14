import { describe, expect, it } from 'bun:test';

import type { ReadPageMarkdownUseCase } from '../../../application/use-cases/queries';
import { createMarkdownSchema } from '../markdown-schema';

const ROOT = '/repository';

const markdowns = new Map(
  Object.entries({
    [`${ROOT}/bare.md`]: 'Only a body.\n',
    [`${ROOT}/fenced.md`]: '```md\n# In code\n\n> In code.\n```\n\n# Names\n\n> Governs names.\n',
    [`${ROOT}/names.md`]: '# Names\n\n> Governs **names** and `code`.\n> And more.\n\nBody.\n',
  }),
);

const readPageMarkdown: ReadPageMarkdownUseCase = (file) => markdowns.get(file);

describe('createMarkdownSchema', () => {
  it('should default the title, summary and icon from the file when the page gives none', () => {
    // Arrange
    const schema = createMarkdownSchema(
      readPageMarkdown,
      () => 'Tag',
    )({
      path: `${ROOT}/names.md`,
    });

    // Act
    const page = schema.parse({});

    // Assert
    expect(page).toStrictEqual({
      description: 'Governs names and code.',
      icon: 'Tag',
      title: 'Names',
    });
  });

  it('should read the title and the summary outside a fence when a fence holds lines like them', () => {
    // Arrange
    const schema = createMarkdownSchema(
      readPageMarkdown,
      () => undefined,
    )({
      path: `${ROOT}/fenced.md`,
    });

    // Act
    const page: Readonly<Record<string, unknown>> = schema.parse({});

    // Assert
    expect(page).toStrictEqual({
      description: 'Governs names.',
      title: 'Names',
    });
  });

  it('should default the title to the path when the file has no heading and no quote', () => {
    // Arrange
    const path = `${ROOT}/bare.md`;
    const schema = createMarkdownSchema(
      readPageMarkdown,
      () => undefined,
    )({
      path,
    });

    // Act
    const page: Readonly<Record<string, unknown>> = schema.parse({});

    // Assert
    expect(page).toStrictEqual({
      description: '',
      title: path,
    });
  });

  it('should keep what the page gives when it gives its own', () => {
    // Arrange
    const schema = createMarkdownSchema(
      readPageMarkdown,
      () => 'Tag',
    )({
      path: `${ROOT}/names.md`,
    });

    // Act
    const page = schema.parse({
      description: 'Given.',
      icon: 'Other',
      title: 'Given',
    });

    // Assert
    expect(page).toStrictEqual({
      description: 'Given.',
      icon: 'Other',
      title: 'Given',
    });
  });

  it('should ask for the icon by the path of the file', () => {
    // Arrange
    const path = `${ROOT}/names.md`;
    const schema = createMarkdownSchema(
      readPageMarkdown,
      (asked) => asked,
    )({
      path,
    });

    // Act
    const page = schema.parse({});

    // Assert
    expect(page).toStrictEqual({
      description: 'Governs names and code.',
      icon: path,
      title: 'Names',
    });
  });

  it('should default the title to the path when the repository holds no such file', () => {
    // Arrange
    const path = `${ROOT}/missing.md`;
    const schema = createMarkdownSchema(
      readPageMarkdown,
      () => undefined,
    )({
      path,
    });

    // Act
    const page: Readonly<Record<string, unknown>> = schema.parse({});

    // Assert
    expect(page).toStrictEqual({
      description: '',
      title: path,
    });
  });
});
