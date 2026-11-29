import { FORMAT_CASES } from './format-text.cases.fixtures';
import { runFormatTextSuite } from './format-text.suite';
import { createJsonTextFake } from './json-text.fake';

runFormatTextSuite({
  ...FORMAT_CASES.json,
  formatText: createJsonTextFake(),
  name: 'the JSON text fake',
});
