import type { YamlMap } from '../../document/value-objects';
import type { Place } from '../../record/value-objects';

/**
 * A preset entry: the rule it holds, its tool, files, the chapters it is read with, whether it holds the rule whole,
 * and where it is written.
 */
interface PresetEntry {
  readonly file: string;
  readonly files: YamlMap;
  readonly isWhole: boolean;
  readonly place: Place;
  readonly presetFile: string;
  readonly rule: string;
  readonly tool: string;
  readonly with: readonly string[];
}

/** A preset base: its tool, files, the chapters it is read with, whether it writes `whole`, and where it is written. */
interface PresetBase {
  readonly file: string;
  readonly files: YamlMap;
  readonly hasWhole: boolean;
  readonly place: Place;
  readonly presetFile: string;
  readonly tool: string;
  readonly with: readonly string[];
}

/** A book's presets: its bases, its entries, and the files of its presets folder that no entry copies. */
interface BookPresets {
  readonly bases: readonly PresetBase[];
  readonly entries: readonly PresetEntry[];
  readonly uncopied: readonly string[];
}

type PresetRecords = Pick<BookPresets, 'bases' | 'entries'>;

const BASE_KEY = '*';

export type { BookPresets, PresetBase, PresetEntry, PresetRecords };
export { BASE_KEY };
