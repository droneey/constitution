import type { Value } from '../../parameter/value-objects';
import type { Level } from '../../rule/value-objects';

/**
 * What binds in a unit: each rule its declaration binds, at its level or SHOULD where it lowers it;
 * the `tightens` links among them, each pair the rule that tightens and its target,
 * and those links whose target does not bind;
 * and the strictest value of each ordered number a rule reads, over the whole declaration.
 */
interface Binding {
  readonly rules: readonly {
    readonly level: Level;
    readonly rule: string;
  }[];
  readonly targetsUnbound: readonly (readonly [
    rule: string,
    target: string,
  ])[];
  readonly tightens: readonly (readonly [
    rule: string,
    target: string,
  ])[];
  readonly values: readonly {
    readonly parameter: string;
    readonly value: Value;
  }[];
}

const none = {
  rules: [],
  targetsUnbound: [],
  tightens: [],
  values: [],
} satisfies Binding;

const Binding = {
  none,
};

export { Binding };
