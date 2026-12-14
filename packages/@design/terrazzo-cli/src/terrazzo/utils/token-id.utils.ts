import { ACCENT_SCALE_PREFIX } from '../constants/index.ts';

const readStep = (tokenId: string): string => tokenId.slice(tokenId.lastIndexOf('.') + 1);

const readRole = (tokenId: string, prefix: string): string => tokenId.slice(prefix.length);

const checkIsOnAccentScale = (tokenId: string | undefined): boolean =>
  tokenId?.startsWith(ACCENT_SCALE_PREFIX) === true;

export { checkIsOnAccentScale, readRole, readStep };
