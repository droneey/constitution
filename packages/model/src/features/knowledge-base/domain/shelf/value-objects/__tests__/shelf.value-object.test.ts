import { describe, expect, it } from 'bun:test';

import type { Draw } from '../../../shared/utils/__tests__/draws.fixtures';
import { findCounterexamples, propertySeed } from '../../../shared/utils/__tests__/draws.fixtures';
import { BookId, ChapterId, Requirement, Shelf } from '../shelf.value-object';
import { bookIdOf, requirementOf, shelf, shelfWithBooks } from './shelf.fixtures';

describe('BookId', () => {
  it.each<{
    readonly condition: string;
    readonly id: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when the text names a book',
      id: 'std',
      text: 'std',
    },
    {
      condition: 'when the text is empty',
      id: undefined,
      text: '',
    },
  ])('should read a book id from a text: $id $condition', ({ id, text }) => {
    // Act
    const read: string | undefined = BookId.read(text);

    // Assert
    expect(read).toBe(id);
  });
});

describe('ChapterId.read', () => {
  it.each<{
    readonly condition: string;
    readonly id: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when the text names a chapter',
      id: 'react',
      text: 'react',
    },
    {
      condition: 'when the text is empty',
      id: undefined,
      text: '',
    },
  ])('should read a chapter id from a text: $id $condition', ({ id, text }) => {
    // Act
    const read: string | undefined = ChapterId.read(text);

    // Assert
    expect(read).toBe(id);
  });
});

describe('ChapterId', () => {
  it('should read every chapter id the texts write, an empty text skipped', () => {
    // Act
    const read = ChapterId.readAll([
      'react',
      '',
      'web',
    ]);

    // Assert
    expect(read).toStrictEqual([
      ChapterId.of('react'),
      ChapterId.of('web'),
    ]);
  });

  it('should hold an empty chapter id the model spells for a defect', () => {
    // Act
    const spell = (): ChapterId => ChapterId.of('');

    // Assert
    expect(spell).toThrow(RangeError);
  });

  it.each<{
    readonly condition: string;
    readonly isAmong: boolean;
    readonly text: string;
  }>([
    {
      condition: 'when the shelf holds the chapter',
      isAmong: true,
      text: 'react',
    },
    {
      condition: 'when the shelf holds no such chapter',
      isAmong: false,
      text: 'unknown',
    },
    {
      condition: 'when the text is empty',
      isAmong: false,
      text: '',
    },
  ])("should hold a text among the shelf's chapters: $isAmong $condition", ({ isAmong, text }) => {
    // Act
    const answer = ChapterId.checkIsAmong(text, shelf.chapters);

    // Assert
    expect(answer).toBe(isAmong);
  });
});

describe('ChapterId.listCoreFirst', () => {
  it('should put the items of core first, the others after in their order', () => {
    // Act
    const ordered = ChapterId.listCoreFirst(
      [
        'react',
        'core',
        'web',
      ].map(ChapterId.of),
      (chapter) => chapter,
    );

    // Assert
    expect(ordered).toStrictEqual(
      [
        'core',
        'react',
        'web',
      ].map(ChapterId.of),
    );
  });
});

describe('Requirement.read', () => {
  it.each<{
    readonly condition: string;
    readonly requirement: ReturnType<typeof Requirement.read>;
    readonly text: string;
  }>([
    {
      condition: 'when it names a book and a slice',
      requirement: {
        book: bookIdOf('std'),
        slice: '_code',
      },
      text: 'std/_code',
    },
    {
      condition: 'when it names a book alone',
      requirement: {
        book: bookIdOf('std'),
        slice: undefined,
      },
      text: 'std',
    },
    {
      condition: 'when it names no book',
      requirement: undefined,
      text: '/_code',
    },
    {
      condition: 'when its slice lacks the slice mark',
      requirement: undefined,
      text: 'std/code',
    },
    {
      condition: 'when it names a part past the slice',
      requirement: undefined,
      text: 'std/_code/extra',
    },
    {
      condition: 'when its book is no id',
      requirement: undefined,
      text: 'Std',
    },
  ])('should read a book and its slice $condition', ({ requirement, text }) => {
    // Act
    const read = Requirement.read(text);

    // Assert
    expect(read).toStrictEqual(requirement);
  });
});

describe('Requirement.write', () => {
  it.each<{
    readonly condition: string;
    readonly slice: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when it requires a slice',
      slice: '_code',
      text: 'std/_code',
    },
    {
      condition: 'when it requires the chapter level',
      slice: undefined,
      text: 'std',
    },
  ])('should write the requirement as $text $condition', ({ slice, text }) => {
    // Act
    const written = Requirement.write({
      book: bookIdOf('std'),
      slice,
    });

    // Assert
    expect(written).toBe(text);
  });
});

describe('Shelf.listHeldChapters', () => {
  it('should give the chapters among the texts that the shelf holds', () => {
    // Act
    const held = Shelf.listHeldChapters(shelf, [
      'react',
      'unknown',
      '',
    ]);

    // Assert
    expect(held).toStrictEqual([
      ChapterId.of('react'),
    ]);
  });
});

describe('Shelf.closeChapters', () => {
  it.each<{
    readonly closed: readonly string[];
    readonly condition: string;
    readonly start: readonly string[];
  }>([
    {
      closed: [
        'core',
        'react',
        'typescript',
        'javascript',
      ],
      condition: 'when a chapter requires others',
      start: [
        'react',
      ],
    },
    {
      closed: [
        'core',
        'web-http',
        'web',
      ],
      condition: 'when a chapter lies in a folder of another',
      start: [
        'web-http',
      ],
    },
    {
      closed: [
        'core',
        'unknown',
      ],
      condition: 'when a chapter is no chapter of the shelf',
      start: [
        'unknown',
      ],
    },
    {
      closed: [
        'core',
      ],
      condition: 'when no chapter is given',
      start: [],
    },
  ])(
    'should hold each chapter, its parents, what it requires and core $condition',
    ({ closed, start }) => {
      // Act
      const chapters = Shelf.closeChapters(shelf, start.map(ChapterId.of));

      // Assert
      expect(chapters).toStrictEqual(new Set(closed.map(ChapterId.of)));
    },
  );
});

describe('Shelf.closeRequires', () => {
  it.each<{
    readonly chapter: string;
    readonly condition: string;
    readonly required: readonly string[];
  }>([
    {
      chapter: 'react',
      condition: 'when it requires a chain of chapters',
      required: [
        'typescript',
        'javascript',
      ],
    },
    {
      chapter: 'web-http',
      condition: 'when it lies in a folder of another and requires none',
      required: [],
    },
    {
      chapter: 'go',
      condition: 'when the chapter is not on the shelf',
      required: [],
    },
  ])(
    'should follow only what the chapter requires, never its folder parent, $condition',
    ({ chapter, required }) => {
      // Act
      const chapters = Shelf.closeRequires(shelf, ChapterId.of(chapter));

      // Assert
      expect(chapters).toStrictEqual(new Set(required.map(ChapterId.of)));
    },
  );
});

describe('Shelf.getAncestors', () => {
  it.each<{
    readonly ancestors: readonly string[];
    readonly chapter: string;
    readonly condition: string;
  }>([
    {
      ancestors: [
        'web',
      ],
      chapter: 'web-http',
      condition: 'when it lies in a folder of another',
    },
    {
      ancestors: [],
      chapter: 'go',
      condition: 'when the chapter is not on the shelf',
    },
  ])(
    'should give the folder parents of a chapter, closed, $condition',
    ({ ancestors, chapter }) => {
      // Act
      const found = Shelf.getAncestors(shelf, ChapterId.of(chapter));

      // Assert
      expect(found).toStrictEqual(new Set(ancestors.map(ChapterId.of)));
    },
  );
});

describe('Shelf.checkIsMoreSpecific', () => {
  it.each<{
    readonly chapter: string;
    readonly condition: string;
    readonly isMoreSpecific: boolean;
    readonly than: string;
  }>([
    {
      chapter: 'react',
      condition: 'when it requires the other',
      isMoreSpecific: true,
      than: 'typescript',
    },
    {
      chapter: 'web-http',
      condition: 'when it lies in the folder of the other',
      isMoreSpecific: true,
      than: 'web',
    },
    {
      chapter: 'typescript',
      condition: 'when the other requires it',
      isMoreSpecific: false,
      than: 'react',
    },
    {
      chapter: 'python',
      condition: 'when the two are unrelated',
      isMoreSpecific: false,
      than: 'javascript',
    },
  ])(
    'should hold a chapter more specific than another: $isMoreSpecific $condition',
    ({ chapter, isMoreSpecific, than }) => {
      // Act
      const answer = Shelf.checkIsMoreSpecific(shelf, ChapterId.of(chapter), ChapterId.of(than));

      // Assert
      expect(answer).toBe(isMoreSpecific);
    },
  );
});

describe('Shelf.listRequiredBooks', () => {
  it.each<{
    readonly book: string;
    readonly condition: string;
    readonly required: readonly string[];
    readonly shelf: Shelf;
  }>([
    {
      book: 'acme',
      condition: 'when it requires another',
      required: [
        'std',
      ],
      shelf,
    },
    {
      book: 'std',
      condition: 'when it requires none',
      required: [],
      shelf,
    },
    {
      book: 'loop-a',
      condition: 'when it requires a book that requires it back',
      required: [
        'loop-b',
      ],
      shelf: shelfWithBooks([
        [
          'loop-a',
          [
            'loop-b',
          ],
        ],
        [
          'loop-b',
          [
            'loop-a',
          ],
        ],
      ]),
    },
  ])(
    'should give the books a book requires, never itself, $condition',
    ({ book, required, shelf: read }) => {
      // Act
      const books = Shelf.listRequiredBooks(read, bookIdOf(book));

      // Assert
      expect(books).toStrictEqual(new Set(required.map(bookIdOf)));
    },
  );
});

describe('Shelf.listRequirements', () => {
  it.each<{
    readonly book: Parameters<typeof Shelf.listRequirements>[1];
    readonly condition: string;
    readonly requirements: readonly string[];
    readonly shelf: Shelf;
  }>([
    {
      book: bookIdOf('acme'),
      condition: 'when it requires a slice of another',
      requirements: [
        'std/_code',
      ],
      shelf,
    },
    {
      book: bookIdOf('app'),
      condition: 'when it requires a book that requires a slice of another',
      requirements: [
        'acme',
        'std/_code',
      ],
      shelf: shelfWithBooks([
        [
          'app',
          [
            'acme',
          ],
        ],
      ]),
    },
    {
      book: bookIdOf('std'),
      condition: 'when it requires none',
      requirements: [],
      shelf,
    },
    {
      book: bookIdOf('go'),
      condition: 'when the book is not on the shelf',
      requirements: [],
      shelf,
    },
    {
      book: undefined,
      condition: 'when no book is read',
      requirements: [],
      shelf,
    },
    {
      book: undefined,
      condition: 'when no book is read, though a book with no id requires one',
      requirements: [],
      shelf: shelfWithBooks([
        [
          undefined,
          [
            'std/_code',
          ],
        ],
      ]),
    },
  ])(
    'should give every requirement the book reaches, through the books it requires, $condition',
    ({ book, requirements, shelf: read }) => {
      // Act
      const reached = Shelf.listRequirements(read, book);

      // Assert
      expect(reached).toStrictEqual(new Set(requirements.map(requirementOf)));
    },
  );
});

const drawRequirementText = (draw: Draw): string => draw.text('ab0-_/Z ', 10);

const drawRequirement = (draw: Draw): Requirement =>
  requirementOf(
    `${draw.pick([
      'std',
      'a-1',
      'x0',
    ])}${draw.pick([
      '',
      '/_code',
      '/_a-b',
    ])}`,
  );

const checkWritesBack = (text: string): boolean => {
  const read = Requirement.read(text);

  return read === undefined || Requirement.write(read) === text;
};

const checkReadsBack = (requirement: Requirement): boolean =>
  Bun.deepEquals(Requirement.read(Requirement.write(requirement)), requirement);

describe('Requirement, for any text', () => {
  it(`should read a requirement that writes back to the text, or none (seed ${propertySeed})`, () => {
    // Act
    const counterexamples = findCounterexamples(drawRequirementText, checkWritesBack);

    // Assert
    expect(counterexamples).toStrictEqual([]);
  });

  it(`should read back every requirement it writes (seed ${propertySeed})`, () => {
    // Act
    const counterexamples = findCounterexamples(drawRequirement, checkReadsBack);

    // Assert
    expect(counterexamples).toStrictEqual([]);
  });
});
