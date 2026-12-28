import { conditionMet, isUnavailable } from "./condition";
import type { AlertConfig, EntityLike } from "./types";

export interface Storage {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}

export interface Clock {
  now(): number;
  setTimeout(fn: () => void, ms: number): unknown;
  clearTimeout(id: unknown): void;
}

export const realClock: Clock = {
  now: () => Date.now(),
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  clearTimeout: (id) => clearTimeout(id as ReturnType<typeof setTimeout>),
};

interface Snooze {
  /** epoch ms; null = until the problem clears */
  until: number | null;
}

/**
 * UI-independent visibility logic: condition/change triggers, snooze
 * (persisted), auto_hide. Call update() with each new entity object,
 * read visible, and subscribe via onChange. Call destroy() to clear timers.
 */
export class AlertEngine {
  visible = false;
  /** Increments each time the banner (re)appears; used to play sound once. */
  appearCount = 0;

  private active = false;
  private lastState: string | undefined;
  private initialised = false;
  private changeShown = false;
  private timer: unknown;

  constructor(
    private config: AlertConfig,
    private storageKey: string,
    private storage: Storage,
    private clock: Clock,
    private onChange: () => void,
  ) {}

  setConfig(config: AlertConfig): void {
    this.config = config;
  }

  update(entity: EntityLike | undefined): void {
    const prev = this.visible;
    const trigger = this.config.trigger ?? "condition";
    if (trigger === "condition") {
      this.active = conditionMet(this.config, entity);
      if (!this.active) this.storage.remove(this.storageKey);
    } else {
      const state = entity?.state;
      if (this.initialised && state !== undefined && state !== this.lastState) {
        const bothNoData = isUnavailable(state) || (this.lastState !== undefined && isUnavailable(this.lastState));
        const explicit = Array.isArray(this.config.state) || this.config.state !== undefined
          ? conditionMet(this.config, entity)
          : false;
        if (!bothNoData || explicit) this.showChange();
      }
      if (state !== undefined) {
        this.lastState = state;
        this.initialised = true;
      }
    }
    this.recompute(prev);
  }

  private showChange(): void {
    this.changeShown = true;
    this.storage.remove(this.storageKey);
    this.clearTimer();
    const sec = this.config.auto_hide;
    if (sec && sec > 0) {
      this.timer = this.clock.setTimeout(() => {
        this.changeShown = false;
        this.recompute(true);
      }, sec * 1000);
    }
  }

  private snoozeActive(): boolean {
    const raw = this.storage.get(this.storageKey);
    if (!raw) return false;
    let s: Snooze;
    try {
      s = JSON.parse(raw) as Snooze;
    } catch {
      this.storage.remove(this.storageKey);
      return false;
    }
    if (s.until === null) return true;
    if (this.clock.now() < s.until) return true;
    this.storage.remove(this.storageKey);
    return false;
  }

  private recompute(prev: boolean): void {
    const trigger = this.config.trigger ?? "condition";
    const base = trigger === "condition" ? this.active : this.changeShown;
    const snoozed = base && this.snoozeActive();
    this.visible = base && !snoozed;
    this.scheduleSnoozeWake();
    if (this.visible && !prev) this.appearCount++;
    if (this.visible !== prev) this.onChange();
  }

  private scheduleSnoozeWake(): void {
    const trigger = this.config.trigger ?? "condition";
    if (trigger !== "condition") return;
    this.clearTimer();
    const raw = this.storage.get(this.storageKey);
    if (!raw || !this.active) return;
    try {
      const s = JSON.parse(raw) as Snooze;
      if (s.until === null) return;
      const ms = Math.max(0, s.until - this.clock.now());
      this.timer = this.clock.setTimeout(() => this.recompute(this.visible), ms + 5);
    } catch {
      /* ignore */
    }
  }

  /** minutes: 0 = until the problem clears. */
  snooze(minutes: number): void {
    const until = minutes > 0 ? this.clock.now() + minutes * 60_000 : null;
    this.storage.set(this.storageKey, JSON.stringify({ until } satisfies Snooze));
    const prev = this.visible;
    this.recompute(prev);
  }

  /** Close for change mode (or condition mode without snooze: until clears). */
  dismiss(): void {
    const trigger = this.config.trigger ?? "condition";
    if (trigger === "change") {
      this.changeShown = false;
      this.clearTimer();
      this.recompute(this.visible);
    } else {
      this.snooze(0);
    }
  }

  private clearTimer(): void {
    if (this.timer !== undefined) this.clock.clearTimeout(this.timer);
    this.timer = undefined;
  }

  destroy(): void {
    this.clearTimer();
  }
}
