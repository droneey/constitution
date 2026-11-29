import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '../../../document/value-objects';
import type { Join, PlaceItem, RegexPlace } from '../../value-objects';
import { createJoin, readRegexPlace, TranslationStatus } from '../../value-objects';
import { translatePlace } from '../translation.service';
import type { Values } from './translation.fixtures';
import {
  createKinds,
  createMarkers,
  decidePlace,
  listPaths,
  movePaths,
  readSuite,
} from './translation.fixtures';

const suite = readSuite();
const kindsOf = createKinds(suite);
const paths = listPaths(suite);
const [defaultRun] = suite.runs;
const defaults: Values = defaultRun?.values ?? new Map();

const joinFor = (values: Values): Join =>
  createJoin({
    kindsOf,
    markers: createMarkers(suite, values),
    scope: new Set([
      'x',
    ]),
  });

const readYamlValue = (raw: unknown): YamlValue => {
  if (Array.isArray(raw)) {
    return raw.map(readYamlValue);
  }

  if (typeof raw === 'object' && raw !== null) {
    return new Map(
      Object.entries(raw).map(([key, setting]) => [
        key,
        readYamlValue(setting),
      ]),
    );
  }

  return typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean'
    ? raw
    : undefined;
};

const placeOf = (raw: unknown): RegexPlace =>
  readRegexPlace(readYamlValue(raw)) ?? [
    [
      'nothing-read',
    ],
  ];

const itemsOf = (raw: unknown): readonly PlaceItem[] => {
  const place = placeOf(raw);

  return 'of' in place ? [] : place;
};

const readPlaceConcept = (raw: unknown): string => {
  const place = placeOf(raw);

  return 'of' in place ? place.of : (place[0]?.[0] ?? '');
};

const findNearest = (join: Join, concept: string, path: string): string | undefined =>
  [
    ...join.decide(concept, path).chain,
  ]
    .sort((a, b) => a.length - b.length)
    .at(-1);

// Why: the oracle `$2` is held to: two paths share an instance when the join gives both the same nearest one.
const checkIsSameInstance = (
  join: Join,
  concept: string,
  [importer, target]: readonly [
    string,
    string,
  ],
): boolean => {
  const nearest = findNearest(join, concept, importer);

  return nearest !== undefined && findNearest(join, concept, target) === nearest;
};

const escapeRegex = (text: string): string =>
  text.replace(/[\\^$.*+?()[\]{}|/-]/g, String.raw`\$&`);

const findDisagreement = (
  join: Join,
  place: RegexPlace,
  movedPaths: readonly string[],
): string | undefined => {
  const text = translatePlace(place, join).regex;

  if ('of' in place) {
    if (!(join.checkHasInstance(place.of) && join.checkIsRanked(place.of))) {
      return;
    }

    // Why: a path lies in the instance `near` when its nearest instance is `near`, so each path's is found once.
    const nearestOf = movedPaths.map((path) => findNearest(join, place.of, path));
    const nearest = [
      ...new Set(nearestOf),
    ]
      .filter((folder): folder is string => folder !== undefined)
      .slice(0, 40);

    for (const near of nearest) {
      const regex = new RegExp(text.replace('$2', escapeRegex(near)));
      const wrong = movedPaths.findIndex(
        (path, index) => regex.test(path) !== (nearestOf[index] === near),
      );

      if (wrong !== -1) {
        return `${text}: $2 = ${near}: ${movedPaths[wrong]}`;
      }
    }

    return;
  }

  const capturing = join.capture(place);
  const capturingItem = capturing === undefined ? undefined : place[capturing];
  const isExact =
    capturingItem === undefined ||
    capturingItem.length === 2 ||
    join.checkIsRanked(capturingItem[0]);
  const regex = new RegExp(text);

  return movedPaths.find((path) => {
    const found = regex.exec(path);
    const decided = decidePlace(join, place, path);
    const got = [
      found !== null,
      ...(isExact && capturing !== undefined
        ? [
            found?.[1],
            found?.[2],
          ]
        : []),
    ];
    const want = [
      decided.isMarked,
      ...(isExact && capturing !== undefined
        ? [
            decided.outermost,
            decided.nearest,
          ]
        : []),
    ];

    return JSON.stringify(got) !== JSON.stringify(want);
  });
};

describe('the glob-to-regex translation', () => {
  it.each(
    suite.runs.flatMap((run, runIndex) =>
      suite.places.map((raw, placeIndex) => ({
        expected: run.translations[placeIndex] ?? '',
        label: `${runIndex}.${placeIndex} ${JSON.stringify(raw)}`,
        raw,
        values: run.values,
      })),
    ),
  )('should write the golden regex when $label is translated', ({ expected, raw, values }) => {
    // Act
    const translation = translatePlace(placeOf(raw), joinFor(values));

    // Assert
    expect(translation).toStrictEqual({
      regex: expected,
      status: TranslationStatus.Translated,
    });
  });

  it.each(
    suite.runs.flatMap((run, runIndex) =>
      suite.places.map((raw, placeIndex) => ({
        label: `${runIndex}.${placeIndex} ${JSON.stringify(raw)}`,
        raw,
        values: run.values,
      })),
    ),
  )('should mark as the join does on every path when $label is read', ({ raw, values }) => {
    // Act
    const disagreement = findDisagreement(
      joinFor(values),
      placeOf(raw),
      movePaths(paths, defaults, values),
    );

    // Assert
    expect(disagreement).toBeUndefined();
  });

  it.each(suite.checks)(
    'should decide $path in $place as the golden suite states',
    ({ decision, path, place }) => {
      // Act
      const decided = decidePlace(joinFor(defaults), itemsOf(place), path);

      // Assert
      expect(decided).toStrictEqual(decision);
    },
  );

  it.each(suite.same)(
    'should find the same nearest instance $isSame when $importer reaches $target',
    ({ importer, isSame, place, target }) => {
      // Arrange
      const join = joinFor(defaults);
      const concept = readPlaceConcept(place);

      // Act
      const same = checkIsSameInstance(join, concept, [
        importer,
        target,
      ]);

      // Assert
      expect(same).toBe(isSame);
    },
  );

  it.each(
    suite.unranked.map((place) => ({
      concept: readPlaceConcept(place),
    })),
  )('should rank no chain of $concept, whose instance globs no lead orders', ({ concept }) => {
    // Act
    const isRanked = joinFor(defaults).checkIsRanked(concept);

    // Assert
    expect(isRanked).toBe(false);
  });
});
