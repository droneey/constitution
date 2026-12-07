import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { BookId, BookItem, ChapterId, Requirement, Shelf } from '../shelf.value-object';
import { buildBookId, buildBookShelf, buildRequirement, shelf } from './shelf.fixtures';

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
      ChapterId.create('react'),
      ChapterId.create('web'),
    ]);
  });

  it('should hold an empty chapter id the model spells for a defect', () => {
    // Act
    const spell = (): ChapterId => ChapterId.create('');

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
      ].map(ChapterId.create),
      (chapter) => chapter,
    );

    // Assert
    expect(ordered).toStrictEqual(
      [
        'core',
        'react',
        'web',
      ].map(ChapterId.create),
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
        book: buildBookId('std'),
        slice: '_code',
      },
      text: 'std:code',
    },
    {
      condition: 'when it names a book alone',
      requirement: {
        book: buildBookId('std'),
        slice: undefined,
      },
      text: 'std',
    },
    {
      condition: 'when it names no book',
      requirement: undefined,
      text: ':code',
    },
    {
      condition: "when it names the slice by its folder's name",
      requirement: undefined,
      text: 'std/_code',
    },
    {
      condition: 'when its slice keeps the slice mark',
      requirement: undefined,
      text: 'std:_code',
    },
    {
      condition: 'when it names a part past the slice',
      requirement: undefined,
      text: 'std:code/extra',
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

describe('BookItem.read', () => {
  it.each<{
    readonly condition: string;
    readonly listed: ReturnType<typeof BookItem.read>;
    readonly text: string;
  }>([
    {
      condition: 'when it names a book by its id',
      listed: {
        book: buildBookId('std'),
        slice: '_code',
      },
      text: 'std:code',
    },
    {
      condition: 'when it names a book by its path and a slice',
      listed: {
        path: './node_modules/@acme/book',
        slice: '_code',
      },
      text: './node_modules/@acme/book:code',
    },
    {
      condition: 'when it names a book by its path alone',
      listed: {
        path: './node_modules/acme',
        slice: undefined,
      },
      text: './node_modules/acme',
    },
    {
      condition: "when it names a slice of the unit's own folder",
      listed: {
        path: '.',
        slice: '_code',
      },
      text: '.:code',
    },
    {
      condition: "when its path ends at a slice's folder",
      listed: undefined,
      text: './node_modules/acme/_code',
    },
    {
      condition: 'when a folder of its path only starts like a slice',
      listed: {
        path: './_vendor/acme',
        slice: undefined,
      },
      text: './_vendor/acme',
    },
    {
      condition: "when it is the unit's folder alone",
      listed: undefined,
      text: '.',
    },
    {
      condition: 'when its path climbs out of the unit',
      listed: undefined,
      text: './vendor/../../acme',
    },
    {
      condition: 'when its path starts above the unit',
      listed: undefined,
      text: '../acme:code',
    },
    {
      condition: 'when its path holds an empty folder',
      listed: undefined,
      text: './vendor//acme',
    },
    {
      condition: 'when its path holds a folder of one dot',
      listed: undefined,
      text: './vendor/./acme',
    },
    {
      condition: 'when its path ends in a slash',
      listed: undefined,
      text: './',
    },
    {
      condition: 'when its slice is empty',
      listed: undefined,
      text: './node_modules/acme:',
    },
    {
      condition: 'when its slice is no id',
      listed: undefined,
      text: './node_modules/acme:Code',
    },
  ])('should read $listed $condition', ({ listed, text }) => {
    // Act
    const read = BookItem.read(text);

    // Assert
    expect(read).toStrictEqual(listed);
  });
});

describe('BookItem.write', () => {
  it.each([
    'std',
    'std:code',
    './node_modules/acme',
    './node_modules/acme:code',
    '.:code',
  ])('should write %s back as it was read', (text) => {
    // Act
    const written = BookItem.write(BookItem.read(text) ?? buildRequirement('none'));

    // Assert
    expect(written).toBe(text);
  });
});

describe('BookItem.listRequirements', () => {
  it('should keep the items that name a book by its id, in their order', () => {
    // Act
    const requirements = BookItem.listRequirements([
      buildRequirement('std:code'),
      {
        path: './node_modules/acme',
        slice: undefined,
      },
      buildRequirement('corp'),
    ]);

    // Assert
    expect(requirements).toStrictEqual([
      buildRequirement('std:code'),
      buildRequirement('corp'),
    ]);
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
      text: 'std:code',
    },
    {
      condition: 'when it requires the chapter level',
      slice: undefined,
      text: 'std',
    },
  ])('should write the requirement as $text $condition', ({ slice, text }) => {
    // Act
    const written = Requirement.write({
      book: buildBookId('std'),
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
      ChapterId.create('react'),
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
      const chapters = Shelf.closeChapters(shelf, start.map(ChapterId.create));

      // Assert
      expect(chapters).toStrictEqual(new Set(closed.map(ChapterId.create)));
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
      const chapters = Shelf.closeRequires(shelf, ChapterId.create(chapter));

      // Assert
      expect(chapters).toStrictEqual(new Set(required.map(ChapterId.create)));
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
      const found = Shelf.getAncestors(shelf, ChapterId.create(chapter));

      // Assert
      expect(found).toStrictEqual(new Set(ancestors.map(ChapterId.create)));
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
      const answer = Shelf.checkIsMoreSpecific(shelf, {
        chapter: ChapterId.create(chapter),
        than: ChapterId.create(than),
      });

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
      shelf: buildBookShelf([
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
      const books = Shelf.listRequiredBooks(read, buildBookId(book));

      // Assert
      expect(books).toStrictEqual(new Set(required.map(buildBookId)));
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
      book: buildBookId('acme'),
      condition: 'when it requires a slice of another',
      requirements: [
        'std:code',
      ],
      shelf,
    },
    {
      book: buildBookId('app'),
      condition: 'when it requires a book that requires a slice of another',
      requirements: [
        'acme',
        'std:code',
      ],
      shelf: buildBookShelf([
        [
          'app',
          [
            'acme',
          ],
        ],
      ]),
    },
    {
      book: buildBookId('std'),
      condition: 'when it requires none',
      requirements: [],
      shelf,
    },
    {
      book: buildBookId('go'),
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
      shelf: buildBookShelf([
        [
          undefined,
          [
            'std:code',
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
      expect(reached).toStrictEqual(new Set(requirements.map(buildRequirement)));
    },
  );
});

const requirementTexts = fc.string({
  maxLength: 10,
  unit: fc.constantFrom(...'ab0-_/:Z '),
});

const requirements = fc
  .tuple(fc.constantFrom('std', 'a-1', 'x0'), fc.constantFrom('', ':code', ':a-b'))
  .map(([book, slice]) => buildRequirement(`${book}${slice}`));

const checkWritesBack = (text: string): boolean => {
  const read = Requirement.read(text);

  return read === undefined || Requirement.write(read) === text;
};

const checkReadsBack = (requirement: Requirement): boolean =>
  Bun.deepEquals(Requirement.read(Requirement.write(requirement)), requirement, true);

describe('Requirement, for any text', () => {
  it('should read a requirement that writes back to the text, or none', () => {
    // Act
    const asserting = () => fc.assert(fc.property(requirementTexts, checkWritesBack));

    // Assert
    expect(asserting).not.toThrow();
  });

  it('should read back every requirement it writes', () => {
    // Act
    const asserting = () => fc.assert(fc.property(requirements, checkReadsBack));

    // Assert
    expect(asserting).not.toThrow();
  });
});
