export type InsertKind = "state" | "value" | "name" | "attr";

/** Builds the {entity:...} placeholder for the editor's "Insert value" helper. */
export function buildPlaceholder(entityId: string, kind: InsertKind, attr = ""): string {
  const id = entityId.trim();
  switch (kind) {
    case "state":
      return `{entity:${id}}`;
    case "attr":
      return `{entity:${id}:attr:${attr.trim()}}`;
    default:
      return `{entity:${id}:${kind}}`;
  }
}

/** Inserts text at the cursor / over the selection (falls back to the end). */
export function insertAt(text: string, insert: string, start?: number, end?: number): { text: string; cursor: number } {
  const len = text.length;
  const a = start === undefined || start > len ? len : Math.max(0, start);
  const b = end === undefined || end > len ? a : Math.max(a, end);
  return { text: text.slice(0, a) + insert + text.slice(b), cursor: a + insert.length };
}
