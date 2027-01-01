import { join } from 'node:path';

import type { YamlValue } from '@droneey/constitution-model';
import { createYamlReader, FileFormat, KEYED_ITEM_TAG } from '@droneey/constitution-model';

import { DifferenceKind } from '../../src/features/presets/domain/drift/value-objects';
import type { RootFileOutcome } from '../../src/features/presets/domain/root-files/value-objects';
import {
  RootFileWrite,
  WriteStatus,
} from '../../src/features/presets/domain/root-files/value-objects';
import type { LeafPath } from '../../src/features/presets/domain/shared/value-objects';
import { buildPath } from '../../src/features/presets/domain/shared/value-objects/__tests__/project-path.fixtures';
import { ParseStatus } from '../../src/features/presets/domain/splice/value-objects';
import { createYamlText } from '../../src/features/presets/infrastructure/yaml-text';
import {
  drawTraces,
  readBoolean,
  readFields,
  readItems,
  readMembers,
  readPairs,
  readText,
  readWhole,
} from './itf.fixtures';

// Why: the spec's root files are trees of scalar leaves, keyed items and one list,
// whatever their format; each is replayed as YAML: a leaf `k` at the top,
// a field `i.f` in the item named `i` of `items`, the list at `list`,
// a filler `z` so no file is empty,
// `# layout` comment lines for the spec's layout and an anchor on the root for an uneditable file.
const specPath = join(import.meta.dir, '..', '..', 'quint', 'mbt_presets.qnt');
const ITEMS_KEY = 'items';
const LIST_KEY = 'list';
const FILLER_KEY = 'z';
const ITEM_FIELD = 'name';
const LAYOUT_LINE = '# layout';
const LIST_LEAF = '[]';
const FIELD_SEPARATOR = '.';

interface SpecRoot {
  readonly exists: boolean;
  readonly isEditable: boolean;
  readonly isList: boolean;
  readonly isReadable: boolean;
  readonly l: readonly number[];
  readonly layout: number;
  readonly m: ReadonlyMap<string, number>;
}

interface Drawn {
  readonly after: SpecRoot;
  readonly before: SpecRoot;
  readonly declined: YamlValue | undefined;
  readonly differences: readonly string[];
  readonly event: string;
  readonly key: string;
  readonly left: readonly string[];
  readonly overwritten: readonly string[];
  readonly written: YamlValue | undefined;
}

interface RootSeen {
  readonly isList: boolean;
  readonly l: readonly number[];
  readonly layout: number;
  readonly m: readonly (readonly [
    string,
    number,
  ])[];
}

interface WriteSeen {
  readonly left: readonly string[];
  readonly overwritten: readonly string[];
  readonly root: RootSeen | undefined;
}

const yamlText = createYamlText({
  yamlReader: createYamlReader(),
});

const readNumberMap = (raw: unknown, where: string): ReadonlyMap<string, number> =>
  new Map(
    readPairs(raw, where).map(([leaf, held]) => [
      readText(leaf, where),
      readWhole(held, where),
    ]),
  );

const readNumbers = (raw: unknown, where: string): readonly number[] =>
  readItems(raw, where).map((listed) => readWhole(listed, where));

const joinKey = (parts: readonly string[]): string => parts.filter((part) => part !== '').join('/');

const readKey = (raw: unknown): string =>
  joinKey(readItems(raw, 'key').map((part) => readText(part, 'key')));

const readRoot = (raw: unknown): SpecRoot => {
  const root = readFields(raw, 'root');

  return {
    exists: readBoolean(root.exists, 'exists'),
    isEditable: readBoolean(root.isEditable, 'isEditable'),
    isList: readBoolean(root.isList, 'isList'),
    isReadable: readBoolean(root.ok, 'ok'),
    l: readNumbers(root.l, 'l'),
    layout: readWhole(root.layout, 'layout'),
    m: readNumberMap(root.m, 'm'),
  };
};

const readRoots = (raw: unknown): ReadonlyMap<string, SpecRoot> =>
  new Map(
    readPairs(readFields(raw, 'project').roots, 'roots').map(([key, root]) => [
      readKey(key),
      readRoot(root),
    ]),
  );

const findRoot = (roots: ReadonlyMap<string, SpecRoot>, key: string): SpecRoot => {
  const root = roots.get(key);

  if (root === undefined) {
    throw new Error(`${key}: no root file of the spec`);
  }

  return root;
};

const buildKeyed = (
  name: string,
  fields: readonly (readonly [
    string,
    number,
  ])[],
): YamlValue => ({
  tag: KEYED_ITEM_TAG,
  value: new Map<string, YamlValue>([
    [
      'field',
      ITEM_FIELD,
    ],
    [
      'item',
      new Map<string, YamlValue>([
        [
          ITEM_FIELD,
          name,
        ],
        ...fields,
      ]),
    ],
  ]),
});

const splitField = (
  leaf: string,
):
  | readonly [
      string,
      string,
    ]
  | undefined => {
  const [name, field] = leaf.split(FIELD_SEPARATOR);

  return field === undefined || name === undefined
    ? undefined
    : [
        name,
        field,
      ];
};

const groupItems = (
  leaves: ReadonlyMap<string, number>,
): ReadonlyMap<
  string,
  readonly (readonly [
    string,
    number,
  ])[]
> => {
  const fields = [
    ...leaves,
  ].flatMap(([leaf, held]) => {
    const split = splitField(leaf);

    return split === undefined
      ? []
      : [
          {
            field: [
              split[1],
              held,
            ] as const,
            name: split[0],
          },
        ];
  });

  return new Map(
    [
      ...Map.groupBy(fields, ({ name }) => name),
    ].map(([name, grouped]) => [
      name,
      grouped.map(({ field }) => field),
    ]),
  );
};

const listScalars = (
  leaves: ReadonlyMap<string, number>,
): readonly (readonly [
  string,
  number,
])[] =>
  [
    ...leaves,
  ].filter(([leaf]) => splitField(leaf) === undefined);

const buildTree = (
  leaves: ReadonlyMap<string, number>,
  list: readonly number[],
): YamlValue | undefined => {
  const items = [
    ...groupItems(leaves),
  ].map(([name, fields]) => buildKeyed(name, fields));
  const entries: (readonly [
    string,
    YamlValue,
  ])[] = [
    ...listScalars(leaves),
    ...(items.length === 0
      ? []
      : [
          [
            ITEMS_KEY,
            items,
          ] as const,
        ]),
    ...(list.length === 0
      ? []
      : [
          [
            LIST_KEY,
            [
              ...list,
            ],
          ] as const,
        ]),
  ];

  return entries.length === 0 ? undefined : new Map(entries);
};

const renderItems = (leaves: ReadonlyMap<string, number>): readonly string[] => {
  const items = [
    ...groupItems(leaves),
  ];

  return items.length === 0
    ? []
    : [
        `${ITEMS_KEY}:`,
        ...items.flatMap(([name, fields]) => [
          `  - ${ITEM_FIELD}: ${name}`,
          ...fields.map(([field, held]) => `    ${field}: ${held}`),
        ]),
      ];
};

const renderList = (root: SpecRoot): readonly string[] => {
  if (!root.isList) {
    return [
      `${LIST_KEY}:`,
      `  ${FILLER_KEY}: 0`,
    ];
  }

  return root.l.length === 0
    ? []
    : [
        `${LIST_KEY}:`,
        ...root.l.map((listed) => `  - ${listed}`),
      ];
};

const renderRoot = (root: SpecRoot): string | undefined => {
  if (!root.exists) {
    return;
  }

  if (!root.isReadable) {
    return `${FILLER_KEY}: [\n`;
  }

  return `${[
    ...Array.from(
      {
        length: root.layout,
      },
      () => LAYOUT_LINE,
    ),
    ...(root.isEditable
      ? []
      : [
          '&root',
        ]),
    `${FILLER_KEY}: 0`,
    ...listScalars(root.m).map(([leaf, held]) => `${JSON.stringify(leaf)}: ${held}`),
    ...renderItems(root.m),
    ...renderList(root),
  ].join('\n')}\n`;
};

const sortLeaves = (
  leaves: ReadonlyMap<string, number>,
): readonly (readonly [
  string,
  number,
])[] =>
  [
    ...leaves,
  ].sort(([left], [right]) => left.localeCompare(right));

const seeSpecRoot = (root: SpecRoot): RootSeen | undefined =>
  root.exists
    ? {
        isList: root.isList,
        l: root.isList ? root.l : [],
        layout: root.layout,
        m: sortLeaves(root.m),
      }
    : undefined;

const readItemLeaves = (
  listed: YamlValue,
): readonly (readonly [
  string,
  number,
])[] => {
  if (!(listed instanceof Map)) {
    return [];
  }

  const name = String(listed.get(ITEM_FIELD));

  return [
    ...listed,
  ]
    .filter(([field]) => field !== ITEM_FIELD)
    .map(([field, held]) => [
      `${name}${FIELD_SEPARATOR}${field}`,
      Number(held),
    ]);
};

const readTreeLeaves = (tree: ReadonlyMap<string, YamlValue>): ReadonlyMap<string, number> =>
  new Map(
    tree.entries().flatMap(
      ([key, child]): readonly (readonly [
        string,
        number,
      ])[] => {
        if (key === FILLER_KEY || key === LIST_KEY) {
          return [];
        }

        return key === ITEMS_KEY && Array.isArray(child)
          ? child.flatMap(readItemLeaves)
          : [
              [
                key,
                Number(child),
              ],
            ];
      },
    ),
  );

const countLayout = (text: string): number =>
  text.split('\n').filter((line) => line === LAYOUT_LINE).length;

const seeCodeRoot = (text: string | undefined): RootSeen | undefined => {
  if (text === undefined) {
    return;
  }

  const parsed = yamlText.parse(text);
  const tree =
    parsed.status === ParseStatus.Parsed && parsed.tree instanceof Map ? parsed.tree : new Map();
  const list = tree.get(LIST_KEY);

  return {
    isList: list === undefined || Array.isArray(list),
    l: Array.isArray(list) ? list.map(Number) : [],
    layout: countLayout(text),
    m: sortLeaves(readTreeLeaves(tree)),
  };
};

const nameLeaf = (leaf: LeafPath): string => {
  const [top, keyed, field] = leaf;

  if (top !== undefined && 'key' in top && top.key === LIST_KEY) {
    return LIST_LEAF;
  }

  if (keyed !== undefined && 'field' in keyed) {
    return field !== undefined && 'key' in field
      ? `${keyed.equals}${FIELD_SEPARATOR}${field.key}`
      : keyed.equals;
  }

  return top !== undefined && 'key' in top ? top.key : JSON.stringify(leaf);
};

const writeRoot = (drawn: Drawn): RootFileOutcome | string => {
  const written = RootFileWrite.create({
    formats: () => yamlText,
    generated: [],
    now: renderRoot(drawn.before),
    plan: {
      answer: drawn.written,
      declined: drawn.declined,
      format: FileFormat.Yaml,
      path: buildPath(`${drawn.key}.yaml`),
      unit: buildPath(''),
    },
  });

  return written.status === WriteStatus.Written ? written.root : written.refusal.code;
};

const sortTexts = (texts: Iterable<string>): readonly string[] =>
  [
    ...new Set(texts),
  ].sort();

const seeWrite = (drawn: Drawn): WriteSeen | string => {
  const root = writeRoot(drawn);

  if (typeof root === 'string') {
    return root;
  }

  const reported = RootFileWrite.listReported([
    root,
  ]);

  return {
    left: sortTexts(reported.left.map(({ leaf }) => nameLeaf(leaf))),
    overwritten: sortTexts(reported.overwritten.map(({ leaf }) => nameLeaf(leaf))),
    root: seeCodeRoot(root.next ?? root.now),
  };
};

const seeSpecWrite = (drawn: Drawn): WriteSeen => ({
  left: drawn.left,
  overwritten: drawn.overwritten,
  root: seeSpecRoot(drawn.after),
});

// Why: the spec gives the list one kind, the first of these it has; the domain gives one per item.
const listKinds: readonly string[] = [
  DifferenceKind.Missing,
  DifferenceKind.Declined,
  DifferenceKind.Order,
];

const collapseList = (differences: readonly string[]): readonly string[] => {
  const listed = listKinds
    .map((kind) => `${kind} ${LIST_LEAF}`)
    .filter((difference) => differences.includes(difference));

  return differences.filter((difference) => !listed.slice(1).includes(difference));
};

const seeDifferences = (drawn: Drawn): readonly string[] | string => {
  const root = writeRoot(drawn);

  return typeof root === 'string'
    ? root
    : collapseList(
        sortTexts(
          RootFileWrite.listDifferences(root).flatMap(({ kind, leaves }) =>
            leaves.map((leaf) => `${kind} ${nameLeaf(leaf)}`),
          ),
        ),
      );
};

const readReported = (raw: unknown, key: string): readonly string[] =>
  sortTexts(
    readMembers(raw, 'reported').flatMap((member) => {
      const [at, leaf] = readItems(member, 'reported');

      return readKey(at) === key
        ? [
            readText(leaf, 'leaf'),
          ]
        : [];
    }),
  );

const readDifferences = (raw: unknown, key: string): readonly string[] =>
  sortTexts(
    readMembers(readFields(raw, 'answer').differences, 'differences').flatMap((member) => {
      const difference = readFields(member, 'difference');
      const kind = readText(readFields(difference.kind, 'kind').tag, 'kind').toLowerCase();
      const at = joinKey([
        readText(difference.loc, 'loc'),
        readText(difference.name, 'name'),
      ]);

      return at === key && kind !== 'shadowed'
        ? readMembers(difference.leaves, 'leaves').map(
            (leaf) => `${kind} ${readText(leaf, 'leaf')}`,
          )
        : [];
    }),
  );

const readDrawn = (raw: unknown): readonly Drawn[] => {
  const state = readFields(raw, 'state');
  const event = readText(readFields(state.last, 'last').tag, 'last');
  const before = readRoots(state.prev);
  const after = readRoots(state.project);
  const report = readFields(state.report, 'report');

  return readMembers(state.plans, 'plans').map((member) => {
    const plan = readFields(member, 'plan');
    const key = readKey(plan.key);
    return {
      after: findRoot(after, key),
      before: findRoot(before, key),
      declined: buildTree(readNumberMap(plan.x, 'x'), readNumbers(plan.xl, 'xl')),
      differences: readDifferences(state.answer, key),
      event,
      key,
      left: readReported(report.left, key),
      overwritten: readReported(report.overwritten, key),
      written: buildTree(readNumberMap(plan.b, 'b'), readNumbers(plan.bl, 'bl')),
    };
  });
};

const drawRoots = (seed: string): readonly Drawn[] => drawTraces(specPath, seed).flatMap(readDrawn);

export type { Drawn };
export { drawRoots, seeDifferences, seeSpecWrite, seeWrite };
