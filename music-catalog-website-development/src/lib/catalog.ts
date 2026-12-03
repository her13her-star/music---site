import fs from "node:fs";
import path from "node:path";
import { albums as rawAlbums } from "@/data/albums";
import { author } from "@/data/author";
import type { AlbumView, CoverInfo, PlayerTrack, Track } from "@/types";

/**
 * Серверный слой каталога. Вызывается только из серверных компонентов / генераторов
 * на этапе сборки. Здесь проверяется, какие реальные файлы уже лежат в /public:
 *  - MP3 по пути track.audioSrc
 *  - обложка по album.cover (допускаются jpg / jpeg / png / webp / avif)
 * Всё, чего нет, получает placeholder (градиент / демо-звук).
 */

const PUBLIC_DIR = path.join(process.cwd(), "public");
const COVER_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".avif"];

function publicFileExists(publicPath: string): boolean {
  try {
    const rel = publicPath.replace(/^\/+/, "");
    return fs.statSync(path.join(PUBLIC_DIR, rel)).isFile();
  } catch {
    return false;
  }
}

function resolveCover(cover: string): string | undefined {
  if (publicFileExists(cover)) return cover;
  const base = cover.replace(/\.[a-z0-9]+$/i, "");
  for (const ext of COVER_EXTENSIONS) {
    if (publicFileExists(base + ext)) return base + ext;
  }
  return undefined;
}

interface Catalog {
  albums: AlbumView[];
  tracks: PlayerTrack[];
  lyrics: Map<string, string>;
  rawTracks: Map<string, Track>;
}

let cache: Catalog | null = null;

function build(): Catalog {
  const lyrics = new Map<string, string>();
  const rawTracks = new Map<string, Track>();
  const allTracks: PlayerTrack[] = [];

  const albumViews: AlbumView[] = rawAlbums.map((album, index) => {
    const cover: CoverInfo = {
      src: resolveCover(album.cover),
      hue: album.coverHue,
      variant: index % 6,
    };

    const tracks: PlayerTrack[] = [...album.tracks]
      .sort((a, b) => a.trackNumber - b.trackNumber)
      .map((t) => {
        if (t.lyrics) lyrics.set(t.id, t.lyrics);
        rawTracks.set(t.id, t);
        return {
          id: t.id,
          slug: t.slug,
          title: t.title,
          trackNumber: t.trackNumber,
          duration: t.duration,
          audioSrc: t.audioSrc,
          audioAvailable: publicFileExists(t.audioSrc),
          isFeatured: t.isFeatured,
          hasLyrics: Boolean(t.lyrics),
          albumId: album.id,
          albumSlug: album.slug,
          albumTitle: album.title,
          albumYear: album.year,
          cover,
        };
      });

    allTracks.push(...tracks);

    return {
      id: album.id,
      slug: album.slug,
      title: album.title,
      year: album.year,
      description: album.description,
      genre: album.genre,
      isFeatured: album.isFeatured,
      cover,
      tracks,
      totalDuration: tracks.reduce((sum, t) => sum + t.duration, 0),
    };
  });

  return { albums: albumViews, tracks: allTracks, lyrics, rawTracks };
}

function catalog(): Catalog {
  if (!cache) cache = build();
  return cache;
}

export function getAuthor() {
  const photo = author.photo && publicFileExists(author.photo) ? author.photo : undefined;
  return { ...author, photo };
}

/** Все альбомы: от новых к старым */
export function getAlbums(): AlbumView[] {
  return [...catalog().albums].sort((a, b) => b.year - a.year || b.id.localeCompare(a.id));
}

export function getAlbumBySlug(slug: string): AlbumView | undefined {
  return catalog().albums.find((a) => a.slug === slug);
}

export function getAllTracks(): PlayerTrack[] {
  return catalog().tracks;
}

export function getFeaturedAlbums(limit = 6): AlbumView[] {
  return getAlbums()
    .filter((a) => a.isFeatured)
    .slice(0, limit);
}

export function getLatestAlbums(limit = 6): AlbumView[] {
  return getAlbums().slice(0, limit);
}

/** Избранные треки, не больше одного от альбома, сначала новые */
export function getFeaturedTracks(limit = 8): PlayerTrack[] {
  const seen = new Set<string>();
  const result: PlayerTrack[] = [];
  const sorted = [...catalog().tracks]
    .filter((t) => t.isFeatured)
    .sort((a, b) => b.albumYear - a.albumYear || b.albumId.localeCompare(a.albumId));
  for (const t of sorted) {
    if (seen.has(t.albumId)) continue;
    seen.add(t.albumId);
    result.push(t);
    if (result.length >= limit) break;
  }
  return result;
}

export function getYears(): number[] {
  return Array.from(new Set(catalog().albums.map((a) => a.year))).sort((a, b) => b - a);
}

export function getTrackPage(slug: string) {
  const c = catalog();
  const track = c.tracks.find((t) => t.slug === slug);
  if (!track) return undefined;
  const album = c.albums.find((a) => a.id === track.albumId)!;
  const idx = album.tracks.findIndex((t) => t.id === track.id);
  return {
    track,
    album,
    lyrics: c.lyrics.get(track.id),
    prev: idx > 0 ? album.tracks[idx - 1] : undefined,
    next: idx < album.tracks.length - 1 ? album.tracks[idx + 1] : undefined,
  };
}

export function getStats() {
  const c = catalog();
  const years = c.albums.map((a) => a.year);
  return {
    albums: c.albums.length,
    tracks: c.tracks.length,
    firstYear: Math.min(...years),
    lastYear: Math.max(...years),
    totalDuration: c.tracks.reduce((s, t) => s + t.duration, 0),
  };
}
