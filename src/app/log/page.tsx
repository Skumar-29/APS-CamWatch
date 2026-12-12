import type { Metadata } from "next";
import { PassLogView } from "@/components/PassLogView";

export const metadata: Metadata = { title: "Passing log · APS T-CAM" };

export default function LogPage() {
  return (
    <div className="page">
      <h1>Passing log</h1>
      <div className="notice">
        <strong>For your reference only. This is not a work diary.</strong> It does not replace your written or
        NHVR-approved electronic work diary and does not calculate work and rest limits. Use it to cross-check your
        diary at your next stop.
      </div>
      <p className="muted">This log is kept only on this phone. It is never sent to our servers.</p>
      <PassLogView />
    </div>
  );
}
