import type { YamlMap } from '../../document/value-objects';
import { Fields, placeItemMark, YamlValue } from '../../document/value-objects';

type PlaceItem =
  | readonly [
      concept: string,
    ]
  | readonly [
      whole: string,
      part: string,
    ];

interface SameInstance {
  readonly of: string;
}

type RegexPlace = readonly PlaceItem[] | SameInstance;

const readItem = (raw: YamlValue): PlaceItem | undefined => {
  if (typeof raw !== 'string') {
    return;
  }

  const found = placeItemMark.exec(raw);

  if (found === null) {
    return;
  }

  // Stryker disable next-line StringLiteral: a match of placeItemMark always holds its whole group
  const { part, whole = '' } = found.groups ?? {};

  return part === undefined
    ? [
        whole,
      ]
    : [
        whole,
        part,
      ];
};

const SAME_INSTANCE = '$2';

enum SameInstanceField {
  Instance = 'instance',
  Of = 'of',
}

const checkIsSameForm = (map: YamlMap): boolean =>
  Fields.checkHasExactly(map, Object.values(SameInstanceField)) &&
  map.get(SameInstanceField.Instance) === SAME_INSTANCE;

const readRegexPlace = (raw: YamlValue): RegexPlace | undefined => {
  const map = YamlValue.asMap(raw);

  if (map !== undefined) {
    const placeItem = readItem(map.get(SameInstanceField.Of));

    return checkIsSameForm(map) && placeItem !== undefined && placeItem.length === 1
      ? {
          of: placeItem[0],
        }
      : undefined;
  }

  const items = (
    YamlValue.asList(raw) ?? [
      raw,
    ]
  ).map(readItem);

  return items.length > 0 && items.every((placeItem) => placeItem !== undefined)
    ? items
    : undefined;
};

export type { PlaceItem, RegexPlace };
export { readRegexPlace, SAME_INSTANCE };
