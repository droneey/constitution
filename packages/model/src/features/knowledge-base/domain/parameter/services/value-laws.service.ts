import type { ReadBook } from '../../book/value-objects';
import { ConceptGraph } from '../../concept/value-objects';
import type { Contents } from '../../contents/value-objects';
import { getRuleName } from '../../contents/value-objects';
import type { Declaration } from '../../declaration/value-objects';
import type { Finding } from '../../finding/value-objects';
import {
  createFinding,
  FindingCode,
  FindingReason,
  LawFamily,
  listDistinctFindings,
} from '../../finding/value-objects';
import { MarkerPattern } from '../../marker/value-objects';
import { checkIsBound, createDeclaredSetterCheck, getHeldChapters } from '../../scope/services';
import { getConditions } from '../../scope/value-objects';
import { compareCodePoints } from '../../shared/utils';
import { ChapterId, coreChapter, Shelf } from '../../shelf/value-objects';
import type { Setter } from '../value-objects';
import { checkOutranks, findValuesInForce, Tighten, Value } from '../value-objects';

const checkIsEverywhere = (setter: Setter): boolean =>
  setter.chapter === coreChapter || setter.holdsIn.size === 0;

const checkCovers = (contents: Contents, held: Setter, setter: Setter): boolean =>
  checkIsEverywhere(held) ||
  (!checkIsEverywhere(setter) &&
    [
      ...setter.holdsIn,
    ].every((concept) =>
      [
        ...held.holdsIn,
      ].some((kind) => ConceptGraph.checkIsKindOf(contents.concepts, concept, kind)),
    ));

const checkPlacesMeet = (contents: Contents, a: Setter, b: Setter): boolean => {
  const placeOf = (concept: string): ReadonlySet<string> =>
    contents.homes.places.get(concept) ?? new Set();

  return (
    checkIsEverywhere(a) ||
    checkIsEverywhere(b) ||
    [
      ...a.holdsIn,
    ].some((x) =>
      [
        ...b.holdsIn,
      ].some(
        (y) =>
          ConceptGraph.checkIsKin(contents.concepts, x, y) ||
          [
            ...placeOf(x),
          ].some((path) => placeOf(y).has(path)),
      ),
    )
  );
};

const listSetters = (contents: Contents, parameter: string): readonly Setter[] =>
  contents.settings.get(parameter) ?? [];

type OrderedTighten = Parameters<typeof Value.combine>[1];

const checkAddsNothing = (base: Value, added: Value, tighten: OrderedTighten): boolean => {
  const joined = Value.combine(
    [
      base,
      added,
    ],
    tighten,
  );

  // Stryker disable next-line ConditionalExpression: a value of the parameter's kind always combines into one
  return joined !== undefined && Value.checkIsSame(joined, base);
};

const listWithoutEffectFindings = (contents: Contents, parameterId: string): readonly Finding[] => {
  const parameter = contents.parameters.get(parameterId);

  if (parameter === undefined || parameter.tighten === Tighten.Unordered) {
    return [];
  }

  const { tighten } = parameter;
  const setters = listSetters(contents, parameterId);

  return listDistinctFindings(
    setters.flatMap((setter) => {
      const books = new Set([
        setter.book,
        ...Shelf.listRequiredBooks(contents.shelf, setter.book),
      ]);
      const closure = new Set([
        ...Shelf.closeChapters(contents.shelf, [
          setter.chapter,
        ]),
        ...Shelf.getAncestors(contents.shelf, setter.chapter),
      ]);
      const candidates = [
        ...(parameter.fallback === undefined
          ? []
          : [
              {
                label: FindingReason.Default,
                value: parameter.fallback,
              },
            ]),
        ...setters
          .filter(
            (other) =>
              other !== setter &&
              books.has(other.book) &&
              closure.has(other.chapter) &&
              checkCovers(contents, other, setter),
          )
          .map((other) => ({
            label: other.chapter,
            value: other.value,
          }))
          .sort((a, b) => compareCodePoints(a.label, b.label)),
      ].filter(
        (candidate) =>
          Value.combine(
            [
              candidate.value,
            ],
            tighten,
          ) !== undefined,
      );
      const held = Value.combine(
        candidates.map((candidate) => candidate.value),
        tighten,
      );
      // Why: the reference names the first value that alone leaves this one nothing to add, or else every value it
      // weighed, so a reader sees what the value adds nothing to.
      const alone = candidates.find(
        (candidate) =>
          !Value.checkIsSame(candidate.value, setter.value) &&
          checkAddsNothing(candidate.value, setter.value, tighten),
      );

      return held !== undefined &&
        !Value.checkIsSame(held, setter.value) &&
        checkAddsNothing(held, setter.value, tighten)
        ? [
            createFinding(LawFamily.Values, FindingCode.SetWithoutEffect, {
              detail: [
                parameterId,
                ...(alone === undefined
                  ? candidates.map((candidate) => candidate.label)
                  : [
                      alone.label,
                    ]),
              ],
              subject: setter.chapter,
            }),
          ]
        : [];
    }),
  );
};

interface DeclaredReading {
  readonly declaration: Declaration;
  readonly name: string;
  readonly readers: readonly ReadonlySet<ChapterId>[];
}

const listClashFindings = (
  contents: Contents,
  parameterId: string,
  reading: DeclaredReading,
): readonly Finding[] => {
  const parameter = contents.parameters.get(parameterId);
  const held = getHeldChapters(contents.shelf, reading.declaration);
  const present = listSetters(contents, parameterId).filter(
    createDeclaredSetterCheck(contents.shelf, reading.declaration),
  );
  const isRead = reading.readers.some((reader) =>
    [
      ...reader,
    ].every((chapter) => held.has(chapter)),
  );

  const checkSettles = (third: Setter, a: Setter, b: Setter): boolean =>
    third !== a &&
    third !== b &&
    (checkOutranks(contents.shelf, third, a) || checkOutranks(contents.shelf, third, b)) &&
    (checkCovers(contents, third, a) || checkCovers(contents, third, b));

  const isClash =
    parameter?.tighten === Tighten.Unordered &&
    isRead &&
    present.some((a) =>
      present.some(
        (b) =>
          !(
            Value.checkIsSame(a.value, b.value) ||
            checkOutranks(contents.shelf, a, b) ||
            checkOutranks(contents.shelf, b, a)
          ) &&
          checkPlacesMeet(contents, a, b) &&
          !present.some((third) => checkSettles(third, a, b)),
      ),
    );

  return isClash
    ? [
        createFinding(LawFamily.Values, FindingCode.SetClash, {
          detail: [
            reading.name,
          ],
          subject: parameterId,
        }),
      ]
    : [];
};

const listUnsetFindings = (contents: Contents, reading: DeclaredReading): readonly Finding[] => {
  const held = getHeldChapters(contents.shelf, reading.declaration);

  return [
    ...contents.rules,
  ].flatMap(([rule, facts]) => {
    const placed = contents.records.get(getRuleName(rule))?.placed;

    if (
      placed === undefined ||
      !checkIsBound(contents.shelf, reading.declaration, {
        id: rule,
        placed,
      })
    ) {
      return [];
    }

    return [
      ...facts.parameters,
    ]
      .filter((parameterId) => {
        const parameter = contents.parameters.get(parameterId);

        return (
          parameter !== undefined &&
          parameter.fallback === undefined &&
          findValuesInForce(contents.shelf, {
            concepts: contents.homes,
            conditions: getConditions(contents.shelf, placed),
            declared: held,
            parameter,
            path: undefined,
            setters: listSetters(contents, parameterId).filter(
              createDeclaredSetterCheck(contents.shelf, reading.declaration),
            ),
          }).length === 0
        );
      })
      .map((parameterId) =>
        createFinding(LawFamily.Values, FindingCode.ValueUnset, {
          detail: [
            rule,
            parameterId,
          ],
          subject: reading.name,
        }),
      );
  });
};

const listReaders = (
  read: ReadBook,
  contents: Contents,
): ReadonlyMap<string, readonly ReadonlySet<ChapterId>[]> => {
  const readers = new Map<string, ReadonlySet<ChapterId>[]>();

  const add = (parameters: Iterable<string>, conditions: ReadonlySet<ChapterId>): void => {
    for (const parameter of parameters) {
      readers.set(parameter, [
        ...(readers.get(parameter) ?? []),
        conditions,
      ]);
    }
  };

  for (const [rule, facts] of contents.rules) {
    const placed = contents.records.get(getRuleName(rule))?.placed;

    if (placed !== undefined) {
      add(facts.parameters, getConditions(contents.shelf, placed));
    }
  }

  for (const marker of read.markers) {
    add(
      MarkerPattern.listParameterReads(marker.pattern),
      Shelf.closeChapters(contents.shelf, [
        marker.place.chapter,
        ...ChapterId.readAll(marker.with),
      ]),
    );
  }

  return readers;
};

export { listClashFindings, listReaders, listUnsetFindings, listWithoutEffectFindings };
