import type { BookRecord } from '../../book/value-objects';
import { ReadBook } from '../../book/value-objects';
import type { ChapterRecord } from '../../chapter/value-objects';
import { RecordField } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily, writeFindingId } from '../../finding/value-objects';
import { RecordId } from '../../record/value-objects';
import { compareCodePoints } from '../../shared/utils';
import type { BookId, ChapterId } from '../../shelf/value-objects';
import { Requirement } from '../../shelf/value-objects';

interface JoinedBook {
  /** The books every requirement reached names that the library lacks; a found book that lacks a slice is not one. */
  readonly absent: readonly BookId[];
  readonly findings: readonly Finding[];
  readonly missing: readonly Requirement[];
  readonly read: ReadBook;
}

/** A book of the library that holds its record. */
interface FoundBook {
  readonly book: BookRecord;
  readonly read: ReadBook;
}

// Why: a found book's record lies at its chapter level, so a requirement of the whole book always finds its place.
const checkIsMissing = (found: ReadBook | undefined, requirement: Requirement): boolean =>
  found === undefined || !found.places.some((place) => place.slice === requirement.slice);

const findRequiredBooks = (
  own: ReadBook,
  library: readonly ReadBook[],
): {
  readonly absent: readonly BookId[];
  readonly missing: readonly Requirement[];
  readonly required: readonly FoundBook[];
} => {
  const ownId = own.book?.id;
  const byId = new Map(
    library.flatMap((read) =>
      read.book === undefined || read.book.id === ownId
        ? []
        : [
            [
              read.book.id,
              {
                book: read.book,
                read,
              },
            ] as const,
          ],
    ),
  );
  const required = new Map<string, FoundBook>();
  const missing: Requirement[] = [];
  const seen = new Set<string>();
  // Why: the books join in the order their requirements reach them, breadth first, so the first to hold a chapter gives it.
  const todo = (own.book?.requires ?? []).map((requirement) => ({
    by: ownId,
    requirement,
  }));

  for (let next = todo.shift(); next !== undefined; next = todo.shift()) {
    const { by, requirement } = next;
    const key = `${by}\u0000${Requirement.write(requirement)}`;
    const found = byId.get(requirement.book);
    const isMissing = checkIsMissing(found?.read, requirement);

    if (!seen.has(key)) {
      seen.add(key);

      if (found !== undefined && !required.has(requirement.book)) {
        required.set(requirement.book, found);
        todo.push(
          ...found.book.requires.map((each) => ({
            by: requirement.book,
            requirement: each,
          })),
        );
      }

      if (isMissing && by === ownId) {
        missing.push(requirement);
      }
    }
  }

  return {
    // Why: a requirement is reached where the own book or a found one states it, the order the walk reaches them in.
    absent: [
      ...new Set(
        [
          ...(own.book?.requires ?? []),
          ...[
            ...required.values(),
          ].flatMap((found) => found.book.requires),
        ]
          .map(({ book }) => book)
          .filter((book) => !byId.has(book)),
      ),
    ],
    missing,
    required: [
      ...required.values(),
    ],
  };
};

const joinChapters = (
  own: ReadBook,
  required: readonly FoundBook[],
): {
  readonly chapters: readonly ChapterRecord[];
  readonly context: ReadonlySet<ChapterId>;
  readonly findings: readonly Finding[];
} => {
  const ownId = own.book?.id;
  const chapters = new Map(
    own.chapters.map((chapter) => [
      chapter.id,
      chapter,
    ]),
  );
  const context = new Set<ChapterId>();
  const findings: Finding[] = [];

  for (const { book: record, read } of required) {
    const book = record.id;

    for (const chapter of [
      ...read.chapters,
    ].sort((a, b) => compareCodePoints(a.id, b.id))) {
      const held = chapters.get(chapter.id);

      if (held === undefined) {
        context.add(chapter.id);
        chapters.set(chapter.id, {
          ...chapter,
          sets: new Map(),
        });
      } else {
        if (
          !context.has(chapter.id) &&
          (held.layer !== chapter.layer || held.parent !== chapter.parent)
        ) {
          findings.push(
            createFinding(LawFamily.Books, FindingCode.ChapterDiffers, {
              detail: [
                writeFindingId(ownId),
                writeFindingId(book),
              ],
              subject: chapter.id,
            }),
          );
        }

        chapters.set(chapter.id, {
          ...held,
          requires: [
            ...new Set([
              ...held.requires,
              ...chapter.requires,
            ]),
          ],
        });
      }
    }
  }

  return {
    chapters: [
      ...chapters.values(),
    ],
    context,
    findings,
  };
};

const joinRequiredBooks = (own: ReadBook, library: readonly ReadBook[]): JoinedBook => {
  const ownId = own.book?.id;
  const found = findRequiredBooks(own, library);
  const qualified = found.required.map(({ read }) => ReadBook.qualify(read));
  const joined = joinChapters(own, found.required);

  return {
    absent: found.absent,
    findings: [
      ...found.missing.map((requirement) =>
        createFinding(LawFamily.Dependencies, FindingCode.NamesNothing, {
          detail: [
            'book',
            RecordField.Requires,
            Requirement.write(requirement),
          ],
          subject: writeFindingId(ownId),
        }),
      ),
      ...joined.findings,
    ],
    missing: found.missing,
    read: {
      ...own,
      chapters: joined.chapters,
      concepts: [
        ...own.concepts,
        ...qualified.flatMap((read) => read.concepts),
      ],
      context: {
        books: found.required.map(({ book }) => book),
        chapters: joined.context,
        rules: qualified.flatMap((read) => read.rules),
        settings: found.required.flatMap(({ book: record, read }) => {
          const book = record.id;

          return read.chapters.map((chapter) => ({
            book,
            chapter: {
              ...chapter,
              sets: new Map(
                [
                  ...chapter.sets,
                ].map(([parameter, setting]) => [
                  RecordId.qualifyIn(parameter, book),
                  {
                    ...setting,
                    holdsIn: setting.holdsIn.map((concept) => RecordId.qualifyIn(concept, book)),
                  },
                ]),
              ),
            },
          }));
        }),
      },
      factTypes: [
        ...own.factTypes,
        ...qualified.flatMap((read) => read.factTypes),
      ],
      markers: [
        ...own.markers,
        ...qualified.flatMap((read) => read.markers),
      ],
      parameters: [
        ...own.parameters,
        ...qualified.flatMap((read) => read.parameters),
      ],
    },
  };
};

export type { JoinedBook };
export { joinRequiredBooks };
