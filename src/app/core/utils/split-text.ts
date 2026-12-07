/**
 * Builds an animated copy of `src` inside `target`: every word (or character) becomes its own span.
 * `src` keeps the original text nodes untouched (Angular owns them and keeps updating them,
 * e.g. on a language change), the copy is decorative and must be aria-hidden.
 * Browser-only.
 */
export function splitInto(src: Element, target: Element, mode: 'words' | 'chars'): void {
  const doc = target.ownerDocument;
  target.replaceChildren();

  const walk = (from: Node, to: Node) => {
    from.childNodes.forEach(n => {
      if (n.nodeType === Node.TEXT_NODE) {
        to.appendChild(mode === 'words' ? words(doc, n.textContent ?? '') : chars(doc, n.textContent ?? ''));
      } else if (n.nodeType === Node.ELEMENT_NODE) {
        const el = doc.createElement((n as Element).tagName.toLowerCase());
        el.className = (n as Element).className;
        to.appendChild(el);
        walk(n, el);
      }
    });
  };
  walk(src, target);
}

/** Visible text of an element with collapsed whitespace. */
export function plainText(el: Element): string {
  return (el.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function words(doc: Document, text: string): DocumentFragment {
  const frag = doc.createDocumentFragment();
  text.split(/(\s+)/).forEach(part => {
    if (!part) return;
    if (/^\s+$/.test(part)) {
      frag.appendChild(doc.createTextNode(' '));
      return;
    }
    const w = doc.createElement('span');
    w.className = 'w';
    const wi = doc.createElement('span');
    wi.className = 'wi';
    wi.textContent = part;
    w.appendChild(wi);
    frag.appendChild(w);
  });
  return frag;
}

function chars(doc: Document, text: string): DocumentFragment {
  const frag = doc.createDocumentFragment();
  for (const c of text.replace(/\s+/g, ' ')) {
    const s = doc.createElement('span');
    s.className = 'ch';
    s.textContent = c;
    frag.appendChild(s);
  }
  return frag;
}
