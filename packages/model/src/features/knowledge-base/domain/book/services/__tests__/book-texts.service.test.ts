import { describe, expect, it } from 'bun:test';

import { draftBook } from '../book-texts.service';

const RULE_TEXT = '---\nlevel: must\n---\n\nKeep it.\n';

describe('draftBook', () => {
  it("should list each YAML file's text and each rule file's front matter to decode", () => {
    // Act
    const draft = draftBook({
      files: [
        {
          path: 'book.yaml',
          text: 'id: std',
        },
        {
          path: 'core/_code/rules/keep-it.md',
          text: RULE_TEXT,
        },
        {
          path: 'core/presets/strict.yaml',
          text: 'tool: x',
        },
      ],
      name: 'std',
    });

    // Assert
    expect(draft.decoding).toStrictEqual([
      {
        path: 'book.yaml',
        text: 'id: std',
      },
      {
        path: 'core/presets/strict.yaml',
        text: 'tool: x',
      },
      {
        path: 'core/_code/rules/keep-it.md',
        text: 'level: must',
      },
    ]);
  });

  it('should cut each rule file into its parts', () => {
    // Act
    const draft = draftBook({
      files: [
        {
          path: 'core/_code/rules/keep-it.md',
          text: RULE_TEXT,
        },
      ],
      name: 'std',
    });

    // Assert
    expect(draft.rules.map((rule) => rule.file.path)).toStrictEqual([
      'core/_code/rules/keep-it.md',
    ]);
  });

  it('should leave to decode nothing of a rule file with no front matter', () => {
    // Act
    const draft = draftBook({
      files: [
        {
          path: 'core/_code/rules/keep-it.md',
          text: 'Keep it.\n',
        },
      ],
      name: 'std',
    });

    // Assert
    expect(draft.decoding).toStrictEqual([]);
  });

  it('should leave to decode nothing of a file outside the tree', () => {
    // Act
    const draft = draftBook({
      files: [
        {
          path: '.git/config',
          text: 'x',
        },
      ],
      name: 'std',
    });

    // Assert
    expect(draft.decoding).toStrictEqual([]);
  });
});
