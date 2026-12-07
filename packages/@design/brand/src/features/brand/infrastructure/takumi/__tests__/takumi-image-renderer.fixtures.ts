import { Theme } from '../../../domain/accent/constants';

const LIGHT_GRADIENT = {
  end: '#ad5e00',
  start: '#986c00',
} as const;

const MOTIF =
  '<g fill="none" stroke="url(#motif)" stroke-width="8" stroke-linecap="round"><path d="M24 72v-28M40 72v-28M56 72v-28M72 72v-28M12 88h72"/></g>';

export const DRAWINGS = {
  badge: {
    gradient: LIGHT_GRADIENT,
    label: 'made for',
    value: 'Claude & "Code"',
  },
  darkBanner: {
    gradient: {
      end: '#f19100',
      start: '#dba000',
    },
    motif: MOTIF,
    tagline: 'Rules <every> repository is built by',
    theme: Theme.Dark,
    wordmark: [
      'Con',
      'stitution',
    ],
  },
  lightBanner: {
    gradient: LIGHT_GRADIENT,
    motif: MOTIF,
    tagline: 'The rules every repository is built by',
    theme: Theme.Light,
    wordmark: [
      'Constitution',
    ],
  },
  unlabelledBadge: {
    gradient: LIGHT_GRADIENT,
    label: undefined,
    value: 'license MIT',
  },
} as const;
