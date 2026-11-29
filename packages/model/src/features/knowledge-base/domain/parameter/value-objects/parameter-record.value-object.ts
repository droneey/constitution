import type { YamlValue } from '../../document/value-objects';
import type { Place } from '../../record/value-objects';
import type { Tighten } from './value.value-object';

/** The type of a parameter's values: a list, a number or a text. */
enum ParameterType {
  List = 'list',
  Number = 'number',
  Text = 'text',
}

/** A parameter as its vocabulary writes it: its id, type, default, the way its values tighten and its place. */
interface ParameterRecord {
  readonly fallback: YamlValue;
  readonly id: string;
  readonly place: Place;
  readonly tighten: Tighten;
  readonly type: ParameterType | undefined;
}

export type { ParameterRecord };
export { ParameterType };
