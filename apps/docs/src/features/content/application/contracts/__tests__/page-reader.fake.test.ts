import { createNavigationFixture, createPagesFixture } from '../../../__tests__/content.fixtures';
import { createPageReaderFake } from './page-reader.fake';
import { describePageReader } from './page-reader.suite';

describePageReader('the fake', () =>
  Promise.resolve({
    navigation: createNavigationFixture(),
    pages: createPagesFixture(),
    reader: createPageReaderFake({
      navigation: createNavigationFixture(),
      pages: createPagesFixture(),
    }),
  }),
);
