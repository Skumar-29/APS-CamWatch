"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Map as MlMap, GeoJSONSource } from "maplibre-gl";
import { ALL_CAMERAS, DATA_IMPORTED_ON } from "@/data";
import { CAMERA_CATEGORIES, type CameraCategory, type CameraSite } from "@/lib/cameras/types";
import { CATEGORY_STYLES } from "@/lib/cameras/categories";
import { CameraDetails } from "./CameraDetails";

// Free OpenStreetMap-based map tiles (commercial use allowed, attribution required).
const MAP_STYLE = "https://tiles.openfreemap.org/styles/positron";
const AUSTRALIA_BOUNDS: [[number, number], [number, number]] = [
  [113, -43.8],
  [153.8, -10.5],
];

function toGeoJson(cameras: CameraSite[]) {
  return {
    type: "FeatureCollection" as const,
    features: cameras.map((c) => ({
      type: "Feature" as const,
      id: c.id,
      geometry: { type: "Point" as const, coordinates: [c.longitude, c.latitude] },
      properties: { id: c.id, category: c.category, colour: CATEGORY_STYLES[c.category].colour },
    })),
  };
}

export function CameraMap() {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const [selected, setSelected] = useState<CameraSite | null>(null);
  const [enabled, setEnabled] = useState<Record<CameraCategory, boolean>>(
    () => Object.fromEntries(CAMERA_CATEGORIES.map((c) => [c, c !== "other_monitoring"])) as Record<CameraCategory, boolean>,
  );
  const [mapError, setMapError] = useState<string | null>(null);

  const counts = useMemo(() => {
    const n = Object.fromEntries(CAMERA_CATEGORIES.map((c) => [c, 0])) as Record<CameraCategory, number>;
    for (const c of ALL_CAMERAS) n[c.category]++;
    return n;
  }, []);
  const visible = useMemo(() => ALL_CAMERAS.filter((c) => enabled[c.category]), [enabled]);
  const byId = useMemo(() => new Map(ALL_CAMERAS.map((c) => [c.id, c])), []);

  useEffect(() => {
    let cancelled = false;
    let map: MlMap | null = null;
    (async () => {
      const maplibregl = (await import("maplibre-gl")).default;
      if (cancelled || !container.current) return;
      map = new maplibregl.Map({
        container: container.current,
        style: MAP_STYLE,
        bounds: AUSTRALIA_BOUNDS,
        attributionControl: { compact: true },
      });
      mapRef.current = map;
      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");
      map.addControl(
        new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true }),
        "top-right",
      );
      map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-right");
      map.on("error", (e) => {
        if (String(e?.error?.message || "").includes("Failed to fetch")) setMapError("Map tiles could not load. Check your internet connection.");
      });
      map.on("load", () => {
        if (!map) return;
        map.addSource("cameras", {
          type: "geojson",
          data: toGeoJson(ALL_CAMERAS.filter((c) => c.category !== "other_monitoring")),
          cluster: true,
          clusterRadius: 40,
          clusterMaxZoom: 10,
        });
        map.addLayer({
          id: "clusters",
          type: "circle",
          source: "cameras",
          filter: ["has", "point_count"],
          paint: {
            "circle-color": "#0f3d6e",
            "circle-opacity": 0.85,
            "circle-radius": ["step", ["get", "point_count"], 14, 20, 18, 100, 24],
            "circle-stroke-width": 2,
            "circle-stroke-color": "#ffffff",
          },
        });
        map.addLayer({
          id: "cluster-count",
          type: "symbol",
          source: "cameras",
          filter: ["has", "point_count"],
          layout: { "text-field": ["get", "point_count_abbreviated"], "text-size": 12, "text-font": ["Noto Sans Bold"] },
          paint: { "text-color": "#ffffff" },
        });
        map.addLayer({
          id: "camera-points",
          type: "circle",
          source: "cameras",
          filter: ["!", ["has", "point_count"]],
          paint: {
            "circle-color": ["get", "colour"],
            "circle-radius": ["interpolate", ["linear"], ["zoom"], 5, 5, 14, 9],
            "circle-stroke-width": 2,
            "circle-stroke-color": "#ffffff",
          },
        });
        map.on("click", "camera-points", (e) => {
          const id = e.features?.[0]?.properties?.id as string | undefined;
          if (id) setSelected(byId.get(id) ?? null);
        });
        map.on("click", "clusters", async (e) => {
          const f = e.features?.[0];
          if (!f || !map) return;
          const src = map.getSource("cameras") as GeoJSONSource;
          const zoom = await src.getClusterExpansionZoom(f.properties?.cluster_id);
          map.easeTo({ center: (f.geometry as GeoJSON.Point).coordinates as [number, number], zoom });
        });
        for (const layer of ["camera-points", "clusters"]) {
          map.on("mouseenter", layer, () => map && (map.getCanvas().style.cursor = "pointer"));
          map.on("mouseleave", layer, () => map && (map.getCanvas().style.cursor = ""));
        }
      });
    })().catch(() => setMapError("The map could not start on this device."));
    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
    };
  }, [byId]);

  // Apply category filters.
  useEffect(() => {
    const map = mapRef.current;
    const src = map?.getSource("cameras") as GeoJSONSource | undefined;
    if (src) src.setData(toGeoJson(visible));
  }, [visible]);

  return (
    <div className="mapwrap">
      <div ref={container} className="map" aria-label="Map of camera locations" />
      <div className="filters">
        {CAMERA_CATEGORIES.filter((c) => c !== "community_report").map((c) => (
          <button
            key={c}
            className="chip"
            aria-pressed={enabled[c]}
            onClick={() => setEnabled((e) => ({ ...e, [c]: !e[c] }))}
            title={CATEGORY_STYLES[c].description}
          >
            <span className="sym" style={{ color: CATEGORY_STYLES[c].colour }}>
              {CATEGORY_STYLES[c].symbol}
            </span>
            {CATEGORY_STYLES[c].shortLabel} ({counts[c]})
          </button>
        ))}
      </div>
      <div className="dataage">
        Official data checked {DATA_IMPORTED_ON}. <a href="/coverage">What is covered?</a>
      </div>
      {mapError && (
        <div className="sheet" role="alert">
          <p>{mapError}</p>
        </div>
      )}
      {selected && <CameraDetails camera={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
