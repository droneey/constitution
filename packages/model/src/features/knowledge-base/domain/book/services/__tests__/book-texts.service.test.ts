import { describe, expect, it } from 'bun:test';

import { draftBook } from '../book-texts.service';

describe('draftBook', () => {
  it("should list each YAML file's text and each rule file's front matter to decode, and cut each rule file", () => {
    // Arrange
    const rule = {
      path: 'core/_code/rules/keep-it.md',
      text: '---\nlevel: must\n---\n\nKeep it.\n',
    };
    const book = {
      path: 'book.yaml',
      text: 'id: std',
    };
    const preset = {
      path: 'core/presets/strict.yaml',
      text: 'tool: x',
    };

    // Act
    const { decoding, rules } = draftBook({
      files: [
        book,
        rule,
        preset,
      ],
      grammars: [],
      name: 'std',
    });

    // Assert
    expect({
      decoding,
      rules: rules.map(({ file }) => file.path),
    }).toStrictEqual({
      decoding: [
        book,
        preset,
        {
          path: rule.path,
          text: 'level: must',
        },
      ],
      rules: [
        rule.path,
      ],
    });
  });

  it.each([
    {
      condition: 'a rule file with no front matter',
      path: 'core/_code/rules/keep-it.md',
    },
    {
      condition: "a preset's file of another kind",
      path: 'core/presets/README.md',
    },
    {
      condition: 'a file outside the tree',
      path: '.git/config',
    },
  ])('should leave to decode nothing of $condition', ({ path }) => {
    // Act
    const { decoding } = draftBook({
      files: [
        {
          path,
          text: 'Keep it.\n',
        },
      ],
      grammars: [],
      name: 'std',
    });

    // Assert
    expect(decoding).toStrictEqual([]);
  });
});
