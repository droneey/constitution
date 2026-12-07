interface MalformedMessageInput {
  readonly fileName: string;
  readonly problemPaths: readonly string[];
}

const describeMissing = (fileName: string): string =>
  `the unit holds no ${fileName}; write one as its test runner reads it`;

const describeUnparsable = (fileName: string): string =>
  `${fileName} could not be parsed; write it as its test runner reads it`;

interface TooLargeMessageInput {
  readonly fileName: string;
  readonly limitBytes: number;
}

const describeTooLarge = (input: TooLargeMessageInput): string =>
  `${input.fileName} holds more than ${input.limitBytes} bytes; write it as short as its test runner reads it`;

interface TooDeepMessageInput {
  readonly fileName: string;
  readonly limitLevels: number;
}

const describeTooDeep = (input: TooDeepMessageInput): string =>
  `${input.fileName} nests more than ${input.limitLevels} levels; write it as flat as its test runner reads it`;

const describeMalformed = (input: MalformedMessageInput): string =>
  `${input.fileName} holds ${input.problemPaths.join(', ')} not of the shape its test runner reads; write them as it reads them`;

export {
  describeMalformed,
  describeMissing,
  describeTooDeep,
  describeTooLarge,
  describeUnparsable,
};
