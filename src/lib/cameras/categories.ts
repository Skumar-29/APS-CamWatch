import type { CameraCategory, LocationAccuracy, OperationalStatus } from "./types";

export interface CategoryStyle {
  label: string;
  shortLabel: string;
  colour: string;
  /** Shown in the legend, so the map works without relying on colour alone. */
  symbol: string;
  description: string;
}

export const CATEGORY_STYLES: Record<CameraCategory, CategoryStyle> = {
  safe_t_cam: {
    label: "Safe-T-Cam (heavy-vehicle monitoring)",
    shortLabel: "Safe-T-Cam",
    colour: "#1d4ed8",
    symbol: "■",
    description: "Officially documented heavy-vehicle monitoring site.",
  },
  heavy_vehicle_average_speed: {
    label: "Heavy-vehicle average speed section",
    shortLabel: "Average speed",
    colour: "#7c3aed",
    symbol: "▬",
    description: "Average speed enforcement between a start and end point.",
  },
  fixed_speed: {
    label: "Fixed speed and red-light speed camera",
    shortLabel: "Fixed / red-light",
    colour: "#dc2626",
    symbol: "●",
    description: "Officially published fixed camera location.",
  },
  community_report: {
    label: "Community report (temporary or mobile)",
    shortLabel: "Community",
    colour: "#059669",
    symbol: "◆",
    description: "Reported by drivers. Not an official record.",
  },
  other_monitoring: {
    label: "Other monitoring (not enforcement)",
    shortLabel: "Other",
    colour: "#6b7280",
    symbol: "▲",
    description: "Transport monitoring that is not used for enforcement.",
  },
};

export const STATUS_LABELS: Record<OperationalStatus, string> = {
  confirmed_operational: "Confirmed operating",
  believed_operational: "Believed operating (from official list)",
  historical_unconfirmed: "Historical, current operation unconfirmed",
  decommissioned: "Decommissioned",
  unverified: "Unverified",
};

export const ACCURACY_LABELS: Record<LocationAccuracy, string> = {
  surveyed: "Exact position, checked by us",
  official_coordinates: "Exact position from official coordinates",
  approximate: "Approximate position",
  town_level: "Town only, exact position unknown",
};

export const SUBTYPE_LABELS: Record<string, string> = {
  fixed_speed: "Fixed speed camera",
  red_light_speed: "Red-light speed camera",
};
