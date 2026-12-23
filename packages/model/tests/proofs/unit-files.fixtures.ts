import type {
  UnitFiles,
  UnvalidatedProjectAndLibrary,
  YamlValue,
} from '@droneey/constitution-model';
import {
  createListUnitFiles,
  createParseProjectAndLibrary,
  createYamlReader,
  InputStatus,
} from '@droneey/constitution-model';

import { readStandardUnits } from './standard.fixtures';

const PROGRAM_PATH = '.droneey/constitution/vendor/program';

const ports = {
  yamlReader: createYamlReader(),
};

const listUnitFiles = createListUnitFiles(ports);

const parseProjectAndLibrary = createParseProjectAndLibrary(ports);

const runProject = (project: UnvalidatedProjectAndLibrary): UnitFiles => {
  const parsed = parseProjectAndLibrary(project);

  if (parsed.status === InputStatus.Refused) {
    throw new Error(JSON.stringify(parsed.problems));
  }

  return listUnitFiles(parsed.input);
};

// Why: the golden writes a tree as plain YAML, a tagged leaf as `{tag, value}`,
// so the answer is written alike.
const writePlain = (node: YamlValue): unknown => {
  if (Array.isArray(node)) {
    return node.map(writePlain);
  }

  if (node instanceof Map) {
    return Object.fromEntries(
      node.entries().map(([key, setting]) => [
        key,
        writePlain(setting),
      ]),
    );
  }

  return typeof node === 'object' && 'tag' in node
    ? {
        tag: node.tag,
        value: writePlain(node.value),
      }
    : node;
};

const readField = (node: unknown, field: string): unknown =>
  typeof node === 'object' && node !== null ? Reflect.get(node, field) : undefined;

const readList = (node: unknown): readonly unknown[] => (Array.isArray(node) ? node : []);

const readStandardProject = (): UnvalidatedProjectAndLibrary => {
  const { declarations, standard } = readStandardUnits();

  return {
    declarations: declarations.map((declaration) => ({
      ...declaration,
      library: [
        standard,
      ],
    })),
    programPath: PROGRAM_PATH,
  };
};

export { PROGRAM_PATH, readField, readList, readStandardProject, runProject, writePlain };
