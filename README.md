**English** | [한국어](README.ko.md)

# smalldown

[![npm version](https://img.shields.io/npm/v/smalldown)](https://www.npmjs.com/package/smalldown)
[![gzip size](https://img.shields.io/badge/gzip-11%20KB-2ea44f)](#why-smalldown)
[![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](https://www.npmjs.com/package/smalldown)
[![license](https://img.shields.io/npm/l/smalldown)](./LICENSE)
[![codecov](https://codecov.io/gh/taggon/smalldown/graph/badge.svg)](https://codecov.io/gh/taggon/smalldown)

**A tiny Markdown editor for comments, issue descriptions, and commit messages.**

See formatting as you type, without a preview tab. `**bold**` looks bold, the `**` stays visible, and your app gets Markdown back—not HTML.

**[Try the live playground →](https://taggon.github.io/smalldown/)** — every parser rule is on.

## Quick start

```sh
npm install smalldown
```

Pass a mounted DOM element (e.g. a React `ref.current`):

```js
import { createEditor } from 'smalldown';

const el = document.querySelector('#comment');
const editor = createEditor(el, {
  placeholder: 'Write a comment…',
  onChange: (markdown) => console.log(markdown),
});

// On submit:
const markdown = editor.getValue();
editor.reset(); // Clears text AND undo history
```

## Why smalldown?

- **Markdown stays Markdown.** Formatting never hides syntax markers, and `getValue()` returns the exact source without reconstructing it from HTML.
- **IME-safe.** Korean, Japanese, and Chinese composition never breaks or triggers mid-session DOM replacements.
- **Fast & native.** Uses `contenteditable="plaintext-only"` (with fallback) and updates per block—no full-document repaints or flicker.
- **Safe by default.** Paste and drop accept plain text only, so rich HTML never enters the editor. Link URLs are limited to `http(s):`, `mailto:` and relative paths (`/`, `#`, `.`)—anything else, including `javascript:`, renders as plain text.

Works in Chromium, Safari, and Firefox, including inside a Shadow DOM. TypeScript types, ARIA attributes, and undo/redo are built in.

## Markdown rules

`**bold**`, `*italic*` and `***both***` are always on. Toggle the rest via `parserOptions`:

- **Default `true`:** `blockquote` (`> quote`), `list` (`- a` / `1. a`, 2-space nesting), `code` (`` `code` ``), `link` (`[text](url)`)
- **Default `false`:** `heading` (`#` to `######`), `strikethrough` (`~~del~~`), `codeBlock` (```` ``` ```` fences), `image` (`![alt](url)`), `autolink` (`<https://…>`), `hr` (`---` / `***`)

## API

### `createEditor(el, options?)`

| Option | Description |
| :--- | :--- |
| `value` | Initial Markdown string (default `''`). |
| `placeholder` | Shown when empty; doubles as `aria-label` unless already set. |
| `parserOptions` | Toggle rules (`{ heading: true, codeBlock: true }`). Wins over `parser` when both are given. |
| `parser` | A parser from `createParser()`, if you also parse Markdown elsewhere. |
| `onChange` | `(markdown) => void` — fires after history is recorded. |
| `history` | `{ pauseMs, limit }` (default `{ 500, 200 }`), or `false` to disable. |
| `classes` | Extra classes per render target, each a `string[]`. |
| `syntaxHighlight` | `(code, lang) => html \| null \| Promise` for fenced code blocks. |

### Methods

- **Value:** `getValue()`, `setValue(text)` *(silent, keeps history)*, `reset(text?)` *(clears history, fires `onChange`)*
- **Control:** `onChange(fn)` *(returns unsubscribe)*, `focus()`, `setReadonly(bool)`, `destroy()`
- **History:** `undo()`, `redo()`, `canUndo()`, `canRedo()`

## Styling & Highlighting

Every render target (`editor`, `paragraph`, `heading`, `blockquote`, `list`, `codeBlock`, `hr`, `link`, `image`, `symbol`) takes extra classes. They are added alongside the built-ins, never replacing them:

```js
createEditor(el, {
  classes: { editor: ['my-editor'], symbol: ['my-markers'] },
  parserOptions: { codeBlock: true },
  syntaxHighlight: (code, lang) =>
    Prism.languages[lang] ? Prism.highlight(code, Prism.languages[lang], lang) : null,
});
```

**Note:** `syntaxHighlight` output must match `code` in `textContent` and is injected via `innerHTML`—only return trusted/sanitized HTML. Import `{ styles } from 'smalldown'` if you need to target built-in class names directly.

## License

[MIT](./LICENSE) © Taegon Kim
