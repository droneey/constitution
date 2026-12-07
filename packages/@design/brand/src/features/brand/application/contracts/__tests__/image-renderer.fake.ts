import type { ImageRendererPort } from '../image-renderer.port';

// Why: the fake draws what it was given as text, so a spec reads every drawing back.
export const createImageRendererFake = (): ImageRendererPort => ({
  renderBadge: async (badge) => `badge ${JSON.stringify(badge)}`,
  renderBanner: async (banner) => `banner ${JSON.stringify(banner)}`,
  renderMark: async (gradient) => `mark ${JSON.stringify(gradient)}`,
});
