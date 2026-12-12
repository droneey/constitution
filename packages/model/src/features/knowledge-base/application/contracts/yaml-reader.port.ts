import type { YamlRead } from '../../domain/document/value-objects';

/**
 * Reads a YAML text into its tree (YAML 1.2, core schema): a repeated key keeps its last value,
 * a null is none, a node the text tags with its own tag stays a tagged node,
 * and a text that cannot be read says why.
 */
interface YamlReader {
  readonly read: (text: string) => YamlRead;
}

export type { YamlReader };
