import type { Decision } from '../glob-list.value-object';

const buildMarked = (...chain: readonly string[]): Decision => ({
  chain: new Set(chain),
  isMarked: true,
});

const notMarked: Decision = {
  chain: new Set(),
  isMarked: false,
};

export { buildMarked, notMarked };
