"use client";

import { useMemo, useState } from "react";
import { fieldClass } from "@/components/AlbumsExplorer";
import AlbumActions from "@/components/AlbumActions";
import { CloseIcon, SearchIcon } from "@/components/Icons";
import TrackList from "@/components/TrackList";
import { countLabel } from "@/lib/format";
import type { PlayerTrack } from "@/types";

type SortKey = "newest" | "oldest" | "title-asc" | "title-desc" | "album-asc" | "duration-asc" | "duration-desc";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Сначала новые" },
  { value: "oldest", label: "Сначала старые" },
  { value: "title-asc", label: "Название А → Я" },
  { value: "title-desc", label: "Название Я → А" },
  { value: "album-asc", label: "Альбом А → Я" },
  { value: "duration-desc", label: "Длинные сначала" },
  { value: "duration-asc", label: "Короткие сначала" },
];

const PAGE_SIZE = 60;
const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е");

export default function SongsExplorer({ tracks }: { tracks: PlayerTrack[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = norm(query.trim());
    const list = q ? tracks.filter((t) => norm(t.title).includes(q) || norm(t.albumTitle).includes(q)) : [...tracks];
    const collator = new Intl.Collator("ru");
    const byAlbumOrder = (a: PlayerTrack, b: PlayerTrack) => a.albumId.localeCompare(b.albumId) || a.trackNumber - b.trackNumber;
    return list.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return byAlbumOrder(a, b);
        case "title-asc":
          return collator.compare(a.title, b.title);
        case "title-desc":
          return collator.compare(b.title, a.title);
        case "album-asc":
          return collator.compare(a.albumTitle, b.albumTitle) || a.trackNumber - b.trackNumber;
        case "duration-asc":
          return a.duration - b.duration;
        case "duration-desc":
          return b.duration - a.duration;
        default:
          return b.albumYear - a.albumYear || b.albumId.localeCompare(a.albumId) || a.trackNumber - b.trackNumber;
      }
    });
  }, [tracks, query, sort]);

  const visible = filtered.slice(0, limit);

  return (
    <div>
      <div role="search" className="mb-6 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <label htmlFor="song-search" className="sr-only">
            Поиск по названию песни или альбома
          </label>
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" width={18} height={18} />
          <input
            id="song-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE_SIZE);
            }}
            placeholder="Поиск по песне или альбому"
            autoComplete="off"
            className={`${fieldClass} w-full pl-10 pr-10`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Очистить поиск"
              className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:text-fg focus-ring"
            >
              <CloseIcon width={16} height={16} />
            </button>
          )}
        </div>
        <div>
          <label htmlFor="song-sort" className="sr-only">
            Сортировка
          </label>
          <select id="song-sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={`${fieldClass} w-full md:w-56`}>
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted" role="status" aria-live="polite">
          Найдено: {countLabel(filtered.length, ["песня", "песни", "песен"])}
        </p>
        {filtered.length > 0 && <AlbumActions tracks={filtered} playLabel="Слушать список" />}
      </div>

      {filtered.length > 0 ? (
        <div className="rounded-2xl border border-line bg-surface/50 p-1 sm:p-2">
          <TrackList tracks={visible} queue={filtered} showCover showAlbum label="Все песни" />
          {filtered.length > visible.length && (
            <div className="p-4 text-center">
              <button
                type="button"
                onClick={() => setLimit((l) => l + PAGE_SIZE)}
                className="rounded-full border border-line px-6 py-2.5 text-sm font-semibold transition hover:bg-surface-2 focus-ring"
              >
                Показать ещё ({filtered.length - visible.length})
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center">
          <p className="text-lg font-semibold">Ничего не найдено</p>
          <p className="mt-1 text-muted">Проверьте написание или попробуйте другой запрос.</p>
        </div>
      )}
    </div>
  );
}
