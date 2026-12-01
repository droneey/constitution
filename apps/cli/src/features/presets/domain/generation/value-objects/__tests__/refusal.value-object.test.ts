import { describe, expect, it } from 'bun:test';

import { Refusal, RefusalCode } from '../refusal.value-object';

describe('Refusal.merge', () => {
  it("should refuse by the first refusal's code, naming each path and leaf of that code once in order, when refusals of several codes merge", () => {
    // Act
    const merged = Refusal.merge([
      Refusal.create(RefusalCode.PathOutside, [
        'c',
        'a',
      ]),
      Refusal.create(
        RefusalCode.FileTooLarge,
        [
          'b',
        ],
        [
          [
            {
              k: 'x',
            },
          ],
        ],
      ),
      Refusal.create(
        RefusalCode.PathOutside,
        [
          'a',
          'd',
        ],
        [
          [
            {
              k: 'y',
            },
          ],
        ],
      ),
    ]);

    // Assert
    expect(merged).toStrictEqual({
      code: RefusalCode.PathOutside,
      findings: [],
      leaves: [
        [
          {
            k: 'y',
          },
        ],
      ],
      paths: [
        'a',
        'c',
        'd',
      ],
    });
  });
});
