import { LitElement, html, css, nothing, render, type PropertyValues, type TemplateResult } from "lit";
import { AlertEngine, realClock } from "./logic/engine";
import { ConfigError, validateConfig } from "./logic/condition";
import { referencedEntities, renderMessage } from "./logic/template";
import type { AlertConfig, EntityLike, StyleName } from "./logic/types";
import { fireEvent, hassLang, type Hass } from "./hass";
import { formatMinutes, localizer } from "./localize";
import { playSound } from "./sound";
import { ZapnySimpleAlertCardEditor } from "./zapny-simple-alert-card-editor";
import { watchEditMode } from "./edit-mode";

// Fixed hex values on purpose: these preset banner colours carry meaning
// (error / warning / info / success) and must not follow the Zapny accent.
const STYLE_COLORS: Record<StyleName, string> = {
  error: "#c62828",
  warning: "#c58a00",
  info: "#2f5fc4",
  success: "#2e7d32",
};
const DEFAULT_SNOOZE = [60, 120];

/** Picks black or white text for a computed background colour. */
function contrastText(bg: string): string {
  let m = bg.match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/);
  let r: number, g: number, b: number;
  if (m) {
    [r, g, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
  } else {
    m = bg.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
    if (!m) return "#fff";
    [r, g, b] = [Number(m[1]) * 255, Number(m[2]) * 255, Number(m[3]) * 255];
  }
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  // contrast with white = 1.05/(L+0.05); with black = (L+0.05)/0.05
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.05 ? "#fff" : "#000";
}

export class ZapnySimpleAlertCard extends LitElement {
  static properties = {
    _config: { state: true },
    _visible: { state: true },
    _error: { state: true },
    _fg: { state: true },
  };

  declare _config?: AlertConfig;
  declare _visible: boolean;
  declare _error?: string;
  declare _fg: string;
  private _preview = false;
  private _editMode = false;

  // Plain accessors (not Lit properties): hui-card sets these right after `hass`, and the visibility
  // must be updated synchronously. A Lit update is deferred until the element is first connected, and
  // hui-card removes a hidden card from the DOM before that, so an async update would never run.
  get preview(): boolean {
    return this._preview;
  }
  set preview(v: boolean) {
    v = !!v;
    if (v === this._preview) return;
    this._preview = v;
    this._applyHidden();
    this.requestUpdate();
  }
  get editMode(): boolean {
    return this._editMode;
  }
  set editMode(v: boolean) {
    v = !!v;
    if (v === this._editMode) return;
    this._editMode = v;
    this._applyHidden();
    this.requestUpdate();
  }
  private _domEdit = false;
  private _unwatchEdit?: () => void;

  /** Tells HA's hui-card to keep this element mounted while hidden, so it can reappear / show in edit mode. */
  connectedWhileHidden = true;

  private _hass?: Hass;
  private _entity?: EntityLike;
  private _engine?: AlertEngine;
  private _evaluated = false;
  private _lastAppear = 0;
  private _dialogHost?: HTMLDivElement;
  private _dialogOpen = false;

  constructor() {
    super();
    this._visible = false;
    this._fg = "#fff";
    // Register even if HA never attaches the element (it unmounts hidden cards). Deferred because
    // elements must not get attributes inside the constructor.
    queueMicrotask(() => {
      this._unwatchEdit = watchEditMode(this);
    });
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("zapny-simple-alert-card-editor");
  }

  static getStubConfig(hass?: Hass): AlertConfig {
    const ids = hass ? Object.keys(hass.states) : [];
    const entity = ids.find((i) => i.startsWith("binary_sensor.")) ?? ids[0] ?? "binary_sensor.example";
    return { type: "custom:zapny-simple-alert-card", entity, message: "{name}: {state}", style: "warning" };
  }

  setConfig(config: AlertConfig): void {
    let valid: AlertConfig;
    try {
      valid = validateConfig(config);
    } catch (err) {
      const key = err instanceof ConfigError ? err.message : "invalid_config";
      this._error = localizer(hassLang(this._hass))(key);
      this._config = undefined;
      this._engine?.destroy();
      this._engine = undefined;
      throw new Error(this._error);
    }
    this._error = undefined;
    this._config = valid;
    this._engine?.destroy();
    this._engine = new AlertEngine(valid, this._storageKey(valid), safeStorage(), realClock, () => this._onEngineChange());
    this._refs = referencedEntities(valid.message);
    this._refStates = [];
    this._evaluated = false;
    if (this._hass) this._evaluate();
    this._applyHidden();
  }

  set hass(hass: Hass) {
    const lang = hassLang(this._hass);
    this._hass = hass;
    if (!this._config || !this._engine) return;
    if (!this._shown()) this._detectEdit();
    const entity = hass.states[this._config.entity];
    if (entity === this._entity && this._evaluated) {
      if (lang !== hassLang(hass) || this._refsChanged(hass)) this.requestUpdate();
      return;
    }
    this._entity = entity;
    this._evaluate();
  }

  get hass(): Hass | undefined {
    return this._hass;
  }

  getCardSize(): number {
    return this._config?.size === "compact" ? 1 : 1;
  }

  getGridOptions() {
    return { columns: "full" as const, rows: 1, min_rows: 1, max_rows: 1 };
  }

  private _storageKey(c: AlertConfig): string {
    return `simple-alert-card:${c.entity}:${hash(JSON.stringify([c.trigger, c.above, c.below, c.state, c.message]))}`;
  }

  private _evaluate(): void {
    if (!this._engine || !this._config) return;
    const first = !this._evaluated;
    this._entity = this._hass?.states[this._config.entity];
    this._engine.update(this._entity);
    this._evaluated = true;
    if (first) this._lastAppear = this._engine.appearCount; // no sound on first load
    this._visible = this._engine.visible;
    this._maybeSound();
    this._applyHidden();
    this.requestUpdate();
    if (this._dialogOpen) this._renderDialog();
  }

  private _onEngineChange(): void {
    this._visible = this._engine?.visible ?? false;
    this._maybeSound();
    this._applyHidden();
    if (!this._visible) this._closeDialog();
    this.requestUpdate();
  }

  private _maybeSound(): void {
    const e = this._engine;
    if (!e || !this._config) return;
    if (e.appearCount !== this._lastAppear) {
      this._lastAppear = e.appearCount;
      if (this._config.sound && !this._isPreview && e.visible) {
        playSound(this._config.sound_url, this._config.sound_volume ?? 0.4);
      }
    }
  }

  /** True when shown only as an edit-mode / editor preview (always visible, silent, not interactive). */
  private get _isPreview(): boolean {
    return this._preview || this._editMode || this._domEdit;
  }

  /** Called by the global edit-mode watcher (see edit-mode.ts). */
  setGlobalEdit(value: boolean): void {
    this._setDomEdit(value);
  }

  private _setDomEdit(v: boolean): void {
    if (v === this._domEdit) return;
    this._domEdit = v;
    this._applyHidden();
    this.requestUpdate();
  }

  /** Fallback: HA wrappers around the card in edit mode / editor preview (only works while attached). */
  private _detectEdit(): void {
    let node: Node | null = this;
    for (let i = 0; node && i < 40; i++) {
      const el = node as HTMLElement;
      const tag = el.localName;
      if (tag === "hui-card-edit-mode" || tag === "hui-card-options" || tag === "hui-card-preview") {
        this._setDomEdit(true);
        return;
      }
      if (tag === "hui-card" && (el as unknown as { preview?: boolean }).preview) {
        this._setDomEdit(true);
        return;
      }
      node = el.parentNode ?? (node as ShadowRoot).host ?? null;
    }
  }

  private _shown(): boolean {
    return this._isPreview || this._visible || !!this._error;
  }

  private _applyHidden(): void {
    const shown = this._shown();
    if (this.hidden === !shown) return;
    this.toggleAttribute("hidden", !shown);
    this.style.setProperty("display", shown ? "" : "none");
    fireEvent(this, "card-visibility-changed", { value: shown });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._engine?.destroy();
    this._closeDialog();
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._detectEdit();
    if (this._config && this._hass && this._engine) this._evaluate();
  }

  protected updated(): void {
    const el = this.renderRoot.querySelector<HTMLElement>(".banner");
    if (el) {
      const fg = contrastText(getComputedStyle(el).backgroundColor);
      if (fg !== this._fg) this._fg = fg;
    }
  }

  // ---------------------------------------------------------------- render
  private get _t() {
    return localizer(hassLang(this._hass));
  }

  private _lookup = (id: string) => this._hass?.states[id];
  private _refs: string[] = [];
  private _refStates: unknown[] = [];

  private _refsChanged(hass: Hass): boolean {
    let changed = false;
    this._refs.forEach((id, i) => {
      const st = hass.states[id];
      if (this._refStates[i] !== st) {
        this._refStates[i] = st;
        changed = true;
      }
    });
    return changed;
  }

  private _name(): string {
    const a = this._entity?.attributes.friendly_name;
    return typeof a === "string" ? a : (this._config?.entity ?? "");
  }

  private _text(): string {
    const c = this._config!;
    if (!c.message) {
      const state = renderMessage("{state}", { entity: this._entity, name: this._name() });
      return `${this._name()}: ${state}`;
    }
    return renderMessage(c.message, { entity: this._entity, name: this._name(), lookup: this._lookup });
  }

  private _icon(): string | undefined {
    const c = this._config!;
    if (c.icon) return c.icon;
    const a = this._entity?.attributes.icon;
    return typeof a === "string" ? a : undefined;
  }

  private _bg(): string {
    const c = this._config!;
    return c.color ?? STYLE_COLORS[c.style ?? "error"] ?? STYLE_COLORS.error;
  }

  protected render(): TemplateResult | typeof nothing {
    if (this._error) {
      return html`<ha-card><div class="error">${this._error}</div></ha-card>`;
    }
    const c = this._config;
    if (!c || !this._shown()) return nothing;
    const compact = c.size === "compact";
    const missing = !this._entity;
    const icon = this._icon();
    const closable = c.dismissible !== false && !this._isPreview;
    const tap = c.tap_action ?? "popup";
    const interactive = tap !== "none" && !this._isPreview;
    return html`
      <ha-card class=${compact ? "compact" : ""}>
        <div
          class="banner"
          style="background:${this._bg()};color:${this._fg};--sac-fg:${this._fg}"
          role=${interactive ? "button" : "status"}
          tabindex=${interactive ? 0 : -1}
          @click=${this._onTap}
          @keydown=${this._onKey}
        >
          ${icon ? html`<ha-icon class="icon" .icon=${icon}></ha-icon>` : nothing}
          <span class="text" aria-live="polite">${missing ? `${c.entity}: ${this._t("entity_missing")}` : this._text()}</span>
          ${this._isPreview && !this._visible
            ? html`<span class="badge">${this._t("preview")}</span>`
            : nothing}
          ${closable
            ? html`<button class="close" aria-label=${this._t("close")} title=${this._t("close")} @click=${this._onClose}>
                <ha-icon .icon=${"mdi:close"}></ha-icon>
              </button>`
            : nothing}
        </div>
      </ha-card>
    `;
  }

  // --------------------------------------------------------------- actions
  private _onKey = (ev: KeyboardEvent): void => {
    if (ev.target !== ev.currentTarget) return;
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      this._onTap();
    }
  };

  private _onClose = (ev: Event): void => {
    ev.stopPropagation();
    const c = this._config!;
    const first = (c.popup?.snooze ?? DEFAULT_SNOOZE)[0] ?? 0;
    if ((c.trigger ?? "condition") === "change") this._engine?.dismiss();
    else this._engine?.snooze(first);
  };

  private _onTap = (): void => {
    const c = this._config;
    if (!c || this._isPreview) return;
    switch (c.tap_action ?? "popup") {
      case "none":
        return;
      case "more-info":
        this._moreInfo();
        return;
      case "navigate":
        this._navigate(c.popup?.navigate_path);
        return;
      default:
        this._openDialog();
    }
  };

  private _moreInfo(): void {
    fireEvent(this, "hass-more-info", { entityId: this._config!.entity });
  }

  private _navigate(path?: string): void {
    if (!path) return;
    history.pushState(null, "", path);
    window.dispatchEvent(new Event("location-changed", { bubbles: true, composed: true }));
    this._closeDialog();
  }

  // ---------------------------------------------------------------- dialog
  private _openDialog(): void {
    if (this._dialogOpen) return;
    this._dialogOpen = true;
    const host = document.createElement("div");
    host.attachShadow({ mode: "open" });
    document.body.appendChild(host);
    this._dialogHost = host;
    this._renderDialog();
  }

  private _closeDialog = (): void => {
    if (!this._dialogHost) return;
    render(nothing, this._dialogHost.shadowRoot!);
    this._dialogHost.remove();
    this._dialogHost = undefined;
    this._dialogOpen = false;
  };

  private _renderDialog(): void {
    const host = this._dialogHost;
    const c = this._config;
    if (!host || !c) return;
    const t = this._t;
    const p = c.popup ?? {};
    const change = (c.trigger ?? "condition") === "change";
    const snoozes = (p.snooze ?? DEFAULT_SNOOZE).filter((n) => typeof n === "number" && n >= 0);
    const title = p.title ?? this._name();
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") this._closeDialog();
    };
    const tpl = html`
      <style>${DIALOG_CSS}</style>
      <div class="scrim" @click=${(e: Event) => e.target === e.currentTarget && this._closeDialog()} @keydown=${onKey}>
        <div class="dialog" role="dialog" aria-modal="true" aria-label=${title}>
          <div class="head" style="background:${this._bg()};color:${this._fg}">
            <span class="title">${this._text()}</span>
          </div>
          <div class="body">
            ${p.title ? html`<div class="sub">${title}</div>` : nothing}
            ${p.solution ? html`<div class="label">${t("solution")}</div><div class="solution">${p.solution}</div>` : nothing}
          </div>
          <div class="actions">
            ${p.navigate_path
              ? html`<button class="btn" @click=${() => this._navigate(p.navigate_path)}>${p.navigate_label ?? t("open")}</button>`
              : nothing}
            ${p.more_info !== false
              ? html`<button class="btn" @click=${() => { this._closeDialog(); this._moreInfo(); }}>${t("details")}</button>`
              : nothing}
            ${change
              ? html`<button class="btn primary" @click=${() => { this._engine?.dismiss(); this._closeDialog(); }}>${t("close")}</button>`
              : snoozes.map(
                  (m) => html`<button class="btn primary" @click=${() => { this._engine?.snooze(m); this._closeDialog(); }}>
                    ${m === 0 ? t("snooze_until_clear") : t("snooze_for", { t: formatMinutes(t, m) })}
                  </button>`,
                )}
            <button class="btn" @click=${this._closeDialog}>${t("close")}</button>
          </div>
        </div>
      </div>
    `;
    const first = !host.shadowRoot!.querySelector(".dialog");
    render(tpl, host.shadowRoot!);
    if (first) host.shadowRoot!.querySelector<HTMLElement>(".btn.primary, .btn")?.focus();
  }

  static styles = css`
    :host {
      display: block;
    }
    ha-card {
      background: none;
      border: none;
      box-shadow: none;
      overflow: hidden;
      animation: sac-in 0.25s ease-out;
    }
    @keyframes sac-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @media (prefers-reduced-motion: reduce) {
      ha-card { animation: none; }
    }
    .banner {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 48px;
      padding: 4px 8px 4px 16px;
      box-sizing: border-box;
      border-radius: var(--ha-card-border-radius, 12px);
      cursor: pointer;
      font-size: 1.2rem;
      font-weight: 600;
      line-height: 1.25;
    }
    .banner:focus-visible {
      outline: 2px solid var(--sac-fg);
      outline-offset: -4px;
    }
    .banner[role="status"] { cursor: default; }
    .compact .banner {
      min-height: 32px;
      font-size: 0.8rem;
      font-weight: 500;
      padding: 0 4px 0 12px;
    }
    .text {
      flex: 1;
      text-align: center;
      overflow-wrap: anywhere;
    }
    .icon { --mdc-icon-size: 24px; flex: none; }
    .compact .icon { --mdc-icon-size: 16px; }
    .close {
      flex: none;
      width: 44px;
      height: 44px;
      margin: -4px 0;
      border: none;
      border-radius: 50%;
      background: transparent;
      color: inherit;
      cursor: pointer;
      opacity: 0.75;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .compact .close { width: 32px; height: 32px; margin: 0; }
    .close:hover, .close:focus-visible { opacity: 1; background: rgba(128, 128, 128, 0.25); }
    .error {
      padding: 12px 16px;
      color: var(--error-color, #db4437);
    }
  `;
}

const DIALOG_CSS = `
  :host, .scrim {
    --zapny-accent: var(--zapny-theme-accent, #FFB400); /* Zapny brand amber */
    --zapny-on-accent: #0F1B2D; /* Zapny navy: always the text colour on amber */
    --zapny-radius: var(--ha-card-border-radius, 12px);
    --zapny-radius-s: 8px;
    --zapny-border: var(--divider-color, #ccc);
    --zapny-text: var(--primary-text-color, #212121);
    --zapny-text-2: var(--secondary-text-color, #727272);
  }
  .badge { flex: none; font-size: 0.7em; opacity: 0.8; border: 1px solid currentColor; border-radius: 4px; padding: 0 6px; text-transform: uppercase; letter-spacing: 0.04em; }
  .scrim { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center;
    background: rgba(0,0,0,0.5); padding: 16px; box-sizing: border-box; font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
    animation: zapny-in 0.2s ease-out; }
  @keyframes zapny-in { from { opacity: 0; } to { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .scrim { animation: none; } }
  .dialog { width: min(420px, 100%); max-height: 90vh; overflow: auto; border-radius: var(--zapny-radius);
    background: var(--card-background-color, #fff); color: var(--zapny-text); box-shadow: 0 8px 32px rgba(0,0,0,0.4); }
  .head { padding: 16px; font-size: 1.15rem; font-weight: 600; text-align: center; overflow-wrap: anywhere; }
  .body { padding: 12px 16px 0; }
  .sub { color: var(--zapny-text-2); margin-bottom: 8px; }
  .label { font-weight: 600; margin: 4px 0; }
  .solution { white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.4; }
  .actions { display: flex; flex-direction: column; gap: 8px; padding: 16px; }
  .btn { min-height: 44px; padding: 8px 16px; border-radius: var(--zapny-radius-s); cursor: pointer; font: inherit; font-weight: 500;
    border: 1px solid var(--zapny-border); background: transparent; color: var(--zapny-text); }
  .btn.primary { background: var(--zapny-accent); border-color: transparent; color: var(--zapny-on-accent); }
  .btn:focus-visible { outline: 2px solid var(--zapny-accent); outline-offset: 2px; }
`;

function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

function safeStorage() {
  const mem = new Map<string, string>();
  return {
    get(k: string) {
      try { return localStorage.getItem(k); } catch { return mem.get(k) ?? null; }
    },
    set(k: string, v: string) {
      try { localStorage.setItem(k, v); } catch { mem.set(k, v); }
    },
    remove(k: string) {
      try { localStorage.removeItem(k); } catch { mem.delete(k); }
      mem.delete(k);
    },
  };
}

if (!customElements.get("zapny-simple-alert-card")) customElements.define("zapny-simple-alert-card", ZapnySimpleAlertCard);

// Deprecated alias: dashboards that still use `type: custom:simple-alert-card` keep working.
// Not listed in window.customCards, so the card picker shows only the new type.
class LegacySimpleAlertCard extends ZapnySimpleAlertCard {}
class LegacySimpleAlertCardEditor extends ZapnySimpleAlertCardEditor {}
if (!customElements.get("simple-alert-card")) customElements.define("simple-alert-card", LegacySimpleAlertCard);
if (!customElements.get("simple-alert-card-editor")) customElements.define("simple-alert-card-editor", LegacySimpleAlertCardEditor);

declare global {
  interface Window {
    customCards?: Array<Record<string, unknown>>;
  }
}
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "zapny-simple-alert-card")) {
  window.customCards.push({
    type: "zapny-simple-alert-card",
    name: "Zapny Simple Alert Card",
    description: "One-line alert banner with popup, snooze and optional sound.",
    preview: false,
    documentationURL: "https://github.com/zapny-ha/zapny-simple-alert-card",
  });
}
