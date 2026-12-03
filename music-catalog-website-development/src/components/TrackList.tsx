"use client";

import Link from "next/link";
import Cover from "@/components/Cover";
import { Equalizer, PauseIcon, PlayIcon, PlusIcon } from "@/components/Icons";
import { formatTime } from "@/lib/format";
import { currentOf, usePlayerStore } from "@/store/player";
import type { PlayerTrack } from "@/types";

interface TrackListProps {
  tracks: PlayerTrack[];
  /** Показывать мини-обложку вместо номера */
  showCover?: boolean;
  showAlbum?: boolean;
  /** Нумеровать по trackNumber альбома (иначе — порядковый номер в списке) */
  useTrackNumber?: boolean;
  /** Заголовок для скринридеров */
  label: string;
  /** Полный список для очереди, если `tracks` — только его начало (пагинация) */
  queue?: PlayerTrack[];
}

export function PlayTrackButton({
  tracks,
  index,
  className = "",
}: {
  tracks: PlayerTrack[];
  index: number;
  className?: string;
}) {
  const track = tracks[index];
  const toggle = usePlayerStore((s) => s.toggleTrackInContext);
  const isCurrent = usePlayerStore((s) => currentOf(s.queue)?.id === track.id);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const active = isCurrent && isPlaying;

  return (
    <button
      type="button"
      onClick={() => toggle(tracks, index)}
      aria-label={`${active ? "Пауза" : "Слушать"}: ${track.title}`}
      aria-pressed={active}
      className={`inline-flex items-center justify-center rounded-full transition focus-ring ${className}`}
    >
      {active ? <PauseIcon width={18} height={18} /> : <PlayIcon width={18} height={18} />}
    </button>
  );
}

export default function TrackList({ tracks, showCover = false, showAlbum = false, useTrackNumber = false, label, queue }: TrackListProps) {
  const context = queue ?? tracks;
  const currentId = usePlayerStore((s) => currentOf(s.queue)?.id);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const toggle = usePlayerStore((s) => s.toggleTrackInContext);
  const addToQueue = usePlayerStore((s) => s.addToQueue);

  return (
    <ol className="divide-y divide-line/70" aria-label={label}>
      {tracks.map((track, index) => {
        const isCurrent = currentId === track.id;
        const active = isCurrent && isPlaying;
        const number = useTrackNumber ? track.trackNumber : index + 1;
        return (
          <li
            key={track.id}
            className={`group relative flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-surface-2/70 sm:gap-4 sm:px-3 ${
              isCurrent ? "bg-surface-2/80" : ""
            }`}
            aria-current={isCurrent ? "true" : undefined}
          >
            {/* Номер / эквалайзер / кнопка play */}
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
              {showCover ? (
                <Cover cover={track.cover} alt="" sizes="48px" className="h-11 w-11 rounded-lg" />
              ) : (
                <span
                  className={`w-8 text-center text-sm tabular-nums ${isCurrent ? "text-accent-text" : "text-muted"} ${
                    isCurrent ? "opacity-0" : "group-hover:opacity-0 group-focus-within:opacity-0"
                  }`}
                >
                  {number}
                </span>
              )}
              {isCurrent && !showCover && (
                <span className="absolute inset-0 flex items-center justify-center group-hover:opacity-0 group-focus-within:opacity-0">
                  <Equalizer playing={active} />
                </span>
              )}
              <button
                type="button"
                onClick={() => toggle(context, index)}
                aria-label={`${active ? "Пауза" : "Слушать"}: ${track.title}`}
                aria-pressed={active}
                className={`absolute inset-0 flex items-center justify-center rounded-lg text-fg transition focus-ring ${
                  showCover
                    ? `bg-black/45 text-white ${isCurrent ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"}`
                    : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                }`}
              >
                {active ? <PauseIcon width={20} height={20} /> : <PlayIcon width={20} height={20} />}
              </button>
            </div>

            {/* Название */}
            <div className="min-w-0 flex-1">
              <Link
                href={`/tracks/${track.slug}`}
                className={`block truncate text-[0.95rem] font-medium hover:underline focus-ring rounded ${
                  isCurrent ? "text-accent-text" : "text-fg"
                }`}
              >
                {track.title}
              </Link>
              <p className="truncate text-sm text-muted">
                {showAlbum ? (
                  <Link href={`/albums/${track.albumSlug}`} className="hover:text-fg hover:underline focus-ring rounded">
                    {track.albumTitle}
                  </Link>
                ) : (
                  <>{track.hasLyrics ? "Есть текст" : "Инструментал"}</>
                )}
                {showAlbum && <span aria-hidden="true"> · {track.albumYear}</span>}
              </p>
            </div>

            <button
              type="button"
              onClick={() => addToQueue(track)}
              aria-label={`Добавить в очередь: ${track.title}`}
              title="Добавить в очередь"
              className="hidden h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-surface hover:text-fg focus-ring sm:inline-flex sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <PlusIcon width={18} height={18} />
            </button>

            <span className="w-12 shrink-0 text-right text-sm tabular-nums text-muted">{formatTime(track.duration)}</span>
          </li>
        );
      })}
    </ol>
  );
}
