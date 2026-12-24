import { describe, expect, it } from 'bun:test';

import {
  buildChapterFile,
  buildJoinedBook,
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildMarkers,
  buildVocabulary,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import type { PlaceTranslation } from '../../../place/value-objects';
import { TranslationStatus } from '../../../place/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { translateBookPlace } from '../place-translation.service';

describe('translateBookPlace', () => {
  it.each<{
    readonly condition: string;
    readonly declared: readonly ChapterId[];
    readonly place: YamlValue;
    readonly translation: PlaceTranslation;
  }>([
    {
      condition: 'the unit holds the chapter of the marker that marks the concept',
      declared: [
        ChapterId.create('python'),
      ],
      place: `\${marker.module}`,
      translation: {
        regex: String.raw`^(?:(?:|.*?/)[^/]*\.py(?:/|$))`,
        status: TranslationStatus.Translated,
      },
    },
    {
      condition: 'the unit holds no chapter of a marker of the concept',
      declared: [],
      place: `\${marker.module}`,
      translation: {
        regex: '^(?!)',
        status: TranslationStatus.Translated,
      },
    },
    {
      condition: 'the value is no place',
      declared: [
        ChapterId.create('python'),
      ],
      place: 3,
      translation: {
        status: TranslationStatus.NoPlace,
      },
    },
  ])(
    'should translate the place into a regex when $condition',
    ({ declared, place, translation }) => {
      // Act
      const translated = translateBookPlace(readStdWith(), {
        declared,
        place,
      });

      // Assert
      expect(translated).toStrictEqual(translation);
    },
  );

  it("should translate a required book's concept by the markers of the slices its book requires alone", () => {
    // Arrange
    const std = readStdWith({
      'core/_code/markers.yaml': buildYamlFile(
        '- { id: code.source, concept: code, glob: [src/*.ts] }',
      ),
      'core/_workflow/markers.yaml': buildYamlFile(
        '- { id: code.pipeline, concept: code, glob: [ci/*.ts] }',
      ),
      'core/_workflow/vocabulary.yaml': buildVocabulary({}),
    });
    const own = buildReadBook('own', {
      'book.yaml': buildYamlFile('{ id: own, requires: ["std:code"] }'),
      'core/chapter.yaml': buildChapterFile({}),
      'core/markers.yaml': buildMarkers(),
      'core/vocabulary.yaml': buildVocabulary({}),
    });
    const { read } = buildJoinedBook(own, [
      std,
    ]);

    // Act
    const translated = translateBookPlace(read, {
      declared: [],
      place: `\${marker.std/code}`,
    });

    // Assert
    expect(translated).toStrictEqual({
      regex: String.raw`^(?:src/[^/]*\.ts(?:/|$))`,
      status: TranslationStatus.Translated,
    });
  });
});
