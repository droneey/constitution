import { createShippedBooksFake } from './shipped-books.fake';
import { runShippedBooksSuite } from './shipped-books.suite';

runShippedBooksSuite({
  lay: createShippedBooksFake,
  name: 'the shipped books fake',
});
