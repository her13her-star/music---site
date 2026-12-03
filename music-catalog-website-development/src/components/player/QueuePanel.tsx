"use client";

import { useEffect, useRef } from "react";
import Cover from "@/components/Cover";
import { CloseIcon, Equalizer, RepeatIcon, RepeatOneIcon, ShuffleIcon } from "@/components/Icons";
import { formatTime } from "@/lib/format";
import { usePlayerStore } from "@/store/player";

export default function QueuePanel() {
  const open = usePlayerStore((s) => s.isQueueOpen);
  const queue = usePlayerStore((s) => s.queue);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const repeat = usePlayerStore((s) => s.repeat);
  const { setQueueOpen, jumpTo, removeFromQueue, clearUpcoming, toggleShuffle, cycleRepeat } = usePlayerStore.getState();

  const closeRef = useRef<HTMLButtonElement>(null);
  const currentRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setQueueOpen(false);
    };
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus({ preventScroll: true });
    currentRef.current?.scrollIntoView({ block: "center" });
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setQueueOpen]);

  if (!open) return null;

  const RepeatBtn = repeat === "one" ? RepeatOneIcon : RepeatIcon;
  const upcoming = queue.order.length - queue.position - 1;

  return (
    <div
      id="queue-panel"
      role="dialog"
      aria-label="Очередь воспроизведения"
      className="queue-panel fixed inset-x-2 z-50 flex max-h-[min(70vh,34rem)] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/40 animate-rise md:inset-x-auto md:right-4 md:w-[26rem]"
    >
      <div className="flex items-center gap-1 border-b border-line px-4 py-3">
        <h2 className="mr-auto text-base font-semibold">
          Очередь <span className="text-sm font-normal text-muted">· далее {Math.max(upcoming, 0)}</span>
        </h2>
        <button
          type="button"
          onClick={toggleShuffle}
          aria-pressed={shuffle}
          aria-label="Перемешать"
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-surface-2 focus-ring ${shuffle ? "text-accent-text" : "text-muted"}`}
        >
          <ShuffleIcon width={18} height={18} />
        </button>
        <button
          type="button"
          onClick={cycleRepeat}
          aria-label={repeat === "off" ? "Повтор: выключен" : repeat === "all" ? "Повтор: все" : "Повтор: один трек"}
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-surface-2 focus-ring ${repeat !== "off" ? "text-accent-text" : "text-muted"}`}
        >
          <RepeatBtn width={18} height={18} />
        </button>
        <button
          type="button"
          onClick={clearUpcoming}
          disabled={queue.order.length <= 1}
          className="rounded-full px-3 py-1.5 text-sm text-muted transition hover:bg-surface-2 hover:text-fg focus-ring disabled:opacity-40"
        >
          Очистить
        </button>
        <button
          ref={closeRef}
          type="button"
          onClick={() => setQueueOpen(false)}
          aria-label="Закрыть очередь"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg focus-ring"
        >
          <CloseIcon width={18} height={18} />
        </button>
      </div>

      <ol className="flex-1 overflow-y-auto overscroll-contain p-2">
        {queue.order.map((itemIndex, position) => {
          const t = queue.items[itemIndex];
          const isCurrent = position === queue.position;
          return (
            <li
              key={`${position}-${t.id}`}
              ref={isCurrent ? currentRef : undefined}
              aria-current={isCurrent ? "true" : undefined}
              className={`group flex items-center gap-3 rounded-xl p-2 ${isCurrent ? "bg-surface-2" : "hover:bg-surface-2/60"}`}
            >
              <button
                type="button"
                onClick={() => jumpTo(position)}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left focus-ring"
                aria-label={`Играть: ${t.title}, ${t.albumTitle}`}
              >
                <span className="relative shrink-0">
                  <Cover cover={t.cover} alt="" sizes="40px" className="h-10 w-10 rounded-md" />
                  {isCurrent && (
                    <span className="absolute inset-0 flex items-center justify-center rounded-md bg-black/50">
                      <Equalizer playing={isPlaying} />
                    </span>
                  )}
                </span>
                <span className="min-w-0">
                  <span className={`block truncate text-sm font-medium ${isCurrent ? "text-accent-text" : ""}`}>{t.title}</span>
                  <span className="block truncate text-xs text-muted">{t.albumTitle}</span>
                </span>
              </button>
              <span className="text-xs tabular-nums text-muted">{formatTime(t.duration)}</span>
              {!isCurrent && (
                <button
                  type="button"
                  onClick={() => removeFromQueue(position)}
                  aria-label={`Убрать из очереди: ${t.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-surface hover:text-fg focus-ring"
                >
                  <CloseIcon width={16} height={16} />
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
