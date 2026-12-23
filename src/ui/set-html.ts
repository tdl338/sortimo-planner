// T236: a late generator answer repaints a view with markup that is often the same as what is drawn. Replacing the nodes
// anyway moves them from under a click or a drag (the click is lost) and makes tests chase stale handles. Assign the
// markup only when it differs from what this function put there last.
const last = new WeakMap<Element, string>();
export function setHtml(node: Element, html: string) {
  if (last.get(node) === html && node.firstChild) return;
  node.innerHTML = html;
  last.set(node, html);
}

/** The same for text: setting textContent swaps the text node, and a click whose mouse-down was on the old one is lost. */
export function setText(node: Element, text: string) { if (node.textContent !== text) node.textContent = text; }
