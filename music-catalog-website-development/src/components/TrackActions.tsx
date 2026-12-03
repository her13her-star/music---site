"use client";

import { PauseIcon, PlayIcon, PlusIcon } from "@/components/Icons";
import { currentOf, usePlayerStore } from "@/store/player";
import type { PlayerTrack } from "@/types";

/** Кнопки «Слушать» и «В очередь» на странице трека. Очередь = весь альбом, старт с этого трека */
export default function TrackActions({ track, album }: { track: PlayerTrack; album: PlayerTrack[] }) {
  const toggle = usePlayerStore((s) => s.toggleTrackInContext);
  const addToQueue = usePlayerStore((s) => s.addToQueue);
  const playNext = usePlayerStore((s) => s.playNext);
  const isCurrent = usePlayerStore((s) => currentOf(s.queue)?.id === track.id);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const active = isCurrent && isPlaying;
  const index = album.findIndex((t) => t.id === track.id);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => toggle(album, index)}
        className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-fg shadow-lg shadow-accent/30 transition hover:bg-accent-strong active:scale-95 focus-ring"
      >
        {active ? <PauseIcon width={20} height={20} /> : <PlayIcon width={20} height={20} />}
        {active ? "Пауза" : "Слушать"}
      </button>
      <button
        type="button"
        onClick={() => playNext(track)}
        className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-5 py-3 font-semibold transition hover:bg-surface-2 active:scale-95 focus-ring"
      >
        Играть следующим
      </button>
      <button
        type="button"
        onClick={() => addToQueue(track)}
        className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-5 py-3 font-semibold transition hover:bg-surface-2 active:scale-95 focus-ring"
      >
        <PlusIcon width={18} height={18} />В очередь
      </button>
    </div>
  );
}
