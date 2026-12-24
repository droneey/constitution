import { describe, expect, it } from 'bun:test';

import { TranslationStatus } from '../../../../../domain/place/value-objects';
import { ChapterId } from '../../../../../domain/shelf/value-objects';
import { buildBook, buildRefusal, fakeLibrary } from '../../../__tests__/books.fixtures';
import { InputProblemCode, InputStatus } from '../../../shared/parse-chapters';
import { createTranslatePlace, parsePlaceQuestion } from '../translate-place.use-case';

const translatePlace = createTranslatePlace(fakeLibrary.ports);

const MODULE_PLACE = `\${marker.module}`;

const LIB_MODULE_PLACE = `\${marker.std/module}`;

const NOTHING = '^(?!)';

describe('createTranslatePlace', () => {
  it.each<{
    readonly condition: string;
    readonly declared: readonly string[];
    readonly library: readonly string[];
    readonly place: string;
    readonly regex: string;
  }>([
    {
      condition: "its marker's glob reads a parameter of the book it requires",
      declared: [],
      library: [
        'std',
      ],
      place: LIB_MODULE_PLACE,
      regex: String.raw`^(?:Error/(?:|.*?/)[^/]*\.py(?:/|$))`,
    },
    {
      condition: 'the book it requires marks the concept in a declared chapter',
      declared: [
        'python',
      ],
      library: [
        'std',
      ],
      place: LIB_MODULE_PLACE,
      regex: String.raw`^(?:Error/(?:|.*?/)[^/]*\.py(?:/|$)|(?:|.*?/)[^/]*\.py(?:/|$))`,
    },
    {
      condition: 'the library lacks the book that holds that parameter',
      declared: [
        'python',
      ],
      library: [],
      place: LIB_MODULE_PLACE,
      regex: NOTHING,
    },
    {
      condition: 'no marker of the book marks the place',
      declared: [
        'python',
      ],
      library: [
        'std',
      ],
      place: MODULE_PLACE,
      regex: NOTHING,
    },
  ])(
    "should translate a preset's place into the regex a tool reads when $condition",
    ({ declared, library, place, regex }) => {
      // Act
      const translated = translatePlace({
        book: {
          book: buildBook('corp'),
          library: library.map((name) => buildBook(name)),
        },
        reading: {
          declared: declared.map(ChapterId.create),
          place,
        },
      });

      // Assert
      expect(translated).toStrictEqual({
        regex,
        status: TranslationStatus.Translated,
      });
    },
  );

  it('should translate no value that is no place', () => {
    // Act
    const translated = translatePlace({
      book: {
        book: buildBook('corp'),
        library: [],
      },
      reading: {
        declared: [],
        place: true,
      },
    });

    // Assert
    expect(translated).toStrictEqual({
      status: TranslationStatus.NoPlace,
    });
  });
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
        place: MODULE_PLACE,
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
          place: MODULE_PLACE,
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
        place: MODULE_PLACE,
      },
    });

    // Assert
    expect(parsed).toStrictEqual(
      buildRefusal('reading.declared[1]', InputProblemCode.EmptyChapterId),
    );
  });
});
