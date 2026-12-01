import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '../../../document/value-objects';
import type { Join, RegexPlace } from '../../value-objects';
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
const listKinds = createKinds(suite);
const paths = listPaths(suite);
const [defaultRun] = suite.runs;
const defaults: Values = defaultRun?.values ?? new Map();

const joinFor = (values: Values): Join =>
  createJoin({
    kindsOf: listKinds,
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

const findPlace = (raw: unknown): RegexPlace =>
  readRegexPlace(readYamlValue(raw)) ?? [
    [
      'nothing-read',
    ],
  ];

const readPlaceConcept = (raw: unknown): string => findPlace(raw)[0]?.[0] ?? '';

const findDisagreement = (
  join: Join,
  place: RegexPlace,
  movedPaths: readonly string[],
): string | undefined => {
  const text = translatePlace(place, join).regex;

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
          ]
        : []),
    ];
    const want = [
      decided.isMarked,
      ...(isExact && capturing !== undefined
        ? [
            decided.outermost,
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
    const translation = translatePlace(findPlace(raw), joinFor(values));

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
      findPlace(raw),
      movePaths(paths, defaults, values),
    );

    // Assert
    expect(disagreement).toBeUndefined();
  });

  it.each(suite.checks)(
    'should decide $path in $place as the golden suite states',
    ({ decision, path, place }) => {
      // Act
      const decided = decidePlace(joinFor(defaults), findPlace(place), path);

      // Assert
      expect(decided).toStrictEqual(decision);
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
