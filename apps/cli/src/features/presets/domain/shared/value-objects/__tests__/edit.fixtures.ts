import type { YamlValue } from '@droneey/constitution-model';

import type { Edit } from '../edit.value-object';
import { EditKind } from '../edit.value-object';
import type { LeafPath } from '../leaf-path.value-object';

const setAt = (path: LeafPath, setting: YamlValue): Edit => ({
  kind: EditKind.Set,
  path,
  value: setting,
});

const removeAt = (path: LeafPath): Edit => ({
  kind: EditKind.Remove,
  path,
});

const insertItemAt = (list: LeafPath, index: number, inserted: YamlValue): Edit => ({
  index,
  kind: EditKind.InsertItem,
  leaf: [],
  list,
  value: inserted,
});

const removeItemAt = (list: LeafPath, index: number): Edit => ({
  index,
  kind: EditKind.RemoveItem,
  leaf: [],
  list,
});

export { insertItemAt, removeAt, removeItemAt, setAt };
