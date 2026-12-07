declare global {
  var happyDOM: {
    setViewport: (viewport: { width: number }) => void;
  };
}

const wideWidth = globalThis.innerWidth;

export const NARROW_WIDTH = 767;

export const setViewport = (width: number): void => {
  globalThis.happyDOM.setViewport({
    width,
  });
};

export const restoreViewport = (): void => {
  setViewport(wideWidth);
  delete document.documentElement.dataset.sidebar;
};
