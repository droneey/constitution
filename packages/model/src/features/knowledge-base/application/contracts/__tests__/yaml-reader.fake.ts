import type { YamlRead } from '../../../domain/document/value-objects';
import { YamlReadStatus, YamlRefusal } from '../../../domain/document/value-objects';
import type { YamlReader } from '../yaml-reader.port';

const unknownText: YamlRead = {
  cause: YamlRefusal.Unparsable,
  status: YamlReadStatus.Refused,
};

const createYamlReaderFake = (known: ReadonlyMap<string, YamlRead>): YamlReader => ({
  read: (text) => known.get(text) ?? unknownText,
});

export { createYamlReaderFake };
