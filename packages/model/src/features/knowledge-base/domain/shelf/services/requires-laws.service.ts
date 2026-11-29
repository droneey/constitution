import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import { Shelf } from '../value-objects';

const findingOf = (code: FindingCode, chapter: string, detail: readonly string[]): Finding =>
  createFinding(LawFamily.Dependencies, code, {
    detail,
    subject: chapter,
  });

type Chapter = NonNullable<ReturnType<Shelf['chapters']['get']>>;

const listRedundantFindings = (
  shelf: Shelf,
  chapter: string,
  found: Chapter,
): readonly Finding[] => {
  const givers = [
    ...new Set([
      ...found.requires,
      ...found.parents,
    ]),
  ];

  return [
    ...found.requires,
  ].flatMap((other) =>
    givers
      .filter(
        (through) =>
          through !== other &&
          Shelf.closeChapters(shelf, [
            through,
          ]).has(other),
      )
      .map((through) =>
        findingOf(FindingCode.RequiresRedundant, chapter, [
          other,
          through,
        ]),
      ),
  );
};

const listRequiresFindings = (shelf: Shelf): readonly Finding[] =>
  [
    ...shelf.chapters,
  ].flatMap(([chapter, found]) => {
    const required = [
      ...found.requires,
    ];

    return [
      ...required
        .filter((other) => Shelf.getRank(shelf, other) > found.rank)
        .map((other) =>
          findingOf(FindingCode.AgainstTheChain, chapter, [
            other,
          ]),
        ),
      ...required
        .filter((other) => found.parents.has(other))
        .map((other) =>
          findingOf(FindingCode.RequiresParent, chapter, [
            other,
          ]),
        ),
      ...required
        .filter((other) => Shelf.closeRequires(shelf, other).has(chapter))
        .map((other) =>
          findingOf(FindingCode.RequiresCycle, chapter, [
            other,
          ]),
        ),
      ...listRedundantFindings(shelf, chapter, found),
    ];
  });

export { listRequiresFindings };
