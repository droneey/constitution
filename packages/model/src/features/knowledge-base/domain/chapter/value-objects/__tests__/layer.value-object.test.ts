import { describe, expect, it } from 'bun:test';

import { checkIsLayer, Layer, layerOrder } from '../layer.value-object';

describe('checkIsLayer', () => {
  it.each<{
    readonly condition: string;
    readonly isLayer: boolean;
    readonly text: string;
  }>([
    {
      condition: 'it names the first layer',
      isLayer: true,
      text: 'core',
    },
    {
      condition: 'it names the last layer',
      isLayer: true,
      text: 'implementations',
    },
    {
      condition: 'it misspells a layer',
      isLayer: false,
      text: 'langauges',
    },
    {
      condition: 'it is empty',
      isLayer: false,
      text: '',
    },
  ])('should hold a text a layer: $isLayer when $condition', ({ isLayer, text }) => {
    // Act
    const answer = checkIsLayer(text);

    // Assert
    expect(answer).toBe(isLayer);
  });
});

describe('layerOrder', () => {
  it('should rank the layers from the most general to the most specific', () => {
    // Act
    const order = [
      ...layerOrder,
    ];

    // Assert
    expect(order).toStrictEqual([
      Layer.Core,
      Layer.Capabilities,
      Layer.Platforms,
      Layer.Languages,
      Layer.Implementations,
    ]);
  });
});
