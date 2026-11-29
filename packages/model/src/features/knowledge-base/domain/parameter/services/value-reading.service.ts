import type { ReadBook } from '../../book/value-objects';
import { BookValues } from '../../contents/value-objects';
import type { Declaration } from '../../declaration/value-objects';
import type { Join } from '../../place/value-objects';
import { createDeclaredSetterCheck, getHeldChapters } from '../../scope/services';
import type { ChapterId } from '../../shelf/value-objects';
import { Shelf } from '../../shelf/value-objects';
import type { ValueReading, ValuesInForce } from '../value-objects';
import { ConceptPlaces, findValuesInForce, ParameterStatus } from '../value-objects';

const findBookValueInForce = (read: ReadBook, reading: ValueReading): ValuesInForce => {
  const values = BookValues.create(read);
  const parameter = values.parameters.get(reading.parameter);

  if (parameter === undefined) {
    return {
      status: ParameterStatus.Unknown,
    };
  }

  const declared = Shelf.closeChapters(values.shelf, reading.declared);
  const setters = values.settings.get(reading.parameter) ?? [];
  const { path } = reading;
  const join = BookValues.createHeldJoin(values, {
    chapters: declared,
    globMarkers: BookValues.listGlobMarkers(values, read.markers),
  });

  const inForce = findValuesInForce(values.shelf, {
    concepts: {
      homes: values.homes.homes,
      places: ConceptPlaces.atPath(setters, join, path),
    },
    conditions: Shelf.closeChapters(values.shelf, reading.conditions),
    declared,
    parameter,
    path,
    setters,
  });

  return {
    status: ParameterStatus.Known,
    values: inForce,
  };
};

/** A reading of a parameter in a unit: the reader's conditions, the unit's places, the parameter and the file or none. */
interface UnitValueReading {
  readonly conditions: ReadonlySet<ChapterId>;
  readonly join: Pick<Join, 'decide'>;
  readonly parameter: string;
  readonly path: string | undefined;
}

const findUnitValueInForce = (
  values: BookValues,
  declaration: Declaration,
  reading: UnitValueReading,
): ValuesInForce => {
  const parameter = values.parameters.get(reading.parameter);

  if (parameter === undefined) {
    return {
      status: ParameterStatus.Unknown,
    };
  }

  const { path } = reading;
  const setters =
    values.settings
      .get(reading.parameter)
      ?.filter(createDeclaredSetterCheck(values.shelf, declaration)) ?? [];

  return {
    status: ParameterStatus.Known,
    values: findValuesInForce(values.shelf, {
      concepts: {
        homes: values.homes.homes,
        places: ConceptPlaces.atPath(setters, reading.join, path),
      },
      conditions: reading.conditions,
      declared: getHeldChapters(values.shelf, declaration),
      parameter,
      path,
      setters,
    }),
  };
};

export { findBookValueInForce, findUnitValueInForce };
