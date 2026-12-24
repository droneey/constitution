import type { YamlValue } from '@droneey/constitution-model';
import { createYamlReader, YamlReadStatus } from '@droneey/constitution-model';

// Why: a reader answers a text it has read with the same tree,
// and two trees compared must be two.
const readTree = (text: string): YamlValue => {
  const read = createYamlReader().read(text);

  if (read.status !== YamlReadStatus.Read) {
    throw new Error(`A fixture tree is no YAML: ${text}`);
  }

  return read.value;
};

export { readTree };
