import { useInput } from 'ink';

const INTERRUPT_KEY = 'c';

// Why: Ink rendered with `exitOnCtrlC: false` hands Ctrl-C to the tree as a key.
const useInterrupt = (onInterrupt: () => void): void => {
  useInput((input, key) => {
    if (key.ctrl && input === INTERRUPT_KEY) {
      onInterrupt();
    }
  });
};

export { useInterrupt };
