import { Renderer } from '@takumi-rs/core';

import type { BadgeDrawing, BannerDrawing, ImageRendererPort } from '../../application/contracts';
import type { Gradient } from '../../domain/accent/types';
import {
  BADGE,
  BANNER,
  BANNER_THEMES,
  FONT_FAMILY,
  FONT_WEIGHT,
  FONTS,
  GRADIENT_ANGLE_DEGREES,
  MARK,
  ORGANISATION,
} from './takumi-layout.constants';

const fontsFolderUrl = new URL('../../../../../assets/fonts/geist/', import.meta.url);

const OPAQUE = 255;
const PERCENT = 100;
const HEX_BASE = 16;
const SVG_OPENING = /<svg ([^>]*)>/u;
const markupEscapes: ReadonlyMap<string, string> = new Map([
  [
    '"',
    '&quot;',
  ],
  [
    '&',
    '&amp;',
  ],
  [
    '<',
    '&lt;',
  ],
  [
    '>',
    '&gt;',
  ],
]);

const escapeMarkup = (text: string): string =>
  text.replaceAll(/["&<>]/gu, (character) => markupEscapes.get(character) ?? character);

const formatAlpha = (hex: string, opacity: number): string =>
  `${hex}${Math.round(opacity * OPAQUE)
    .toString(HEX_BASE)
    .padStart(2, '0')}`;

const formatLinearGradient = ({ end, start }: Gradient<string>): string =>
  `linear-gradient(${GRADIENT_ANGLE_DEGREES}deg, ${start}, ${end})`;

const formatGlow = (hex: string, opacity: number, centre: string): string =>
  `radial-gradient(ellipse 50% 50% at ${centre}, ${formatAlpha(hex, opacity)}, ${formatAlpha(hex, 0)})`;

// Why: the text is drawn as outlines,
// so the title, the description and the label keep it for a screen reader.
const labelImage = (svg: string, title: string, description?: string): string =>
  svg.replace(
    SVG_OPENING,
    (_opening, attributes: string) =>
      `<svg ${attributes} role="img" aria-label="${escapeMarkup(title)}">\n  <title>${escapeMarkup(title)}</title>${
        description === undefined ? '' : `\n  <desc>${escapeMarkup(description)}</desc>`
      }`,
  );

const formatSentence = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

const formatBanner = ({ gradient, motif, tagline, theme, wordmark }: BannerDrawing): string => {
  const colours = BANNER_THEMES[theme];
  const glowCentre = `${((BANNER.motifLeft + BANNER.motifSize / 2) / BANNER.width) * PERCENT}% 50%`;

  return `<div style="display:flex;position:relative;width:${BANNER.width}px;height:${BANNER.height}px;border-radius:${BANNER.radius}px;border:${BANNER.borderWidth}px solid ${colours.border};background-color:${colours.card};background-image:${formatGlow(gradient.start, colours.glowStart, glowCentre)}, ${formatGlow(gradient.end, colours.glowEnd, '95% 100%')};font-family:${FONT_FAMILY}">
<div style="display:flex;position:absolute;left:${BANNER.padding - BANNER.borderWidth}px;top:${BANNER.titleTop}px;gap:${BANNER.wordmarkSeam}px;font-size:${BANNER.titleSize}px;font-weight:${FONT_WEIGHT.medium};letter-spacing:${BANNER.titleTracking}em;line-height:1;background-image:${formatLinearGradient(gradient)};background-clip:text;color:transparent">${wordmark.map((part) => `<span>${escapeMarkup(part)}</span>`).join('')}</div>
<div style="display:flex;position:absolute;left:${BANNER.padding - BANNER.borderWidth}px;top:${BANNER.taglineTop}px;font-size:${BANNER.taglineSize}px;font-weight:${FONT_WEIGHT.regular};color:${colours.muted}">${escapeMarkup(tagline)}</div>
<div style="display:flex;position:absolute;left:${BANNER.motifLeft - BANNER.borderWidth}px;top:${BANNER.motifTop - BANNER.borderWidth}px;width:${BANNER.motifSize}px;height:${BANNER.motifSize}px"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BANNER.motifSize} ${BANNER.motifSize}" width="${BANNER.motifSize}" height="${BANNER.motifSize}"><defs><linearGradient id="motif" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${BANNER.motifSize}" y2="${BANNER.motifSize}"><stop offset="0" stop-color="${gradient.start}"/><stop offset="1" stop-color="${gradient.end}"/></linearGradient></defs><g fill="url(#motif)">${motif}</g></svg></div>
</div>`;
};

const formatBadgePart = (text: string, background: string, colour: string): string =>
  `<div style="display:flex;align-items:center;padding:0 ${BADGE.padding}px;${background};color:${colour}">${escapeMarkup(text)}</div>`;

const formatBadge = ({ gradient, label, value: text }: BadgeDrawing): string =>
  `<div style="display:flex;height:${BADGE.height}px;border-radius:${BADGE.radius}px;overflow:hidden;font-family:${FONT_FAMILY};font-size:${BADGE.textSize}px;font-weight:${FONT_WEIGHT.semiBold}">${
    label === undefined
      ? ''
      : formatBadgePart(label, `background-color:${BADGE.labelFill}`, BADGE.labelText)
  }${formatBadgePart(text, `background-image:${formatLinearGradient(gradient)}`, BADGE.valueText)}</div>`;

const formatMark = (gradient: Gradient<string>): string =>
  `<div style="display:flex;width:${MARK.size}px;height:${MARK.size}px;align-items:center;justify-content:center"><div style="display:flex;width:${MARK.side}px;height:${MARK.side}px;border-radius:${MARK.radius}px;transform:rotate(45deg);background-image:${formatLinearGradient(gradient)}"></div></div>`;

const createTakumiImageRenderer = async (): Promise<ImageRendererPort> => {
  const renderer = new Renderer();

  await Promise.all(
    FONTS.map(async ({ file, weight }) =>
      renderer.registerFont({
        data: await Bun.file(new URL(file, fontsFolderUrl)).arrayBuffer(),
        name: FONT_FAMILY,
        weight,
      }),
    ),
  );

  return {
    renderBadge: async (badge) => {
      const html = formatBadge(badge);
      const { height, width } = await renderer.measure(html);

      return labelImage(
        await renderer.renderSvg(html, {
          height: Math.ceil(height),
          width: Math.ceil(width),
        }),
        formatSentence(
          [
            badge.label,
            badge.value,
          ]
            .filter((part) => part !== undefined)
            .join(' '),
        ),
      );
    },
    renderBanner: async (banner) =>
      labelImage(
        await renderer.renderSvg(formatBanner(banner)),
        `${ORGANISATION} ${banner.wordmark.join('')}`,
        banner.tagline,
      ),
    renderMark: async (gradient) =>
      (await renderer.renderSvg(formatMark(gradient))).replace(
        SVG_OPENING,
        '<svg $1 aria-hidden="true">',
      ),
  };
};

export { createTakumiImageRenderer };
