import type { YamlMap } from '../../document/value-objects';
import type { Place } from '../../record/value-objects';

/** A preset entry as its preset file writes it. */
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

/** A preset base as its preset file writes it. */
interface PresetBase {
  readonly file: string;
  readonly files: YamlMap;
  readonly hasWhole: boolean;
  readonly place: Place;
  readonly presetFile: string;
  readonly tool: string;
  readonly with: readonly string[];
}

/** A book's presets, with the files of its presets folder that no entry copies. */
interface BookPresets {
  readonly bases: readonly PresetBase[];
  readonly entries: readonly PresetEntry[];
  readonly uncopied: readonly string[];
}

type PresetRecords = Pick<BookPresets, 'bases' | 'entries'>;

const BASE_KEY = '*';

export type { BookPresets, PresetBase, PresetEntry, PresetRecords };
export { BASE_KEY };
