// What the app covers in each state, and which official sources are known but not yet
// placed on the map. Site names below are copied from the official source named beside them.
import type { AustralianState } from "../lib/cameras/types";

export interface ListedSite {
  name: string;
  category: "safe_t_cam" | "heavy_vehicle_average_speed" | "fixed_speed";
  note?: string;
}

export interface StateCoverage {
  state: AustralianState;
  name: string;
  summary: string;
  sources: { label: string; url: string }[];
  /** Officially listed sites that are not yet on the map because no exact position is published. */
  listedNotPlaced?: { title: string; sourceLabel: string; sourceUrl: string; sites: ListedSite[] };
}

export const COVERAGE: StateCoverage[] = [
  {
    state: "NSW",
    name: "New South Wales",
    summary:
      "Fixed speed and red-light speed cameras are on the map from the official Transport for NSW open data file. Heavy-vehicle average speed lengths (32 published) and Safe-T-Cam sites are not yet on the map, because no official file with their positions is published.",
    sources: [
      { label: "TfNSW open data: NSW Speed Cameras", url: "https://opendata.transport.nsw.gov.au/data/dataset/nsw-speed-cameras" },
      { label: "TfNSW: Average speed cameras", url: "https://www.transport.nsw.gov.au/roadsafety/topics-tips/speeding/enforcement-cameras/average-speed-cameras" },
    ],
  },
  {
    state: "SA",
    name: "South Australia",
    summary:
      "South Australia is the only state that publishes a Safe-T-Cam site map. The sites are listed below and will be placed on the map once each position is verified.",
    sources: [
      { label: "SA Government: Driving heavy vehicles safely", url: "https://www.sa.gov.au/topics/driving-and-transport/heavy-vehicles/driving-heavy-vehicles-safely" },
      { label: "SA Police: Traffic camera locations", url: "https://police.sa.gov.au/your-safety/road-safety/traffic-camera-locations" },
    ],
    listedNotPlaced: {
      title: "Safe-T-Cam sites named on the official map (January 2024)",
      sourceLabel: "Safe-T-Cam Sites map, Department for Infrastructure and Transport",
      sourceUrl: "https://www.sa.gov.au/__data/assets/pdf_file/0009/562905/Safe-T-Cam-Locations-v2.pdf",
      sites: [
        "Border Village", "Penong", "Marla", "Stirling North", "Yunta", "Yamba", "Pinnaroo", "Keith",
        "Bordertown", "Willaston", "Globe Derby", "Crafers West", "Crafers East", "O'Halloran Hill", "Seacliff Park",
      ].map((name) => ({ name, category: "safe_t_cam" as const })),
    },
  },
  {
    state: "VIC",
    name: "Victoria",
    summary:
      "Victoria publishes its fixed camera list without coordinates, and no official list of heavy-vehicle cameras. Sites will be placed after verification.",
    sources: [
      { label: "Victoria: Fixed camera locations (open data)", url: "https://discover.data.vic.gov.au/dataset/road-safety-camera-network-fixed-camera-locations" },
      { label: "Victoria: Point-to-point cameras", url: "https://www.vic.gov.au/point-to-point-average-speed-cameras" },
    ],
  },
  {
    state: "QLD",
    name: "Queensland",
    summary:
      "Queensland lists fixed and point-to-point cameras by place name only. No heavy-vehicle camera sites are published. Sites will be placed after verification.",
    sources: [{ label: "Queensland: Speed and red-light camera locations", url: "https://www.qld.gov.au/transport/safety/fines/speed/location" }],
  },
  {
    state: "WA",
    name: "Western Australia",
    summary:
      "Western Australia lists fixed, red-light and two average speed cameras (Forrest Highway, both directions) by suburb and road only. No heavy-vehicle camera sites are published. WA has its own fatigue rules.",
    sources: [{ label: "WA: Red-light and speed camera locations", url: "https://www.wa.gov.au/service/transport/road-transport/find-red-light-and-speed-camera-locations" }],
  },
  {
    state: "NT",
    name: "Northern Territory",
    summary:
      "The Northern Territory lists about 20 fixed camera sites by road only. No heavy-vehicle camera sites are published. The NT does not use the national fatigue law.",
    sources: [{ label: "NT: Speed and red-light camera locations", url: "https://nt.gov.au/driving/management/speed-cameras" }],
  },
  {
    state: "TAS",
    name: "Tasmania",
    summary: "Four fixed cameras near the Tasman and Bridgewater bridges are listed by the state. Planned for a later version.",
    sources: [{ label: "Tasmania: Camera locations", url: "https://speedcameras.tas.gov.au/camera_locations" }],
  },
  {
    state: "ACT",
    name: "Australian Capital Territory",
    summary: "The ACT publishes camera locations as open data. Planned for a later version once the licence is confirmed.",
    sources: [{ label: "ACT: Traffic speed camera locations", url: "https://data.gov.au/data/dataset/426s-vdu4" }],
  },
];
