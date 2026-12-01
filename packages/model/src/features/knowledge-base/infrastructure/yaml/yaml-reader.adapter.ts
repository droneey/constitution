import type { Alias, Document, YAMLError } from 'yaml';
import { isAlias, isMap, isNode, isScalar, isSeq, parseDocument } from 'yaml';

import type { YamlReader } from '../../application/contracts';
import type { YamlPosition, YamlRead, YamlValue } from '../../domain/document/value-objects';
import { YamlReadStatus, YamlRefusal } from '../../domain/document/value-objects';

// Why: an alias expands its anchor's whole tree again, so a few lines of aliases can expand past any memory; a book's
// largest file holds a few thousand nodes, aliases expanded.
const MAX_EXPANDED_NODES = 100_000;

// Why: a book's files nest a few dozen levels at most, and reading a tree recurses once a level.
const MAX_NESTING_LEVELS = 100;

// Why: the library reads a text whole before any other bound applies; a book's largest file holds a few hundred
// kilobytes.
const MAX_TEXT_UTF16_UNITS = 1_048_576;

const CORE_TAG = 'tag:yaml.org,2002:';

// Why: the model has no null: YAML's null, like any other value but a text, a number or a boolean, reads as none.
const readScalar = (node: unknown): YamlValue => {
  const scalar: unknown = isScalar(node) ? node.toJSON() : undefined;

  return typeof scalar === 'string' || typeof scalar === 'number' || typeof scalar === 'boolean'
    ? scalar
    : undefined;
};

const keepTag = (node: unknown, built: YamlValue): YamlValue => {
  const tag = isNode(node) ? node.tag : undefined;

  return tag === undefined || tag.startsWith(CORE_TAG)
    ? built
    : {
        tag: tag.replace(/^!/, ''),
        value: built,
      };
};

const readDocument = (document: Document): YamlRead => {
  const expanding = new Set<unknown>();
  const state: {
    expanded: number;
    failure: YamlRefusal | undefined;
  } = {
    expanded: 0,
    failure: undefined,
  };

  const targets = new Map<unknown, unknown>();

  // Why: `resolve` walks the document to the alias's anchor, and an expansion meets one alias many times.
  const resolve = (alias: Alias): unknown => {
    const target = targets.get(alias) ?? alias.resolve(document);

    targets.set(alias, target);

    return target;
  };

  const findFailure = (node: unknown, depth: number): YamlRefusal | undefined => {
    if (depth > MAX_NESTING_LEVELS) {
      return YamlRefusal.TooDeep;
    }

    if (isAlias(node) && expanding.has(resolve(node))) {
      return YamlRefusal.AliasCycle;
    }

    return state.expanded > MAX_EXPANDED_NODES ? YamlRefusal.TooManyNodes : undefined;
  };

  // Why: a key refused fails the read, so the text written for it is never read.
  const readKey = (key: YamlValue): string => {
    if (typeof key !== 'string' && typeof key !== 'number' && typeof key !== 'boolean') {
      state.failure ??= YamlRefusal.KeyNotScalar;
    }

    return String(key);
  };

  function readNode(node: unknown, depth: number): YamlValue {
    state.expanded += Number(expanding.size > 0);
    state.failure ??= findFailure(node, depth);

    if (state.failure !== undefined) {
      return;
    }

    if (isAlias(node)) {
      const target = resolve(node);

      expanding.add(target);

      const resolved = readNode(target, depth);

      expanding.delete(target);

      return resolved;
    }

    if (isMap(node)) {
      return keepTag(
        node,
        new Map(
          node.items.map((pair) => [
            readKey(readNode(pair.key, depth + 1)),
            readNode(pair.value, depth + 1),
          ]),
        ),
      );
    }

    return keepTag(
      node,
      isSeq(node) ? node.items.map((member) => readNode(member, depth + 1)) : readScalar(node),
    );
  }

  const tree = readNode(document.contents, 0);

  return state.failure === undefined
    ? {
        status: YamlReadStatus.Read,
        value: tree,
      }
    : {
        cause: state.failure,
        status: YamlReadStatus.Refused,
      };
};

const readAt = (
  start: NonNullable<YAMLError['linePos']>[0],
): {
  readonly at: YamlPosition;
} => ({
  at: {
    column: start.col,
    line: start.line,
  },
});

// Why: the library places an error by its first line and column, and the model keeps no text of the library's.
const readUnparsable = (error: YAMLError): YamlRead => ({
  // Stryker disable next-line ConditionalExpression: the library places every error it gives by line and column
  ...(error.linePos === undefined ? {} : readAt(error.linePos[0])),
  cause: YamlRefusal.Unparsable,
  status: YamlReadStatus.Refused,
});

/**
 * The model's YAML reader over the `yaml` package. It refuses a text longer than 1,048,576 UTF-16 code units before it parses
 * it, and a text that nests deeper than 100 levels, whose aliases expand past 100,000 nodes, or that holds an alias of
 * itself or a key that is no text, number or boolean; a text the library cannot parse is refused as unparsable, at the
 * line and column of its first error where the library gives them.
 */
const createYamlReader = (): YamlReader => ({
  read: (text): YamlRead => {
    if (text.length > MAX_TEXT_UTF16_UNITS) {
      return {
        cause: YamlRefusal.TooLong,
        status: YamlReadStatus.Refused,
      };
    }

    const document = parseDocument(text, {
      // Stryker disable next-line StringLiteral: the library reads an empty schema name as its core schema
      schema: 'core',
      uniqueKeys: false,
    });
    const [error] = document.errors;

    return error === undefined ? readDocument(document) : readUnparsable(error);
  },
});

export { createYamlReader };
