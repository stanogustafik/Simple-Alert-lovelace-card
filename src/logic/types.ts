export type TriggerMode = "condition" | "change";
export type TapAction = "popup" | "more-info" | "navigate" | "none";
export type StyleName = "warning" | "error" | "info" | "success";

export interface PopupConfig {
  title?: string;
  solution?: string;
  navigate_path?: string;
  navigate_label?: string;
  /** Minutes. 0 = until the problem clears. */
  snooze?: number[];
  more_info?: boolean;
}

export interface AlertConfig {
  type?: string;
  entity: string;
  trigger?: TriggerMode;
  above?: number;
  below?: number;
  state?: string | number | boolean | Array<string | number | boolean>;
  message?: string;
  color?: string;
  style?: StyleName;
  icon?: string;
  size?: "normal" | "compact";
  tap_action?: TapAction;
  popup?: PopupConfig;
  dismissible?: boolean;
  auto_hide?: number;
  sound?: boolean;
  sound_url?: string;
  sound_volume?: number;
  [key: string]: unknown;
}

export interface EntityLike {
  state: string;
  attributes: Record<string, unknown>;
}
