import type { RuleReference } from '../../declaration/value-objects';
import { Declaration } from '../../declaration/value-objects';
import type { Setter } from '../../parameter/value-objects';
import type { Placed } from '../../record/value-objects';
import type { BookId, ChapterId, Requirement } from '../../shelf/value-objects';
import { Shelf } from '../../shelf/value-objects';
import { getPlacedConditions } from '../value-objects';

const getHeldChapters = (shelf: Shelf, declaration: Declaration): ReadonlySet<ChapterId> =>
  Shelf.closeChapters(shelf, declaration.chapters);

const listDeclaredBooks = (shelf: Shelf, declaration: Declaration): ReadonlySet<BookId> =>
  new Set(
    declaration.books.flatMap((requirement) => [
      requirement.book,
      ...Shelf.listRequiredBooks(shelf, requirement.book),
    ]),
  );

const createDeclaredSetterCheck = (
  shelf: Shelf,
  declaration: Declaration,
): ((setter: Pick<Setter, 'book' | 'chapter'>) => boolean) => {
  const books: ReadonlySet<BookId | undefined> = listDeclaredBooks(shelf, declaration);
  const held = getHeldChapters(shelf, declaration);

  return (setter) => books.has(setter.book) && held.has(setter.chapter);
};

const checkIsNamed = (
  references: readonly RuleReference[],
  rule: {
    readonly book: BookId | undefined;
    readonly rule: string;
  },
): boolean =>
  references.some((reference) => reference.book === rule.book && reference.rule === rule.rule);

interface PlacedRule {
  readonly id: string;
  readonly placed: Placed;
}

const checkHoldsConditions = (shelf: Shelf, declaration: Declaration, placed: Placed): boolean => {
  const held = getHeldChapters(shelf, declaration);

  return [
    ...getPlacedConditions(shelf, placed),
  ].every((chapter) => held.has(chapter));
};

const checkIsSliceOf = (requirement: Requirement, placed: Placed): boolean =>
  requirement.book === placed.book && requirement.slice === placed.slice;

const checkIsRuleBound = (shelf: Shelf, declaration: Declaration, rule: PlacedRule): boolean => {
  const { placed } = rule;

  return (
    placed.slice !== undefined &&
    declaration.books.some((requirement) => checkIsSliceOf(requirement, placed)) &&
    checkHoldsConditions(shelf, declaration, placed) &&
    !checkIsNamed(declaration.off, {
      book: placed.book,
      rule: rule.id,
    }) &&
    !Declaration.checkIsAmong(declaration.offChapters, {
      book: placed.book,
      chapter: placed.home,
    })
  );
};

const checkMarkerApplies = (shelf: Shelf, declaration: Declaration, placed: Placed): boolean =>
  checkHoldsConditions(shelf, declaration, placed) &&
  (placed.slice === undefined ||
    declaration.books.some((listed) =>
      [
        listed,
        ...Shelf.listRequirements(shelf, listed.book),
      ].some((requirement) => checkIsSliceOf(requirement, placed)),
    ));

export { checkIsRuleBound, checkMarkerApplies, createDeclaredSetterCheck, getHeldChapters };
