"use client";

import Link from "next/link";
import { useEffect } from "react";
import Cover from "@/components/Cover";
import {
  AlertIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  QueueIcon,
  RepeatIcon,
  RepeatOneIcon,
  ShuffleIcon,
  VolumeIcon,
  VolumeLowIcon,
  VolumeMuteIcon,
} from "@/components/Icons";
import { formatTime } from "@/lib/format";
import { selectCurrent, usePlayerStore } from "@/store/player";
import Slider from "./Slider";

const iconBtn =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted transition hover:text-fg focus-ring disabled:opacity-40 disabled:hover:text-muted";

export default function PlayerBar() {
  const track = usePlayerStore(selectCurrent);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isLoading = usePlayerStore((s) => s.isLoading);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const volume = usePlayerStore((s) => s.volume);
  const muted = usePlayerStore((s) => s.muted);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const repeat = usePlayerStore((s) => s.repeat);
  const error = usePlayerStore((s) => s.error);
  const demoMode = usePlayerStore((s) => s.demoMode);
  const queueOpen = usePlayerStore((s) => s.isQueueOpen);
  const queueLength = usePlayerStore((s) => s.queue.items.length);

  const { togglePlay, next, prev, seek, setVolume, toggleMute, toggleShuffle, cycleRepeat, setQueueOpen } =
    usePlayerStore.getState();

  const visible = Boolean(track);

  // Отступ страницы под плеер (см. globals.css: html[data-player="on"])
  useEffect(() => {
    document.documentElement.dataset.player = visible ? "on" : "off";
    return () => {
      document.documentElement.dataset.player = "off";
    };
  }, [visible]);

  if (!track) return null;

  const effectiveVolume = muted ? 0 : volume;
  const VolIcon = effectiveVolume === 0 ? VolumeMuteIcon : effectiveVolume < 0.5 ? VolumeLowIcon : VolumeIcon;
  const timeText = `${formatTime(currentTime)} из ${formatTime(duration)}`;
  const RepeatBtnIcon = repeat === "one" ? RepeatOneIcon : RepeatIcon;
  const repeatLabel =
    repeat === "off" ? "Повтор: выключен" : repeat === "all" ? "Повтор: все треки" : "Повтор: один трек";

  const notice = error ?? (demoMode ? "Демо-режим: MP3 пока не загружен" : null);

  return (
    <section
      aria-label="Аудиоплеер"
      className="player-bar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/90 backdrop-blur-xl"
    >
      {/* Мобильный тонкий прогресс-бар сверху */}
      <div className="absolute inset-x-0 -top-[7px] md:hidden">
        <Slider
          className="range-thin"
          label="Перемотка"
          value={currentTime}
          max={duration}
          step={1}
          valueText={timeText}
          onChange={seek}
          onCommit={seek}
        />
      </div>

      <div className="mx-auto grid h-full max-w-[1600px] grid-cols-[1fr_auto] items-center gap-3 px-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] md:gap-6 md:px-6">
        {/* Текущий трек */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={`/albums/${track.albumSlug}`}
            className="shrink-0 rounded-lg focus-ring"
            aria-label={`Альбом: ${track.albumTitle}`}
          >
            <Cover cover={track.cover} alt="" sizes="64px" className="h-12 w-12 rounded-lg shadow-md md:h-14 md:w-14" />
          </Link>
          <div className="min-w-0">
            <Link
              href={`/tracks/${track.slug}`}
              className="block truncate text-sm font-semibold text-fg hover:underline focus-ring rounded"
              aria-live="polite"
            >
              {track.title}
            </Link>
            <p className="truncate text-xs text-muted">
              <Link href={`/albums/${track.albumSlug}`} className="hover:text-fg hover:underline focus-ring rounded">
                {track.albumTitle}
              </Link>
              <span className="md:hidden tabular-nums">
                {" · "}
                {formatTime(currentTime)} / {formatTime(duration)}
                {notice ? " · демо" : ""}
              </span>
            </p>
            {notice && (
              <p
                className={`mt-0.5 hidden items-center gap-1 truncate text-[0.7rem] md:flex ${error ? "text-danger" : "text-muted"}`}
                role={error ? "alert" : "status"}
              >
                <AlertIcon width={12} height={12} />
                {notice}
              </p>
            )}
          </div>
        </div>

        {/* Управление */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              className={`${iconBtn} hidden md:inline-flex ${shuffle ? "!text-accent-text" : ""}`}
              onClick={toggleShuffle}
              aria-pressed={shuffle}
              aria-label="Перемешать"
              title="Перемешать"
            >
              <ShuffleIcon width={18} height={18} />
            </button>
            <button type="button" className={`${iconBtn} hidden sm:inline-flex`} onClick={prev} aria-label="Предыдущий трек" title="Предыдущий">
              <PrevIcon width={22} height={22} />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Пауза" : "Воспроизвести"}
              title={isPlaying ? "Пауза (Space)" : "Воспроизвести (Space)"}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-fg shadow-lg shadow-accent/30 transition hover:scale-105 hover:bg-accent-strong active:scale-95 focus-ring"
            >
              {isLoading && isPlaying ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
              ) : isPlaying ? (
                <PauseIcon width={22} height={22} />
              ) : (
                <PlayIcon width={22} height={22} className="translate-x-px" />
              )}
            </button>
            <button type="button" className={iconBtn} onClick={() => next()} aria-label="Следующий трек" title="Следующий">
              <NextIcon width={22} height={22} />
            </button>
            <button
              type="button"
              className={`${iconBtn} md:hidden ${queueOpen ? "!text-accent-text" : ""}`}
              onClick={() => setQueueOpen(!queueOpen)}
              aria-expanded={queueOpen}
              aria-controls="queue-panel"
              aria-label="Очередь воспроизведения"
            >
              <QueueIcon width={20} height={20} />
            </button>
            <button
              type="button"
              className={`${iconBtn} hidden md:inline-flex ${repeat !== "off" ? "!text-accent-text" : ""}`}
              onClick={cycleRepeat}
              aria-label={repeatLabel}
              title={repeatLabel}
            >
              <RepeatBtnIcon width={18} height={18} />
            </button>
          </div>

          {/* Прогресс на десктопе */}
          <div className="hidden w-full max-w-xl items-center gap-3 md:flex">
            <span className="w-10 text-right text-xs tabular-nums text-muted">{formatTime(currentTime)}</span>
            <Slider
              label="Перемотка"
              value={currentTime}
              max={duration}
              step={1}
              valueText={timeText}
              onChange={seek}
              onCommit={seek}
              className="flex-1"
            />
            <span className="w-10 text-xs tabular-nums text-muted">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Громкость и очередь (десктоп) */}
        <div className="hidden items-center justify-end gap-1 md:flex">
          <button
            type="button"
            className={`${iconBtn} ${queueOpen ? "!text-accent-text" : ""}`}
            onClick={() => setQueueOpen(!queueOpen)}
            aria-expanded={queueOpen}
            aria-controls="queue-panel"
            aria-label={`Очередь воспроизведения (${queueLength})`}
            title="Очередь"
          >
            <QueueIcon width={20} height={20} />
          </button>
          <button
            type="button"
            className={iconBtn}
            onClick={toggleMute}
            aria-pressed={muted}
            aria-label={muted ? "Включить звук" : "Выключить звук"}
            title="Звук (M)"
          >
            <VolIcon width={20} height={20} />
          </button>
          <Slider
            label="Громкость"
            value={effectiveVolume}
            max={1}
            step={0.01}
            valueText={`${Math.round(effectiveVolume * 100)}%`}
            onChange={setVolume}
            className="w-24 lg:w-32"
          />
        </div>

      </div>
    </section>
  );
}
