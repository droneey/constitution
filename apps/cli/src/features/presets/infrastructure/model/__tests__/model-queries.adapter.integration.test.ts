import { describe, expect, it } from 'bun:test';

import { createModelQueries } from '../model-queries.adapter';

describe('the model queries adapter', () => {
  it('should parse a project with its root unit when the model reads it', () => {
    // Act
    const parsed = createModelQueries().parseProjectAndLibrary({
      declarations: [
        {
          folder: '',
          text: 'books: []\nchapters: []\ndata: []\noverrides: []\n',
        },
      ],
      library: [],
      programPath: '.droneey/constitution/vendor/program',
    });

    // Assert
    expect(parsed.isParsed).toBe(true);
  });
});
