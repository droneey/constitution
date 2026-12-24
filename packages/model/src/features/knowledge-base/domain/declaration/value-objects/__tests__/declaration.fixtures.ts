import type { YamlRead } from '../../../document/value-objects';
import { YamlReadStatus } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { requireDefined } from '../../../shared/utils';
import { readDeclaration } from '../../services';
import type { DeclarationRecord } from '../declaration-record.value-object';

const buildDecodedDeclaration = (fields: string): YamlRead => ({
  status: YamlReadStatus.Read,
  value: new Map([
    ...readYamlMap('{ books: [], chapters: [], exclude: [], overrides: [] }'),
    ...readYamlMap(fields),
  ]),
});

// Why: a declaration is written in YAML, so a spec writes one as a unit does.
const buildDeclarationRecord = (fields: string): DeclarationRecord =>
  requireDefined(
    readDeclaration('d', buildDecodedDeclaration(fields)).record,
    'the text of a declaration reads as no record',
  );

export { buildDeclarationRecord, buildDecodedDeclaration };
