import { useAnimation } from 'ink';

import { useTheme } from '../../providers';

interface SpinnerFrameOptions {
  readonly isSpinning: boolean;
}

const useSpinnerFrame = ({ isSpinning }: SpinnerFrameOptions): string | undefined => {
  const { isMotionReduced, spinner } = useTheme();
  const isActive = isSpinning && !isMotionReduced;
  const { frame } = useAnimation({
    interval: spinner.intervalMs,
    isActive,
  });

  return isActive ? spinner.frames[frame % spinner.frames.length] : undefined;
};

export { useSpinnerFrame };
