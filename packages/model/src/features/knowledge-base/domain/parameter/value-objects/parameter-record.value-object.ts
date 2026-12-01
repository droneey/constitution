import type { YamlValue } from '../../document/value-objects';
import type { Place } from '../../record/value-objects';
import type { Tighten } from './value.value-object';

/** The type of a parameter's values. */
enum ParameterType {
  List = 'list',
  Number = 'number',
  Text = 'text',
}

/** A parameter as its vocabulary writes it. */
interface ParameterRecord {
  readonly fallback: YamlValue;
  readonly id: string;
  readonly place: Place;
  readonly tighten: Tighten;
  readonly type: ParameterType | undefined;
}

export type { ParameterRecord };
export { ParameterType };
