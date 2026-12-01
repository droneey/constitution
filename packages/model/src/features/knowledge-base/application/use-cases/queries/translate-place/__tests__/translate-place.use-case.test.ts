import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '../../../../../domain/book/value-objects';
import { writeVariable } from '../../../../../domain/document/value-objects';
import type { PlaceTranslation } from '../../../../../domain/place/value-objects';
import { TranslationStatus } from '../../../../../domain/place/value-objects';
import { ChapterId } from '../../../../../domain/shelf/value-objects';
import { buildBook, fakeLibrary } from '../../../__tests__/books.fixtures';
import { InputProblemCode, InputStatus } from '../../../shared/parse-chapters';
import { createTranslatePlace, parsePlaceQuestion } from '../translate-place.use-case';

const translatePlace = createTranslatePlace(fakeLibrary.ports);

const libMark = writeVariable('marker.std/module');

describe('createTranslatePlace', () => {
  it.each<{
    readonly condition: string;
    readonly declared: readonly string[];
    readonly library: readonly BookFiles[];
    readonly place: string | boolean;
    readonly translation: PlaceTranslation;
  }>([
    {
      condition: "when its marker's glob reads a parameter of the book it requires",
      declared: [],
      library: [
        buildBook('std'),
      ],
      place: libMark,
      translation: {
        regex: String.raw`^(?:Error/(?:|.*?/)[^/]*\.py(?:/|$))`,
        status: TranslationStatus.Translated,
      },
    },
    {
      condition: 'when the book it requires marks the concept in a declared chapter',
      declared: [
        'python',
      ],
      library: [
        buildBook('std'),
      ],
      place: libMark,
      translation: {
        regex: String.raw`^(?:Error/(?:|.*?/)[^/]*\.py(?:/|$)|(?:|.*?/)[^/]*\.py(?:/|$))`,
        status: TranslationStatus.Translated,
      },
    },
    {
      condition: 'when the library lacks the book that holds that parameter',
      declared: [
        'python',
      ],
      library: [],
      place: libMark,
      translation: {
        regex: '^(?!)',
        status: TranslationStatus.Translated,
      },
    },
    {
      condition: 'when no marker of the book marks the place',
      declared: [
        'python',
      ],
      library: [
        buildBook('std'),
      ],
      place: writeVariable('marker.module'),
      translation: {
        regex: '^(?!)',
        status: TranslationStatus.Translated,
      },
    },
    {
      condition: 'when the value is no place',
      declared: [
        'python',
      ],
      library: [
        buildBook('std'),
      ],
      place: true,
      translation: {
        status: TranslationStatus.NoPlace,
      },
    },
  ])(
    "should translate a preset's place into the regex a tool reads $condition",
    ({ declared, library, place, translation }) => {
      // Act
      const translated = translatePlace({
        book: {
          book: buildBook('corp'),
          library,
        },
        reading: {
          declared: declared.map(ChapterId.create),
          place,
        },
      });

      // Assert
      expect(translated).toStrictEqual(translation);
    },
  );
});

describe('parsePlaceQuestion', () => {
  it("should parse the unit's chapters into their ids", () => {
    // Arrange
    const book = {
      book: buildBook('corp'),
      library: [],
    };

    // Act
    const parsed = parsePlaceQuestion({
      book,
      reading: {
        declared: [
          'python',
        ],
        place: writeVariable('marker.module'),
      },
    });

    // Assert
    expect(parsed).toStrictEqual({
      input: {
        book,
        reading: {
          declared: [
            ChapterId.create('python'),
          ],
          place: writeVariable('marker.module'),
        },
      },
      status: InputStatus.Parsed,
    });
  });

  it('should refuse a reading with an empty chapter id', () => {
    // Act
    const parsed = parsePlaceQuestion({
      book: {
        book: buildBook('corp'),
        library: [],
      },
      reading: {
        declared: [
          '',
        ],
        place: writeVariable('marker.module'),
      },
    });

    // Assert
    expect(parsed).toStrictEqual({
      status: InputStatus.Refused,
      problems: [
        {
          path: 'reading.declared[1]',
          problem: InputProblemCode.EmptyChapterId,
        },
      ],
    });
  });
});
