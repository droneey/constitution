import { describe, expect, it } from 'bun:test';

import { ChapterId } from '../../../shelf/value-objects';
import { BookFileAt, FileReading, FileRole } from '../book-tree.value-object';

describe('BookFileAt.getReading', () => {
  it.each<{
    readonly condition: string;
    readonly path: string;
    readonly reading: FileReading;
    readonly role: FileRole;
  }>([
    {
      condition: 'it is a rule file',
      path: 'core/_code/rules/keep-it.md',
      reading: FileReading.Cut,
      role: FileRole.Rule,
    },
    {
      condition: "it is a preset's YAML",
      path: 'core/presets/strict.yaml',
      reading: FileReading.Decode,
      role: FileRole.Preset,
    },
    {
      condition: "it is a preset's other file",
      path: 'core/presets/README.md',
      reading: FileReading.Keep,
      role: FileRole.Preset,
    },
    {
      condition: 'it is a vocabulary',
      path: 'core/vocabulary.yaml',
      reading: FileReading.Decode,
      role: FileRole.Vocabulary,
    },
  ])('should read a file by $reading when $condition', ({ path, reading, role }) => {
    // Arrange
    const file: BookFileAt = {
      path,
      place: {
        chapter: ChapterId.create('core'),
        slice: undefined,
      },
      role,
    };

    // Act
    const read = BookFileAt.getReading(file);

    // Assert
    expect(read).toBe(reading);
  });
});
