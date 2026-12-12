/**
 * The layer a chapter lies in, from the most general to the most specific:
 * core, capabilities, platforms, languages and implementations.
 */
enum Layer {
  Capabilities = 'capabilities',
  Core = 'core',
  Implementations = 'implementations',
  Languages = 'languages',
  Platforms = 'platforms',
}

// Why: a chapter's rank is its layer's place here,
// so the layers run from the most general to the most specific.
const layerOrder: readonly Layer[] = [
  Layer.Core,
  Layer.Capabilities,
  Layer.Platforms,
  Layer.Languages,
  Layer.Implementations,
];

const checkIsLayer = (text: string): text is Layer => layerOrder.some((layer) => layer === text);

export { checkIsLayer, Layer, layerOrder };
