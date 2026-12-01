import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { PresetTag } from '../preset-vocabulary.value-object';

const buildTagged = (tag: string, setting: YamlValue): YamlValue => ({
  tag,
  value: setting,
});

const buildRegex = (setting: YamlValue): YamlValue => buildTagged(PresetTag.Regex, setting);

const buildCopy = (setting: YamlValue): YamlValue => buildTagged(PresetTag.Copy, setting);

const buildJson = (setting: YamlValue): YamlValue => buildTagged(PresetTag.Json, setting);

const buildMarker = (concept: string): string => writeVariable(`marker.${concept}`);

const buildParameter = (id: string): string => writeVariable(`parameter.${id}`);

export { buildCopy, buildJson, buildMarker, buildParameter, buildRegex, buildTagged };
