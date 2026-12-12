"use client";

import type { CameraSite } from "@/lib/cameras/types";
import { ACCURACY_LABELS, CATEGORY_STYLES, STATUS_LABELS, SUBTYPE_LABELS } from "@/lib/cameras/categories";

const TOWN_WORDS = {
  before_town: "Before",
  in_town: "In",
  after_town: "After",
  open_road: "Open road near",
  unknown: "Near",
} as const;

export function CameraDetails({ camera, onClose }: { camera: CameraSite; onClose: () => void }) {
  const style = CATEGORY_STYLES[camera.category];
  return (
    <section className="sheet" aria-label="Camera details">
      <button className="close" onClick={onClose} aria-label="Close details">
        ×
      </button>
      <h2>
        <span style={{ color: style.colour }}>{style.symbol}</span> {SUBTYPE_LABELS[camera.subtype] ?? style.label}
      </h2>
      <div>
        <span className="badge">{STATUS_LABELS[camera.status]}</span>
        {camera.schoolZone && <span className="badge">School zone</span>}
      </div>
      <dl>
        <dt>Road</dt>
        <dd>{camera.roadName}</dd>
        <dt>Location</dt>
        <dd>
          {camera.nearestTown ? `${TOWN_WORDS[camera.townRelation]} ${camera.nearestTown}, ${camera.state}` : camera.state}
        </dd>
        <dt>Direction</dt>
        <dd>{camera.directionLabel ?? "Not published by the source"}</dd>
        <dt>Position</dt>
        <dd>
          {ACCURACY_LABELS[camera.accuracy]}
          {camera.accuracyRadiusM ? ` (within about ${camera.accuracyRadiusM} m)` : ""}
        </dd>
        <dt>Source</dt>
        <dd>
          <a href={camera.sourceUrl} target="_blank" rel="noreferrer">
            {camera.sourceOrganisation}
          </a>
        </dd>
        <dt>Copied from source</dt>
        <dd>{camera.lastVerified}</dd>
      </dl>
      {camera.accuracyNotes && <p className="muted">{camera.accuracyNotes}</p>}
    </section>
  );
}
