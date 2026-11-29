import type { FormatText } from '../../domain/splice/value-objects';

/**
 * The YAML format: it renders a tree whole, reads a text into its tree, and splices edits into a text by its nodes'
 * source ranges, refusing an alias or an anchor on an edit's path, a flow collection to change, and a file of several
 * documents.
 */
type YamlText = FormatText;

export type { YamlText };
