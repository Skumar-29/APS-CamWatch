// Shared definitions for camera records.
// These match the database design in supabase/migrations/0001_official_records.sql.

/** The five camera categories from the project plan. */
export const CAMERA_CATEGORIES = [
  "safe_t_cam", // A. Officially documented heavy-vehicle monitoring sites
  "heavy_vehicle_average_speed", // B. Heavy-vehicle average speed sections
  "fixed_speed", // C. Fixed speed and red-light cameras
  "community_report", // D. Temporary or mobile observations from drivers
  "other_monitoring", // E. Non-enforcement monitoring (kept separate)
] as const;
export type CameraCategory = (typeof CAMERA_CATEGORIES)[number];

/** Whether the camera is believed to be working. Never guessed. */
export const OPERATIONAL_STATUSES = [
  "confirmed_operational",
  "believed_operational",
  "historical_unconfirmed",
  "decommissioned",
  "unverified",
] as const;
export type OperationalStatus = (typeof OPERATIONAL_STATUSES)[number];

/** How exact the stored position is. */
export const LOCATION_ACCURACIES = [
  "surveyed", // checked on site or against imagery by us
  "official_coordinates", // coordinates published by the official source
  "approximate", // placed by hand from a description; has an uncertainty radius
  "town_level", // only the town is known; never shown as an exact point
] as const;
export type LocationAccuracy = (typeof LOCATION_ACCURACIES)[number];

/** Where the camera sits relative to the nearest town, for the travel direction it applies to. */
export const TOWN_RELATIONS = ["before_town", "in_town", "after_town", "open_road", "unknown"] as const;
export type TownRelation = (typeof TOWN_RELATIONS)[number];

export const STATES = ["NSW", "VIC", "QLD", "SA", "WA", "TAS", "ACT", "NT"] as const;
export type AustralianState = (typeof STATES)[number];

/** One official camera record, as the app receives it. */
export interface CameraSite {
  id: string;
  category: CameraCategory;
  /** Finer type, for example "red_light_speed". */
  subtype: string;
  latitude: number;
  longitude: number;
  roadName: string;
  state: AustralianState;
  nearestTown: string | null;
  townRelation: TownRelation;
  /** Compass bearing (0 to 359) of the travel direction the camera applies to. Null when unknown. */
  facingBearing: number | null;
  /** Plain words, for example "Southbound". */
  directionLabel: string | null;
  schoolZone?: boolean;
  status: OperationalStatus;
  accuracy: LocationAccuracy;
  /** Uncertainty radius in metres, required for approximate positions. */
  accuracyRadiusM: number | null;
  /** 0 to 100. */
  confidence: number;
  sourceUrl: string;
  sourceOrganisation: string;
  firstRecorded: string; // ISO date
  lastVerified: string; // ISO date
  accuracyNotes: string | null;
}
