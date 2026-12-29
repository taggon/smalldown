**English** | [한국어](README.ko.md)

# smalldown

[![npm version](https://img.shields.io/npm/v/smalldown)](https://www.npmjs.com/package/smalldown)
[![gzip size](https://img.shields.io/badge/gzip-11%20KB-2ea44f)](#why-smalldown)
[![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](https://www.npmjs.com/package/smalldown)
[![license](https://img.shields.io/npm/l/smalldown)](./LICENSE)
[![codecov](https://codecov.io/gh/taggon/smalldown/graph/badge.svg)](https://codecov.io/gh/taggon/smalldown)

A small markdown editor for short writing: blog comments, issue
descriptions, commit messages.

You type markdown, and it is formatted right away, in the same box. The
markdown symbols (`**`, `- `, `> `) stay on screen as light gray marks, so
you always see the exact text you will save. There is no preview button
to click.

- **Small.** About 11 KB gzipped. No dependencies.
- **No surprises.** What you see is the markdown itself. `getValue()`
  returns exactly the text on screen.
- **Feels native.** The browser does the editing. Selecting, deleting
  and moving the cursor work the way they do everywhere else on your
  device.
- **Works everywhere.** Chrome, Safari (Mac, iPhone, iPad) and Firefox.
  Korean, Japanese and Chinese input work too.
- **No framework needed.** Plain TypeScript. Use it in any page or
  inside a web component.

**Try it live:** [taggon.github.io/smalldown](https://taggon.github.io/smalldown/)

## Quick start

```sh
npm install smalldown
```

```js
import { createEditor } from 'smalldown';

const editor = createEditor(el, {
  placeholder: 'Write a comment…',
  onChange: (value) => save(value),
});
```

`el` is any element on your page. The editor turns it into the editing
area. Only the rules a comment box needs are on by default. Turn on
more with `parserOptions`:

```js
const editor = createEditor(el, {
  parserOptions: { heading: true, image: true, codeBlock: true },
});
```

## Why smalldown

- **What you see is what you save.** Every line on screen is its own
  markdown source, symbols included. Nothing is converted back and
  forth, so nothing can get lost.
- **Typing feels native.** The editor uses the browser's own text
  editing (`contenteditable="plaintext-only"`). It only steps in where
  the browser gets markdown wrong: Enter in lists and quotes,
  Backspace at the very start of the text, Tab indents, and Home/End
  inside lists. All
  other keys stay native, so deleting, selecting and moving the cursor
  feel exactly like the platform.
- **Safe for Korean, Japanese and Chinese.** While you are still
  composing a word, the editor does not touch that part of the page.
  Nothing flickers and nothing breaks.
- **Fast while you type.** Only the line you changed is redrawn.
  Pressing Enter does not redraw the whole document, and code
  highlighting stays on screen without flicker.
- **Image previews are widgets.** `![alt](url)` shows a small preview
  above its source line. The cursor never sits next to the image, and
  the arrow keys step over it into the text.

## Browser support

Works in Chrome, Safari (desktop and iOS) and Firefox. Browsers without
`contenteditable="plaintext-only"` get plain `contenteditable` instead,
with paste forced to plain text.

On phones the editor uses 16px text, because iOS Safari zooms into a
smaller text box when it gets focus.

TypeScript types are included. The editor also works inside a Shadow DOM
(for example in a web component). For screen readers the editor gets
`role="textbox"` and `aria-multiline`, and the `placeholder` is used as
its label unless the element already has one.

## Editor API

`createEditor(el, options)` returns an `Editor`.

| Option | Type | Default | Notes |
| --- | --- | --- | --- |
| `parser` | `Parser` | `createParser()` | See [Parser options](#parser-options). |
| `parserOptions` | `ParserOptions` | — | Shorthand for the rules. Wins over `parser` if both are given. |
| `value` | `string` | `''` | The text to start with. |
| `placeholder` | `string` | — | Shown when the editor is empty. |
| `onChange` | `(value) => void` | — | Called on every change. |
| `history` | `false \| { pauseMs, limit }` | `{ 500, 200 }` | Undo settings, or `false` to turn undo off. |
| `classes` | `{ editor?, paragraph?, heading?, blockquote?, list?, codeBlock?, hr?, link?, image?, symbol?: string[] }` | — | Your own class names, added next to the built-in ones. See [Custom styles](#custom-styles). |
| `syntaxHighlight` | `(code, lang) => string \| null \| Promise` | — | Color for code blocks. See [Syntax highlighting](#syntax-highlighting). |

`Editor` methods:

| Method | What it does |
| --- | --- |
| `getValue()` | Returns the markdown text. Same as what is on screen. |
| `setValue(text)` | Replaces the text. Does nothing if the text is the same. |
| `reset(text?)` | Replaces the text **and** clears the undo history. Use this after the user submits a comment, so Cmd/Ctrl+Z cannot bring the old text back. Calls `onChange` if the text changed. |
| `setReadonly(bool)` | Locks or unlocks editing. |
| `focus()` | Puts the cursor in the editor. If there was no cursor inside, it goes to the end of the text. |
| `onChange(cb)` | Subscribes to changes. Returns a function that unsubscribes. |
| `undo()`, `redo()`, `canUndo()`, `canRedo()` | Undo and redo, same as Cmd/Ctrl+Z. |
| `destroy()` | Removes the editor from the element. |

Undo works in natural steps: a run of typing is one step, a composed
word is one step, and a new line starts a new step.

### Syntax highlighting

Code blocks (```` ``` ````) can be colored by a highlighter you
provide, such as Prism. The function gets the code and the language
name, and returns HTML, `null`, or a Promise of either.

The text inside your HTML must be exactly the same as the code you
received. That keeps the markdown unchanged.

```js
const buffer = document.createElement('div');
buffer.style.display = 'none';
document.body.appendChild(buffer);

const syntaxHighlight = (code, lang) => {
  const P = window.Prism;
  if (!P?.highlightElement || !P.languages[lang]) return null;
  buffer.textContent = code;
  buffer.className = `language-${lang}`;
  P.highlightElement(buffer);
  return buffer.innerHTML;
};
```

The color is applied at once on `setValue`, and a moment after you stop
typing, with the cursor kept in place.

**The HTML you return is inserted as is. Only return markup you trust.**

## Parser options

Turn on only the markdown you want. All options are optional.

| Option | Default | Writes |
| --- | --- | --- |
| `blockquote` | `true` | `> quote` |
| `list` | `true` | `- a` or `1. a` (indent 2 spaces to nest) |
| `code` | `true` | `` `code` `` |
| `link` | `true` | `[text](url)` |
| `heading` | `false` | `# … ######` |
| `strikethrough` | `false` | `~~deleted~~` |
| `image` | `false` | `![alt](url)` |
| `autolink` | `false` | `<https://…>` |
| `codeBlock` | `false` | ```` ``` ```` blocks |
| `hr` | `false` | `---` or `***` |

`**bold**`, `*italic*` and `***both***` are always on.

Pass the options as `parserOptions`, or build the parser yourself if you
want to use it in other places too:

```js
import { createEditor, createParser } from 'smalldown';

// Short way: the editor builds the parser for you.
createEditor(el, { parserOptions: { heading: true, image: true } });

// Same result with your own parser.
const parser = createParser({ heading: true, image: true });
createEditor(el, { parser });
```

Links allow only `http:`, `https:`, `mailto:` and relative URLs (starting
with `/`, `#` or `.`). Other links stay as plain text.

## Custom styles

Add your own class names with `classes`. They are added next to the
built-in classes, so your CSS can use names you choose:

```js
createEditor(el, {
  classes: { editor: 'my-editor', blockquote: 'my-quote' },
});
```

```css
.my-editor { font: 15px/1.6 system-ui; }
.my-quote { border-left-color: crimson; }
```

Every part takes extra classes: `editor`, `paragraph`, `heading`,
`blockquote`, `list`, `codeBlock`, `hr`, `link`, `image`, and `symbol`
(the light gray marks like `**`, `#` and list prefixes).

To restyle the built-in classes instead, use the exported `styles` map.
It gives you the real class names:

```js
import { styles } from 'smalldown';

document.head.insertAdjacentHTML(
  'beforeend',
  `<style>.${styles.symbol}{opacity:1}</style>`,
);
```

## Security

- Paste and drop accept plain text only. HTML never enters the editor.
- Link URLs are checked against a short allowlist. `javascript:` links
  are not possible.
- `syntaxHighlight` HTML is trusted. Clean it first if the code comes
  from users.

## Testing

```sh
npm test             # unit tests + browser tests
npm run test:unit    # happy-dom
npm run test:browser # real Chromium and WebKit
npm run test:coverage # unit + Chromium, with the coverage gate
```

## License

[MIT](./LICENSE) © Taegon Kim
