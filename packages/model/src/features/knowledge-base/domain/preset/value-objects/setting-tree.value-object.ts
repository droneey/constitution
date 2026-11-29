import type { YamlMap, YamlTagged } from '../../document/value-objects';
import { markerMark, referenceItem, YamlValue } from '../../document/value-objects';
import type { Join } from '../../place/value-objects';
import { compareCodePoints } from '../../shared/utils';
import { checkIsFormatTag, GUARD, getFilePath, PresetTag } from './preset-vocabulary.value-object';

type SettingMap = YamlMap;

const readRegex = (raw: YamlValue): YamlTagged | undefined => {
  const tagged = YamlValue.asTagged(raw);

  return tagged?.tag === PresetTag.Regex ? tagged : undefined;
};

const unwrapSetting = (raw: YamlValue): YamlValue => {
  const tagged = YamlValue.asTagged(raw);

  return tagged === undefined || tagged.tag === PresetTag.Regex ? raw : tagged.value;
};

const readSettingMap = (raw: YamlValue): SettingMap | undefined => {
  const built = unwrapSetting(raw);

  return YamlValue.checkIsMap(built) ? built : undefined;
};

const readSettingList = (raw: YamlValue): readonly YamlValue[] | undefined => {
  const built = unwrapSetting(raw);

  return Array.isArray(built) ? built : undefined;
};

interface TextWalk {
  readonly isRegexRead: boolean;
}

const walkTexts = (raw: YamlValue, walk: TextWalk): readonly string[] => {
  const regex = readRegex(raw);

  if (regex !== undefined && !walk.isRegexRead) {
    return [];
  }

  const built = regex === undefined ? unwrapSetting(raw) : regex.value;

  if (Array.isArray(built)) {
    return built.flatMap((setting) => walkTexts(setting, walk));
  }

  if (built instanceof Map) {
    return [
      ...built,
    ].flatMap(([key, setting]) => [
      key,
      ...walkTexts(setting, walk),
    ]);
  }

  return typeof built === 'string'
    ? [
        built,
      ]
    : [];
};

const listPlainTexts = (raw: YamlValue): readonly string[] =>
  // Stryker disable next-line ObjectLiteral: a walk with no isRegexRead reads it as false, the walk given here
  walkTexts(raw, {
    isRegexRead: false,
  });

const listSettingTexts = (raw: YamlValue): readonly string[] =>
  walkTexts(raw, {
    isRegexRead: true,
  });

const writeCanonical = (raw: YamlValue): string => {
  const normal = (node: YamlValue): unknown => {
    const regex = readRegex(node);
    const built = regex === undefined ? unwrapSetting(node) : regex.value;

    if (Array.isArray(built)) {
      return built.map(normal);
    }

    return YamlValue.checkIsMap(built)
      ? Object.fromEntries(
          [
            ...built.keys(),
          ]
            .sort(compareCodePoints)
            .map((key) => [
              key,
              normal(built.get(key)),
            ]),
        )
      : built;
  };

  return JSON.stringify(normal(raw));
};

/** A setting key `<list>[<field>=<value>]`: the item of a list of maps whose field has that value. */
interface ItemKey {
  readonly equals: string;
  readonly field: string;
  readonly list: string;
}

const ITEM_KEY = /^(?<list>[^[\]]+)\[(?<field>[^=\]]+)=(?<equals>[^\]]*)\]$/;

const readItemKey = (key: string): ItemKey | undefined => {
  const { equals, field, list } = ITEM_KEY.exec(key)?.groups ?? {};

  // Stryker disable next-line ConditionalExpression,LogicalOperator: the pattern sets all three groups or none
  return equals === undefined || field === undefined || list === undefined
    ? undefined
    : {
        equals,
        field,
        list,
      };
};

// Why: a key's value is text, so a plain item whose field writes that text is the item the key selects (MODEL 340).
const checkIsSelected = (key: ItemKey, member: YamlValue): boolean => {
  const field = YamlValue.asMap(member)?.get(key.field);

  return (
    (typeof field === 'string' || typeof field === 'number' || typeof field === 'boolean') &&
    String(field) === key.equals
  );
};

/** The shape a write gives a place of a file: a list, a map, or a scalar, as a tagged value always is. */
enum Shape {
  List = 'list',
  Map = 'map',
  Scalar = 'scalar',
}

const readShape = (raw: YamlValue): Shape => {
  if (Array.isArray(raw)) {
    return Shape.List;
  }

  return YamlValue.checkIsMap(raw) ? Shape.Map : Shape.Scalar;
};

/** A file's setting as its writes merge: its format tag, which names only how the file is written, taken off. */
const unwrapFormat = (raw: YamlValue): YamlValue => {
  const tagged = YamlValue.asTagged(raw);

  return tagged !== undefined && checkIsFormatTag(tagged.tag) ? tagged.value : raw;
};

/**
 * Lists each place a setting writes, from its path, with the shape it gives it, as the merge reads them: a key
 * `<list>[<field>=<value>]` gives its list a list.
 */
const listShapes = (
  raw: YamlValue,
  path: readonly string[],
): readonly {
  readonly path: readonly string[];
  readonly shape: Shape;
}[] => [
  {
    path,
    shape: readShape(raw),
  },
  ...[
    ...(YamlValue.asMap(raw) ?? []),
  ].flatMap(([key, setting]) => {
    const selector = readItemKey(key);

    return selector === undefined
      ? listShapes(setting, [
          ...path,
          key,
        ])
      : [
          {
            path: [
              ...path,
              selector.list,
            ],
            shape: Shape.List,
          },
        ];
  }),
];

interface SettingLeaf {
  readonly path: readonly string[];
  readonly value: YamlValue;
}

const writeLeafKey = (path: readonly string[]): string =>
  [
    getFilePath(path[0] ?? ''),
    ...path.slice(1),
  ].join('\u0000');

const writeLeafName = (path: readonly string[]): string =>
  `${path[0] ?? ''}:${path.slice(1).join('.')}`;

const listLeaves = (raw: YamlValue, path: readonly string[] = []): readonly SettingLeaf[] => {
  const map = readSettingMap(raw);

  if (
    map !== undefined &&
    [
      ...map.keys(),
    ].length > 0
  ) {
    return [
      ...map,
    ].flatMap(([key, setting]) =>
      listLeaves(setting, [
        ...path,
        key,
      ]),
    );
  }

  return path.length === 0
    ? []
    : [
        {
          path,
          value: raw,
        },
      ];
};

const listNodes = (raw: YamlValue): readonly YamlValue[] => {
  const tagged = YamlValue.asTagged(raw);
  const inner = YamlValue.untag(raw);
  const entries = YamlValue.checkIsMap(inner)
    ? [
        ...inner,
      ].flat()
    : [];
  const children = Array.isArray(inner) ? inner : entries;

  return [
    raw,
    ...(tagged === undefined || tagged.tag !== PresetTag.Regex ? children.flatMap(listNodes) : []),
  ];
};

enum SpliceForm {
  Key = 'key',
  Negated = 'negated',
  Plain = 'plain',
}

const listSplices = (
  raw: YamlValue,
): readonly {
  readonly concept: string;
  readonly form: SpliceForm;
}[] => {
  const map = readSettingMap(raw);
  const list = readSettingList(raw);

  if (map !== undefined) {
    return [
      ...map,
    ].flatMap(([key, setting]) => [
      ...[
        ...key.matchAll(markerMark),
      ].map((match) => ({
        // Stryker disable next-line OptionalChaining,StringLiteral: the pattern always sets its group id
        concept: match.groups?.id ?? '',
        form: SpliceForm.Key,
      })),
      ...listSplices(setting),
    ]);
  }

  if (list !== undefined) {
    return list.flatMap(listSplices);
  }

  const built = unwrapSetting(raw);

  if (typeof built !== 'string') {
    return [];
  }

  const reference = referenceItem.exec(built);

  // Stryker disable next-line OptionalChaining: the pattern always sets its group negated
  return reference !== null && reference.groups?.negated === '!'
    ? [
        {
          // Stryker disable next-line OptionalChaining,StringLiteral: the pattern always sets its group id
          concept: reference.groups?.id ?? '',
          form: SpliceForm.Negated,
        },
      ]
    : [
        ...built.matchAll(markerMark),
      ].map((match) => ({
        // Stryker disable next-line OptionalChaining,StringLiteral: the pattern always sets its group id
        concept: match.groups?.id ?? '',
        form: SpliceForm.Plain,
      }));
};

/**
 * Reads how an entry's splice of a concept's place is written in a form: the joined globs, and whether no list can
 * write the place exactly there (two markers holding `!`, or a `!`-holding place negated or used as keys).
 */
const readSplice = (
  join: Join,
  concept: string,
  form: SpliceForm,
): {
  readonly globs: readonly string[];
  readonly isUnwritable: boolean;
} => {
  const spliced = join.splice(concept);

  return {
    globs: spliced.globs,
    isUnwritable:
      spliced.isInexact ||
      (form === SpliceForm.Plain ? spliced.negations > 1 : spliced.negations > 0),
  };
};

const listSettingLiterals = (
  raw: YamlValue,
): {
  readonly keys: readonly string[];
  readonly values: readonly YamlValue[];
} => {
  const tagged = YamlValue.asTagged(raw);

  if (tagged?.tag === PresetTag.Copy || tagged?.tag === PresetTag.Regex) {
    return {
      keys: [],
      values: [],
    };
  }

  const map = readSettingMap(raw);
  const list = readSettingList(raw);

  if (map !== undefined) {
    const inner = [
      ...map.values(),
    ].map(listSettingLiterals);

    return {
      keys: [
        ...[
          ...map.keys(),
        ].map((key) => key.replace(GUARD, '')),
        ...inner.flatMap((each) => each.keys),
      ],
      values: inner.flatMap((each) => each.values),
    };
  }

  if (list !== undefined) {
    const inner = list.map(listSettingLiterals);

    return {
      keys: inner.flatMap((each) => each.keys),
      values: [
        list,
        ...inner.flatMap((each) => each.values),
      ],
    };
  }

  const built = unwrapSetting(raw);

  return {
    keys: [],
    values:
      built === undefined || typeof built === 'boolean'
        ? []
        : [
            built,
          ],
  };
};

export type { ItemKey };
export {
  checkIsSelected,
  listLeaves,
  listNodes,
  listPlainTexts,
  listSettingLiterals,
  listSettingTexts,
  listShapes,
  listSplices,
  readItemKey,
  readRegex,
  readSettingList,
  readSettingMap,
  readShape,
  readSplice,
  Shape,
  SpliceForm,
  unwrapFormat,
  unwrapSetting,
  writeCanonical,
  writeLeafKey,
  writeLeafName,
};
