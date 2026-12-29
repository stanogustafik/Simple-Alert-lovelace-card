import { LitElement, html, css, nothing } from "lit";
import { fireEvent, hassLang, type Hass } from "./hass";
import { localizer } from "./localize";
import { playSound } from "./sound";
import type { AlertConfig } from "./logic/types";
import { buildPlaceholder, insertAt, type InsertKind } from "./logic/insert";
import { renderMessage } from "./logic/template";

const BINARY_DOMAINS = ["binary_sensor", "switch", "light", "input_boolean"];

type Schema = Record<string, unknown>;

function isNumeric(entity: { attributes: Record<string, unknown> } | undefined, id: string): boolean {
  if (!entity) return false;
  if (id.startsWith("sensor.") || id.startsWith("input_number.") || id.startsWith("number.")) {
    return entity.attributes.unit_of_measurement !== undefined || entity.attributes.state_class !== undefined || id.startsWith("input_number.") || id.startsWith("number.");
  }
  return false;
}

export class ZapnySimpleAlertCardEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _insOpen: { state: true },
    _insEntity: { state: true },
    _insKind: { state: true },
    _insAttr: { state: true },
  };

  declare hass?: Hass;
  declare _config?: AlertConfig;
  declare _insOpen: boolean;
  declare _insEntity: string;
  declare _insKind: InsertKind;
  declare _insAttr: string;
  private _sel?: { start: number; end: number };

  constructor() {
    super();
    this._insOpen = false;
    this._insEntity = "";
    this._insKind = "state";
    this._insAttr = "";
  }

  setConfig(config: AlertConfig): void {
    this._config = config;
  }

  private get _t() {
    return localizer(hassLang(this.hass));
  }

  private _conditionSchema(): Schema[] {
    const c = this._config!;
    const t = this._t;
    if ((c.trigger ?? "condition") === "change" && c.state === undefined) return [];
    const entity = c.entity ? this.hass?.states[c.entity] : undefined;
    const domain = c.entity?.split(".")[0] ?? "";
    if (isNumeric(entity, c.entity ?? "")) {
      const unit = entity?.attributes.unit_of_measurement as string | undefined;
      const sel = { number: { mode: "box", step: "any", ...(unit ? { unit_of_measurement: unit } : {}) } };
      return [{ type: "grid", name: "", schema: [
        { name: "above", selector: sel },
        { name: "below", selector: sel },
      ] }];
    }
    return [{
      name: "state",
      selector: {
        state: {
          entity_id: c.entity || undefined,
          multiple: !BINARY_DOMAINS.includes(domain),
          extra_options: [
            { label: t("e_unavailable"), value: "unavailable" },
            { label: t("e_unknown"), value: "unknown" },
          ],
        },
      },
    }];
  }

  private _schema(): Schema[] {
    const c = this._config!;
    const t = this._t;
    const change = (c.trigger ?? "condition") === "change";
    const opt = (v: string, k: string) => ({ value: v, label: t(k) });
    const dropdown = (options: Array<{ value: string; label: string }>) => ({ select: { mode: "dropdown", options } });
    return [
      { name: "entity", required: true, selector: { entity: {} } },
      { name: "trigger", selector: dropdown([opt("condition", "e_trigger_condition"), opt("change", "e_trigger_change")]) },
      ...this._conditionSchema(),
      { name: "message", helper: t("e_message_help"), selector: { text: { multiline: false } } },
      { type: "grid", name: "", schema: [
        { name: "style", selector: dropdown([opt("error", "e_style_error"), opt("warning", "e_style_warning"), opt("info", "e_style_info"), opt("success", "e_style_success")]) },
        { name: "icon", selector: { icon: {} } },
      ] },
      { name: "color", selector: { text: {} } },
      { name: "tap_action", selector: dropdown([opt("popup", "e_tap_popup"), opt("more-info", "e_tap_more_info"), opt("navigate", "e_tap_navigate"), opt("none", "e_tap_none")]) },
      { name: "dismissible", selector: { boolean: {} } },
      {
        type: "expandable",
        name: "",
        title: t("e_more"),
        schema: [
          { name: "size", selector: dropdown([opt("normal", "e_size_normal"), opt("compact", "e_size_compact")]) },
          { name: "popup_title", selector: { text: {} } },
          { name: "popup_solution", selector: { text: { multiline: true } } },
          { name: "popup_navigate_path", selector: { text: {} } },
          { name: "popup_navigate_label", selector: { text: {} } },
          { name: "popup_snooze", selector: { text: {} } },
          { name: "popup_more_info", selector: { boolean: {} } },
          ...(change ? [{ name: "auto_hide", selector: { number: { min: 0, mode: "box", unit_of_measurement: "s" } } }] : []),
          { name: "sound", selector: { boolean: {} } },
          { name: "sound_url", selector: { text: {} } },
          { name: "sound_volume", selector: { number: { min: 0, max: 1, step: 0.05, mode: "slider" } } },
        ],
      },
    ];
  }

  private _data(): Record<string, unknown> {
    const c = this._config!;
    const p = c.popup ?? {};
    return {
      ...c,
      trigger: c.trigger ?? "condition",
      tap_action: c.tap_action ?? "popup",
      dismissible: c.dismissible !== false,
      style: c.style ?? "error",
      size: c.size ?? "normal",
      popup_title: p.title ?? "",
      popup_solution: p.solution ?? "",
      popup_navigate_path: p.navigate_path ?? "",
      popup_navigate_label: p.navigate_label ?? "",
      popup_snooze: (p.snooze ?? [60, 120]).join(", "),
      popup_more_info: p.more_info !== false,
      sound: c.sound === true,
      sound_volume: c.sound_volume ?? 0.4,
    };
  }

  private _labels = (s: { name: string; title?: string }): string => {
    const map: Record<string, string> = {
      entity: "e_entity", trigger: "e_trigger", state: "e_state", above: "e_above", below: "e_below",
      message: "e_message", style: "e_style", color: "e_color", icon: "e_icon", size: "e_size",
      tap_action: "e_tap", dismissible: "e_dismissible", auto_hide: "e_auto_hide", sound: "e_sound",
      sound_url: "e_sound_url", sound_volume: "e_sound_volume", popup_title: "e_popup_title",
      popup_solution: "e_solution", popup_navigate_path: "e_nav_path", popup_navigate_label: "e_nav_label",
      popup_snooze: "e_snooze", popup_more_info: "e_more_info",
    };
    return map[s.name] ? this._t(map[s.name]) : (s.title ?? s.name);
  };

  private _onChange = (ev: CustomEvent<{ value: Record<string, unknown> }>): void => {
    ev.stopPropagation();
    const v = ev.detail.value;
    const old = this._config!;
    // Start from existing config so unknown (YAML-only) keys survive.
    const next: AlertConfig = { ...old };
    const popupKeys = ["title", "solution", "navigate_path", "navigate_label", "snooze", "more_info"];
    const direct = ["entity", "trigger", "state", "above", "below", "message", "style", "color", "icon", "size",
      "tap_action", "dismissible", "auto_hide", "sound", "sound_url", "sound_volume"];
    for (const k of direct) {
      const val = v[k];
      if (val === undefined || val === "" || (Array.isArray(val) && val.length === 0)) delete next[k];
      else next[k] = val as never;
    }
    const popup: Record<string, unknown> = { ...(old.popup ?? {}) };
    for (const k of popupKeys) {
      const val = v[`popup_${k}`];
      if (k === "snooze") {
        const nums = String(val ?? "").split(/[,\s]+/).filter(Boolean).map(Number).filter((n) => Number.isFinite(n) && n >= 0);
        if (nums.length) popup.snooze = nums; else delete popup.snooze;
      } else if (k === "more_info") {
        if (val === false) popup.more_info = false; else delete popup.more_info;
      } else if (val === undefined || val === "") delete popup[k];
      else popup[k] = val;
    }
    if (Object.keys(popup).length) next.popup = popup; else delete next.popup;

    // Drop defaults to keep YAML tidy
    if (next.trigger === "condition") delete next.trigger;
    if (next.tap_action === "popup") delete next.tap_action;
    if (next.dismissible === true) delete next.dismissible;
    if (next.size === "normal") delete next.size;
    if (next.sound === false) delete next.sound;
    if (next.style === "error") delete next.style;

    if (next.entity !== old.entity) this._adaptToEntity(next);
    // state and thresholds are mutually exclusive
    if (next.state !== undefined && (next.above !== undefined || next.below !== undefined)) {
      if (v.state !== old.state) { delete next.above; delete next.below; } else delete next.state;
    }
    this._config = next;
    fireEvent(this, "config-changed", { config: next });
  };

  /** Entity changed: drop a condition that no longer fits and offer a default. */
  private _adaptToEntity(next: AlertConfig): void {
    const entity = next.entity ? this.hass?.states[next.entity] : undefined;
    const numeric = isNumeric(entity, next.entity ?? "");
    const domain = next.entity?.split(".")[0] ?? "";
    delete next.above; delete next.below; delete next.state;
    if (!entity) return;
    if (!numeric && BINARY_DOMAINS.includes(domain)) next.state = "on";
  }

  /** Remembers the cursor of the Text input so the placeholder is inserted where the user was typing. */
  private _trackCursor = (ev: Event): void => {
    const el = ev.composedPath()[0] as HTMLInputElement | undefined;
    if (!el || (el.localName !== "input" && el.localName !== "textarea")) return;
    if (el.value !== (this._config?.message ?? "")) return;
    if (el.selectionStart !== null) this._sel = { start: el.selectionStart, end: el.selectionEnd ?? el.selectionStart };
  };

  private _insertSchema(): Schema[] {
    const t = this._t;
    const opt = (value: string, k: string) => ({ value, label: t(k) });
    return [
      { name: "entity", selector: { entity: {} } },
      { name: "kind", selector: { select: { mode: "dropdown", options: [opt("state", "e_insert_state"), opt("value", "e_insert_value"), opt("name", "e_insert_name"), opt("attr", "e_insert_attr")] } } },
      ...(this._insKind === "attr" ? [{ name: "attr", selector: { text: {} } }] : []),
    ];
  }

  private _insertLabels = (s: { name: string }): string =>
    this._t(({ entity: "e_insert_entity", kind: "e_insert_what", attr: "e_insert_attr_name" } as Record<string, string>)[s.name] ?? s.name);

  private _onInsertChange = (ev: CustomEvent<{ value: Record<string, string> }>): void => {
    ev.stopPropagation();
    const v = ev.detail.value;
    this._insEntity = v.entity ?? "";
    this._insKind = (v.kind as InsertKind) ?? "state";
    this._insAttr = v.attr ?? "";
  };

  private _doInsert = (): void => {
    if (!this._config || !this._insEntity) return;
    if (this._insKind === "attr" && !this._insAttr.trim()) return;
    const ph = buildPlaceholder(this._insEntity, this._insKind, this._insAttr);
    const cur = this._config.message ?? "";
    const r = insertAt(cur, ph, this._sel?.start, this._sel?.end);
    this._sel = { start: r.cursor, end: r.cursor };
    const next: AlertConfig = { ...this._config, message: r.text };
    this._config = next;
    fireEvent(this, "config-changed", { config: next });
  };

  private _previewText(): string {
    const c = this._config!;
    const ent = c.entity ? this.hass?.states[c.entity] : undefined;
    const fn = ent?.attributes.friendly_name;
    const name = typeof fn === "string" ? fn : (c.entity ?? "");
    if (!c.message) return "";
    return renderMessage(c.message, { entity: ent, name, lookup: (id) => this.hass?.states[id] });
  }

  protected render() {
    if (!this._config || !this.hass) return nothing;
    const preview = this._previewText();
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this._data()}
        .schema=${this._schema()}
        .computeLabel=${this._labels}
        @value-changed=${this._onChange}
        @focusout=${this._trackCursor}
        @keyup=${this._trackCursor}
        @click=${this._trackCursor}
      ></ha-form>
      ${preview
        ? html`<div class="preview"><span class="plabel">${this._t("e_preview")}</span> ${preview}</div>`
        : nothing}
      <button class="test" @click=${() => (this._insOpen = !this._insOpen)}>${this._t("e_insert")}</button>
      ${this._insOpen
        ? html`<div class="insert">
            <ha-form
              .hass=${this.hass}
              .data=${{ entity: this._insEntity, kind: this._insKind, attr: this._insAttr }}
              .schema=${this._insertSchema()}
              .computeLabel=${this._insertLabels}
              @value-changed=${this._onInsertChange}
            ></ha-form>
            <button class="test" @click=${this._doInsert}>${this._t("e_insert_btn")}</button>
          </div>`
        : nothing}
      <button class="test" @click=${() => playSound(this._config?.sound_url, this._config?.sound_volume ?? 0.4)}>
        ${this._t("e_test_sound")}
      </button>
    `;
  }

  static styles = css`
    .preview {
      margin-top: 8px;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--secondary-background-color);
      color: var(--primary-text-color);
      overflow-wrap: anywhere;
    }
    .plabel {
      font-size: 0.75em;
      opacity: 0.7;
      margin-right: 6px;
      text-transform: uppercase;
    }
    .insert { margin-top: 8px; }
    .test {
      margin-top: 12px;
      min-height: 40px;
      padding: 0 16px;
      border-radius: 8px;
      border: 1px solid var(--divider-color);
      background: transparent;
      color: var(--primary-text-color);
      cursor: pointer;
      font: inherit;
    }
  `;
}

if (!customElements.get("zapny-simple-alert-card-editor")) customElements.define("zapny-simple-alert-card-editor", ZapnySimpleAlertCardEditor);
