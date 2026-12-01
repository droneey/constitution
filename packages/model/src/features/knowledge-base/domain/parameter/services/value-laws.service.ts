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
import { checkIsRuleBound, createDeclaredSetterCheck, getHeldChapters } from '../../scope/services';
import { getPlacedConditions } from '../../scope/value-objects';
import { compareCodePoints } from '../../shared/utils';
import { ChapterId, coreChapter, Shelf } from '../../shelf/value-objects';
import type { Setter } from '../value-objects';
import { checkSetterOutranks, findValuesInForce, Tighten, Value } from '../value-objects';

const checkIsEverywhere = (setter: Setter): boolean =>
  setter.chapter === coreChapter || setter.holdsIn.size === 0;

const checkCovers = (
  contents: Contents,
  {
    held,
    setter,
  }: {
    readonly held: Setter;
    readonly setter: Setter;
  },
): boolean =>
  checkIsEverywhere(held) ||
  (!checkIsEverywhere(setter) &&
    [
      ...setter.holdsIn,
    ].every((concept) =>
      [
        ...held.holdsIn,
      ].some((kind) =>
        ConceptGraph.checkIsKindOf(contents.concepts, {
          concept,
          genus: kind,
        }),
      ),
    ));

const checkPlacesMeet = (contents: Contents, a: Setter, b: Setter): boolean => {
  const findPlace = (concept: string): ReadonlySet<string> =>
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
            ...findPlace(x),
          ].some((path) => findPlace(y).has(path)),
      ),
    )
  );
};

const listSetters = (contents: Contents, parameter: string): readonly Setter[] =>
  contents.settings.get(parameter) ?? [];

type OrderedTighten = Parameters<typeof Value.combine>[1];

const checkAddsNothing = ({
  added,
  base,
  tighten,
}: {
  readonly added: Value;
  readonly base: Value;
  readonly tighten: OrderedTighten;
}): boolean => {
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
              checkCovers(contents, {
                held: other,
                setter,
              }),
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
          checkAddsNothing({
            base: candidate.value,
            added: setter.value,
            tighten,
          }),
      );

      return held !== undefined &&
        !Value.checkIsSame(held, setter.value) &&
        checkAddsNothing({
          base: held,
          added: setter.value,
          tighten,
        })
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
  const presentSetters = listSetters(contents, parameterId).filter(
    createDeclaredSetterCheck(contents.shelf, reading.declaration),
  );
  const isRead = reading.readers.some((reader) =>
    [
      ...reader,
    ].every((chapter) => held.has(chapter)),
  );

  const checkSettles = ({
    a,
    b,
    third,
  }: {
    readonly a: Setter;
    readonly b: Setter;
    readonly third: Setter;
  }): boolean =>
    third !== a &&
    third !== b &&
    (checkSetterOutranks(contents.shelf, {
      setter: third,
      over: a,
    }) ||
      checkSetterOutranks(contents.shelf, {
        setter: third,
        over: b,
      })) &&
    (checkCovers(contents, {
      held: third,
      setter: a,
    }) ||
      checkCovers(contents, {
        held: third,
        setter: b,
      }));

  const isClash =
    parameter?.tighten === Tighten.Unordered &&
    isRead &&
    presentSetters.some((a) =>
      presentSetters.some(
        (b) =>
          !(
            Value.checkIsSame(a.value, b.value) ||
            checkSetterOutranks(contents.shelf, {
              setter: a,
              over: b,
            }) ||
            checkSetterOutranks(contents.shelf, {
              setter: b,
              over: a,
            })
          ) &&
          checkPlacesMeet(contents, a, b) &&
          !presentSetters.some((third) =>
            checkSettles({
              third,
              a,
              b,
            }),
          ),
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
      !checkIsRuleBound(contents.shelf, reading.declaration, {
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
            conditions: getPlacedConditions(contents.shelf, placed),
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

const listParameterReaders = (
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
      add(facts.parameters, getPlacedConditions(contents.shelf, placed));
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

export { listClashFindings, listParameterReaders, listUnsetFindings, listWithoutEffectFindings };
