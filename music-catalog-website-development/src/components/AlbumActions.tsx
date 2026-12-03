"use client";

import { PauseIcon, PlayIcon, ShuffleIcon } from "@/components/Icons";
import { currentOf, usePlayerStore } from "@/store/player";
import type { PlayerTrack } from "@/types";

interface AlbumActionsProps {
  tracks: PlayerTrack[];
  /** Идентификатор альбома — чтобы кнопка превращалась в "Пауза", когда играет этот альбом */
  albumId?: string;
  playLabel?: string;
  showShuffle?: boolean;
}

/** Кнопки «Слушать» и «Вперемешку» для альбома / любого списка треков */
export default function AlbumActions({ tracks, albumId, playLabel = "Слушать альбом", showShuffle = true }: AlbumActionsProps) {
  const playTracks = usePlayerStore((s) => s.playTracks);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const isCurrent = usePlayerStore((s) => (albumId ? currentOf(s.queue)?.albumId === albumId : false));
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const active = isCurrent && isPlaying;

  const play = () => {
    if (isCurrent) togglePlay();
    else playTracks(tracks, 0);
  };

  const playShuffled = () => {
    if (!shuffle) toggleShuffle();
    // при включённом shuffle playTracks сам выберет случайный порядок, начиная с выбранного трека
    const start = Math.floor(Math.random() * tracks.length);
    usePlayerStore.getState().playTracks(tracks, start);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={play}
        disabled={tracks.length === 0}
        className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-fg shadow-lg shadow-accent/30 transition hover:bg-accent-strong active:scale-95 focus-ring disabled:opacity-50"
      >
        {active ? <PauseIcon width={20} height={20} /> : <PlayIcon width={20} height={20} />}
        {active ? "Пауза" : playLabel}
      </button>
      {showShuffle && (
      <button
        type="button"
        onClick={playShuffled}
        disabled={tracks.length === 0}
        className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-5 py-3 font-semibold transition hover:bg-surface-2 active:scale-95 focus-ring disabled:opacity-50"
      >
        <ShuffleIcon width={18} height={18} />
        Вперемешку
      </button>
      )}
    </div>
  );
}
