interface TextChange {
  readonly next: string;
  readonly now: string | undefined;
}

const settle = ({ next, now }: TextChange): string =>
  now !== undefined && now.replaceAll('\r\n', '\n') === next ? now : next;

const GeneratedText = {
  settle,
};

export { GeneratedText };
