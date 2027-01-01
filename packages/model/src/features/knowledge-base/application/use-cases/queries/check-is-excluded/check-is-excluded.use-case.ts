import { checkIsExcluded } from '../../../../domain/unit/services';
import type { UnitText } from '../../shared/read-units';
import { readUnits } from '../../shared/read-units';
import type { ReadingDependencies } from '../read-book';

/** A project's declarations, and a path from its root. */
interface ExcludeQuestion {
  readonly declarations: readonly UnitText[];
  readonly path: string;
}

/**
 * Checks whether a path from a project's root lies under the `exclude` of a unit that holds it,
 * read as a file's path, so the rules leave it out; a declaration under such `exclude` is no unit,
 * so its own `exclude` leaves nothing out.
 */
const createCheckIsExcluded =
  (ports: ReadingDependencies) =>
  (input: ExcludeQuestion): boolean =>
    checkIsExcluded(readUnits(ports, input.declarations), input.path);

export type { ExcludeQuestion };
export { createCheckIsExcluded };
