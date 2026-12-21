// Element lookup that verifies instead of casting. A missing or wrong-typed element is a markup bug,
// so it fails with the id that caused it rather than as a null deref three calls later.

const SVG_NS = 'http://www.w3.org/2000/svg';

type ElementClass<T extends Element> = { new (): T; prototype: T };

/** The element with this id, verified to be of the given class. Throws when it is not. */
export function byId<T extends Element>(id: string, kind: ElementClass<T>): T {
  const found = document.getElementById(id);
  if (found instanceof kind) return found;
  throw new Error(`Expected #${id} to be a ${kind.name}, found ${found === null ? 'nothing' : found.tagName}`);
}

/** The first match inside root, verified to be of the given class. Throws when it is not. */
export function find<T extends Element>(root: ParentNode, selector: string, kind: ElementClass<T>): T {
  const found = root.querySelector(selector);
  if (found instanceof kind) return found;
  throw new Error(`Expected "${selector}" to be a ${kind.name}, found ${found === null ? 'nothing' : found.tagName}`);
}

/** Every match inside root that is of the given class. */
export function findAll<T extends Element>(root: ParentNode, selector: string, kind: ElementClass<T>): T[] {
  return Array.from(root.querySelectorAll(selector)).filter((node): node is T => node instanceof kind);
}

/** Creates an SVG element, sets its attributes and appends it to parent when one is given. */
export function el<K extends keyof SVGElementTagNameMap>(
  parent: Element | null,
  tag: K,
  attrs: Readonly<Record<string, string | number>> = {}
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, String(value));
  if (parent !== null) parent.appendChild(node);
  return node;
}
