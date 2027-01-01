import type { YamlValue } from '../../document/value-objects';
import type { Place } from '../../record/value-objects';
import type { Tighten, ValueKind } from './value.value-object';

/** A parameter as its vocabulary writes it. */
interface ParameterRecord {
  readonly fallback: YamlValue;
  readonly id: string;
  readonly place: Place;
  readonly tighten: Tighten;
  readonly type: ValueKind | undefined;
}

export type { ParameterRecord };
