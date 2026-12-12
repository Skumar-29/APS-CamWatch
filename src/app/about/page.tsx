import type { Metadata } from "next";

export const metadata: Metadata = { title: "About · APS T-CAM" };

export default function AboutPage() {
  return (
    <div className="page">
      <h1>About APS T-CAM Australia</h1>
      <p>
        APS T-CAM helps truck drivers know where documented camera and heavy-vehicle monitoring sites are, so they can
        plan rest breaks, manage fatigue and keep their work diaries accurate.
      </p>

      <h2>Important</h2>
      <ul>
        <li>This app is a guide only. Always obey road signs, road rules and your fatigue management obligations.</li>
        <li>Camera information can be incomplete or out of date. Each camera shows its source and when it was last checked.</li>
        <li>The passing log is not a work diary and does not calculate legal work and rest limits.</li>
        <li>
          Fatigue rules differ: NSW, Victoria, Queensland, South Australia, Tasmania and the ACT use the Heavy Vehicle
          National Law. Western Australia and the Northern Territory have their own rules.
        </li>
        <li>Set up the app before you drive. Do not use your phone while driving except as the law allows.</li>
      </ul>

      <h2>Privacy</h2>
      <p>
        Your live location is used only on your phone to work out the next camera. It is not sent to our servers or
        stored by us. The passing log stays on your phone and deletes entries after 30 days. This version has no
        accounts and collects no personal information.
      </p>

      <h2>Data sources and credits</h2>
      <ul>
        <li>
          NSW camera locations: Transport for NSW,{" "}
          <a href="https://opendata.transport.nsw.gov.au/data/dataset/nsw-speed-cameras" target="_blank" rel="noreferrer">
            NSW Speed Cameras
          </a>{" "}
          open data, Creative Commons Attribution licence.
        </li>
        <li>
          Map: © <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">OpenMapTiles</a>, data ©{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>,
          tiles by <a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a>.
        </li>
      </ul>
      <p className="muted">Version 1.0.0</p>
    </div>
  );
}
