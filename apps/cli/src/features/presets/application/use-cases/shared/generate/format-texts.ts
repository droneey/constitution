import { FileFormat } from '@droneey/constitution-model';

import type { FormatText } from '../../../../domain/splice/value-objects';
import { IniText, LinesText, WholeText } from '../../../../domain/splice/value-objects';
import type { JsonText, TomlText, YamlText } from '../../../contracts';

/** The formats a library reads and writes, each behind its port. */
interface FormatPorts {
  readonly jsonText: JsonText;
  readonly tomlText: TomlText;
  readonly yamlText: YamlText;
}

/** Gives each format's reader, writer and splicer: JSON's, TOML's and YAML's through their ports, every other the domain's own. */
const createFormatTexts =
  (ports: FormatPorts) =>
  (format: FileFormat): FormatText => {
    switch (format) {
      case FileFormat.Ini:
        return IniText;
      case FileFormat.Json:
      case FileFormat.Jsonc:
        return ports.jsonText;
      case FileFormat.Lines:
        return LinesText;
      case FileFormat.Text:
        return WholeText;
      case FileFormat.Toml:
        return ports.tomlText;
      case FileFormat.Yaml:
        return ports.yamlText;
    }
  };

export type { FormatPorts };
export { createFormatTexts };
