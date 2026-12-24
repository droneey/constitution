import type { YamlValue } from '@droneey/constitution-model';

import type { LeafPath, Segment } from '../leaf-path.value-object';

const stepToItem = (listed: YamlValue): Segment => ({
  i: listed,
});

const stepToKeyed = (field: string, equals: string): Segment => ({
  f: field,
  v: equals,
});

const readAt = (...steps: readonly (Segment | string)[]): LeafPath =>
  steps.map((step) =>
    typeof step === 'string'
      ? {
          k: step,
        }
      : step,
  );

export { readAt, stepToItem, stepToKeyed };
