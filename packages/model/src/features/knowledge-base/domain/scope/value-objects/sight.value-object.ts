import type { Placed, Sighting } from '../../record/value-objects';
import type { ChapterId } from '../../shelf/value-objects';
import { Shelf } from '../../shelf/value-objects';

type Sight = (named: Placed) => boolean;

const getPlacedConditions = (shelf: Shelf, record: Placed): ReadonlySet<ChapterId> =>
  Shelf.closeChapters(shelf, [
    record.home,
    ...record.with,
    ...record.ruleConditions,
  ]);

const createPlaceSight = (shelf: Shelf, reader: Placed): Sight => {
  const conditions = getPlacedConditions(shelf, reader);
  const requirements = [
    ...Shelf.listRequirements(shelf, reader.book),
  ];

  return (named) => {
    if (!conditions.has(named.home)) {
      return false;
    }

    if (named.book === reader.book) {
      return named.slice === undefined || named.slice === reader.slice;
    }

    return requirements.some(
      (requirement) =>
        requirement.book === named.book &&
        (named.slice === undefined || requirement.slice === named.slice),
    );
  };
};

const createSight = (shelf: Shelf, reader: Placed): Sight => {
  const conditions = getPlacedConditions(shelf, reader);
  const seesPlace = createPlaceSight(shelf, reader);

  return (named) =>
    seesPlace(named) &&
    [
      ...named.with,
    ].every((chapter) => conditions.has(chapter));
};

const checkIsPlaceSeen = (shelf: Shelf, { named, reader }: Sighting): boolean =>
  createPlaceSight(shelf, reader)(named);

const checkIsInScope = (shelf: Shelf, { named, reader }: Sighting): boolean =>
  createSight(shelf, reader)(named);

export type { Sight };
export { checkIsInScope, checkIsPlaceSeen, createPlaceSight, createSight, getPlacedConditions };
