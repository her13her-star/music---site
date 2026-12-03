"use client";

import Link from "next/link";
import Cover from "@/components/Cover";
import { PauseIcon, PlayIcon } from "@/components/Icons";
import { countLabel } from "@/lib/format";
import { currentOf, usePlayerStore } from "@/store/player";
import type { AlbumView } from "@/types";

interface AlbumCardProps {
  album: AlbumView;
  priority?: boolean;
  sizes?: string;
}

export default function AlbumCard({ album, priority, sizes }: AlbumCardProps) {
  const playTracks = usePlayerStore((s) => s.playTracks);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const isCurrentAlbum = usePlayerStore((s) => currentOf(s.queue)?.albumId === album.id);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const active = isCurrentAlbum && isPlaying;

  const onPlay = () => {
    if (isCurrentAlbum) togglePlay();
    else playTracks(album.tracks, 0);
  };

  return (
    <article className="group">
      <div className="relative">
        <Link href={`/albums/${album.slug}`} tabIndex={-1} aria-hidden="true" className="block">
          <Cover
            cover={album.cover}
            alt={`Обложка альбома «${album.title}»`}
            priority={priority}
            sizes={sizes}
            className="rounded-2xl shadow-lg shadow-black/25 ring-1 ring-white/5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-black/40"
          />
        </Link>
        <button
          type="button"
          onClick={onPlay}
          aria-label={`${active ? "Пауза" : "Слушать альбом"}: ${album.title}`}
          aria-pressed={active}
          className="absolute bottom-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-fg shadow-lg shadow-black/40 transition duration-200 hover:scale-105 hover:bg-accent-strong focus-ring md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
          data-active={active}
        >
          {active ? <PauseIcon width={20} height={20} /> : <PlayIcon width={20} height={20} className="translate-x-px" />}
        </button>
      </div>
      <h3 className="mt-3 truncate text-base font-bold">
        <Link href={`/albums/${album.slug}`} className="rounded hover:underline focus-ring">
          {album.title}
        </Link>
      </h3>
      <p className="truncate text-sm text-muted">
        {album.year} · {countLabel(album.tracks.length, ["трек", "трека", "треков"])}
      </p>
    </article>
  );
}
