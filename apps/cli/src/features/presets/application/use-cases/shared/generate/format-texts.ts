import { FileFormat } from '@droneey/constitution-model';

import type { FormatText } from '../../../../domain/splice/value-objects';
import {
  IniText,
  LinesText,
  MarkdownText,
  WholeText,
} from '../../../../domain/splice/value-objects';
import type { JsonText, TomlText, YamlText } from '../../../contracts';

interface FormatPorts {
  readonly jsonText: JsonText;
  readonly tomlText: TomlText;
  readonly yamlText: YamlText;
}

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
      case FileFormat.Markdown:
        return MarkdownText;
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
