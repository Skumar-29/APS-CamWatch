import type { Metadata } from "next";
import { ALL_CAMERAS, DATA_IMPORTED_ON } from "@/data";
import { COVERAGE } from "@/data/coverage";

export const metadata: Metadata = { title: "Coverage · APS T-CAM" };

export default function CoveragePage() {
  const onMap = (state: string) => ALL_CAMERAS.filter((c) => c.state === state).length;
  return (
    <div className="page">
      <h1>What the app covers</h1>
      <p>
        This app shows only camera locations backed by an official source. Coverage is <strong>not complete</strong>,
        and we say so state by state. Official data was last checked on {DATA_IMPORTED_ON}.
      </p>
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>State</th>
              <th>Camera points on the map</th>
            </tr>
          </thead>
          <tbody>
            {COVERAGE.map((s) => (
              <tr key={s.state}>
                <td>{s.name}</td>
                <td>{onMap(s.state)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {COVERAGE.map((s) => (
        <section key={s.state}>
          <h2>{s.name}</h2>
          <p>{s.summary}</p>
          {s.listedNotPlaced && (
            <div className="card">
              <strong>{s.listedNotPlaced.title}</strong>
              <p className="muted" style={{ margin: "4px 0 8px" }}>
                Listed by the government but not yet on the map, because exact positions are not published. Source:{" "}
                <a href={s.listedNotPlaced.sourceUrl} target="_blank" rel="noreferrer">
                  {s.listedNotPlaced.sourceLabel}
                </a>
              </p>
              <p style={{ margin: 0 }}>{s.listedNotPlaced.sites.map((x) => x.name).join(", ")}</p>
            </div>
          )}
          <ul>
            {s.sources.map((src) => (
              <li key={src.url}>
                <a href={src.url} target="_blank" rel="noreferrer">
                  {src.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
