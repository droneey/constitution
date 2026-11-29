import type { FormatText } from '../../domain/splice/value-objects';

/**
 * The TOML format: it renders a tree whole, reads a text into its tree, and splices edits into a text by its nodes'
 * ranges, giving a missing parent table its own header and keeping every comment a removal does not own.
 */
type TomlText = FormatText;

export type { TomlText };
