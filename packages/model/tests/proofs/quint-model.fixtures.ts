import type { Declaration } from '../../src/features/knowledge-base/domain/declaration/value-objects';
import type {
  ConceptPlaces,
  Parameter,
  Setter,
  Value,
} from '../../src/features/knowledge-base/domain/parameter/value-objects';
import {
  Tighten,
  ValueKind,
} from '../../src/features/knowledge-base/domain/parameter/value-objects';
import type { Placed } from '../../src/features/knowledge-base/domain/record/value-objects';
import { Place } from '../../src/features/knowledge-base/domain/record/value-objects';
import type {
  Requirement,
  Shelf,
} from '../../src/features/knowledge-base/domain/shelf/value-objects';
import { BookId, ChapterId } from '../../src/features/knowledge-base/domain/shelf/value-objects';
import { buildBookId } from '../../src/features/knowledge-base/domain/shelf/value-objects/__tests__/shelf.fixtures';
import {
  readEntries,
  readFields,
  readMembers,
  readText,
  readTexts,
  readWhole,
  sortKeys,
} from './itf.fixtures';

type OrderedTighten = Parameters<typeof Value.combine>[1];

const orderedTightens: readonly OrderedTighten[] = [
  Tighten.Higher,
  Tighten.Lower,
  Tighten.Subset,
  Tighten.Superset,
];

// Why: the Quint spec spells the chapter level as the empty slice.
const readSlice = (raw: unknown, where: string): string | undefined => {
  const text = readText(raw, where);

  return text === '' ? undefined : text;
};

// Why: the spec names the book being read by the empty text, which is no book's id.
const readBookId = (raw: unknown, where: string): BookId | undefined =>
  BookId.read(readText(raw, where));

const readChapterId = (raw: unknown, where: string): ChapterId =>
  ChapterId.create(readText(raw, where));

const readChapterIds = (raw: unknown, where: string): ReadonlySet<ChapterId> =>
  new Set(ChapterId.readAll(readTexts(raw, where)));

const readValue = (raw: unknown, where: string): Value => {
  const variant = readFields(raw, where);
  const tag = readText(variant.tag, `${where}.tag`);

  if (tag === 'Num') {
    return {
      kind: ValueKind.Number,
      number: readWhole(variant.value, where),
    };
  }

  if (tag === 'Text') {
    return {
      kind: ValueKind.Text,
      text: readText(variant.value, where),
    };
  }

  return {
    items: [
      ...readTexts(variant.value, where),
    ].sort(),
    kind: ValueKind.List,
  };
};

const readValues = (raw: unknown, where: string): Value[] =>
  readMembers(raw, where).map((member) => readValue(member, where));

const readTighten = (raw: unknown, where: string): Tighten => {
  const tag = readText(readFields(raw, where).tag, where).toLowerCase();
  const found = Object.values(Tighten).find((tighten) => tighten === tag);

  if (found === undefined) {
    throw new Error(`${where}: no direction ${tag}`);
  }

  return found;
};

const readOrderedTighten = (raw: unknown, where: string): OrderedTighten => {
  const tighten = readTighten(raw, where);
  const found = orderedTightens.find((ordered) => ordered === tighten);

  if (found === undefined) {
    throw new Error(`${where}: ${tighten} is not ordered`);
  }

  return found;
};

const readRequirement = (raw: unknown, where: string): Requirement => {
  const fields = readFields(raw, where);

  return {
    book: buildBookId(readText(fields.book, where)),
    slice: readSlice(fields.slice, where),
  };
};

const readShelf = (raw: unknown): Shelf => {
  const fields = readFields(raw, 'shelf');

  return {
    books: new Map(
      readEntries(fields.books, 'books').map(([book, found]) => [
        BookId.read(book),
        {
          requires: new Set(
            readMembers(readFields(found, book).requires, book).map((member) =>
              readRequirement(member, book),
            ),
          ),
        },
      ]),
    ),
    chapters: new Map(
      readEntries(fields.chapters, 'chapters').map(([chapter, found]) => {
        const chapterFields = readFields(found, chapter);

        return [
          ChapterId.create(chapter),
          {
            parents: readChapterIds(chapterFields.parent, chapter),
            rank: readWhole(chapterFields.rank, chapter),
            requires: readChapterIds(chapterFields.requires, chapter),
          },
        ];
      }),
    ),
  };
};

const readPlaced = (raw: unknown, where: string): Placed => {
  const fields = readFields(raw, where);

  return {
    book: readBookId(fields.book, where),
    home: readChapterId(fields.home, where),
    ruleConditions: readChapterIds(fields.ruleConditions, where),
    slice: readSlice(fields.slice, where),
    with: readChapterIds(fields.with, where),
  };
};

const readPlaceName = (raw: unknown, where: string): string => {
  const fields = readFields(raw, where);

  return Place.getQualifiedName(
    {
      chapter: readChapterId(fields.chapter, where),
      slice: readSlice(fields.slice, where),
    },
    readBookId(fields.book, where),
  );
};

const readOverrides = (
  raw: unknown,
  where: string,
): {
  readonly book: BookId;
  readonly rule: string;
}[] =>
  readMembers(raw, where).map((member) => {
    if (!Array.isArray(member)) {
      throw new Error(`${where}: not a pair`);
    }

    return {
      book: buildBookId(readText(member[0], where)),
      rule: readText(member[1], where),
    };
  });

const readDeclaration = (raw: unknown): Declaration => {
  const fields = readFields(raw, 'declaration');

  return {
    books: readMembers(fields.books, 'declaration').map((member) =>
      readRequirement(member, 'books'),
    ),
    chapters: readChapterIds(fields.chapters, 'declaration'),
    lowered: readOverrides(fields.lowers, 'lowers'),
    loweredChapters: [],
    off: readOverrides(fields.offs, 'offs'),
    offChapters: readOverrides(fields.offChapters, 'offChapters').map(({ book, rule }) => ({
      book,
      chapter: rule,
    })),
  };
};

const readConcepts = (raw: unknown): ConceptPlaces => {
  const fields = readFields(raw, 'concepts');

  return {
    homes: new Map(
      readEntries(fields.home, 'homes').map(([concept, home]) => [
        concept,
        readChapterId(home, concept),
      ]),
    ),
    places: new Map(
      readEntries(fields.place, 'places').map(([concept, paths]) => [
        concept,
        readTexts(paths, concept),
      ]),
    ),
  };
};

const readParameter = (raw: unknown, where: string): Parameter => {
  const fields = readFields(raw, where);

  return {
    fallback: readValues(fields.default, where)[0],
    tighten: readTighten(fields.tighten, where),
  };
};

const readSetter = (raw: unknown): Setter => {
  const fields = readFields(raw, 'setter');

  return {
    book: readBookId(fields.book, 'setter'),
    chapter: readChapterId(fields.chapter, 'setter'),
    holdsIn: readTexts(fields.holdsIn, 'setter'),
    value: readValue(fields.value, 'setter'),
  };
};

const getValueKey = (given: Value): string => {
  if (given.kind === ValueKind.Number) {
    return `number:${given.number}`;
  }

  return given.kind === ValueKind.Text ? `text:${given.text}` : `list:${given.items.join(',')}`;
};

// Why: a set of values has no order, so a list is compared sorted.
const sortValues = (values: Iterable<Value>): string[] =>
  sortKeys(
    [
      ...values,
    ].map(getValueKey),
  );

export type { OrderedTighten };
export {
  readChapterIds,
  readConcepts,
  readDeclaration,
  readOrderedTighten,
  readParameter,
  readPlaced,
  readPlaceName,
  readSetter,
  readShelf,
  readValues,
  sortValues,
};
