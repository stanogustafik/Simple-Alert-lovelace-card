/**
 * Global detection of Lovelace edit mode / card editor dialog.
 *
 * Home Assistant does not reliably tell a custom card that it is being edited (the `preview` flag is
 * missing in some versions and nested stacks, and a hidden card may be unmounted from the DOM, so it
 * cannot inspect its own ancestors). Instead we look at the dashboard itself and push the result to
 * every card instance, including ones HA has detached.
 */

export interface EditListener {
  setGlobalEdit(value: boolean): void;
}

type Root = Document | ShadowRoot | Element;

const refs = new Set<WeakRef<EditListener>>();
let timer: ReturnType<typeof setInterval> | undefined;
let current = false;
let cachedRoot: Element | undefined;
let cachedDialog: Element | undefined;

/** Depth-limited search through open shadow roots for the first element with the given tag. */
export function deepFind(root: Root, tag: string, depth = 14): Element | undefined {
  if (depth < 0) return undefined;
  const direct = root.querySelector(tag);
  if (direct) return direct;
  const all = root.querySelectorAll("*");
  for (const el of all) {
    const sr = (el as Element).shadowRoot;
    if (sr) {
      const found = deepFind(sr, tag, depth - 1);
      if (found) return found;
    }
  }
  return undefined;
}

function dialogOpen(el: Element): boolean {
  const e = el as unknown as { _params?: unknown; open?: boolean };
  if (e._params) return true;
  const inner = el.shadowRoot?.querySelector("ha-dialog, ha-wa-dialog") as unknown as { open?: boolean } | null;
  return !!inner?.open;
}

/** Computes whether the dashboard is being edited right now. Exported for tests. */
export function computeEditMode(doc: Document = document): boolean {
  if (!cachedRoot || !cachedRoot.isConnected) cachedRoot = deepFind(doc, "hui-root");
  const lovelace = (cachedRoot as unknown as { lovelace?: { editMode?: boolean } } | undefined)?.lovelace;
  if (lovelace?.editMode) return true;
  if (!cachedDialog || !cachedDialog.isConnected) cachedDialog = deepFind(doc, "hui-dialog-edit-card");
  return !!cachedDialog && dialogOpen(cachedDialog);
}

function tick(): void {
  const next = computeEditMode();
  let alive = false;
  for (const ref of refs) {
    const l = ref.deref();
    if (!l) {
      refs.delete(ref);
      continue;
    }
    alive = true;
    if (next !== current) l.setGlobalEdit(next);
  }
  current = next;
  if (!alive && timer) {
    clearInterval(timer);
    timer = undefined;
  }
}

/** Registers a card; it gets the current value immediately and every change afterwards. */
export function watchEditMode(l: EditListener): () => void {
  const ref = new WeakRef(l);
  refs.add(ref);
  current = computeEditMode();
  l.setGlobalEdit(current);
  if (!timer) timer = setInterval(tick, 500);
  return () => refs.delete(ref);
}

export function resetEditModeForTests(): void {
  refs.clear();
  if (timer) clearInterval(timer);
  timer = undefined;
  current = false;
  cachedRoot = cachedDialog = undefined;
}
