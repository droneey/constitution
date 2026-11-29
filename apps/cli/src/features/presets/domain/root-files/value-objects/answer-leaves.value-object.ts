import type { YamlMap, YamlValue } from '@droneey/constitution-model';

import type { KeyedItem, KeyedSegment, LeafPath } from '../../shared/value-objects';
import { Tree } from '../../shared/value-objects';

/** A leaf the books set in a root file: its path, its value, and whether it is a `!default`, written only if absent. */
interface AnswerLeaf {
  readonly isDefault: boolean;
  readonly path: LeafPath;
  readonly value: YamlValue;
}

// Why: a keyed item's key field is part of its identity, never a leaf of its own (CLI-PRESETS-DESIGN §2).
const listFields = (keyed: KeyedItem): YamlMap =>
  new Map(
    [
      ...keyed.item,
    ].filter(([key]) => key !== keyed.field),
  );

const keyedSegment = (keyed: KeyedItem): KeyedSegment => ({
  f: keyed.field,
  v: keyed.equals,
});

const listItemLeaves = (listed: YamlValue, path: LeafPath): readonly AnswerLeaf[] => {
  const keyed = Tree.readKeyedItem(listed);

  if (keyed !== undefined) {
    return listLeaves(listFields(keyed), [
      ...path,
      keyedSegment(keyed),
    ]);
  }

  const fallback = Tree.readDefault(listed);
  const written = Tree.materialize(listed);

  return [
    {
      isDefault: fallback !== undefined,
      path: [
        ...path,
        {
          i: written,
        },
      ],
      value: written,
    },
  ];
};

/** Lists the leaves an answer sets, from a path: a map's keys, a list's items, and every scalar or whole text. */
const listLeaves = (answer: YamlValue, path: LeafPath): readonly AnswerLeaf[] => {
  const fallback = Tree.readDefault(answer);

  if (fallback !== undefined) {
    return [
      {
        isDefault: true,
        path,
        value: Tree.materialize(fallback.value),
      },
    ];
  }

  if (answer instanceof Map) {
    return [
      ...answer,
    ].flatMap(([key, child]) =>
      listLeaves(child, [
        ...path,
        {
          k: key,
        },
      ]),
    );
  }

  if (Array.isArray(answer)) {
    return answer.flatMap((listed) => listItemLeaves(listed, path));
  }

  return [
    {
      isDefault: false,
      path,
      value: answer,
    },
  ];
};

const AnswerLeaf = {
  keyedSegment,
  listFields,
  listLeaves,
};

export { AnswerLeaf };
