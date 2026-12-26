import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const routes = [
    "",
    "/countdown",
    "/world",
    "/memories",
    "/wish-studio",
    "/resolutions",
    "/party",
    "/wish-wall",
    "/time-capsule",
    "/personality",
    "/fireworks",
    "/sound",
  ];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "hourly" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
