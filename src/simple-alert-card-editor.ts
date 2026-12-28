import { LitElement, html, css, nothing } from "lit";
import { fireEvent, hassLang, type Hass } from "./hass";
import { localizer } from "./localize";
import { playSound } from "./sound";
import type { AlertConfig } from "./logic/types";

const BINARY_DOMAINS = ["binary_sensor", "switch", "light", "input_boolean"];

type Schema = Record<string, unknown>;

function isNumeric(entity: { attributes: Record<string, unknown> } | undefined, id: string): boolean {
  if (!entity) return false;
  if (id.startsWith("sensor.") || id.startsWith("input_number.") || id.startsWith("number.")) {
    return entity.attributes.unit_of_measurement !== undefined || entity.attributes.state_class !== undefined || id.startsWith("input_number.") || id.startsWith("number.");
  }
  return false;
}

export class SimpleAlertCardEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
  };

  declare hass?: Hass;
  declare _config?: AlertConfig;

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

  protected render() {
    if (!this._config || !this.hass) return nothing;
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this._data()}
        .schema=${this._schema()}
        .computeLabel=${this._labels}
        @value-changed=${this._onChange}
      ></ha-form>
      <button class="test" @click=${() => playSound(this._config?.sound_url, this._config?.sound_volume ?? 0.4)}>
        ${this._t("e_test_sound")}
      </button>
    `;
  }

  static styles = css`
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

if (!customElements.get("simple-alert-card-editor")) customElements.define("simple-alert-card-editor", SimpleAlertCardEditor);
