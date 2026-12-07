import { describe, expect, it } from 'bun:test';

import { MalformedBrandError } from '../../errors';
import { Brand } from '../brand.value-object';

// Why: YAML's null, which brand.yaml writes for a badge that is its value alone.
const yamlNull: unknown = JSON.parse('null');

const brandFields = {
  version: 1,
  wordmark: [
    'Con',
    'stitution',
  ],
  tagline: 'The rules every repository is built by',
  accent: {
    from: 85,
    to: 65,
  },
  motif: '\n  <path d="M0 0h96"/>\n',
  badges: {
    'claude-code': {
      label: 'made for',
      value: 'Claude Code',
    },
    license: {
      label: yamlNull,
      value: 'MIT',
    },
  },
};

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
        'ubuntu-24': {
          label: 'runs on',
          value: 'Ubuntu 24',
        },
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

  it.each<{
    readonly condition: string;
    readonly fields: Readonly<Record<string, unknown>>;
    readonly paths: readonly string[];
  }>([
    {
      condition: 'it holds a field it does not know',
      fields: {
        colour: 'gold',
      },
      paths: [
        'colour',
      ],
    },
    {
      condition: 'its version is another',
      fields: {
        version: 2,
      },
      paths: [
        'version',
      ],
    },
    {
      condition: 'its wordmark is empty',
      fields: {
        wordmark: [],
      },
      paths: [
        'wordmark',
      ],
    },
    {
      condition: 'a part of its wordmark is blank',
      fields: {
        wordmark: [
          'Con',
          ' ',
        ],
      },
      paths: [
        'wordmark',
      ],
    },
    {
      condition: 'its wordmark is no list',
      fields: {
        wordmark: 'Constitution',
      },
      paths: [
        'wordmark',
      ],
    },
    {
      condition: 'its tagline is blank',
      fields: {
        tagline: '',
      },
      paths: [
        'tagline',
      ],
    },
    {
      condition: 'its tagline is no text',
      fields: {
        tagline: 7,
      },
      paths: [
        'tagline',
      ],
    },
    {
      condition: 'its accent is another word',
      fields: {
        accent: 'gold',
      },
      paths: [
        'accent',
      ],
    },
    {
      condition: 'a hue lies below the wheel',
      fields: {
        accent: {
          from: -1,
          to: 65,
        },
      },
      paths: [
        'accent',
      ],
    },
    {
      condition: 'a hue lies past the wheel',
      fields: {
        accent: {
          from: 85,
          to: 361,
        },
      },
      paths: [
        'accent',
      ],
    },
    {
      condition: 'a hue is no number',
      fields: {
        accent: {
          from: '85',
          to: 65,
        },
      },
      paths: [
        'accent',
      ],
    },
    {
      condition: 'its accent holds a third key',
      fields: {
        accent: {
          from: 85,
          to: 65,
          via: 75,
        },
      },
      paths: [
        'accent',
      ],
    },
    {
      condition: 'its accent is a list',
      fields: {
        accent: [
          85,
          65,
        ],
      },
      paths: [
        'accent',
      ],
    },
    {
      condition: 'its motif is blank',
      fields: {
        motif: '  \n',
      },
      paths: [
        'motif',
      ],
    },
    {
      condition: 'its badges are no map',
      fields: {
        badges: [
          'license',
        ],
      },
      paths: [
        'badges',
      ],
    },
    {
      condition: 'a badge is named outside kebab case',
      fields: {
        badges: {
          License: {
            label: 'license',
            value: 'MIT',
          },
          'made-': {
            label: 'made for',
            value: 'Claude Code',
          },
        },
      },
      paths: [
        'badges.License',
        'badges.made-',
      ],
    },
    {
      condition: 'a badge holds text past printable ASCII',
      fields: {
        badges: {
          license: {
            label: 'licence',
            value: 'Licence ©',
          },
          made: {
            label: 'made — for',
            value: 'Claude Code',
          },
        },
      },
      paths: [
        'badges.license',
        'badges.made',
      ],
    },
    {
      condition: 'a badge has no label',
      fields: {
        badges: {
          license: {
            value: 'MIT',
          },
        },
      },
      paths: [
        'badges.license',
      ],
    },
    {
      condition: 'a badge holds a third key',
      fields: {
        badges: {
          license: {
            label: 'license',
            link: 'LICENSE.md',
            value: 'MIT',
          },
        },
      },
      paths: [
        'badges.license',
      ],
    },
    {
      condition: 'a badge is no map',
      fields: {
        badges: {
          license: 'MIT',
        },
      },
      paths: [
        'badges.license',
      ],
    },
    {
      condition: 'a badge is empty',
      fields: {
        badges: {
          license: {
            label: '',
            value: '',
          },
        },
      },
      paths: [
        'badges.license',
      ],
    },
  ])('should name each field of the wrong shape when $condition', ({ fields, paths }) => {
    // Act
    const problems = captureProblems({
      ...brandFields,
      ...fields,
    });

    // Assert
    expect(problems).toStrictEqual(paths);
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
