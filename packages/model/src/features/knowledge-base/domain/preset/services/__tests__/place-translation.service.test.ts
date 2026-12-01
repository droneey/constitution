import { describe, expect, it } from 'bun:test';

import {
  buildChapterFile,
  buildJoinedBook,
  buildMap,
  buildReadBook,
  emptyVocabulary,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildMarkers,
  buildVocabulary,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import type { PlaceTranslation } from '../../../place/value-objects';
import { TranslationStatus } from '../../../place/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { translateBookPlace } from '../place-translation.service';

const moduleRegex = String.raw`^(?:(?:|.*?/)[^/]*\.py(?:/|$))`;
const NEVER_REGEX = '^(?!)';

const moduleMark = writeVariable('marker.module');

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
      place: moduleMark,
      translation: {
        regex: moduleRegex,
        status: TranslationStatus.Translated,
      },
    },
    {
      condition: 'the unit holds no chapter of a marker of the concept',
      declared: [],
      place: moduleMark,
      translation: {
        regex: NEVER_REGEX,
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
      // Arrange
      const read = readStdWith();

      // Act
      const translated = translateBookPlace(read, {
        declared,
        place,
      });

      // Assert
      expect(translated).toStrictEqual(translation);
    },
  );
});

describe('translateBookPlace over a required slice', () => {
  it("should translate a required book's concept by the markers of the slices its book requires alone", () => {
    // Arrange
    const std = readStdWith({
      'core/_code/markers.yaml': buildMarkers([
        buildMap({
          concept: 'code',
          glob: [
            'src/*.ts',
          ],
          id: 'code.source',
        }),
      ]),
      'core/_workflow/markers.yaml': buildMarkers([
        buildMap({
          concept: 'code',
          glob: [
            'ci/*.ts',
          ],
          id: 'code.pipeline',
        }),
      ]),
      'core/_workflow/vocabulary.yaml': buildVocabulary({}),
    });
    const own = buildReadBook('own', {
      'book.yaml': {
        yaml: buildMap({
          id: 'own',
          requires: [
            'std:code',
          ],
        }),
      },
      'core/chapter.yaml': buildChapterFile({}),
      'core/markers.yaml': buildMarkers(),
      'core/vocabulary.yaml': {
        yaml: emptyVocabulary,
      },
    });
    const { read } = buildJoinedBook(own, [
      std,
    ]);

    // Act
    const translated = translateBookPlace(read, {
      declared: [],
      place: writeVariable('marker.std/code'),
    });

    // Assert
    expect(translated).toStrictEqual({
      regex: String.raw`^(?:src/[^/]*\.ts(?:/|$))`,
      status: TranslationStatus.Translated,
    });
  });
});
