<p align="center">
  <img src="docs/logo.png" width="128" alt="Zapny Simple Alert Card">
</p>

<h1 align="center">Zapny Simple Alert Card</h1>

<p align="center">
  <strong>English</strong> · <a href="README_sk.md">Slovenčina</a> · <a href="https://zapny.eu">zapny.eu</a>
</p>

<p align="center">
  <a href="https://www.home-assistant.io/integrations/marketplace/"><img src="https://img.shields.io/badge/Marketplace-Custom-orange.svg" alt="Marketplace: custom repository"></a>
  <img src="https://img.shields.io/github/v/release/zapny-ha/zapny-simple-alert-card" alt="Release">
</p>

**Zapny Simple Alert Card** is a discreet one-line alert card for Home Assistant (Lovelace). It shows up as a coloured banner while a condition on a single entity holds, and is hidden and takes no space otherwise. Tap it to open a popup with a solution, navigation and snooze. Part of the [Zapny](https://zapny.eu) family: small, dependable add-ons for Home Assistant.

## Screenshots

| Light | Dark |
|---|---|
| ![](docs/screenshots/popup-light.png) | ![](docs/screenshots/popup-dark.png) |

## Installation

**Marketplace:** Go to **Settings → Marketplace**, select **Add from link** and enter `https://github.com/zapny-ha/zapny-simple-alert-card`. Then install **Zapny Simple Alert Card**. On Home Assistant 2026.10 or older, add the same link in HACS under **Custom repositories**, type **Dashboard**.

**Manual:** copy `dist/simple-alert-card.js` to `/config/www/` and add a resource in Settings → Dashboards → ⋮ → Resources: URL `/local/simple-alert-card.js`, type *JavaScript module*. After changing the file, reload the page without cache.

> **Upgrading from 0.5 or older?** The card type is now `custom:zapny-simple-alert-card`. The old `custom:simple-alert-card` still works as a deprecated alias, but please change `type:` in your YAML when convenient. The file name `simple-alert-card.js` and the Resources URL are unchanged, so nothing else needs to be done. Dismissed state is kept.

## Configuration

```yaml
type: custom:zapny-simple-alert-card
entity: sensor.well_level
below: 10
message: "The well is low on water: {state}"
style: error            # error | warning | info | success
tap_action: popup
popup:
  solution: |
    1. Check the pump.
    2. Refill the water.
  navigate_path: /lovelace/irrigation
  navigate_label: Irrigation
  snooze: [60, 120]
```

| Option | Description |
|---|---|
| `entity` | Required. A single entity. |
| `trigger` | `condition` (default) or `change`. |
| `state` | A state or a list of states (`"on"`, `["open", "tilted"]`). Cannot be combined with `above`/`below`. |
| `above`, `below` | Numeric thresholds; the comparison is strict (equality does not trigger). They can be used together. |
| `message` | Text. Variables: `{state}` (with unit), `{value}`, `{name}`, `{attr:name}`. Values of another entity: `{entity:sensor.x}` (with unit), `{entity:sensor.x:value}`, `{entity:sensor.x:name}`, `{entity:sensor.x:attr:name}`; they update live. Without it the entity name and state are shown. Always inserted as text, never as HTML. |
| `style` | Preset colour: `error` (default), `warning`, `info`, `success`. |
| `color` | Custom CSS colour or theme variable; overrides `style`. Text colour is picked automatically from the background brightness. |
| `icon` | E.g. `mdi:water-alert`. |
| `size` | `normal` or `compact` (small banner). |
| `tap_action` | `popup` (default), `more-info` (entity details only), `navigate` (uses `popup.navigate_path`), `none`. |
| `dismissible` | `false` hides the small × (on by default). × snoozes the problem for the first duration in `snooze`. |
| `popup.title` | Popup title. |
| `popup.solution` | Solution or steps text. |
| `popup.navigate_path`, `popup.navigate_label` | Button that navigates to another page. |
| `popup.snooze` | Snooze durations in minutes (default `[60, 120]`), `0` = until the problem clears. |
| `popup.more_info` | `false` hides the entity details button. |
| `auto_hide` | Only with `trigger: change`: hide after N seconds. |
| `sound`, `sound_url`, `sound_volume` | Optional sound (off by default), volume 0–1. |

The UI language follows your Home Assistant language: English by default, Slovak is available too.

### Behaviour

- **`condition`:** the banner is shown while the condition holds and disappears as soon as it stops. When snoozed it hides for the chosen time; a value change does not reopen it early. After the time passes it returns if the condition still holds. Once the condition clears, the snooze is reset.
- **`change`:** the banner appears on every state change (not on attribute changes or on first load) and stays until closed or `auto_hide`. Transitions to/from `unavailable`/`unknown` do not trigger it unless you list them in `state`.
- Snoozing is stored in the browser's `localStorage`, so it applies only to that device and survives a page reload. Cards are independent.
- **Dashboard edit mode:** the banner is always visible so you can see, select and edit it. It is drawn as it would look when active, with a small "Preview" label, plays no sound and is not interactive.
- A missing entity does not break the card; it shows "Entity not found". An invalid configuration prints a clear error.

### Editor: insert a value

In the visual editor, under the Text field, the **Insert value** button lets you pick an entity and what to insert (state with unit, value, name or attribute); the matching `{entity:...}` placeholder is inserted at the cursor. A live preview of the rendered text is shown under the field.

### Sound

The sound plays once when the banner appears (including re-appearing), not on page load or on a value change. Without `sound_url` it is a short tone made with Web Audio. Browsers (especially mobile ones) may block audio until you interact with the dashboard; the card then keeps working without errors.

### Examples

```yaml
# Fridge door open
type: custom:zapny-simple-alert-card
entity: binary_sensor.fridge_door
state: "on"
message: "The fridge is open"
icon: mdi:fridge-alert
popup:
  solution: Close the door.
```

```yaml
# Compact banner: sensor unavailable
type: custom:zapny-simple-alert-card
entity: sensor.living_room_temperature
state: unavailable
size: compact
style: error
message: "Living room sensor unavailable!"
tap_action: more-info
```

```yaml
# Info on change, hides after 30 s
type: custom:zapny-simple-alert-card
entity: update.esphome
trigger: change
style: info
message: "ESPHome devices are updating"
auto_hide: 30
```

## Development

```
npm install
npm test        # Vitest
npm run build   # dist/simple-alert-card.js
```

The display and snooze logic lives in `src/logic/`, is independent of the UI and is covered by tests with a fake clock.

### Example: alert on one sensor, show another

```yaml
type: custom:zapny-simple-alert-card
entity: sensor.dishwasher_operation_state
state: run
message: "Dishwasher finishes in: {entity:sensor.dishwasher_time_remaining}"
style: warning
tap_action: navigate
popup:
  navigate_path: /lovelace-basic/kitchen
```

## Support

- Bugs and ideas: [Issues](https://github.com/zapny-ha/zapny-simple-alert-card/issues)
- Please include your Home Assistant version, the card version and the browser console log.
- Docs and news: [zapny.eu](https://zapny.eu)

## License

[MIT](LICENSE). The built file includes [Lit](https://lit.dev), see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---
<sub>Zapny is an independent project and is not affiliated with Home Assistant or Nabu Casa. / Zapny je nezávislý projekt, nie je spojený s Home Assistant ani Nabu Casa.</sub>
