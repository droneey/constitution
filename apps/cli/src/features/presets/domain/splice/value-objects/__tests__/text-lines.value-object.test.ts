import { describe, expect, it } from 'bun:test';

import { TextLines } from '../text-lines.value-object';

describe('TextLines.readLineEnd', () => {
  it.each<{
    readonly condition: string;
    readonly lineEnd: string;
    readonly text: string;
  }>([
    {
      condition: 'when the file holds a CRLF',
      lineEnd: '\r\n',
      text: 'a\r\nb',
    },
    {
      condition: 'when the file holds only LF',
      lineEnd: '\n',
      text: 'a\nb',
    },
  ])('should read the end of line $condition', ({ lineEnd, text }) => {
    // Act
    const read: string = TextLines.readLineEnd(text);

    // Assert
    expect(read).toBe(lineEnd);
  });
});

describe('TextLines.findLineStart', () => {
  it.each<{
    readonly condition: string;
    readonly offset: number;
    readonly start: number;
  }>([
    {
      condition: 'when the offset is inside the second line',
      offset: 4,
      start: 3,
    },
    {
      condition: 'when the offset is on the end of line of the first line',
      offset: 2,
      start: 0,
    },
  ])('should find the start of the line $condition', ({ offset, start }) => {
    // Act
    const found = TextLines.findLineStart('ab\ncd', offset);

    // Assert
    expect(found).toBe(start);
  });
});

describe('TextLines.findLineEnd', () => {
  it.each<{
    readonly condition: string;
    readonly end: number;
    readonly offset: number;
    readonly text: string;
  }>([
    {
      condition: 'when the line ends in an end of line',
      end: 3,
      offset: 0,
      text: 'ab\ncd',
    },
    {
      condition: 'when the last line has no end of line',
      end: 5,
      offset: 3,
      text: 'ab\ncd',
    },
    {
      condition: 'when the line is empty',
      end: 1,
      offset: 0,
      text: '\nb',
    },
  ])('should find the end past the end of line $condition', ({ end, offset, text }) => {
    // Act
    const found = TextLines.findLineEnd(text, offset);

    // Assert
    expect(found).toBe(end);
  });
});

describe('TextLines.insertLines', () => {
  it.each<{
    readonly condition: string;
    readonly inserted: string;
    readonly offset: number;
    readonly text: string;
  }>([
    {
      condition: 'when the file ends with no end of line',
      inserted: 'a\r\nb\r\nc\r\nx\n',
      offset: 7,
      text: 'a\r\nb\r\nc',
    },
    {
      condition: 'when the file ends in an end of line',
      inserted: 'a\nx\n',
      offset: 2,
      text: 'a\n',
    },
    {
      condition: 'when the file is empty',
      inserted: 'x\n',
      offset: 0,
      text: '',
    },
    {
      condition: 'when the text goes before the end',
      inserted: 'x\na',
      offset: 0,
      text: 'a',
    },
  ])('should insert the lines on a line of their own $condition', ({ inserted, offset, text }) => {
    // Act
    const spliced = TextLines.insertLines(text, {
      lines: 'x\n',
      offset,
    });

    // Assert
    expect(spliced).toBe(inserted);
  });
});
