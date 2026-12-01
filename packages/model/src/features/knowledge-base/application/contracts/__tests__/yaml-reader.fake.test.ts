import { describe, expect, it } from 'bun:test';

import { YamlReadStatus, YamlRefusal } from '../../../domain/document/value-objects';
import { createYamlReaderFake } from './yaml-reader.fake';
import { runYamlReaderSuite } from './yaml-reader.suite';

runYamlReaderSuite({
  name: 'the YAML reader fake',
  buildReader: createYamlReaderFake,
});

describe('createYamlReaderFake', () => {
  it('should refuse a text as unparsable when it was not told the text', () => {
    // Arrange
    const reader = createYamlReaderFake(new Map());

    // Act
    const read = reader.read('items: [\n');

    // Assert
    expect(read).toStrictEqual({
      cause: YamlRefusal.Unparsable,
      status: YamlReadStatus.Refused,
    });
  });
});
