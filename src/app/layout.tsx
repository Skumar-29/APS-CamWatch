import type { Metadata, Viewport } from "next";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import { NavBar } from "@/components/NavBar";

export const metadata: Metadata = {
  title: "APS T-CAM Australia",
  description:
    "Camera awareness for truck drivers: official camera locations, live journey alerts and a passing log to help manage fatigue and work diary compliance.",
  applicationName: "APS T-CAM",
  appleWebApp: { capable: true, title: "APS T-CAM", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f3d6e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU">
      <body>
        <div className="app">
          <NavBar />
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
