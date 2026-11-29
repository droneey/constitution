import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { PresetTag } from '../preset-vocabulary.value-object';

const taggedOf = (tag: string, setting: YamlValue): YamlValue => ({
  tag,
  value: setting,
});

const regexOf = (setting: YamlValue): YamlValue => taggedOf(PresetTag.Regex, setting);

const copyOf = (setting: YamlValue): YamlValue => taggedOf(PresetTag.Copy, setting);

const jsonOf = (setting: YamlValue): YamlValue => taggedOf(PresetTag.Json, setting);

const markerOf = (concept: string): string => writeVariable(`marker.${concept}`);

const parameterOf = (id: string): string => writeVariable(`parameter.${id}`);

export { copyOf, jsonOf, markerOf, parameterOf, regexOf, taggedOf };
