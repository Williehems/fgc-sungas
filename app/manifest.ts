import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    description:
      "Foursquare Gospel Church, Sungas — service times, records and welcome messages in English, Yorùbá and Pidgin.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F7F7",
    theme_color: "#1C2B3A",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
