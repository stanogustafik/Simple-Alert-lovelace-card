<p align="center">
  <img src="docs/logo.png" width="128" alt="Zapny Simple Alert Card">
</p>

<h1 align="center">Zapny Simple Alert Card</h1>

<p align="center">
  <a href="README.md">English</a> · <strong>Slovenčina</strong> · <a href="https://zapny.eu">zapny.eu</a>
</p>

<p align="center">
  <a href="https://www.home-assistant.io/integrations/marketplace/"><img src="https://img.shields.io/badge/Marketplace-Custom-orange.svg" alt="Marketplace: custom repository"></a>
  <img src="https://img.shields.io/github/v/release/zapny-ha/zapny-simple-alert-card" alt="Release">
</p>

**Zapny Simple Alert Card** je nenápadná jednoriadková karta pre Home Assistant (Lovelace). Ukáže sa ako farebný pás, keď platí podmienka na jednej entite, a inak je skrytá a nezaberá miesto. Ťuknutím otvoríš popup s riešením, navigáciou a odložením problému. / *A one-line alert banner for Lovelace: hidden when idle, tap for a popup with solution, navigation and snooze.* Súčasť rodiny [Zapny](https://zapny.eu): malé, spoľahlivé doplnky pre Home Assistant.

## Ukážky

| Svetlá | Tmavá |
|---|---|
| ![](docs/screenshots/popup-light.png) | ![](docs/screenshots/popup-dark.png) |

## Inštalácia

**Marketplace:** Otvor **Nastavenia → Marketplace**, vyber **Pridať z odkazu** a vlož `https://github.com/zapny-ha/zapny-simple-alert-card`. Potom nainštaluj **Zapny Simple Alert Card**. V Home Assistante 2026.10 a staršom pridaj ten istý odkaz v HACS cez **Vlastné repozitáre**, typ **Dashboard**.

**Ručne:** skopíruj `dist/simple-alert-card.js` do `/config/www/` a pridaj zdroj v Nastavenia → Dashboardy → ⋮ → Zdroje: URL `/local/simple-alert-card.js`, typ *JavaScript module*. Po zmene súboru obnov stránku bez cache.

> **Aktualizuješ z 0.5 alebo staršej?** Typ karty je teraz `custom:zapny-simple-alert-card`. Starý `custom:simple-alert-card` stále funguje ako zastaraný alias, ale zmeň `type:` v YAML, keď budeš môcť. Názov súboru `simple-alert-card.js` a URL zdroja zostávajú rovnaké, nič iné netreba meniť. Stav zavretia sa zachová.

## Konfigurácia

```yaml
type: custom:zapny-simple-alert-card
entity: sensor.studna_hladina
below: 10
message: "Studňa má málo vody: {state}"
style: error            # error | warning | info | success
tap_action: popup
popup:
  solution: |
    1. Skontroluj čerpadlo.
    2. Doplň vodu.
  navigate_path: /lovelace/zavlaha
  navigate_label: Zavlažovanie
  snooze: [60, 120]
```

| Možnosť | Popis |
|---|---|
| `entity` | Povinná. Jedna entita. |
| `trigger` | `condition` (predvolené) alebo `change`. |
| `state` | Stav alebo zoznam stavov (`"on"`, `["open", "tilted"]`). Nedá sa kombinovať s `above`/`below`. |
| `above`, `below` | Číselné prahy, porovnanie je ostré (rovnosť nespúšťa). Dajú sa použiť spolu. |
| `message` | Text. Premenné `{state}` (s jednotkou), `{value}`, `{name}`, `{attr:názov}`. Hodnoty inej entity: `{entity:sensor.x}` (s jednotkou), `{entity:sensor.x:value}`, `{entity:sensor.x:name}`, `{entity:sensor.x:attr:názov}`; aktualizujú sa naživo. Bez textu sa ukáže názov a stav. Vkladá sa vždy ako text, nie HTML. |
| `style` | Pripravená farba: `error` (predvolené), `warning`, `info`, `success`. |
| `color` | Vlastná CSS farba alebo premenná témy, prebije `style`. Farba textu sa volí automaticky podľa jasu pozadia. |
| `icon` | Napr. `mdi:water-alert`. |
| `size` | `normal` alebo `compact` (malý pás). |
| `tap_action` | `popup` (predvolené), `more-info` (iba detail entity), `navigate` (použije `popup.navigate_path`), `none`. |
| `dismissible` | `false` skryje malé × (predvolene je zapnuté). × odloží problém o prvé trvanie zo `snooze`. |
| `popup.title` | Nadpis popupu. |
| `popup.solution` | Text riešenia alebo krokov. |
| `popup.navigate_path`, `popup.navigate_label` | Tlačidlo na prechod na inú stránku. |
| `popup.snooze` | Trvania odloženia v minútach (predvolene `[60, 120]`), `0` = do vyriešenia problému. |
| `popup.more_info` | `false` skryje tlačidlo Detail entity. |
| `auto_hide` | Len pri `trigger: change`: skrytie po N sekundách. |
| `sound`, `sound_url`, `sound_volume` | Voliteľný zvuk (predvolene vypnutý), hlasitosť 0–1. |

### Správanie

- **`condition`:** pás sa zobrazí, kým podmienka platí, a zmizne hneď po jej skončení. Pri odložení sa skryje na zvolený čas. Zmena hodnoty ho predčasne neotvorí. Po uplynutí času sa vráti, ak podmienka stále platí. Keď podmienka pominie, odloženie sa zruší.
- **`change`:** pás sa ukáže pri každej zmene stavu (nie pri zmene atribútov ani pri prvom načítaní) a zostane do zavretia alebo `auto_hide`. Prechody do/zo `unavailable`/`unknown` ho nespúšťajú, kým ich nevypíšeš v `state`.
- Odloženie sa ukladá v `localStorage` prehliadača, takže platí len na danom zariadení a prežije obnovenie stránky. Karty sú nezávislé.
- V režime úprav dashboardu je pás vždy viditeľný (s drobným štítkom „Náhľad“), bez zvuku a bez interakcie, aby sa dal vybrať a upraviť.
- Neexistujúca entita kartu nezhodí, ukáže „Entita sa nenašla“. Neplatná konfigurácia vypíše zrozumiteľnú chybu.

### Editor: vloženie hodnoty

Vo vizuálnom editore pod poľom Text je tlačidlo **Vložiť hodnotu**: vyberieš entitu a čo vložiť (stav s jednotkou, hodnotu, názov alebo atribút) a príslušná značka `{entity:...}` sa vloží na kurzor. Pod poľom je živý náhľad vyrenderovaného textu.

### Zvuk

Zvuk sa prehrá raz pri objavení pásu (aj pri opätovnom), nie pri načítaní stránky ani pri zmene hodnoty. Bez `sound_url` je to krátky tón cez Web Audio. Prehliadače (hlavne mobilné) môžu zvuk zablokovať, kým s dashboardom neinteragovaš. Karta vtedy funguje ďalej bez chyby.

### Príklady

```yaml
# Chladnička otvorená
type: custom:zapny-simple-alert-card
entity: binary_sensor.chladnicka_dvere
state: "on"
message: "Chladnička je otvorená"
icon: mdi:fridge-alert
popup:
  solution: Zavri dvere.
```

```yaml
# Malý pás: senzor nedostupný
type: custom:zapny-simple-alert-card
entity: sensor.obyvacka_teplota
state: unavailable
size: compact
style: error
message: "Obývačka - senzor nedostupný!"
tap_action: more-info
```

```yaml
# Informácia pri zmene, skryje sa po 30 s
type: custom:zapny-simple-alert-card
entity: update.esphome
trigger: change
style: info
message: "Aktualizujú sa zariadenia ESPHome"
auto_hide: 30
```

## Vývoj

```
npm install
npm test        # Vitest
npm run build   # dist/simple-alert-card.js
```

Logika zobrazenia a odloženia je v `src/logic/` bez závislosti na UI a je pokrytá testami s falošným časom.

## Podpora

- Chyby a nápady: [Issues](https://github.com/zapny-ha/zapny-simple-alert-card/issues)
- Pri hlásení uveď verziu Home Assistantu, verziu karty a log z konzoly prehliadača.
- Dokumentácia a novinky: [zapny.eu](https://zapny.eu)

## Licencia

[MIT](LICENSE). Zostavený súbor obsahuje [Lit](https://lit.dev), pozri [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---
<sub>Zapny je nezávislý projekt, nie je spojený s Home Assistant ani Nabu Casa. / Zapny is an independent project and is not affiliated with Home Assistant or Nabu Casa.</sub>
