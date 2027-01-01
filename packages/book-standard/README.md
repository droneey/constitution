# @droneey/constitution-book-standard

> The standard book: the rules every Droneey repository is built by,
> with the terms, markers and presets they use.

[Book format](../../docs/reference/book.md) says how it is laid out,
and [Declare the books](../../docs/guides/declare-the-books.md) how a project takes it.

## Grammars

`grammars/` holds the parsers its `tree-sitter` markers read by,
each the file of its npm package as published:

| File | Package | Version |
|---|---|---|
| `typescript.wasm` | [`tree-sitter-typescript`](https://www.npmjs.com/package/tree-sitter-typescript/v/0.23.2) | 0.23.2 |
| `tsx.wasm` | [`tree-sitter-typescript`](https://www.npmjs.com/package/tree-sitter-typescript/v/0.23.2) | 0.23.2 |
| `css.wasm` | [`tree-sitter-css`](https://www.npmjs.com/package/tree-sitter-css/v/0.25.0) | 0.25.0 |
| `bash.wasm` | [`tree-sitter-bash`](https://www.npmjs.com/package/tree-sitter-bash/v/0.25.1) | 0.25.1 |
| `python.wasm` | [`tree-sitter-python`](https://www.npmjs.com/package/tree-sitter-python/v/0.25.0) | 0.25.0 |
| `html.wasm` | [`tree-sitter-html`](https://www.npmjs.com/package/tree-sitter-html/v/0.23.2) | 0.23.2 |

To update one, put the new version's file in its place and its version here,
then run `constitution check`, which reads every marker's samples by it.

All are under the MIT License:

```text
The MIT License (MIT)

Copyright (c) 2017 Max Brunsfeld (typescript, tsx, bash)
Copyright (c) 2018 Max Brunsfeld (css)
Copyright (c) 2016 Max Brunsfeld (python)
Copyright (c) 2014 Max Brunsfeld (html)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
