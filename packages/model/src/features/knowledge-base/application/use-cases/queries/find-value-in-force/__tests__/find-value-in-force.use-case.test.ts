import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '../../../../../domain/book/value-objects';
import type { ValuesInForce } from '../../../../../domain/parameter/value-objects';
import { ParameterStatus, ValueKind } from '../../../../../domain/parameter/value-objects';
import { ChapterId } from '../../../../../domain/shelf/value-objects';
import { buildBook, fakeLibrary } from '../../../__tests__/books.fixtures';
import { InputProblemCode, InputStatus } from '../../../shared/parse-chapters';
import { createFindValueInForce, parseValueQuestion } from '../find-value-in-force.use-case';

const findValueInForce = createFindValueInForce(fakeLibrary.ports);

describe('createFindValueInForce', () => {
  it.each<{
    readonly condition: string;
    readonly library: readonly BookFiles[];
    readonly parameter: string;
    readonly values: ValuesInForce;
  }>([
    {
      condition: 'when the book sets a parameter of the book it requires',
      library: [
        buildBook('std'),
      ],
      parameter: 'std/max-lines',
      values: {
        status: ParameterStatus.Known,
        values: [
          {
            kind: ValueKind.Number,
            number: 80,
          },
        ],
      },
    },
    {
      condition: 'when the book leaves a parameter of the book it requires at its default',
      library: [
        buildBook('std'),
      ],
      parameter: 'std/suffix-word',
      values: {
        status: ParameterStatus.Known,
        values: [
          {
            kind: ValueKind.Text,
            text: 'Error',
          },
        ],
      },
    },
    {
      condition: 'when the library lacks the book that holds the parameter',
      library: [],
      parameter: 'std/max-lines',
      values: {
        status: ParameterStatus.Unknown,
      },
    },
  ])(
    'should give the values of a parameter in force for a reader $condition',
    ({ library, parameter, values }) => {
      // Act
      const found = findValueInForce({
        book: {
          book: buildBook('corp'),
          library,
        },
        reading: {
          conditions: [
            ChapterId.create('python'),
          ],
          declared: [
            ChapterId.create('python'),
          ],
          parameter,
          path: undefined,
        },
      });

      // Assert
      expect(found).toStrictEqual(values);
    },
  );
});

describe('parseValueQuestion', () => {
  it("should parse a reading's chapters into their ids", () => {
    // Arrange
    const book = {
      book: buildBook('corp'),
      library: [],
    };

    // Act
    const parsed = parseValueQuestion({
      book,
      reading: {
        conditions: [
          'python',
        ],
        declared: [
          'core',
          'python',
        ],
        parameter: 'max-lines',
        path: 'src/a.py',
      },
    });

    // Assert
    expect(parsed).toStrictEqual({
      input: {
        book,
        reading: {
          conditions: [
            ChapterId.create('python'),
          ],
          declared: [
            ChapterId.create('core'),
            ChapterId.create('python'),
          ],
          parameter: 'max-lines',
          path: 'src/a.py',
        },
      },
      status: InputStatus.Parsed,
    });
  });

  it('should refuse a reading with every empty chapter id, each by its field', () => {
    // Act
    const parsed = parseValueQuestion({
      book: {
        book: buildBook('corp'),
        library: [],
      },
      reading: {
        conditions: [
          '',
        ],
        declared: [
          'python',
          '',
        ],
        parameter: 'max-lines',
        path: undefined,
      },
    });

    // Assert
    expect(parsed).toStrictEqual({
      status: InputStatus.Refused,
      problems: [
        {
          path: 'reading.conditions[1]',
          problem: InputProblemCode.EmptyChapterId,
        },
        {
          path: 'reading.declared[2]',
          problem: InputProblemCode.EmptyChapterId,
        },
      ],
    });
  });
});
