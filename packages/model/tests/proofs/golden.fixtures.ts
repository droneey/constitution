import type { Value } from '@droneey/constitution-model';

const readField = (node: unknown, field: string): unknown =>
  typeof node === 'object' && node !== null ? Reflect.get(node, field) : undefined;

const readList = (node: unknown): readonly unknown[] => (Array.isArray(node) ? node : []);

const writeValue = (held: Value): unknown => {
  switch (held.kind) {
    case 'list':
      return held.items;
    case 'number':
      return held.number;
    default:
      return held.text;
  }
};

export { readField, readList, writeValue };
