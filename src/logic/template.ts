import type { EntityLike } from "./types";

export interface TemplateContext {
  entity?: EntityLike;
  name: string;
}

/**
 * Replaces {state}, {value}, {name}, {attr:x}. Returns plain text only;
 * callers must insert it as text, never as HTML.
 */
export type EntityLookup = (entityId: string) => EntityLike | undefined;

const ENTITY_RE = /^entity:([a-z0-9_]+\.[a-z0-9_]+)(?::(state|value|name|attr:.+))?$/i;
const TOKEN_RE = /\{(state|value|name|attr:[^{}]+|entity:[^{}]+)\}/g;

function unitOf(e?: EntityLike): string {
  return e && typeof e.attributes.unit_of_measurement === "string" ? (e.attributes.unit_of_measurement as string) : "";
}

function stateText(e?: EntityLike): string {
  const value = e ? e.state : "";
  const unit = unitOf(e);
  return unit && value && !["unavailable", "unknown"].includes(value) ? `${value} ${unit}` : value;
}

function attrText(e: EntityLike | undefined, name: string): string {
  const v = e?.attributes[name.trim()];
  if (v === undefined || v === null) return "";
  return typeof v === "object" ? JSON.stringify(v) : String(v);
}

function nameOf(e: EntityLike | undefined, id: string): string {
  const n = e?.attributes.friendly_name;
  return typeof n === "string" ? n : id;
}

/** Entity ids referenced through {entity:...} placeholders (for live updates). */
export function referencedEntities(template: string | undefined): string[] {
  const ids = new Set<string>();
  for (const m of (template ?? "").matchAll(TOKEN_RE)) {
    const em = ENTITY_RE.exec(m[1]);
    if (em) ids.add(em[1].toLowerCase());
  }
  return [...ids];
}

/**
 * Replaces {state}, {value}, {name}, {attr:x} for the watched entity and
 * {entity:id}, {entity:id:value}, {entity:id:name}, {entity:id:attr:x} for any other entity.
 * Returns plain text only; callers must insert it as text, never as HTML.
 */
export function renderMessage(template: string, ctx: TemplateContext & { lookup?: EntityLookup }): string {
  const e = ctx.entity;
  return template.replace(TOKEN_RE, (_m, key: string) => {
    if (key === "name") return ctx.name;
    if (key === "value") return e ? e.state : "";
    if (key === "state") return stateText(e);
    if (key.startsWith("attr:")) return attrText(e, key.slice(5));
    const em = ENTITY_RE.exec(key);
    if (!em) return _m;
    const id = em[1].toLowerCase();
    const other = ctx.lookup?.(id);
    const what = em[2] ?? "state";
    if (what === "state") return stateText(other);
    if (what === "value") return other ? other.state : "";
    if (what === "name") return nameOf(other, id);
    return attrText(other, what.slice(5));
  });
}
