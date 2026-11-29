/** A YAML node with a tag outside YAML's core tags: its tag without the leading `!`, and its value. */
interface YamlTagged {
  readonly tag: string;
  readonly value: YamlValue;
}

/** A YAML map, its keys texts. */
type YamlMap = ReadonlyMap<string, YamlValue>;

/**
 * A YAML node as the model reads it. `undefined` stands for a null, a missing node and any scalar that is no text,
 * number or boolean; a map's keys are texts; a node with a tag outside YAML's core tags is `{ tag, value }`, its tag
 * without the leading `!`.
 */
type YamlValue =
  | string
  | number
  | boolean
  | undefined
  | readonly YamlValue[]
  | YamlMap
  | YamlTagged;

/** Why `YamlReader` refuses a text, each member's value the code a refusal and an `unreadable` finding carry. */
enum YamlRefusal {
  AliasCycle = 'alias-cycle',
  KeyNotScalar = 'key-not-scalar',
  TooDeep = 'too-deep',
  TooLong = 'too-long',
  TooManyNodes = 'too-many-nodes',
  Unparsable = 'unparsable',
}

/** Where in a text the YAML library places a problem: its line and its column, both counted from 1. */
interface YamlPosition {
  readonly column: number;
  readonly line: number;
}

interface YamlRefused {
  readonly at?: YamlPosition;
  readonly cause: YamlRefusal;
  readonly isRead: false;
}

/**
 * What `YamlReader` answers: the text's tree, or why the text cannot be read, with the place the YAML library gives
 * where it gives one.
 */
type YamlRead =
  | YamlRefused
  | {
      readonly isRead: true;
      readonly value: YamlValue;
    };

/** The kind of a YAML node, each member's value the code a finding's detail carries for it. */
enum YamlKind {
  Boolean = 'boolean',
  List = 'list',
  Map = 'map',
  None = 'none',
  Number = 'number',
  Tagged = 'tagged',
  Text = 'text',
}

const checkIsTagged = (node: YamlValue): node is YamlTagged =>
  typeof node === 'object' && !Array.isArray(node) && !(node instanceof Map);

const asList = (node: YamlValue): readonly YamlValue[] | undefined =>
  Array.isArray(node) ? node : undefined;

const listItems = (node: YamlValue): readonly YamlValue[] => asList(node) ?? [];

const getKind = (node: YamlValue): YamlKind => {
  if (node === undefined) {
    return YamlKind.None;
  }

  if (Array.isArray(node)) {
    return YamlKind.List;
  }

  if (node instanceof Map) {
    return YamlKind.Map;
  }

  if (checkIsTagged(node)) {
    return YamlKind.Tagged;
  }

  if (typeof node === 'string') {
    return YamlKind.Text;
  }

  return typeof node === 'number' ? YamlKind.Number : YamlKind.Boolean;
};

const YamlValue = {
  asList,
  asMap: (node: YamlValue): YamlMap | undefined => (node instanceof Map ? node : undefined),
  checkIsMap: (node: YamlValue): node is YamlMap => node instanceof Map,
  asTagged: (node: YamlValue): YamlTagged | undefined => (checkIsTagged(node) ? node : undefined),
  asText: (node: YamlValue): string | undefined => (typeof node === 'string' ? node : undefined),
  findEnum: <T extends string>(node: YamlValue, known: readonly T[]): T | undefined =>
    known.find((member) => member === node),
  getKind,
  // Why: a tagged node is told apart by its tag, so its kind is followed by the tag as a finding's detail names it.
  listKind: (node: YamlValue): readonly string[] => [
    getKind(node),
    ...(checkIsTagged(node)
      ? [
          node.tag,
        ]
      : []),
  ],
  listItems,
  listTexts: (node: YamlValue): readonly string[] =>
    listItems(node).filter((member): member is string => typeof member === 'string'),
  untag: (node: YamlValue): YamlValue => (checkIsTagged(node) ? node.value : node),
};

// Why: an `unreadable` finding names why a text was refused and, where the library places it, its line and column.
const YamlRead = {
  listRefusal: (refused: YamlRefused): readonly string[] => [
    refused.cause,
    ...(refused.at === undefined
      ? []
      : [
          String(refused.at.line),
          String(refused.at.column),
        ]),
  ],
};

export type { YamlMap, YamlPosition, YamlTagged };
export { YamlKind, YamlRead, YamlRefusal, YamlValue };
