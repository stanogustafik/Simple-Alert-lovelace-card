import type { EntityLike } from "./types";

export interface TemplateContext {
  entity?: EntityLike;
  name: string;
}

/**
 * Replaces {state}, {value}, {name}, {attr:x}. Returns plain text only;
 * callers must insert it as text, never as HTML.
 */
export function renderMessage(template: string, ctx: TemplateContext): string {
  const e = ctx.entity;
  const unit = e && typeof e.attributes.unit_of_measurement === "string" ? (e.attributes.unit_of_measurement as string) : "";
  const value = e ? e.state : "";
  return template.replace(/\{(state|value|name|attr:[^{}]+)\}/g, (_m, key: string) => {
    if (key === "name") return ctx.name;
    if (key === "value") return value;
    if (key === "state") return unit && value && !["unavailable", "unknown"].includes(value) ? `${value} ${unit}` : value;
    const attr = key.slice(5).trim();
    const v = e?.attributes[attr];
    if (v === undefined || v === null) return "";
    return typeof v === "object" ? JSON.stringify(v) : String(v);
  });
}
