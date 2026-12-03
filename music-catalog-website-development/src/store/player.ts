"use client";

import { create } from "zustand";
import type { PlayerState, PlayerTrack, Queue, RepeatMode } from "@/types";

interface PlayerActions {
  /** Заменить очередь и начать воспроизведение со startIndex */
  playTracks: (tracks: PlayerTrack[], startIndex?: number) => void;
  /** Если трек уже текущий — play/pause, иначе загрузить список и играть */
  toggleTrackInContext: (tracks: PlayerTrack[], index: number) => void;
  togglePlay: () => void;
  play: () => void;
  pause: () => void;
  next: (auto?: boolean) => void;
  prev: () => void;
  seek: (time: number) => void;
  seekBy: (delta: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  addToQueue: (track: PlayerTrack) => void;
  playNext: (track: PlayerTrack) => void;
  removeFromQueue: (position: number) => void;
  jumpTo: (position: number) => void;
  clearUpcoming: () => void;
  setQueueOpen: (open: boolean) => void;
  /** Служебные: вызываются движком */
  setTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null, demo?: boolean) => void;
  hydrate: (saved: Partial<PlayerState> & { queue?: Queue }) => void;
}

export type PlayerStore = PlayerState & PlayerActions;

const EMPTY_QUEUE: Queue = { items: [], order: [], position: 0 };

function identityOrder(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i);
}

/** Fisher–Yates; `first` (если задан) всегда ставится на первое место */
function shuffledOrder(n: number, first?: number): number[] {
  const arr = identityOrder(n).filter((i) => i !== first);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return first === undefined ? arr : [first, ...arr];
}

export function currentOf(queue: Queue): PlayerTrack | undefined {
  const idx = queue.order[queue.position];
  return idx === undefined ? undefined : queue.items[idx];
}

export const selectCurrent = (s: PlayerState) => currentOf(s.queue);

let seekNonce = 0;

export const usePlayerStore = create<PlayerStore>((set, get) => {
  /** Переход к позиции в очереди: сбрасывает время и просит движок перезагрузить трек */
  const goTo = (position: number, playing: boolean) => {
    const { queue, playToken } = get();
    const track = queue.items[queue.order[position]];
    if (!track) return;
    set({
      queue: { ...queue, position },
      currentTime: 0,
      duration: track.duration,
      isPlaying: playing,
      isLoading: false,
      error: null,
      playToken: playToken + 1,
      seekRequest: null,
    });
  };

  return {
    queue: EMPTY_QUEUE,
    isPlaying: false,
    isLoading: false,
    currentTime: 0,
    duration: 0,
    volume: 0.8,
    muted: false,
    shuffle: false,
    repeat: "off",
    error: null,
    demoMode: false,
    isQueueOpen: false,
    hydrated: false,
    playToken: 0,
    seekRequest: null,

    playTracks: (tracks, startIndex = 0) => {
      if (!tracks.length) return;
      const { shuffle } = get();
      const start = Math.min(Math.max(startIndex, 0), tracks.length - 1);
      const order = shuffle ? shuffledOrder(tracks.length, start) : identityOrder(tracks.length);
      set({ queue: { items: tracks, order, position: 0 } });
      // position в order: при shuffle старт всегда на 0, иначе — start
      goTo(shuffle ? 0 : start, true);
    },

    toggleTrackInContext: (tracks, index) => {
      const target = tracks[index];
      if (!target) return;
      const current = currentOf(get().queue);
      if (current && current.id === target.id) {
        get().togglePlay();
      } else {
        get().playTracks(tracks, index);
      }
    },

    togglePlay: () => {
      if (!currentOf(get().queue)) return;
      set((s) => ({ isPlaying: !s.isPlaying }));
    },
    play: () => {
      if (currentOf(get().queue)) set({ isPlaying: true });
    },
    pause: () => set({ isPlaying: false }),

    next: (auto = false) => {
      const { queue, repeat, shuffle } = get();
      const len = queue.order.length;
      if (!len) return;

      if (auto && repeat === "one") {
        get().seek(0);
        set({ isPlaying: true });
        return;
      }
      if (queue.position + 1 < len) {
        goTo(queue.position + 1, true);
        return;
      }
      // конец очереди
      if (repeat === "all" || !auto) {
        if (shuffle && len > 1) {
          const last = queue.order[queue.position];
          let order = shuffledOrder(len);
          // не начинать новый круг с только что сыгранного трека
          if (order[0] === last) order = [...order.slice(1), order[0]];
          set({ queue: { ...queue, order, position: 0 } });
        }
        goTo(0, true);
        return;
      }
      // repeat === "off" и очередь доиграла сама: остановка на первом треке
      goTo(0, false);
    },

    prev: () => {
      const { queue, currentTime, repeat } = get();
      if (!queue.order.length) return;
      if (currentTime > 3) {
        get().seek(0);
        return;
      }
      if (queue.position > 0) {
        goTo(queue.position - 1, true);
      } else if (repeat === "all") {
        goTo(queue.order.length - 1, true);
      } else {
        get().seek(0);
      }
    },

    seek: (time) => {
      const { duration } = get();
      const max = duration > 0 ? duration : Number.MAX_SAFE_INTEGER;
      const t = Math.min(Math.max(time, 0), max);
      set({ currentTime: t, seekRequest: { time: t, nonce: ++seekNonce } });
    },

    seekBy: (delta) => {
      get().seek(get().currentTime + delta);
    },

    setVolume: (v) => {
      const volume = Math.min(Math.max(v, 0), 1);
      set({ volume, muted: volume === 0 ? true : false });
    },

    toggleMute: () => {
      const { muted, volume } = get();
      if (muted && volume === 0) {
        set({ muted: false, volume: 0.6 });
      } else {
        set({ muted: !muted });
      }
    },

    toggleShuffle: () => {
      const { queue, shuffle } = get();
      const len = queue.items.length;
      if (!len) {
        set({ shuffle: !shuffle });
        return;
      }
      const currentIndex = queue.order[queue.position];
      if (!shuffle) {
        set({ shuffle: true, queue: { ...queue, order: shuffledOrder(len, currentIndex), position: 0 } });
      } else {
        set({
          shuffle: false,
          queue: { ...queue, order: identityOrder(len), position: currentIndex },
        });
      }
    },

    cycleRepeat: () => {
      const order: RepeatMode[] = ["off", "all", "one"];
      const next = order[(order.indexOf(get().repeat) + 1) % order.length];
      set({ repeat: next });
    },

    addToQueue: (track) => {
      const { queue } = get();
      if (!queue.items.length) {
        get().playTracks([track], 0);
        return;
      }
      const items = [...queue.items, track];
      set({ queue: { ...queue, items, order: [...queue.order, items.length - 1] } });
    },

    playNext: (track) => {
      const { queue } = get();
      if (!queue.items.length) {
        get().playTracks([track], 0);
        return;
      }
      const items = [...queue.items, track];
      const order = [...queue.order];
      order.splice(queue.position + 1, 0, items.length - 1);
      set({ queue: { ...queue, items, order } });
    },

    removeFromQueue: (position) => {
      const { queue } = get();
      if (position === queue.position || position < 0 || position >= queue.order.length) return;
      const itemIndex = queue.order[position];
      const items = queue.items.filter((_, i) => i !== itemIndex);
      const order = queue.order
        .filter((_, p) => p !== position)
        .map((i) => (i > itemIndex ? i - 1 : i));
      const pos = position < queue.position ? queue.position - 1 : queue.position;
      set({ queue: { items, order, position: pos } });
    },

    jumpTo: (position) => goTo(position, true),

    clearUpcoming: () => {
      const { queue } = get();
      const current = currentOf(queue);
      if (!current) return;
      set({ queue: { items: [current], order: [0], position: 0 } });
    },

    setQueueOpen: (open) => set({ isQueueOpen: open }),

    setTime: (time) => set({ currentTime: time }),
    setDuration: (duration) => set({ duration }),
    setLoading: (isLoading) => set({ isLoading }),
    setError: (error, demo) =>
      set(demo === undefined ? { error } : { error, demoMode: demo }),

    hydrate: (saved) => {
      const { playToken } = get();
      const queue = saved.queue;
      const track = queue ? currentOf(queue) : undefined;
      set({
        ...(saved.volume !== undefined ? { volume: saved.volume } : {}),
        ...(saved.muted !== undefined ? { muted: saved.muted } : {}),
        ...(saved.shuffle !== undefined ? { shuffle: saved.shuffle } : {}),
        ...(saved.repeat !== undefined ? { repeat: saved.repeat } : {}),
        ...(queue && track
          ? {
              queue,
              currentTime: saved.currentTime ?? 0,
              duration: track.duration,
              isPlaying: false,
              playToken: playToken + 1,
            }
          : {}),
        hydrated: true,
      });
    },
  };
});
