[English](README.md) | **한국어**

# smalldown

[![npm version](https://img.shields.io/npm/v/smalldown)](https://www.npmjs.com/package/smalldown)
[![gzip size](https://img.shields.io/badge/gzip-11%20KB-2ea44f)](#smalldown을-쓰는-이유)
[![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](https://www.npmjs.com/package/smalldown)
[![license](https://img.shields.io/npm/l/smalldown)](./LICENSE)
[![codecov](https://codecov.io/gh/taggon/smalldown/graph/badge.svg)](https://codecov.io/gh/taggon/smalldown)

**댓글·이슈 설명·커밋 메시지를 위한 초소형 마크다운 에디터.**

미리보기 탭 없이 입력하면서 서식이 바로 보입니다. `**볼드**`는 볼드로 보이고 `**`는 그대로 남으며, 앱은 HTML이 아니라 마크다운을 돌려받습니다.

**[플레이그라운드에서 직접 써보기 →](https://taggon.github.io/smalldown/)** — 모든 파서 규칙이 켜져 있습니다.

## 빠른 시작

```sh
npm install smalldown
```

마운트된 DOM 요소를 넘기세요 (React라면 `ref.current`):

```js
import { createEditor } from 'smalldown';

const el = document.querySelector('#comment');
const editor = createEditor(el, {
  placeholder: 'Write a comment…',
  onChange: (markdown) => console.log(markdown),
});

// 제출 시:
const markdown = editor.getValue();
editor.reset(); // 텍스트와 실행 취소 기록을 함께 지웁니다
```

## smalldown을 쓰는 이유

- **마크다운은 마크다운 그대로.** 서식이 구문 기호를 감추지 않고, `getValue()`는 HTML에서 복원하지 않고 원문을 그대로 돌려줍니다.
- **IME에 안전합니다.** 한글·일본어·중국어 조합이 끊기거나 조합 중에 DOM이 교체되는 일이 없습니다.
- **빠르고 브라우저 기본 느낌 그대로.** `contenteditable="plaintext-only"`(미지원 브라우저는 폴백)를 쓰고 블록 단위로 갱신합니다 — 문서 전체를 다시 그리거나 깜빡이지 않습니다.
- **기본으로 안전합니다.** 붙여넣기와 드롭은 plain text만 허용되므로 rich HTML이 에디터에 들어오지 않습니다. 링크 URL은 `http(s):`, `mailto:`, 상대 경로(`/`, `#`, `.`)로 제한되고, 그 외(`javascript:` 포함)는 일반 텍스트로 남습니다.

Chromium, Safari, Firefox에서 동작하며 Shadow DOM 안에서도 쓸 수 있습니다. TypeScript 타입, ARIA 속성, 실행 취소/다시 실행이 기본 포함입니다.

## 마크다운 규칙

`**볼드**`, `*이탤릭*`, `***둘 다***`는 항상 켜져 있습니다. 나머지는 `parserOptions`로 켜세요:

- **기본 `true`:** `blockquote` (`> quote`), `list` (`- a` / `1. a`, 2칸 들여쓰기로 중첩), `code` (`` `code` ``), `link` (`[text](url)`)
- **기본 `false`:** `heading` (`#`~`######`), `strikethrough` (`~~취소선~~`), `codeBlock` (```` ``` ```` 펜스), `image` (`![alt](url)`), `autolink` (`<https://…>`), `hr` (`---` / `***`)

## API

### `createEditor(el, options?)`

| 옵션 | 설명 |
| :--- | :--- |
| `value` | 초기 마크다운 문자열 (기본 `''`). |
| `placeholder` | 비었을 때 표시. `aria-label`이 없으면 라벨로도 쓰입니다. |
| `parserOptions` | 규칙 토글 (`{ heading: true, codeBlock: true }`). `parser`와 함께 주면 이쪽이 우선. |
| `parser` | `createParser()`로 만든 파서. 에디터 밖에서도 마크다운을 파싱할 때 쓰세요. |
| `onChange` | `(markdown) => void` — 실행 취소 기록 뒤에 호출. |
| `history` | `{ pauseMs, limit }` (기본 `{ 500, 200 }`), `false`면 끔. |
| `classes` | 렌더 타깃별 추가 클래스. 각 값은 `string[]`. |
| `syntaxHighlight` | 코드 블록용 `(code, lang) => html \| null \| Promise`. |

### 메서드

- **값:** `getValue()`, `setValue(text)` *(조용히, 기록 유지)*, `reset(text?)` *(기록 삭제, `onChange` 호출)*
- **제어:** `onChange(fn)` *(구독 해제 함수 반환)*, `focus()`, `setReadonly(bool)`, `destroy()`
- **기록:** `undo()`, `redo()`, `canUndo()`, `canRedo()`

## 스타일과 구문 강조

모든 렌더 타깃(`editor`, `paragraph`, `heading`, `blockquote`, `list`, `codeBlock`, `hr`, `link`, `image`, `symbol`)에 클래스를 추가할 수 있습니다. 내장 클래스 옆에 붙으며 대체하지 않습니다:

```js
createEditor(el, {
  classes: { editor: ['my-editor'], symbol: ['my-markers'] },
  parserOptions: { codeBlock: true },
  syntaxHighlight: (code, lang) =>
    Prism.languages[lang] ? Prism.highlight(code, Prism.languages[lang], lang) : null,
});
```

**주의:** `syntaxHighlight` 결과의 `textContent`는 `code`와 정확히 같아야 하고 `innerHTML`로 삽입됩니다 — 신뢰하거나 정제한 HTML만 돌려주세요. 내장 클래스명을 직접 지정하려면 `import { styles } from 'smalldown'`을 쓰세요.

## 라이선스

[MIT](./LICENSE) © Taegon Kim
