import { describe, expect, it } from 'bun:test';

import { buildYamlRead } from '../../../../../domain/document/value-objects/__tests__/yaml-value.fixtures';
import { createYamlReaderFake } from '../../../../contracts/__tests__/yaml-reader.fake';
import { buildDeclaration, buildRefusal, fakeLibrary } from '../../../__tests__/books.fixtures';
import { InputProblemCode, InputStatus } from '../../parse-chapters';
import { createReadUnitDeclaration } from '../read-unit-declaration';

const SCALAR = 'a scalar';

const readUnitDeclaration = createReadUnitDeclaration({
  yamlReader: createYamlReaderFake(
    new Map([
      [
        SCALAR,
        buildYamlRead('text'),
      ],
    ]),
  ),
});

describe('createReadUnitDeclaration', () => {
  it("should give the declaration's record when its text reads as a map", () => {
    // Act
    const read = createReadUnitDeclaration(fakeLibrary.ports)(
      'declaration',
      buildDeclaration('python'),
    );

    // Assert
    expect(read.status).toBe(InputStatus.Parsed);
  });

  it.each<{
    readonly condition: string;
    readonly problem: InputProblemCode;
    readonly text: string;
  }>([
    {
      condition: 'its text reads as no YAML',
      problem: InputProblemCode.DeclarationUnreadable,
      text: 'chapters: [typescript',
    },
    {
      condition: 'its YAML is no map',
      problem: InputProblemCode.DeclarationNotRecord,
      text: SCALAR,
    },
  ])('should refuse the declaration with $problem when $condition', ({ problem, text }) => {
    // Act
    const read = readUnitDeclaration('unit.declaration', {
      name: 'constitution.yaml',
      text,
    });

    // Assert
    expect(read).toStrictEqual(buildRefusal('unit.declaration', problem));
  });
});
