import { describe, expect, it } from 'bun:test';

import { MarkerForm, writeVariable } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { joinRequiredBooks } from '../../../library/value-objects';
import {
  baseBook,
  extraBook,
  looseBook,
  ownBook,
} from '../../../library/value-objects/__tests__/join-books.fixtures';
import type { MarkerPattern, MarkerRecord } from '../../../marker/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { ReadBook } from '../read-book.value-object';

const slicePlace = {
  chapter: ChapterId.create('core'),
  slice: '_code',
};

const library = [
  baseBook,
  extraBook,
  looseBook,
  ownBook,
];

const buildMarker = (pattern: MarkerPattern): MarkerRecord => ({
  concept: undefined,
  fixtureCounts: {
    negatives: 0,
    positives: 0,
  },
  host: undefined,
  id: 'code.mark',
  negatives: [],
  pattern,
  place: slicePlace,
  positives: [],
  with: [],
});

const createFinding = (subject: string): Finding => ({
  code: FindingCode.RecordUnused,
  detail: [],
  family: LawFamily.Books,
  subject,
});

describe('ReadBook.qualify', () => {
  it("should qualify each concept's id, genus and wholes by its book", () => {
    // Act
    const qualified = ReadBook.qualify(baseBook);

    // Assert
    expect(qualified.concepts).toStrictEqual([
      {
        admitted: [],
        definition: 'A **code** is a text.',
        id: 'base/code',
        kindOf: undefined,
        partOf: [],
        place: slicePlace,
        preferred: 'code',
        with: [],
      },
      {
        admitted: [],
        definition: 'A **module** is code.',
        id: 'base/module',
        kindOf: 'base/code',
        partOf: [
          'base/code',
        ],
        place: slicePlace,
        preferred: 'module',
        with: [],
      },
    ]);
  });

  it("should qualify each fact type's id and the concepts its roles play", () => {
    // Act
    const qualified = ReadBook.qualify(baseBook);

    // Assert
    expect(qualified.factTypes).toStrictEqual([
      {
        id: 'base/code-calls-code',
        place: slicePlace,
        reading: '<caller> calls <callee>',
        roles: [
          {
            concept: 'base/code',
            id: 'caller',
          },
          {
            concept: 'base/code',
            id: 'callee',
          },
        ],
        with: [],
      },
    ]);
  });

  it("should qualify each marker's id, concept and host, and the marks its pattern writes", () => {
    // Act
    const qualified = ReadBook.qualify(baseBook);

    // Assert
    expect(
      qualified.markers.map((marker) => [
        marker.id,
        marker.concept,
        marker.host,
        marker.pattern,
      ]),
    ).toStrictEqual([
      [
        'base/code.glob',
        'base/code',
        undefined,
        {
          form: MarkerForm.Glob,
          globs: [
            `src/${writeVariable('parameter.base/width')}/`,
            writeVariable('marker.base/module'),
          ],
        },
      ],
      [
        'base/code.regex',
        'base/code',
        'base/module',
        {
          form: MarkerForm.Regex,
          regex: `x{${writeVariable('parameter.base/width')}}`,
        },
      ],
      [
        'base/code.tree',
        'base/code',
        undefined,
        {
          form: MarkerForm.TreeSitter,
          grammars: [
            'typescript',
          ],
          query: `(call ${writeVariable('parameter.std/width')})`,
        },
      ],
      [
        'base/code.event',
        'base/code',
        undefined,
        {
          form: MarkerForm.Event,
          name: `save-${writeVariable('parameter.base/width')}`,
        },
      ],
      [
        'base/code.none',
        'base/code',
        undefined,
        undefined,
      ],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly pattern: MarkerPattern;
    readonly qualified: MarkerPattern;
  }>([
    {
      condition: 'an event pattern names no event',
      pattern: {
        form: MarkerForm.Event,
        name: undefined,
      },
      qualified: {
        form: MarkerForm.Event,
        name: undefined,
      },
    },
    {
      condition: 'a regex pattern holds no regex',
      pattern: {
        form: MarkerForm.Regex,
        regex: undefined,
      },
      qualified: {
        form: MarkerForm.Regex,
        regex: undefined,
      },
    },
    {
      condition: 'a query pattern holds no query',
      pattern: {
        form: MarkerForm.TreeSitter,
        grammars: [],
        query: undefined,
      },
      qualified: {
        form: MarkerForm.TreeSitter,
        grammars: [],
        query: undefined,
      },
    },
    {
      condition: "a query reads a parameter of the marker's own book",
      pattern: {
        form: MarkerForm.TreeSitter,
        grammars: [
          'typescript',
        ],
        query: `(call ${writeVariable('parameter.width')})`,
      },
      qualified: {
        form: MarkerForm.TreeSitter,
        grammars: [
          'typescript',
        ],
        query: `(call ${writeVariable('parameter.base/width')})`,
      },
    },
  ])('should qualify the pattern of a marker when $condition', ({ pattern, qualified }) => {
    // Act
    const read = ReadBook.qualify({
      ...baseBook,
      markers: [
        buildMarker(pattern),
      ],
    });

    // Assert
    expect(read.markers.map((marker) => marker.pattern)).toStrictEqual([
      qualified,
    ]);
  });

  it("should qualify each parameter's id", () => {
    // Act
    const qualified = ReadBook.qualify(baseBook);

    // Assert
    expect(qualified.parameters.map((parameter) => parameter.id)).toStrictEqual([
      'base/width',
    ]);
  });

  it("should qualify each rule's id, subject, fact type, the rule it tightens and its statement's marks, an empty one kept", () => {
    // Act
    const qualified = ReadBook.qualify(baseBook);

    // Assert
    expect(
      qualified.rules.map((rule) => [
        rule.id,
        rule.about,
        rule.factType,
        rule.statement,
        rule.tightens,
      ]),
    ).toStrictEqual([
      [
        'base/keep-it',
        {
          concept: 'base/code',
          role: 'caller',
        },
        'base/code-calls-code',
        `Every **code** keeps \`${writeVariable('parameter.base/width')}\` spaces.`,
        undefined,
      ],
      [
        'base/say-it',
        {
          concept: undefined,
          role: undefined,
        },
        undefined,
        'Say it.',
        'base/keep-it',
      ],
    ]);
  });

  it('should leave the records of a book read without its record as they are', () => {
    // Act
    const qualified = ReadBook.qualify(looseBook);

    // Assert
    expect(qualified).toStrictEqual(looseBook);
  });
});

describe('ReadBook.createContextCheck', () => {
  it.each<{
    readonly condition: string;
    readonly isContext: boolean;
    readonly subject: string;
  }>([
    {
      condition: 'it lies on a chapter only a required book holds',
      isContext: true,
      subject: 'python',
    },
    {
      condition: "it lies on a required book's rule",
      isContext: true,
      subject: 'base/keep-it',
    },
    {
      condition: "it lies on a required book's concept",
      isContext: true,
      subject: 'base/code',
    },
    {
      condition: 'it lies on a chapter of the own book',
      isContext: false,
      subject: 'react',
    },
  ])('should answer $isContext when $condition', ({ isContext, subject }) => {
    // Arrange
    const { read } = joinRequiredBooks(ownBook, library);
    const checkIsContext = ReadBook.createContextCheck(read);

    // Act
    const answer = checkIsContext(createFinding(subject));

    // Assert
    expect(answer).toBe(isContext);
  });
});
