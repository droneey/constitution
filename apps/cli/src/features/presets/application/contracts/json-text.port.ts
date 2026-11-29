import type { FormatText } from '../../domain/splice/value-objects';

/**
 * The JSON format, comments and trailing commas read: it renders a tree whole, reads a text into its tree, and splices
 * edits into a text by its nodes' offsets, each new entry in the file's own layout, refusing a text no JSON reads.
 */
type JsonText = FormatText;

export type { JsonText };
