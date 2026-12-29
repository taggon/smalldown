/**
 * Selection resolution for the editor's tree.
 *
 * document.getSelection() retargets anchors inside a shadow tree to the
 * shadow host, so every caret read/write against it fails for embeds
 * that render inside a ShadowRoot (e.g. comment widgets). Where the
 * engine exposes it, ShadowRoot.getSelection() sees the real nodes.
 *
 * WebKit has no ShadowRoot.getSelection(), and its document selection
 * neither exposes the inner positions nor accepts addRange() for them —
 * it drops the selection instead. getComposedRanges({ shadowRoots }) does
 * read the inner positions and setBaseAndExtent/collapse do write them,
 * so a Selection-shaped shim bridges the two. Composed ranges are in
 * document order: anchor/focus direction is lost (irrelevant for the
 * collapsed carets and start-based ranges the editor works with).
 */
type ShadowRootWithSelection = ShadowRoot & {
  getSelection?: () => Selection | null;
};

type ComposedRange = {
  startContainer: Node;
  startOffset: number;
  endContainer: Node;
  endOffset: number;
};

type SelectionWithComposedRanges = Selection & {
  getComposedRanges?: (options?: { shadowRoots?: unknown[] }) => ComposedRange[];
};

function composedRanges(raw: Selection, root: ShadowRoot): Range[] {
  const read = (raw as SelectionWithComposedRanges).getComposedRanges;
  if (!read) return [];
  return read.call(raw, { shadowRoots: [root] }).map((c) => {
    const r = c.startContainer.ownerDocument!.createRange();
    r.setStart(c.startContainer, c.startOffset);
    r.setEnd(c.endContainer, c.endOffset);
    return r;
  });
}

function shadowShim(raw: Selection, root: ShadowRoot): Selection {
  let cache: Range[] | null = null;
  const ranges = (): Range[] => (cache ??= composedRanges(raw, root));
  const first = (): Range | undefined => ranges()[0];
  const write = (fn: () => void): void => {
    fn();
    cache = null;
  };
  const shim = {
    get rangeCount(): number {
      return ranges().length;
    },
    getRangeAt(i: number): Range {
      const r = ranges()[i];
      if (!r) throw new DOMException('The index is not in the allowed range.', 'IndexSizeError');
      return r;
    },
    get isCollapsed(): boolean {
      const r = first();
      return !r || r.collapsed;
    },
    get anchorNode(): Node | null {
      return first()?.startContainer ?? null;
    },
    get anchorOffset(): number {
      return first()?.startOffset ?? 0;
    },
    get focusNode(): Node | null {
      return first()?.endContainer ?? null;
    },
    get focusOffset(): number {
      return first()?.endOffset ?? 0;
    },
    addRange(r: Range): void {
      write(() => setRange(raw, r));
    },
    setBaseAndExtent(a: Node, ao: number, f: Node, fo: number): void {
      write(() => raw.setBaseAndExtent(a, ao, f, fo));
    },
  };
  return shim as unknown as Selection;
}

export function activeSelection(el: HTMLElement, doc: Document): Selection | null {
  const root = el.getRootNode();
  if (root instanceof ShadowRoot) {
    const sel = (root as ShadowRootWithSelection).getSelection?.();
    if (sel) return sel;
    const raw = doc.getSelection?.() ?? null;
    if (raw && (raw as SelectionWithComposedRanges).getComposedRanges)
      return shadowShim(raw, root);
    return raw;
  }
  return doc.getSelection?.() ?? null;
}

/** Install a range as the whole selection. setBaseAndExtent, not
 *  removeAllRanges+addRange: WebKit drops selections whose nodes live in
 *  a shadow tree when they go through addRange. */
export function setRange(sel: Selection, r: Range): void {
  sel.setBaseAndExtent(r.startContainer, r.startOffset, r.endContainer, r.endOffset);
}
