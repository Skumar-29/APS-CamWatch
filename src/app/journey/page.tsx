import type { Metadata } from "next";
import { JourneyView } from "@/components/JourneyView";

export const metadata: Metadata = { title: "Live Camera Journey · APS T-CAM" };

export default function JourneyPage() {
  return <JourneyView />;
}
