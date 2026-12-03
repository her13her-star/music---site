import type { Metadata } from "next";
import { author } from "@/data/author";

export const SITE_NAME = author.projectName;
export const SITE_DESCRIPTION =
  "Каталог авторской музыки Марка Эльбрина: 40 альбомов, сотни песен, тексты и удобный плеер, который не прерывается при навигации.";

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

/** Метаданные страницы с OpenGraph, Twitter Card и canonical */
export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "music.album" | "music.song";
}): Metadata {
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url: opts.path,
      siteName: SITE_NAME,
      locale: "ru_RU",
      type: opts.type === "music.album" || opts.type === "music.song" ? opts.type : "website",
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
    },
  };
}
