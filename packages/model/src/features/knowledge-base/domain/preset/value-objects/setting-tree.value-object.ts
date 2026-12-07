import type { YamlMap, YamlTagged } from '../../document/value-objects';
import {
  MarkNamespace,
  markerMark,
  referenceItem,
  SplitPart,
  splitItem,
  writeMarkOpening,
  YamlValue,
} from '../../document/value-objects';
import type { Join } from '../../place/value-objects';
import { readSplitParts, writeGlobModules } from '../../place/value-objects';
import { compareCodePoints, requireGroup } from '../../shared/utils';
import { checkIsFormatTag, GUARD, getFilePath, PresetTag } from './preset-vocabulary.value-object';

type SettingMap = YamlMap;

const readRegex = (raw: YamlValue): YamlTagged | undefined => {
  const tagged = YamlValue.readAsTagged(raw);

  return tagged?.tag === PresetTag.Regex ? tagged : undefined;
};

// Why: a `!regex` text that reads a parameter, and no place or unit list, is one regex whose list values are each an
// alternation, where a list item's text would give one item for each value.
const readRegexText = (raw: YamlValue): string | undefined =>
  typeof raw === 'string' &&
  raw.includes(writeMarkOpening(MarkNamespace.Parameter)) &&
  !raw.includes(writeMarkOpening(MarkNamespace.Marker)) &&
  !raw.includes(writeMarkOpening(MarkNamespace.Unit))
    ? raw
    : undefined;

const unwrapSetting = (raw: YamlValue): YamlValue => {
  const tagged = YamlValue.readAsTagged(raw);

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
  const normalize = (node: YamlValue): unknown => {
    const regex = readRegex(node);
    const built = regex === undefined ? unwrapSetting(node) : regex.value;

    if (Array.isArray(built)) {
      return built.map(normalize);
    }

    return YamlValue.checkIsMap(built)
      ? Object.fromEntries(
          [
            ...built.keys(),
          ]
            .sort(compareCodePoints)
            .map((key) => [
              key,
              normalize(built.get(key)),
            ]),
        )
      : built;
  };

  return JSON.stringify(normalize(raw));
};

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

const checkIsSelected = (key: ItemKey, member: YamlValue): boolean => {
  const field = YamlValue.readAsMap(member)?.get(key.field);

  return (
    (typeof field === 'string' || typeof field === 'number' || typeof field === 'boolean') &&
    String(field) === key.equals
  );
};

enum Shape {
  List = 'list',
  Map = 'map',
  Scalar = 'scalar',
}

const readSettingShape = (raw: YamlValue): Shape => {
  if (Array.isArray(raw)) {
    return Shape.List;
  }

  return YamlValue.checkIsMap(raw) ? Shape.Map : Shape.Scalar;
};

const unwrapFormat = (raw: YamlValue): YamlValue => {
  const tagged = YamlValue.readAsTagged(raw);

  return tagged !== undefined && checkIsFormatTag(tagged.tag) ? tagged.value : raw;
};

const listSettingShapes = (
  raw: YamlValue,
  path: readonly string[],
): readonly {
  readonly path: readonly string[];
  readonly shape: Shape;
}[] => [
  {
    path,
    shape: readSettingShape(raw),
  },
  ...[
    ...(YamlValue.readAsMap(raw) ?? []),
  ].flatMap(([key, setting]) => {
    const selector = readItemKey(key);

    return selector === undefined
      ? listSettingShapes(setting, [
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

const listSettingLeaves = (
  raw: YamlValue,
  path: readonly string[] = [],
): readonly SettingLeaf[] => {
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
      listSettingLeaves(setting, [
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

const listSettingNodes = (raw: YamlValue): readonly YamlValue[] => {
  const tagged = YamlValue.readAsTagged(raw);
  const inner = YamlValue.untag(raw);
  const entries = YamlValue.checkIsMap(inner)
    ? [
        ...inner,
      ].flat()
    : [];
  const children = Array.isArray(inner) ? inner : entries;

  return [
    raw,
    ...(tagged === undefined || tagged.tag !== PresetTag.Regex
      ? children.flatMap(listSettingNodes)
      : []),
  ];
};

enum SpliceForm {
  Exclude = 'exclude',
  Include = 'include',
  Key = 'key',
  Module = 'module',
  Negated = 'negated',
  Plain = 'plain',
}

type SplitForm = SpliceForm.Exclude | SpliceForm.Include | SpliceForm.Module;

const readSplitForm = (part: string): SplitForm => {
  if (part === SplitPart.Include) {
    return SpliceForm.Include;
  }

  return part === SplitPart.Exclude ? SpliceForm.Exclude : SpliceForm.Module;
};

const readSplitItem = (
  raw: YamlValue,
):
  | {
      readonly concept: string;
      readonly form: SplitForm;
    }
  | undefined => {
  // Stryker disable next-line ConditionalExpression: a mark anchored at both ends matches no other value's text
  const match = typeof raw === 'string' ? (splitItem.exec(raw) ?? undefined) : undefined;

  return match === undefined
    ? undefined
    : {
        concept: requireGroup(match, 'id'),
        form: readSplitForm(requireGroup(match, 'part')),
      };
};

const listSettingSplices = (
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
        concept: requireGroup(match, 'id'),
        form: SpliceForm.Key,
      })),
      ...listSettingSplices(setting),
    ]);
  }

  if (list !== undefined) {
    return list.flatMap((member) => {
      const split = readSplitItem(member);

      return split === undefined
        ? listSettingSplices(member)
        : [
            split,
          ];
    });
  }

  const built = unwrapSetting(raw);

  if (typeof built !== 'string') {
    return [];
  }

  const reference = referenceItem.exec(built);

  return reference !== null && requireGroup(reference, 'negated') === '!'
    ? [
        {
          concept: requireGroup(reference, 'id'),
          form: SpliceForm.Negated,
        },
      ]
    : [
        ...built.matchAll(markerMark),
      ].map((match) => ({
        concept: requireGroup(match, 'id'),
        form: SpliceForm.Plain,
      }));
};

const readSplice = (
  join: Join,
  concept: string,
  form: SpliceForm,
): {
  readonly globs: readonly string[];
  readonly isWritable: boolean;
} => {
  const spliced = join.splice(concept);

  if (form === SpliceForm.Include || form === SpliceForm.Exclude) {
    const parts = readSplitParts(join.listLists(concept));

    return {
      globs: form === SpliceForm.Include ? parts.include : parts.exclude,
      isWritable: !spliced.isBroken,
    };
  }

  // Why: a module name holds no `!`, so a place that excludes a path writes no module names.
  if (form === SpliceForm.Module) {
    const parts = readSplitParts(join.listLists(concept));
    const modules = parts.include.map(writeGlobModules);

    return {
      globs: [
        ...new Set(modules.flatMap((each) => each ?? [])),
      ],
      isWritable:
        !spliced.isBroken &&
        parts.exclude.length === 0 &&
        modules.every((each) => each !== undefined),
    };
  }

  return {
    globs: spliced.globs,
    isWritable:
      spliced.isExact &&
      (form === SpliceForm.Plain ? spliced.negations <= 1 : spliced.negations === 0),
  };
};

const listSettingLiterals = (
  raw: YamlValue,
): {
  readonly keys: readonly string[];
  readonly values: readonly YamlValue[];
} => {
  const tagged = YamlValue.readAsTagged(raw);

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
  listPlainTexts,
  listSettingLeaves,
  listSettingLiterals,
  listSettingNodes,
  listSettingShapes,
  listSettingSplices,
  listSettingTexts,
  readItemKey,
  readRegex,
  readRegexText,
  readSettingList,
  readSettingMap,
  readSettingShape,
  readSplice,
  readSplitItem,
  Shape,
  SpliceForm,
  unwrapFormat,
  unwrapSetting,
  writeCanonical,
  writeLeafKey,
  writeLeafName,
};
