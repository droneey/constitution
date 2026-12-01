import { placeItemMark, YamlValue } from '../../document/value-objects';
import { requireGroup } from '../../shared/utils';

type PlaceItem =
  | readonly [
      concept: string,
    ]
  | readonly [
      whole: string,
      part: string,
    ];

type RegexPlace = readonly PlaceItem[];

const readItem = (raw: YamlValue): PlaceItem | undefined => {
  if (typeof raw !== 'string') {
    return;
  }

  const found = placeItemMark.exec(raw);

  if (found === null) {
    return;
  }

  const whole = requireGroup(found, 'whole');
  // Stryker disable next-line OptionalChaining: a match of placeItemMark always holds its groups
  const part = found.groups?.part;

  return part === undefined
    ? [
        whole,
      ]
    : [
        whole,
        part,
      ];
};

const readRegexPlace = (raw: YamlValue): RegexPlace | undefined => {
  const listItems = (
    YamlValue.readAsList(raw) ?? [
      raw,
    ]
  ).map(readItem);

  return listItems.length > 0 && listItems.every((placeItem) => placeItem !== undefined)
    ? listItems
    : undefined;
};

export type { PlaceItem, RegexPlace };
export { readRegexPlace };
