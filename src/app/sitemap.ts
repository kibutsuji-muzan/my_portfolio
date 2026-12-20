import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://kaifi.dev",
      lastModified: new Date("2026-12-20"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
