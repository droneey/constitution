import { ThemeMode } from '../../output';
import { tokens } from './theme.gen';

const DESIGN_TOKENS = {
  [ThemeMode.Light]: tokens.light,
  [ThemeMode.Dark]: tokens.dark,
} as const;

export { DESIGN_TOKENS };
