import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "APS T-CAM Australia",
    short_name: "APS T-CAM",
    description: "Camera awareness for truck drivers in Australia.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f3d6e",
    theme_color: "#0f3d6e",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
