import { ConceptGraph } from '../../concept/value-objects';
import { BookLiterals } from '../../contents/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import { Place, Placed, RecordId } from '../../record/value-objects';
import { createPlaceSight } from '../../scope/value-objects';
import { compareCodePoints } from '../../shared/utils';
import { Shelf } from '../../shelf/value-objects';
import type { BookWords } from '../../vocabulary/value-objects';
import { normalizeWord } from '../../vocabulary/value-objects';
import { ParameterType } from '../value-objects';

interface Collision {
  readonly first: string;
  readonly place: string;
  readonly second: string;
  readonly word: string;
}

const listMeetings = (
  words: BookWords,
  literals: BookLiterals,
  place: Place,
): readonly Collision[] => {
  const sees = createPlaceSight(
    words.shelf,
    Placed.create(words.book, {
      place,
      // Stryker disable next-line ArrayDeclaration: no record lies in a chapter of the mutant's text
      with: [],
    }),
  );
  const chapters = Shelf.closeChapters(words.shelf, [
    place.chapter,
  ]);
  const byWord = new Map<string, string[]>();

  for (const parameter of [
    ...literals.parameters.values(),
  ]
    .filter(
      (record) =>
        (record.type === ParameterType.Text || record.type === ParameterType.List) &&
        sees(
          Placed.create(words.book, {
            id: record.id,
            place: record.place,
            // Stryker disable next-line ArrayDeclaration: a place's sight reads no chapter of the named record's with
            with: [],
          }),
        ),
    )
    .map((record) => record.id)
    .sort(compareCodePoints)) {
    for (const word of BookLiterals.listParameterWords(literals, parameter, {
      chapters,
      isScalar: false,
    })) {
      const key = normalizeWord(word);

      byWord.set(key, [
        ...new Set([
          ...(byWord.get(key) ?? []),
          parameter,
        ]),
      ]);
    }
  }

  return [
    ...byWord,
  ].flatMap(([word, parameters]) =>
    parameters.flatMap((first, index) =>
      parameters.slice(index + 1).map((second) => ({
        first,
        place: Place.getName(place),
        second,
        word,
      })),
    ),
  );
};

const listCollisionFindings = (
  words: BookWords,
  literals: BookLiterals,
  places: readonly Place[],
): readonly Finding[] => {
  const subjects = BookLiterals.listParameterSubjects(literals);
  const found = new Map<string, Collision>();

  for (const collision of places.flatMap((place) => listMeetings(words, literals, place))) {
    const key = `${collision.first}\u0000${collision.second}`;

    if (!found.has(key)) {
      found.set(key, collision);
    }
  }

  return [
    ...found.values(),
  ]
    .filter(({ first, second }) => {
      const firstSubjects = [
        ...(subjects.get(first) ?? []),
      ];
      const secondSubjects = [
        ...(subjects.get(second) ?? []),
      ];

      return (
        firstSubjects.length === 0 ||
        secondSubjects.length === 0 ||
        (!firstSubjects.some((concept) => secondSubjects.includes(concept)) &&
          firstSubjects.some((one) =>
            secondSubjects.some((other) => ConceptGraph.checkIsKin(words.graph, one, other)),
          ))
      );
    })
    .map((collision) => {
      // Why: the finding lies on this book's parameter, since the other is a required book's.
      const [subject, other] = RecordId.checkIsQualified(collision.first)
        ? [
            collision.second,
            collision.first,
          ]
        : [
            collision.first,
            collision.second,
          ];

      return createFinding(LawFamily.Values, FindingCode.ParameterCollision, {
        detail: [
          other,
          collision.word,
          collision.place,
        ],
        subject,
      });
    });
};

export { listCollisionFindings };
