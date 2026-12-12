import type { YamlValue } from '../../document/value-objects';
import type { ChapterId } from '../../shelf/value-objects';

/**
 * A reading of a preset's `!regex` place:
 * the unit's chapters, and the place as the preset file writes it.
 */
interface PlaceReading {
  readonly declared: readonly ChapterId[];
  readonly place: YamlValue;
}

export type { PlaceReading };
