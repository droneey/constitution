import type { YamlValue } from '@droneey/constitution-model';

import type { LeafPath, Segment } from '../leaf-path.value-object';

const stepToItem = (listed: YamlValue): Segment => ({
  item: listed,
});

const stepToKeyed = (field: string, equals: string): Segment => ({
  field,
  equals,
});

const readAt = (...steps: readonly (Segment | string)[]): LeafPath =>
  steps.map((step) =>
    typeof step === 'string'
      ? {
          key: step,
        }
      : step,
  );

export { readAt, stepToItem, stepToKeyed };
