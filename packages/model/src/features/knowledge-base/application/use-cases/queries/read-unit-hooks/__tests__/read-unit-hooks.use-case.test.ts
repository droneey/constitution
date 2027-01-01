import { describe, expect, it } from 'bun:test';

import { buildDeclaration, fakeLibrary } from '../../../__tests__/books.fixtures';
import { createReadUnitHooks } from '../read-unit-hooks.use-case';

const readUnitHooks = createReadUnitHooks(fakeLibrary.ports);

describe('createReadUnitHooks', () => {
  it.each([
    {
      condition: 'when its declaration names a command after a write',
      declaration: 'hooked',
      written: 'bun run fix',
    },
    {
      condition: 'when its declaration names none',
      declaration: 'python',
      written: undefined,
    },
    {
      condition: 'when its declaration cannot be read',
      declaration: 'bad',
      written: undefined,
    },
  ])('should read the command $written $condition', ({ declaration, written }) => {
    // Act
    const hooks = readUnitHooks(buildDeclaration(declaration));

    // Assert
    expect(hooks).toStrictEqual({
      written,
    });
  });
});
