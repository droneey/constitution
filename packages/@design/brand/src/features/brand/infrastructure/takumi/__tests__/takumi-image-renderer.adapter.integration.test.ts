import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { createTakumiImageRenderer } from '../takumi-image-renderer.adapter';
import { DRAWINGS } from './takumi-image-renderer.fixtures';

const renderer = await createTakumiImageRenderer();

const readGolden = async (name: string): Promise<string> =>
  Bun.file(join(import.meta.dir, `${name}.golden.svg`)).text();

describe('createTakumiImageRenderer', () => {
  it.each([
    {
      banner: DRAWINGS.lightBanner,
      golden: 'banner-light',
    },
    {
      banner: DRAWINGS.darkBanner,
      golden: 'banner-dark',
    },
  ])('should draw the banner the golden file $golden shows', async ({ banner, golden }) => {
    // Act
    const image = await renderer.renderBanner(banner);

    // Assert
    expect(image).toBe(await readGolden(golden));
  });

  it('should keep a dollar sign of the tagline as it is written', async () => {
    // Act
    const image = await renderer.renderBanner({
      ...DRAWINGS.lightBanner,
      tagline: 'From $1 to $$',
    });

    // Assert
    expect(image).toContain('<desc>From $1 to $$</desc>');
  });

  it.each([
    {
      badge: DRAWINGS.badge,
      golden: 'badge',
    },
    {
      badge: DRAWINGS.unlabelledBadge,
      golden: 'badge-unlabelled',
    },
  ])(
    'should draw the badge the golden file $golden shows, as wide as its text',
    async ({ badge, golden }) => {
      // Act
      const image = await renderer.renderBadge(badge);

      // Assert
      expect(image).toBe(await readGolden(golden));
    },
  );

  it('should draw the mark the golden file shows, hidden from a screen reader', async () => {
    // Act
    const image = await renderer.renderMark(DRAWINGS.badge.gradient);

    // Assert
    expect(image).toBe(await readGolden('mark'));
  });
});
