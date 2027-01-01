import { describe, expect, it } from 'bun:test';

import { MarkerForm } from '../../../document/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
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

describe('ReadBook.qualify', () => {
  it("should qualify each concept's id, genus and wholes by its book", () => {
    // Act
    const qualified = ReadBook.qualify(baseBook);

    // Assert
    expect(qualified.concepts).toStrictEqual([
      {
        admitted: [],
        definition: 'A **code** is a thing.',
        id: 'base/code',
        kindOf: undefined,
        partOf: [],
        place: slicePlace,
        preferred: 'code',
        with: [],
      },
      {
        admitted: [],
        definition: 'A **module** is a thing.',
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
            `src/\${parameter.base/width}/`,
            `\${marker.base/module}`,
          ],
        },
      ],
      [
        'base/code.regex',
        'base/code',
        'base/module',
        {
          form: MarkerForm.Regex,
          regex: `x{\${parameter.base/width}}`,
        },
      ],
      [
        'base/code.tree',
        'base/code',
        undefined,
        {
          form: MarkerForm.TreeSitter,
          grammars: [
            'base/typescript',
          ],
          query: `(call \${parameter.std/width})`,
        },
      ],
      [
        'base/code.event',
        'base/code',
        undefined,
        {
          form: MarkerForm.Event,
          name: `save-\${parameter.base/width}`,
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

  it.each<MarkerPattern>([
    {
      form: MarkerForm.Event,
      name: undefined,
    },
    {
      form: MarkerForm.Regex,
      regex: undefined,
    },
    {
      form: MarkerForm.TreeSitter,
      grammars: [],
      query: undefined,
    },
  ])('should keep the $form pattern of a marker as it is when it writes nothing', (pattern) => {
    // Act
    const { markers } = ReadBook.qualify({
      ...baseBook,
      markers: [
        buildMarker(pattern),
      ],
    });

    // Assert
    expect(markers).toStrictEqual([
      {
        ...buildMarker(pattern),
        id: 'base/code.mark',
      },
    ]);
  });

  it("should qualify a grammar and a parameter of the marker's own book, and no other's", () => {
    // Act
    const { markers } = ReadBook.qualify({
      ...baseBook,
      markers: [
        buildMarker({
          form: MarkerForm.TreeSitter,
          grammars: [
            'typescript',
            'other/tsx',
          ],
          query: `(call \${parameter.width})`,
        }),
      ],
    });

    // Assert
    expect(markers.map((marker) => marker.pattern)).toStrictEqual([
      {
        form: MarkerForm.TreeSitter,
        grammars: [
          'base/typescript',
          'other/tsx',
        ],
        query: `(call \${parameter.base/width})`,
      },
    ]);
  });

  it('should qualify the name of each grammar the book brings', () => {
    // Arrange
    const grammar = {
      path: 'grammars/go.wasm',
      wasm: new Uint8Array(),
    };

    // Act
    const { grammars } = ReadBook.qualify({
      ...baseBook,
      grammars: new Map([
        [
          'go',
          grammar,
        ],
      ]),
    });

    // Assert
    expect(grammars).toStrictEqual(
      new Map([
        [
          'base/go',
          grammar,
        ],
      ]),
    );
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
        `Every **code** keeps \`\${parameter.base/width}\` spaces.`,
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
    const answer = checkIsContext(
      prepareFinding(LawFamily.Books, FindingCode.RecordUnused)(subject),
    );

    // Assert
    expect(answer).toBe(isContext);
  });
});
