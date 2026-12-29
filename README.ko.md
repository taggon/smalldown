[English](README.md) | **한국어**

# smalldown

[![npm version](https://img.shields.io/npm/v/smalldown)](https://www.npmjs.com/package/smalldown)
[![gzip size](https://img.shields.io/badge/gzip-11%20KB-2ea44f)](#smalldown을-쓰는-이유)
[![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](https://www.npmjs.com/package/smalldown)
[![license](https://img.shields.io/npm/l/smalldown)](./LICENSE)
[![codecov](https://codecov.io/gh/taggon/smalldown/graph/badge.svg)](https://codecov.io/gh/taggon/smalldown)

짧은 글을 위한 작은 마크다운 에디터: 블로그 댓글, 이슈 설명, 커밋 메시지.

마크다운을 입력하면 같은 칸 안에서 바로 꾸며집니다. 마크다운 기호(`**`,
`- `, `> `)는 연한 회색 표시로 화면에 그대로 남아, 저장할 텍스트를 항상
그대로 볼 수 있습니다. 미리보기 버튼은 없습니다.

- **작습니다.** gzip 약 11 KB. 의존성 0.
- **예상 밖의 결과가 없습니다.** 화면에 보이는 게 마크다운 그 자체입니다.
  `getValue()`는 화면의 텍스트를 그대로 돌려줍니다.
- **브라우저 기본 느낌 그대로.** 편집은 브라우저가 합니다. 선택, 삭제,
  커서 이동은 다른 곳에서와 똑같이 동작합니다.
- **어디서나 동작합니다.** Chrome, Safari(Mac, iPhone, iPad), Firefox.
  한글·일본어·중국어 입력도 됩니다.
- **프레임워크가 필요 없습니다.** 순수 TypeScript. 어떤 페이지든, 웹
  컴포넌트 안에서도 쓸 수 있습니다.

**직접 써보기:** [taggon.github.io/smalldown](https://taggon.github.io/smalldown/)

## 빠른 시작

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

`el`은 페이지의 아무 요소나 됩니다. 에디터가 그 요소를 편집 영역으로
바꿉니다. 댓글창에 필요한 문법만 기본으로 켜져 있습니다. 더 켜려면
`parserOptions`를 쓰세요:

```js
const editor = createEditor(el, {
  parserOptions: { heading: true, image: true, codeBlock: true },
});
```

## smalldown을 쓰는 이유

- **보이는 그대로 저장됩니다.** 화면의 각 줄이 곧 그 줄의 마크다운
  원문입니다. 기호까지 포함해서요. 양방향 변환이 없으니 내용이 달라질
  수 없습니다.
- **입력이 브라우저 기본 느낌 그대로입니다.** 에디터는 브라우저 자체
  편집(`contenteditable="plaintext-only"`)을 씁니다. 브라우저가 마크다운을
  틀리게 다루는 곳만 에디터가 개입합니다: 목록·인용에서의 Enter, 텍스트
  맨 앞에서의 Backspace, Tab 들여쓰기, 목록 안의 Home/End. 나머지 키는
  모두 브라우저대로라서 삭제·선택·커서 이동이 그 기기의 다른 곳과
  똑같습니다.
- **한글·일본어·중국어에 안전합니다.** 조합 중인 단어는 에디터가 건드리지
  않습니다. 깜빡이지 않고, 조합이 끊기지 않습니다.
- **입력하는 동안에도 빠릅니다.** 바뀐 줄만 다시 그립니다. Enter를 눌러도
  문서 전체를 다시 그리지 않고, 코드 강조도 깜빡이지 않고 유지됩니다.
- **이미지 미리보기는 위젯입니다.** `![alt](url)`은 원문 줄 위에 작은
  미리보기를 보여줍니다. 커서는 이미지 옆에 놓이지 않고, 방향키는
  이미지를 건너뛰어 텍스트로 이동합니다.

## 브라우저 지원

Chrome, Safari(데스크톱·iOS), Firefox에서 동작합니다.
`contenteditable="plaintext-only"`를 모르는 브라우저는 일반
`contenteditable`로 동작하며, 붙여넣기는 항상 plain text로 들어갑니다.

휴대전화에서는 에디터 글자 크기가 16px입니다. iOS Safari는 더 작은
글자의 입력칸이 포커스를 받으면 화면을 확대하기 때문입니다.

TypeScript 타입이 포함되어 있습니다. Shadow DOM(예: 웹 컴포넌트) 안에서도
동작합니다. 스크린리더를 위해 `role="textbox"`와 `aria-multiline`이
붙고, 요소에 라벨이 없으면 `placeholder`가 라벨로 쓰입니다.

## 에디터 API

`createEditor(el, options)`는 `Editor`를 돌려줍니다.

| 옵션 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `parser` | `Parser` | `createParser()` | [파서 옵션](#파서-옵션) 참고. |
| `parserOptions` | `ParserOptions` | — | 문법 규칙을 바로 지정하는 약식. `parser`와 함께 주면 이쪽이 우선. |
| `value` | `string` | `''` | 시작 텍스트. |
| `placeholder` | `string` | — | 에디터가 비었을 때 보이는 안내 문구. |
| `onChange` | `(value) => void` | — | 값이 바뀔 때마다 호출. |
| `history` | `false \| { pauseMs, limit }` | `{ 500, 200 }` | 실행 취소 설정. `false`면 끔. |
| `classes` | `{ editor?, paragraph?, heading?, blockquote?, list?, codeBlock?, hr?, link?, image?, symbol?: string[] }` | — | 내장 클래스 옆에 붙는 내 클래스명. [커스텀 스타일](#커스텀-스타일) 참고. |
| `syntaxHighlight` | `(code, lang) => string \| null \| Promise` | — | 코드 블록 색 입히기. [구문 강조](#구문-강조) 참고. |

`Editor` 메서드:

| 메서드 | 하는 일 |
| --- | --- |
| `getValue()` | 마크다운 텍스트를 돌려줍니다. 화면과 같습니다. |
| `setValue(text)` | 텍스트를 바꿉니다. 같은 텍스트면 아무것도 하지 않습니다. |
| `reset(text?)` | 텍스트를 바꾸고 **실행 취소 기록도 지웁니다.** 댓글을 제출한 뒤에 쓰면 Cmd/Ctrl+Z로 옛 텍스트가 되살아나지 않습니다. 값이 바뀌면 `onChange`가 호출됩니다. |
| `setReadonly(bool)` | 편집을 잠그거나 엽니다. |
| `focus()` | 에디터에 커서를 놓습니다. 안에 커서가 없던 상태면 텍스트 끝에 놓습니다. |
| `onChange(cb)` | 변경을 구독합니다. 구독을 끄는 함수를 돌려줍니다. |
| `undo()`, `redo()`, `canUndo()`, `canRedo()` | 실행 취소·다시 실행. Cmd/Ctrl+Z와 같습니다. |
| `destroy()` | 요소에서 에디터를 제거합니다. |

실행 취소는 자연스러운 단위로 묶입니다: 연속 입력은 한 단계, 조합한
단어 하나는 한 단계, 새 줄은 새 단계입니다.

### 구문 강조

코드 블록(```` ``` ```)은 Prism 같은 강조 도구로 색을 입일 수 있습니다.
함수는 코드와 언어 이름을 받아 HTML, `null`, 또는 그중 하나의 Promise를
돌려줍니다.

돌려주는 HTML 안의 텍스트는 받은 코드와 정확히 같아야 합니다. 그래야
마크다운이 그대로 유지됩니다.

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

색은 `setValue` 때 바로 입고, 입력을 멈추면 잠시 뒤에 다시 입습니다.
커서 위치는 유지됩니다.

**돌려주는 HTML은 그대로 삽입됩니다. 신뢰하는 마크업만 돌려주세요.**

## 파서 옵션

원하는 마크다운만 켜세요. 모두 선택 항목입니다.

| 옵션 | 기본값 | 입력 |
| --- | --- | --- |
| `blockquote` | `true` | `> quote` |
| `list` | `true` | `- a` 또는 `1. a` (2칸 들여쓰기로 중첩) |
| `code` | `true` | `` `code` `` |
| `link` | `true` | `[text](url)` |
| `heading` | `false` | `# … ######` |
| `strikethrough` | `false` | `~~취소선~~` |
| `image` | `false` | `![alt](url)` |
| `autolink` | `false` | `<https://…>` |
| `codeBlock` | `false` | ```` ``` ```` 블록 |
| `hr` | `false` | `---` 또는 `***` |

`**볼드**`, `*이탤릭*`, `***둘 다***`는 항상 켜져 있습니다.

옵션은 `parserOptions`로 넘기거나, 다른 곳에서도 파서를 쓰려면 직접
만드세요:

```js
import { createEditor, createParser } from 'smalldown';

// 약식: 에디터가 파서를 만듭니다.
createEditor(el, { parserOptions: { heading: true, image: true } });

// 같은 결과, 파서를 직접 만들기.
const parser = createParser({ heading: true, image: true });
createEditor(el, { parser });
```

링크는 `http:`, `https:`, `mailto:`와 상대 경로(`/`, `#`, `.`로 시작)만
허용합니다. 그 외 링크는 일반 텍스트로 남습니다.

## 커스텀 스타일

`classes`로 내 클래스명을 붙이세요. 내장 클래스 옆에 추가되므로, CSS에서는
내가 정한 이름을 쓰면 됩니다:

```js
createEditor(el, {
  classes: { editor: 'my-editor', blockquote: 'my-quote' },
});
```

```css
.my-editor { font: 15px/1.6 system-ui; }
.my-quote { border-left-color: crimson; }
```

모든 부분에 클래스를 붙일 수 있습니다: `editor`, `paragraph`, `heading`,
`blockquote`, `list`, `codeBlock`, `hr`, `link`, `image`, 그리고 `symbol`
(`**`, `#`, 목록 접두사 같은 연한 회색 표시).

내장 클래스 자체의 스타일을 바꾸려면 내보내는 `styles` 맵을 쓰세요. 실제
클래스명을 알려줍니다:

```js
import { styles } from 'smalldown';

document.head.insertAdjacentHTML(
  'beforeend',
  `<style>.${styles.symbol}{opacity:1}</style>`,
);
```

## 보안

- 붙여넣기와 드롭은 plain text만 받습니다. HTML은 에디터에 들어오지
  않습니다.
- 링크 URL은 짧은 허용 목록으로 검사합니다. `javascript:` 링크는 만들 수
  없습니다.
- `syntaxHighlight`의 HTML은 신뢰합니다. 사용자가 보낸 코드라면 먼저
  정제하세요.

## 테스트

```sh
npm test             # 단위 테스트 + 브라우저 테스트
npm run test:unit    # happy-dom
npm run test:browser # 실제 Chromium과 WebKit
npm run test:coverage # 단위 + Chromium, 커버리지 게이트 포함
```

## 라이선스

[MIT](./LICENSE) © Taegon Kim
