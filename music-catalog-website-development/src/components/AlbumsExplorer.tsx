"use client";

import { useMemo, useState } from "react";
import AlbumCard from "@/components/AlbumCard";
import { CloseIcon, SearchIcon } from "@/components/Icons";
import { countLabel } from "@/lib/format";
import type { AlbumView } from "@/types";

type SortKey = "year-desc" | "year-asc" | "title-asc" | "title-desc";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "year-desc", label: "Сначала новые" },
  { value: "year-asc", label: "Сначала старые" },
  { value: "title-asc", label: "Название А → Я" },
  { value: "title-desc", label: "Название Я → А" },
];

export const fieldClass =
  "h-11 rounded-xl border border-line bg-surface px-3 text-sm text-fg transition focus-ring hover:border-muted/60";

export default function AlbumsExplorer({ albums, years }: { albums: AlbumView[]; years: number[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("year-desc");
  const [year, setYear] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/ё/g, "е");
    const list = albums.filter((a) => {
      if (year !== "all" && a.year !== Number(year)) return false;
      if (!q) return true;
      return a.title.toLowerCase().replace(/ё/g, "е").includes(q);
    });
    const collator = new Intl.Collator("ru");
    return list.sort((a, b) => {
      switch (sort) {
        case "year-asc":
          return a.year - b.year || a.id.localeCompare(b.id);
        case "title-asc":
          return collator.compare(a.title, b.title);
        case "title-desc":
          return collator.compare(b.title, a.title);
        default:
          return b.year - a.year || b.id.localeCompare(a.id);
      }
    });
  }, [albums, query, sort, year]);

  const hasFilters = query !== "" || year !== "all" || sort !== "year-desc";
  const reset = () => {
    setQuery("");
    setYear("all");
    setSort("year-desc");
  };

  return (
    <div>
      <div role="search" className="mb-8 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <label htmlFor="album-search" className="sr-only">
            Поиск по названию альбома
          </label>
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" width={18} height={18} />
          <input
            id="album-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по названию альбома"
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

        <div className="grid grid-cols-2 gap-3 md:flex">
          <div>
            <label htmlFor="album-year" className="sr-only">
              Фильтр по году
            </label>
            <select id="album-year" value={year} onChange={(e) => setYear(e.target.value)} className={`${fieldClass} w-full`}>
              <option value="all">Все годы</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="album-sort" className="sr-only">
              Сортировка
            </label>
            <select id="album-sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={`${fieldClass} w-full`}>
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <p className="mb-5 flex items-center gap-3 text-sm text-muted" role="status" aria-live="polite">
        <span>
          Найдено: {countLabel(filtered.length, ["альбом", "альбома", "альбомов"])}
        </span>
        {hasFilters && (
          <button type="button" onClick={reset} className="rounded text-accent-text underline-offset-2 hover:underline focus-ring">
            Сбросить
          </button>
        )}
      </p>

      {filtered.length > 0 ? (
        <ul className="stagger grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((album, i) => (
            <li key={album.id}>
              <AlbumCard album={album} priority={i < 4} sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 47vw" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center">
          <p className="text-lg font-semibold">Ничего не найдено</p>
          <p className="mt-1 text-muted">Попробуйте изменить запрос или сбросить фильтры.</p>
          <button
            type="button"
            onClick={reset}
            className="mt-5 rounded-full bg-accent px-5 py-2.5 font-semibold text-accent-fg hover:bg-accent-strong focus-ring"
          >
            Сбросить фильтры
          </button>
        </div>
      )}
    </div>
  );
}
