import { describe, expect, it } from 'bun:test';

import { mapOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { PresetTag } from '../preset-vocabulary.value-object';
import { FileFormat, readFileFormat } from '../unit-file.value-object';
import { copyOf, jsonOf, taggedOf } from './preset-settings.fixtures';

describe('readFileFormat', () => {
  it.each<{
    readonly condition: string;
    readonly format: FileFormat | undefined;
    readonly path: string;
    readonly raw: YamlValue;
  }>([
    {
      condition: 'when the name has a known extension',
      format: FileFormat.Yaml,
      path: 'a/b.yml',
      raw: mapOf({}),
    },
    {
      condition: 'when the name has the ini extension',
      format: FileFormat.Ini,
      path: 'setup.ini',
      raw: mapOf({}),
    },
    {
      condition: 'when the name has the jsonc extension',
      format: FileFormat.Jsonc,
      path: 'tsconfig.jsonc',
      raw: mapOf({}),
    },
    {
      condition: 'when the name has the yaml extension',
      format: FileFormat.Yaml,
      path: 'a/b.yaml',
      raw: mapOf({}),
    },
    {
      condition: 'when the extension wins over a format tag',
      format: FileFormat.Toml,
      path: 'pyproject.TOML',
      raw: jsonOf(mapOf({})),
    },
    {
      condition: 'when a format tag writes a map under a name with no extension',
      format: FileFormat.Json,
      path: '.swcrc',
      raw: jsonOf(mapOf({})),
    },
    {
      condition: 'when the ini tag writes a map under a name with no extension',
      format: FileFormat.Ini,
      path: 'config',
      raw: taggedOf(PresetTag.Ini, mapOf({})),
    },
    {
      condition: 'when the toml tag writes a map under a name with no extension',
      format: FileFormat.Toml,
      path: 'config',
      raw: taggedOf(PresetTag.Toml, mapOf({})),
    },
    {
      condition: 'when the yaml tag writes a list under a name with no extension',
      format: FileFormat.Yaml,
      path: 'config',
      raw: taggedOf(PresetTag.Yaml, []),
    },
    {
      condition: 'when a format tag writes a text',
      format: undefined,
      path: '.swcrc',
      raw: jsonOf('x'),
    },
    {
      condition: 'when a list lies under a name with no extension',
      format: FileFormat.Lines,
      path: '.gitignore',
      raw: [
        'dist/',
      ],
    },
    {
      condition: 'when a map lies under a name with no extension and no tag',
      format: undefined,
      path: 'Makefile',
      raw: mapOf({}),
    },
    {
      condition: 'when a book file is copied',
      format: FileFormat.Text,
      path: 'plugin.js',
      raw: copyOf('copied/plugin.js'),
    },
    {
      condition: 'when a book file is copied to a name with a known extension',
      format: FileFormat.Text,
      path: 'rules/no-any.yaml',
      raw: copyOf('copied/no-any.yaml'),
    },
    {
      condition: 'when the default is a text',
      format: FileFormat.Text,
      path: 'AGENTS.md',
      raw: taggedOf(PresetTag.Default, 'Read the rules.'),
    },
    {
      condition: 'when only a folder of the path has an extension',
      format: undefined,
      path: 'a.json/Makefile',
      raw: mapOf({}),
    },
    {
      condition: 'when a text lies under another tag',
      format: undefined,
      path: 'AGENTS.md',
      raw: taggedOf(PresetTag.Regex, 'x'),
    },
    {
      condition: 'when the default is a map',
      format: undefined,
      path: 'AGENTS.md',
      raw: taggedOf(PresetTag.Default, mapOf({})),
    },
  ])('should read the format $format $condition', ({ format, path, raw }) => {
    // Act
    const read = readFileFormat(path, raw);

    // Assert
    expect(read).toBe(format);
  });
});
