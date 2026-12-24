import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import type { BookPath } from '../shelf.value-object';
import { BookId, BookItem, ChapterId, Requirement, Shelf } from '../shelf.value-object';
import {
  buildBookId,
  buildChapterIds,
  buildRequirement,
  buildShelf,
  shelf,
} from './shelf.fixtures';

const buildBookPath = (path: string, slice?: string): BookPath => ({
  path,
  slice,
});

describe.each([
  {
    name: 'BookId.read',
    read: BookId.read,
    text: 'std',
  },
  {
    name: 'ChapterId.read',
    read: ChapterId.read,
    text: 'react',
  },
])('$name', ({ read, text }) => {
  it('should read an id from a text that is not empty', () => {
    // Act
    const id: string | undefined = read(text);

    // Assert
    expect(id).toBe(text);
  });

  it('should read none from an empty text', () => {
    // Act
    const id = read('');

    // Assert
    expect(id).toBeUndefined();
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
      ...buildChapterIds('react', 'web'),
    ]);
  });

  it('should hold an empty chapter id the model spells for a defect', () => {
    // Act
    const spell = (): ChapterId => ChapterId.create('');

    // Assert
    expect(spell).toThrow(RangeError);
  });

  it.each([
    {
      condition: 'the shelf holds the chapter',
      isAmong: true,
      text: 'react',
    },
    {
      condition: 'the shelf holds no such chapter',
      isAmong: false,
      text: 'unknown',
    },
    {
      condition: 'the text is empty',
      isAmong: false,
      text: '',
    },
  ])(
    "should hold a text among the shelf's chapters: $isAmong when $condition",
    ({ isAmong, text }) => {
      // Act
      const answer = ChapterId.checkIsAmong(text, shelf.chapters);

      // Assert
      expect(answer).toBe(isAmong);
    },
  );

  it('should put the items of core first, the others after in their order', () => {
    // Act
    const ordered = ChapterId.listCoreFirst(
      [
        ...buildChapterIds('react', 'core', 'web'),
      ],
      (chapter) => chapter,
    );

    // Assert
    expect(ordered).toStrictEqual([
      ...buildChapterIds('core', 'react', 'web'),
    ]);
  });
});

describe('Requirement.read', () => {
  it.each<{
    readonly condition: string;
    readonly slice: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'a book and a slice',
      slice: '_code',
      text: 'std:code',
    },
    {
      condition: 'a book alone',
      slice: undefined,
      text: 'std',
    },
  ])('should read a text that names $condition', ({ slice, text }) => {
    // Act
    const read = Requirement.read(text);

    // Assert
    expect(read).toStrictEqual({
      book: buildBookId('std'),
      slice,
    });
  });

  it.each(
    Object.entries({
      ':code': 'it names no book',
      Std: 'its book is no id',
      'std/_code': "it names the slice by its folder's name",
      'std:_code': 'its slice keeps the slice mark',
      'std:code/extra': 'it names a part past the slice',
    }),
  )('should read no requirement from %s, since %s', (text) => {
    // Act
    const read = Requirement.read(text);

    // Assert
    expect(read).toBeUndefined();
  });
});

describe('BookItem.read', () => {
  it.each<{
    readonly condition: string;
    readonly listed: BookItem;
    readonly text: string;
  }>([
    {
      condition: 'a book by its id',
      listed: buildRequirement('std:code'),
      text: 'std:code',
    },
    {
      condition: 'a book by its path and a slice',
      listed: buildBookPath('./node_modules/@acme/book', '_code'),
      text: './node_modules/@acme/book:code',
    },
    {
      condition: 'a book by its path alone',
      listed: buildBookPath('./node_modules/acme'),
      text: './node_modules/acme',
    },
    {
      condition: "a slice of the unit's own folder",
      listed: buildBookPath('.', '_code'),
      text: '.:code',
    },
    {
      condition: 'a book by a path one folder of which only starts like a slice',
      listed: buildBookPath('./_vendor/acme'),
      text: './_vendor/acme',
    },
  ])('should read a text that names $condition', ({ listed, text }) => {
    // Act
    const read = BookItem.read(text);

    // Assert
    expect(read).toStrictEqual(listed);
  });

  it.each(
    Object.entries({
      '.': "it is the unit's folder alone",
      '../acme:code': 'its path starts above the unit',
      './': 'its path ends in a slash',
      './node_modules/acme/_code': "its path ends at a slice's folder",
      './node_modules/acme:': 'its slice is empty',
      './node_modules/acme:Code': 'its slice is no id',
      './vendor/../../acme': 'its path climbs out of the unit',
      './vendor/./acme': 'its path holds a folder of one dot',
      './vendor//acme': 'its path holds an empty folder',
    }),
  )('should read no book from %s, since %s', (text) => {
    // Act
    const read = BookItem.read(text);

    // Assert
    expect(read).toBeUndefined();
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
      buildBookPath('./node_modules/acme'),
      buildRequirement('corp'),
    ]);

    // Assert
    expect(requirements).toStrictEqual([
      buildRequirement('std:code'),
      buildRequirement('corp'),
    ]);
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
    readonly closed: ReadonlySet<ChapterId>;
    readonly condition: string;
    readonly start: ReadonlySet<ChapterId>;
  }>([
    {
      closed: buildChapterIds('core', 'react', 'typescript', 'javascript'),
      condition: 'a chapter requires others',
      start: buildChapterIds('react'),
    },
    {
      closed: buildChapterIds('core', 'web-http', 'web'),
      condition: 'a chapter lies in a folder of another',
      start: buildChapterIds('web-http'),
    },
    {
      closed: buildChapterIds('core', 'unknown'),
      condition: 'a chapter is no chapter of the shelf',
      start: buildChapterIds('unknown'),
    },
    {
      closed: buildChapterIds('core'),
      condition: 'no chapter is given',
      start: buildChapterIds(),
    },
  ])(
    'should hold each chapter, its parents, what it requires and core when $condition',
    ({ closed, start }) => {
      // Act
      const chapters = Shelf.closeChapters(shelf, start);

      // Assert
      expect(chapters).toStrictEqual(closed);
    },
  );
});

describe('Shelf.closeRequires', () => {
  it.each<{
    readonly chapter: string;
    readonly condition: string;
    readonly required: ReadonlySet<ChapterId>;
  }>([
    {
      chapter: 'react',
      condition: 'it requires a chain of chapters',
      required: buildChapterIds('typescript', 'javascript'),
    },
    {
      chapter: 'web-http',
      condition: 'it lies in a folder of another and requires none',
      required: buildChapterIds(),
    },
    {
      chapter: 'go',
      condition: 'the chapter is not on the shelf',
      required: buildChapterIds(),
    },
  ])(
    'should follow only what the chapter requires, never its folder parent, when $condition',
    ({ chapter, required }) => {
      // Act
      const chapters = Shelf.closeRequires(shelf, ChapterId.create(chapter));

      // Assert
      expect(chapters).toStrictEqual(required);
    },
  );
});

describe('Shelf.getAncestors', () => {
  it.each<{
    readonly ancestors: ReadonlySet<ChapterId>;
    readonly chapter: string;
    readonly condition: string;
  }>([
    {
      ancestors: buildChapterIds('web'),
      chapter: 'web-http',
      condition: 'it lies in a folder of another',
    },
    {
      ancestors: buildChapterIds(),
      chapter: 'go',
      condition: 'the chapter is not on the shelf',
    },
  ])(
    'should give the folder parents of a chapter, closed, when $condition',
    ({ ancestors, chapter }) => {
      // Act
      const found = Shelf.getAncestors(shelf, ChapterId.create(chapter));

      // Assert
      expect(found).toStrictEqual(ancestors);
    },
  );
});

describe('Shelf.checkIsMoreSpecific', () => {
  it.each([
    {
      chapter: 'react',
      condition: 'it requires the other',
      isMoreSpecific: true,
      than: 'typescript',
    },
    {
      chapter: 'web-http',
      condition: 'it lies in the folder of the other',
      isMoreSpecific: true,
      than: 'web',
    },
    {
      chapter: 'typescript',
      condition: 'the other requires it',
      isMoreSpecific: false,
      than: 'react',
    },
    {
      chapter: 'python',
      condition: 'the two are unrelated',
      isMoreSpecific: false,
      than: 'javascript',
    },
  ])(
    'should hold a chapter more specific than another: $isMoreSpecific when $condition',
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
    readonly required: readonly BookId[];
  }>([
    {
      book: 'acme',
      condition: 'it requires another',
      required: [
        buildBookId('std'),
      ],
    },
    {
      book: 'std',
      condition: 'it requires none',
      required: [],
    },
    {
      book: 'loop-a',
      condition: 'it requires a book that requires it back',
      required: [
        buildBookId('loop-b'),
      ],
    },
  ])(
    'should give the books a book requires, never itself, when $condition',
    ({ book, required }) => {
      // Arrange
      const looped = buildShelf('{}', '{ loop-a: [loop-b], loop-b: [loop-a] }');

      // Act
      const books = Shelf.listRequiredBooks(looped, buildBookId(book));

      // Assert
      expect(books).toStrictEqual(new Set(required));
    },
  );
});

describe('Shelf.listRequirements', () => {
  it.each<{
    readonly book: BookId | undefined;
    readonly condition: string;
    readonly requirements: readonly Requirement[];
  }>([
    {
      book: buildBookId('acme'),
      condition: 'it requires a slice of another',
      requirements: [
        buildRequirement('std:code'),
      ],
    },
    {
      book: buildBookId('app'),
      condition: 'it requires a book that requires a slice of another',
      requirements: [
        buildRequirement('acme'),
        buildRequirement('std:code'),
      ],
    },
    {
      book: buildBookId('std'),
      condition: 'it requires none',
      requirements: [],
    },
    {
      book: buildBookId('go'),
      condition: 'the book is not on the shelf',
      requirements: [],
    },
    {
      book: undefined,
      condition: 'no book is read, though a book with no id requires one',
      requirements: [],
    },
  ])(
    'should give every requirement the book reaches, through the books it requires, when $condition',
    ({ book, requirements }) => {
      // Arrange
      const extended = buildShelf('{}', '{ app: [acme], "": ["std:code"] }');

      // Act
      const reached = Shelf.listRequirements(extended, book);

      // Assert
      expect(reached).toStrictEqual(new Set(requirements));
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
