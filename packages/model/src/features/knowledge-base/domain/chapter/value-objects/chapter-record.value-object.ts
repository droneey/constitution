import type { YamlValue } from '../../document/value-objects';
import type { BookId, ChapterId } from '../../shelf/value-objects';
import type { Layer } from './layer.value-object';

/**
 * A value a chapter sets: the value, and the concepts it holds in, none where it holds everywhere.
 */
interface SetItem {
  readonly holdsIn: readonly string[];
  readonly value: YamlValue;
}

/**
 * A chapter as its `chapter.yaml` and its folder give it:
 * its id, layer, parent, the chapters it requires and the values it sets by parameter.
 */
interface ChapterRecord {
  readonly id: ChapterId;
  readonly layer: Layer;
  readonly parent: ChapterId | undefined;
  readonly requires: readonly ChapterId[];
  readonly sets: ReadonlyMap<string, SetItem>;
}

/** A chapter with the book that holds it, none for the book being read. */
interface BookChapter {
  readonly book: BookId | undefined;
  readonly chapter: ChapterRecord;
}

export type { BookChapter, ChapterRecord, SetItem };
