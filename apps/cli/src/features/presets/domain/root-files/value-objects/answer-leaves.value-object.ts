import type { YamlMap, YamlValue } from '@droneey/constitution-model';

import type { KeyedItem, KeyedSegment, LeafPath } from '../../shared/value-objects';
import { Tree } from '../../shared/value-objects';

interface AnswerLeaf {
  readonly path: LeafPath;
  readonly value: YamlValue;
}

// Why: a keyed item's key field is part of its identity, never a leaf of its own.
const listFields = (keyed: KeyedItem): YamlMap =>
  new Map(keyed.item.entries().filter(([key]) => key !== keyed.field));

const createKeyedSegment = (keyed: KeyedItem): KeyedSegment => ({
  field: keyed.field,
  equals: keyed.equals,
});

const listItemLeaves = (listed: YamlValue, path: LeafPath): readonly AnswerLeaf[] => {
  const keyed = Tree.readKeyedItem(listed);

  if (keyed !== undefined) {
    return listLeaves(listFields(keyed), [
      ...path,
      createKeyedSegment(keyed),
    ]);
  }

  const written = Tree.materialize(listed);

  return [
    {
      path: [
        ...path,
        {
          item: written,
        },
      ],
      value: written,
    },
  ];
};

const listLeaves = (answer: YamlValue, path: LeafPath): readonly AnswerLeaf[] => {
  if (answer instanceof Map) {
    return [
      ...answer,
    ].flatMap(([key, child]) =>
      listLeaves(child, [
        ...path,
        {
          key,
        },
      ]),
    );
  }

  if (Array.isArray(answer)) {
    return answer.flatMap((listed) => listItemLeaves(listed, path));
  }

  return [
    {
      path,
      value: answer,
    },
  ];
};

const AnswerLeaf = {
  createKeyedSegment,
  listFields,
  listLeaves,
};

export { AnswerLeaf };
