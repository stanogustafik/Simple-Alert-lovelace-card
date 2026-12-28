import { describe, it, expect, beforeEach, vi } from "vitest";
import { conditionMet, validateConfig, ConfigError } from "../src/logic/condition";
import { buildPlaceholder, insertAt } from "../src/logic/insert";
import { referencedEntities, renderMessage } from "../src/logic/template";
import { AlertEngine, type Storage, type Clock } from "../src/logic/engine";
import type { AlertConfig } from "../src/logic/types";

const e = (state: string, attributes: Record<string, unknown> = {}) => ({ state, attributes });

describe("conditionMet", () => {
  it("defaults to on for binary entities", () => {
    const c = validateConfig({ entity: "binary_sensor.a" });
    expect(conditionMet(c, e("on"))).toBe(true);
    expect(conditionMet(c, e("off"))).toBe(false);
  });
  it("thresholds are strict", () => {
    const c: AlertConfig = { entity: "sensor.a", above: -12 };
    expect(conditionMet(c, e("-12"))).toBe(false);
    expect(conditionMet(c, e("-11.9"))).toBe(true);
    const b: AlertConfig = { entity: "sensor.a", above: 1, below: 5 };
    expect(conditionMet(b, e("3"))).toBe(true);
    expect(conditionMet(b, e("5"))).toBe(false);
    expect(conditionMet(b, e("1"))).toBe(false);
  });
  it("non-numeric and unavailable do not trigger thresholds", () => {
    const c: AlertConfig = { entity: "sensor.a", below: 5 };
    expect(conditionMet(c, e("unavailable"))).toBe(false);
    expect(conditionMet(c, e("abc"))).toBe(false);
    expect(conditionMet(c, e(""))).toBe(false);
  });
  it("state list and explicit unavailable", () => {
    expect(conditionMet({ entity: "sensor.a", state: ["x", "y"] }, e("y"))).toBe(true);
    expect(conditionMet({ entity: "sensor.a", state: "x" }, e("unavailable"))).toBe(false);
    expect(conditionMet({ entity: "sensor.a", state: "unavailable" }, e("unavailable"))).toBe(true);
  });
  it("missing entity is not met", () => {
    expect(conditionMet({ entity: "sensor.a", state: "x" }, undefined)).toBe(false);
  });
});

describe("validateConfig", () => {
  it("rejects invalid configs", () => {
    expect(() => validateConfig({} as AlertConfig)).toThrow(ConfigError);
    expect(() => validateConfig({ entity: "sensor.a", state: "x", above: 1 })).toThrow(/state_and_threshold/);
    expect(() => validateConfig({ entity: "sensor.a" })).toThrow(/condition_required/);
    expect(() => validateConfig({ entity: "sensor.a", trigger: "change" })).not.toThrow();
  });
});

describe("editor insert helper", () => {
  it("builds placeholders", () => {
    expect(buildPlaceholder("sensor.x", "state")).toBe("{entity:sensor.x}");
    expect(buildPlaceholder("sensor.x", "value")).toBe("{entity:sensor.x:value}");
    expect(buildPlaceholder("sensor.x", "name")).toBe("{entity:sensor.x:name}");
    expect(buildPlaceholder("sensor.x", "attr", " eta ")).toBe("{entity:sensor.x:attr:eta}");
  });
  it("inserts at cursor, over selection or at the end", () => {
    expect(insertAt("Ends: !", "X", 6, 6)).toEqual({ text: "Ends: X!", cursor: 7 });
    expect(insertAt("abcdef", "X", 1, 4).text).toBe("aXef");
    expect(insertAt("abc", "X").text).toBe("abcX");
    expect(insertAt("abc", "X", 99, 99).text).toBe("abcX");
  });
});

describe("entity placeholders", () => {
  const other = e("1:25", { friendly_name: "Time left", unit_of_measurement: "h", eta: "soon" });
  const lookup = (id: string) => (id === "sensor.left" ? other : undefined);
  const ctx = { entity: e("run"), name: "n", lookup };
  it("renders state, value, name and attr of another entity", () => {
    expect(renderMessage("{entity:sensor.left}", ctx)).toBe("1:25 h");
    expect(renderMessage("{entity:sensor.left:value}|{entity:sensor.left:name}|{entity:sensor.left:attr:eta}", ctx)).toBe("1:25|Time left|soon");
  });
  it("is empty for a missing entity and leaves the name as id", () => {
    expect(renderMessage("[{entity:sensor.nope}]", ctx)).toBe("[]");
    expect(renderMessage("{entity:sensor.nope:name}", ctx)).toBe("sensor.nope");
  });
  it("lists referenced entities", () => {
    expect(referencedEntities("{entity:sensor.left} {entity:sensor.left:value} {state} {entity:light.a:attr:x}")).toEqual(["sensor.left", "light.a"]);
  });
});

describe("renderMessage", () => {
  it("replaces placeholders as plain text", () => {
    const ent = e("7.3", { unit_of_measurement: "m", friendly_name: "<b>x</b>", level: 4 });
    const out = renderMessage("{name}: {state} / {value} / {attr:level} / {attr:none}", { entity: ent, name: "<b>Studňa</b>" });
    expect(out).toBe("<b>Studňa</b>: 7.3 m / 7.3 / 4 / ");
  });
  it("omits unit for unavailable", () => {
    expect(renderMessage("{state}", { entity: e("unavailable", { unit_of_measurement: "m" }), name: "n" })).toBe("unavailable");
  });
});

function setup(config: AlertConfig) {
  const store = new Map<string, string>();
  const storage: Storage = { get: (k) => store.get(k) ?? null, set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  const clock: Clock = { now: () => Date.now(), setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (i) => clearTimeout(i as any) };
  const onChange = vi.fn();
  const eng = new AlertEngine(validateConfig(config), "k", storage, clock, onChange);
  return { eng, store, onChange, storage, clock };
}

describe("AlertEngine condition mode", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(0); });

  it("shows when met and hides when it clears", () => {
    const { eng } = setup({ entity: "binary_sensor.a" });
    eng.update(e("off")); expect(eng.visible).toBe(false);
    eng.update(e("on")); expect(eng.visible).toBe(true); expect(eng.appearCount).toBe(1);
    eng.update(e("off")); expect(eng.visible).toBe(false);
  });

  it("snooze hides, value changes do not reopen, reappears after time", () => {
    const { eng } = setup({ entity: "sensor.a", above: 5 });
    eng.update(e("6")); expect(eng.visible).toBe(true);
    eng.snooze(60); expect(eng.visible).toBe(false);
    eng.update(e("7")); expect(eng.visible).toBe(false);
    vi.advanceTimersByTime(59 * 60_000); expect(eng.visible).toBe(false);
    vi.advanceTimersByTime(2 * 60_000);
    expect(eng.visible).toBe(true); expect(eng.appearCount).toBe(2);
    eng.destroy();
  });

  it("snooze is reset when condition clears", () => {
    const { eng } = setup({ entity: "sensor.a", above: 5 });
    eng.update(e("6")); eng.snooze(120);
    eng.update(e("4")); eng.update(e("6"));
    expect(eng.visible).toBe(true);
  });

  it("snooze 0 lasts until the problem clears", () => {
    const { eng } = setup({ entity: "sensor.a", above: 5 });
    eng.update(e("6")); eng.snooze(0);
    vi.advanceTimersByTime(10 * 3600_000);
    eng.update(e("9")); expect(eng.visible).toBe(false);
    eng.update(e("1")); eng.update(e("9")); expect(eng.visible).toBe(true);
  });

  it("snooze survives reload (persisted) and expires by wall time", () => {
    const a = setup({ entity: "sensor.a", above: 5 });
    a.eng.update(e("6")); a.eng.snooze(30);
    const eng2 = new AlertEngine(validateConfig({ entity: "sensor.a", above: 5 }), "k", a.storage, a.clock, () => {});
    eng2.update(e("6")); expect(eng2.visible).toBe(false);
    vi.setSystemTime(31 * 60_000);
    const eng3 = new AlertEngine(validateConfig({ entity: "sensor.a", above: 5 }), "k", a.storage, a.clock, () => {});
    eng3.update(e("6")); expect(eng3.visible).toBe(true);
  });

  it("destroy clears timers", () => {
    const { eng } = setup({ entity: "sensor.a", above: 5 });
    eng.update(e("6")); eng.snooze(10); eng.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("AlertEngine change mode", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(0); });

  it("ignores first load, shows on state change, closes on dismiss", () => {
    const { eng } = setup({ entity: "sensor.a", trigger: "change" });
    eng.update(e("1")); expect(eng.visible).toBe(false);
    eng.update(e("1", { x: 1 })); expect(eng.visible).toBe(false);
    eng.update(e("2")); expect(eng.visible).toBe(true);
    eng.dismiss(); expect(eng.visible).toBe(false);
    eng.update(e("3")); expect(eng.visible).toBe(true);
  });

  it("auto_hide hides after seconds", () => {
    const { eng } = setup({ entity: "sensor.a", trigger: "change", auto_hide: 10 });
    eng.update(e("1")); eng.update(e("2"));
    vi.advanceTimersByTime(9000); expect(eng.visible).toBe(true);
    vi.advanceTimersByTime(1500); expect(eng.visible).toBe(false);
  });

  it("unavailable transitions do not trigger unless listed", () => {
    const a = setup({ entity: "sensor.a", trigger: "change" });
    a.eng.update(e("1")); a.eng.update(e("unavailable")); expect(a.eng.visible).toBe(false);
    a.eng.update(e("1")); expect(a.eng.visible).toBe(false);
    const b = setup({ entity: "sensor.a", trigger: "change", state: "unavailable" });
    b.eng.update(e("1")); b.eng.update(e("unavailable")); expect(b.eng.visible).toBe(true);
  });
});
