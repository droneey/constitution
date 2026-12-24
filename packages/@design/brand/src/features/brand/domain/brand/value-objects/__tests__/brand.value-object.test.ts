import { describe, expect, it } from 'bun:test';

import { brandFields, yamlNull } from '../../../../__tests__/brand.fixtures';
import { MalformedBrandError } from '../../errors';
import { Brand } from '../brand.value-object';

const captureProblems = (raw: unknown): unknown => {
  try {
    return Brand.create(raw);
  } catch (error) {
    return error instanceof MalformedBrandError ? error.paths : error;
  }
};

describe('Brand.create', () => {
  it('should read each field, a badge with a null label drawing its value alone', () => {
    // Act
    const brand = Brand.create(brandFields);

    // Assert
    expect(brand).toStrictEqual({
      accent: {
        from: 85,
        to: 65,
      },
      badges: [
        {
          label: 'made for',
          name: 'claude-code',
          value: 'Claude Code',
        },
        {
          label: undefined,
          name: 'license',
          value: 'MIT',
        },
      ],
      motif: '<path d="M0 0h96"/>',
      tagline: 'The rules every repository is built by',
      wordmark: [
        'Con',
        'stitution',
      ],
    });
  });

  it.each([
    {
      accent: 'neutral',
      condition: 'the accent is neutral',
      expected: undefined,
    },
    {
      accent: {
        from: 0,
        to: 360,
      },
      condition: 'the hues lie on the ends of the wheel',
      expected: {
        from: 0,
        to: 360,
      },
    },
  ])('should take the accent as it is when $condition', ({ accent, expected }) => {
    // Act
    const brand = Brand.create({
      ...brandFields,
      accent,
    });

    // Assert
    expect(brand.accent).toStrictEqual(expected);
  });

  it('should take a badge whose name holds a number', () => {
    // Act
    const brand = Brand.create({
      ...brandFields,
      badges: {
        'ubuntu-24': brandFields.badges.license,
      },
    });

    // Assert
    expect(brand.badges.map(({ name }) => name)).toStrictEqual([
      'ubuntu-24',
    ]);
  });

  it('should hold no badge when the brand declares none', () => {
    // Arrange
    const { badges: _badges, ...fields } = brandFields;

    // Act
    const brand = Brand.create(fields);

    // Assert
    expect(brand.badges).toStrictEqual([]);
  });

  it.each([
    {
      condition: 'it holds a field it does not know',
      field: 'colour',
      raw: 'gold',
    },
    {
      condition: 'its version is another',
      field: 'version',
      raw: 2,
    },
    {
      condition: 'its wordmark is empty',
      field: 'wordmark',
      raw: [],
    },
    {
      condition: 'a part of its wordmark is blank',
      field: 'wordmark',
      raw: [
        'Con',
        ' ',
      ],
    },
    {
      condition: 'its wordmark is no list',
      field: 'wordmark',
      raw: 'Constitution',
    },
    {
      condition: 'its tagline is blank',
      field: 'tagline',
      raw: '',
    },
    {
      condition: 'its tagline is no text',
      field: 'tagline',
      raw: 7,
    },
    {
      condition: 'its accent is another word',
      field: 'accent',
      raw: 'gold',
    },
    {
      condition: 'a hue lies below the wheel',
      field: 'accent',
      raw: {
        from: -1,
        to: 65,
      },
    },
    {
      condition: 'a hue lies past the wheel',
      field: 'accent',
      raw: {
        from: 85,
        to: 361,
      },
    },
    {
      condition: 'a hue is no number',
      field: 'accent',
      raw: {
        from: '85',
        to: 65,
      },
    },
    {
      condition: 'its accent holds a third key',
      field: 'accent',
      raw: {
        from: 85,
        to: 65,
        via: 75,
      },
    },
    {
      condition: 'its motif is blank',
      field: 'motif',
      raw: '  \n',
    },
    {
      condition: 'its badges are no map',
      field: 'badges',
      raw: [
        'license',
      ],
    },
  ])('should name the field of the wrong shape when $condition', ({ field, raw }) => {
    // Act
    const problems = captureProblems({
      ...brandFields,
      [field]: raw,
    });

    // Assert
    expect(problems).toStrictEqual([
      field,
    ]);
  });

  it.each([
    {
      badge: {
        value: 'MIT',
      },
      condition: 'a badge has no label',
    },
    {
      badge: {
        label: 'license',
        link: 'LICENSE.md',
        value: 'MIT',
      },
      condition: 'a badge holds a third key',
    },
    {
      badge: 'MIT',
      condition: 'a badge is no map',
    },
    {
      badge: {
        label: '',
        value: '',
      },
      condition: 'a badge is empty',
    },
    {
      badge: {
        label: 'made — for',
        value: 'Claude Code',
      },
      condition: 'the label of a badge holds text past printable ASCII',
    },
    {
      badge: {
        label: 'licence',
        value: 'Licence ©',
      },
      condition: 'the value of a badge holds text past printable ASCII',
    },
  ])('should name the badge of the wrong shape when $condition', ({ badge }) => {
    // Act
    const problems = captureProblems({
      ...brandFields,
      badges: {
        license: badge,
      },
    });

    // Assert
    expect(problems).toStrictEqual([
      'badges.license',
    ]);
  });

  it('should name each badge whose name lies outside kebab case', () => {
    // Act
    const problems = captureProblems({
      ...brandFields,
      badges: {
        License: brandFields.badges.license,
        'made-': brandFields.badges.license,
      },
    });

    // Assert
    expect(problems).toStrictEqual([
      'badges.License',
      'badges.made-',
    ]);
  });

  it.each([
    {
      condition: 'the brand is empty',
      raw: undefined,
    },
    {
      condition: 'the brand is an empty document, which YAML reads as null',
      raw: yamlNull,
    },
    {
      condition: 'the brand is a list',
      raw: [
        brandFields,
      ],
    },
  ])('should name the whole file when $condition', ({ raw }) => {
    // Act
    const problems = captureProblems(raw);

    // Assert
    expect(problems).toStrictEqual([
      '.',
    ]);
  });

  it('should name every missing field when the brand is an empty map', () => {
    // Act
    const problems = captureProblems({});

    // Assert
    expect(problems).toStrictEqual([
      'version',
      'wordmark',
      'tagline',
      'accent',
      'motif',
    ]);
  });
});
