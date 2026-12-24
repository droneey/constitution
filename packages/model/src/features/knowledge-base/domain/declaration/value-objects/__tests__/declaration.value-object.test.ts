import { describe, expect, it } from 'bun:test';

import { buildQualifiedId } from '../../../record/value-objects/__tests__/record-id.fixtures';
import {
  buildBookId,
  buildChapterIds,
  buildRequirement,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { Declaration } from '../declaration.value-object';
import { buildDeclarationRecord } from './declaration.fixtures';

const buildRuleOverride = (rule: string, level: string) => ({
  book: buildBookId('std'),
  level,
  rule: buildQualifiedId(`std/${rule}`),
});

const buildChapterOverride = (chapter: string, level: string) => ({
  book: buildBookId('std'),
  chapter,
  level,
  name: `std/${chapter}`,
});

describe('Declaration.create', () => {
  it("should keep the books, and read the chapters, and the rules and books' chapters it lowers and turns off, none that names no book", () => {
    // Arrange
    const record = buildDeclarationRecord(`
      books: ["std:code", corp]
      chapters: [python, ""]
      overrides:
        - { rule: std/keep-short, level: should }
        - { rule: std/keep-named, level: off }
        - { rule: std/keep-typed, level: must }
        - { rule: keep-short, level: should }
        - { rule: /keep-short, level: should }
        - { chapter: std/python, level: off }
        - { chapter: std/core, level: should }
        - { chapter: acme/web, level: must }
        - { chapter: python, level: off }
    `);

    // Act
    const declaration = Declaration.create(record);

    // Assert
    expect(declaration).toStrictEqual({
      books: [
        buildRequirement('std:code'),
        buildRequirement('corp'),
      ],
      chapters: buildChapterIds('python'),
      lowered: [
        buildRuleOverride('keep-short', 'should'),
      ],
      loweredChapters: [
        buildChapterOverride('core', 'should'),
      ],
      off: [
        buildRuleOverride('keep-named', 'off'),
      ],
      offChapters: [
        buildChapterOverride('python', 'off'),
      ],
    });
  });
});
