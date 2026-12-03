import type { MetadataRoute } from "next";
import { getAlbums, getAllTracks } from "@/lib/catalog";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/albums`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/songs`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
  ];
  const albums: MetadataRoute.Sitemap = getAlbums().map((a) => ({
    url: `${base}/albums/${a.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  const tracks: MetadataRoute.Sitemap = getAllTracks().map((t) => ({
    url: `${base}/tracks/${t.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.5,
  }));
  return [...staticPages, ...albums, ...tracks];
}
