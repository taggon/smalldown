import { describe, expect, it, vi } from 'vitest';
import { activeSelection, setRange } from '../src/editor/selection';

/**
 * Selection resolution per tree — happy-dom's ShadowRoot has no
 * getSelection, so mounting inside a shadow root here exercises the
 * engine-without-shadow-selection fallback; the shadow-aware path is
 * covered on real Chromium (browser/shadow-dom.spec.ts).
 */
describe('activeSelection', () => {
  it('light DOM resolves to the document selection', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    expect(activeSelection(el, document)).toBe(document.getSelection());
  });

  it('shadow tree falls back to the document selection when the engine has no ShadowRoot.getSelection', () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    const el = document.createElement('div');
    shadow.appendChild(el);
    expect(activeSelection(el, document)).toBe(document.getSelection());
  });

  it('shadow tree with an engine-provided getSelection returns that selection', () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    const el = document.createElement('div');
    shadow.appendChild(el);
    const fake = {} as Selection;
    (shadow as unknown as { getSelection: () => Selection | null }).getSelection =
      () => fake;
    expect(activeSelection(el, document)).toBe(fake);
  });

  it('returns null for a document without getSelection (odd embedders)', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const bare = { getSelection: undefined } as unknown as Document;
    expect(activeSelection(el, bare)).toBeNull();
  });
});

interface ComposedLike {
  startContainer: Node;
  startOffset: number;
  endContainer: Node;
  endOffset: number;
}

/** A WebKit-like document selection: reads only expose shadow-internal
 *  positions through getComposedRanges, writes go through setBaseAndExtent. */
function webkitSelection() {
  const state = { ranges: [] as ComposedLike[], writes: [] as unknown[][], asks: [] as unknown[] };
  const raw = {
    get rangeCount(): number {
      return state.ranges.length;
    },
    anchorNode: document.body,
    anchorOffset: 0,
    focusNode: document.body,
    focusOffset: 0,
    getComposedRanges: (options: unknown) => {
      state.asks.push(options);
      return state.ranges;
    },
    setBaseAndExtent: (...args: unknown[]) => {
      state.writes.push(args);
    },
  };
  const install = () => vi.spyOn(document, 'getSelection').mockReturnValue(raw as unknown as Selection);
  return { state, raw, install };
}

function mountShadowEditor(): { shadow: ShadowRoot; text: Text } {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });
  const el = document.createElement('div');
  el.innerHTML = '<strong><span>**</span>bold<span>**</span></strong>';
  shadow.appendChild(el);
  return { shadow, text: el.querySelector('strong')!.childNodes[1] as Text };
}

describe('activeSelection: WebKit composed ranges', () => {
  it('reads the inner positions, scoped to the editor\'s own shadow root', () => {
    const { shadow, text } = mountShadowEditor();
    const wk = webkitSelection();
    wk.state.ranges = [{ startContainer: text, startOffset: 1, endContainer: text, endOffset: 3 }];
    const spy = wk.install();
    try {
      const sel = activeSelection(text.parentElement!, document)!;
      expect(sel).not.toBe(wk.raw);
      expect(sel.rangeCount).toBe(1);
      const r = sel.getRangeAt(0);
      expect([r.startContainer, r.startOffset, r.endContainer, r.endOffset]).toEqual([text, 1, text, 3]);
      expect(sel.isCollapsed).toBe(false);
      expect([sel.anchorNode, sel.anchorOffset, sel.focusNode, sel.focusOffset]).toEqual([
        text, 1, text, 3,
      ]);
      // every position came from the editor's own shadow tree, not the host's parent
      expect(wk.state.asks.length).toBeGreaterThan(0);
      for (const ask of wk.state.asks) expect(ask).toEqual({ shadowRoots: [shadow] });
    } finally {
      spy.mockRestore();
    }
  });

  it('an empty selection reads as empty and getRangeAt throws', () => {
    const { text } = mountShadowEditor();
    const wk = webkitSelection();
    const spy = wk.install();
    try {
      const sel = activeSelection(text.parentElement!, document)!;
      expect(sel.rangeCount).toBe(0);
      expect([sel.anchorNode, sel.focusNode]).toEqual([null, null]);
      expect([sel.anchorOffset, sel.focusOffset]).toEqual([0, 0]);
      expect(sel.isCollapsed).toBe(true);
      expect(() => sel.getRangeAt(0)).toThrow(/index/i);
    } finally {
      spy.mockRestore();
    }
  });

  it('writes land through setBaseAndExtent and later reads see the new position', () => {
    const { text } = mountShadowEditor();
    const wk = webkitSelection();
    wk.state.ranges = [{ startContainer: text, startOffset: 1, endContainer: text, endOffset: 3 }];
    const spy = wk.install();
    try {
      const sel = activeSelection(text.parentElement!, document)!;
      const r = document.createRange();
      r.setStart(text, 0);
      r.collapse(true);
      setRange(sel, r);
      sel.addRange(r);
      expect(wk.state.writes).toEqual([
        [text, 0, text, 0],
        [text, 0, text, 0],
      ]);
      sel.setBaseAndExtent(text, 2, text, 4);
      expect(wk.state.writes[2]).toEqual([text, 2, text, 4]);
      wk.state.ranges = [{ startContainer: text, startOffset: 2, endContainer: text, endOffset: 4 }];
      expect([sel.anchorOffset, sel.focusOffset]).toEqual([2, 4]);
    } finally {
      spy.mockRestore();
    }
  });
});
