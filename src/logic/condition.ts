import type { AlertConfig, EntityLike } from "./types";

const UNAVAILABLE = ["unavailable", "unknown"];

export class ConfigError extends Error {}

function stateList(config: AlertConfig): string[] | undefined {
  if (config.state === undefined || config.state === null) return undefined;
  const raw = Array.isArray(config.state) ? config.state : [config.state];
  return raw.map((s) => String(s));
}

/** Validates and returns a normalised config; throws ConfigError. */
export function validateConfig(config: AlertConfig): AlertConfig {
  if (!config || typeof config !== "object") throw new ConfigError("invalid_config");
  if (!config.entity || typeof config.entity !== "string") throw new ConfigError("entity_required");
  const trigger = config.trigger ?? "condition";
  if (trigger !== "condition" && trigger !== "change") throw new ConfigError("invalid_trigger");
  const hasNum = config.above !== undefined || config.below !== undefined;
  if (config.state !== undefined && hasNum) throw new ConfigError("state_and_threshold");
  for (const k of ["above", "below"] as const) {
    if (config[k] !== undefined && (typeof config[k] !== "number" || Number.isNaN(config[k]))) {
      throw new ConfigError("invalid_number");
    }
  }
  if (trigger === "condition" && config.state === undefined && !hasNum) {
    const domain = config.entity.split(".")[0];
    if (!["binary_sensor", "switch", "light", "input_boolean"].includes(domain)) {
      throw new ConfigError("condition_required");
    }
  }
  return { ...config, trigger };
}

/** Is the entity state a "no data" state? */
export function isUnavailable(state: string): boolean {
  return UNAVAILABLE.includes(state);
}

/** Condition evaluation. Strict comparison for thresholds. */
export function conditionMet(config: AlertConfig, entity: EntityLike | undefined): boolean {
  if (!entity) return false;
  const s = entity.state;
  const list = stateList(config);
  if (list) return list.includes(s);
  if (isUnavailable(s)) return false;
  const hasAbove = config.above !== undefined;
  const hasBelow = config.below !== undefined;
  if (hasAbove || hasBelow) {
    const v = Number(s);
    if (s.trim() === "" || Number.isNaN(v)) return false;
    if (hasAbove && !(v > (config.above as number))) return false;
    if (hasBelow && !(v < (config.below as number))) return false;
    return true;
  }
  return s === "on";
}
