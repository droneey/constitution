/**
 * A YAML node with a tag outside YAML's core tags: its tag without the leading `!`, and its value.
 */
interface YamlTagged {
  readonly tag: string;
  readonly value: YamlValue;
}

/** A YAML map as the model reads it. */
type YamlMap = ReadonlyMap<string, YamlValue>;

/**
 * A YAML node as the model reads it.
 * `undefined` stands for a null, a missing node and any scalar that is no text, number or boolean;
 * a map's keys are texts;
 * a node with a tag outside YAML's core tags is `{ tag, value }`, its tag without the leading `!`.
 */
type YamlValue =
  | string
  | number
  | boolean
  | undefined
  | readonly YamlValue[]
  | YamlMap
  | YamlTagged;

/**
 * Why `YamlReader` refuses a text,
 * each member's value the code a refusal and an `unreadable` finding carry.
 */
enum YamlRefusal {
  AliasCycle = 'alias-cycle',
  KeyNotScalar = 'key-not-scalar',
  TooDeep = 'too-deep',
  TooLong = 'too-long',
  TooManyNodes = 'too-many-nodes',
  Unparsable = 'unparsable',
}

/**
 * Where in a text the YAML library places a problem: its line and its column, both counted from 1.
 */
interface YamlPosition {
  readonly column: number;
  readonly line: number;
}

/** Which side of {@link YamlRead} an answer is. */
enum YamlReadStatus {
  Read = 'read',
  Refused = 'refused',
}

interface YamlRefused {
  readonly at?: YamlPosition;
  readonly cause: YamlRefusal;
  readonly status: YamlReadStatus.Refused;
}

/**
 * What `YamlReader` answers: the text's tree, or why the text cannot be read,
 * with the place the YAML library gives where it gives one.
 */
type YamlRead =
  | YamlRefused
  | {
      readonly status: YamlReadStatus.Read;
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

const readAsList = (node: YamlValue): readonly YamlValue[] | undefined =>
  Array.isArray(node) ? node : undefined;

const listItems = (node: YamlValue): readonly YamlValue[] => readAsList(node) ?? [];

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
  readAsList,
  readAsMap: (node: YamlValue): YamlMap | undefined => (node instanceof Map ? node : undefined),
  checkIsMap: (node: YamlValue): node is YamlMap => node instanceof Map,
  readAsTagged: (node: YamlValue): YamlTagged | undefined =>
    checkIsTagged(node) ? node : undefined,
  readAsText: (node: YamlValue): string | undefined =>
    typeof node === 'string' ? node : undefined,
  findEnum: <T extends string>(node: YamlValue, known: readonly T[]): T | undefined =>
    known.find((member) => member === node),
  getKind,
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
export { YamlKind, YamlRead, YamlReadStatus, YamlRefusal, YamlValue };
