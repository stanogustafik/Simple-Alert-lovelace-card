import type { EntityLike } from "./logic/types";

export interface HassEntity extends EntityLike {
  entity_id: string;
}

export interface Hass {
  states: Record<string, HassEntity>;
  language?: string;
  locale?: { language?: string };
  selectedLanguage?: string;
  [key: string]: unknown;
}

export function hassLang(h: Hass | undefined): string | undefined {
  return h?.locale?.language ?? h?.language ?? h?.selectedLanguage;
}

export function fireEvent(node: HTMLElement, type: string, detail?: unknown): void {
  node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}
