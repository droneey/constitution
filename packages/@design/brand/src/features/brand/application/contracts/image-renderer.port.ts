import type { Theme } from '../../domain/accent/constants';
import type { Gradient } from '../../domain/accent/types';

interface BannerDrawing {
  readonly gradient: Gradient<string>;
  readonly motif: string;
  readonly tagline: string;
  readonly theme: Theme;
  readonly wordmark: readonly string[];
}

interface BadgeDrawing {
  readonly gradient: Gradient<string>;
  readonly label: string | undefined;
  readonly value: string;
}

interface ImageRendererPort {
  readonly renderBadge: (badge: BadgeDrawing) => Promise<string>;
  readonly renderBanner: (banner: BannerDrawing) => Promise<string>;
  readonly renderMark: (gradient: Gradient<string>) => Promise<string>;
}

export type { BadgeDrawing, BannerDrawing, ImageRendererPort };
