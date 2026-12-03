"use client";

import { useEffect } from "react";
import { currentOf, usePlayerStore } from "@/store/player";
import type { PlayerTrack, Queue, RepeatMode } from "@/types";

/**
 * Невидимый компонент-движок. Владеет единственным HTMLAudioElement на всё приложение
 * (монтируется в корневом layout, поэтому музыка не прерывается при навигации).
 *
 * Демо-режим: если MP3 нет (или он не загрузился), играет короткая демо-мелодия
 * /audio/placeholder.wav по кругу, а таймлайн идёт по длительности из каталога.
 */

const PLACEHOLDER_SRC = "/audio/placeholder.wav";
const STORAGE_SETTINGS = "elbrin:player:settings:v1";
const STORAGE_QUEUE = "elbrin:player:queue:v1";
const STORAGE_POSITION = "elbrin:player:position:v1";

interface SavedSettings {
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
}

function readJSON<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* переполнено хранилище или приватный режим — не критично */
  }
}

function isFormField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

function isActivatable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  const role = target.getAttribute("role");
  return tag === "BUTTON" || tag === "A" || tag === "SUMMARY" || role === "button" || role === "link";
}

function artworkFor(track: PlayerTrack): MediaImage[] {
  if (track.cover.src) {
    return [{ src: track.cover.src, sizes: "512x512" }];
  }
  const h = track.cover.hue;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},70%,55%)"/><stop offset="1" stop-color="hsl(${(h + 50) % 360},70%,25%)"/></linearGradient></defs><rect width="512" height="512" fill="url(#g)"/><circle cx="256" cy="256" r="110" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="10"/><circle cx="256" cy="256" r="26" fill="rgba(255,255,255,.7)"/></svg>`;
  return [{ src: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`, sizes: "512x512", type: "image/svg+xml" }];
}

export default function PlayerEngine() {
  useEffect(() => {
    const store = usePlayerStore;
    const audio = new Audio();
    audio.preload = "metadata";

    let demo = false;
    let startAt = 0;
    let lastPositionWrite = 0;
    let lastPositionState = 0;
    let lastTick = performance.now();

    /* ------------------------------ воспроизведение ------------------------------ */

    const tryPlay = () => {
      const p = audio.play();
      if (p !== undefined) {
        p.catch((err: unknown) => {
          const name = err instanceof DOMException ? err.name : "";
          if (name === "AbortError") return; // источник сменился во время play()
          if (name === "NotAllowedError") {
            // браузер запретил автозапуск — ждём явного клика
            store.getState().pause();
          }
          // остальные ошибки придут в событии "error"
        });
      }
    };

    const switchToDemo = (message: string | null) => {
      demo = true;
      const track = currentOf(store.getState().queue);
      audio.loop = true;
      audio.src = PLACEHOLDER_SRC;
      audio.load();
      store.setState({
        demoMode: true,
        error: message,
        isLoading: false,
        duration: track?.duration ?? store.getState().duration,
      });
      if (store.getState().isPlaying) tryPlay();
    };

    const loadCurrent = () => {
      const s = store.getState();
      const track = currentOf(s.queue);
      if (!track) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
        return;
      }
      startAt = s.currentTime;
      lastTick = performance.now();
      if (!track.audioAvailable) {
        // реального файла в каталоге нет — сразу демо-режим без запроса к серверу
        switchToDemo(null);
        return;
      }
      demo = false;
      audio.loop = false;
      audio.src = track.audioSrc;
      audio.load();
      store.setState({ demoMode: false, error: null, isLoading: true });
      if (s.isPlaying) tryPlay();
    };

    const handleEnded = () => {
      const s = store.getState();
      if (s.repeat === "one") {
        s.seek(0);
        if (!demo) {
          audio.currentTime = 0;
          tryPlay();
        }
        return;
      }
      s.next(true);
    };

    /* ------------------------------ события <audio> ------------------------------ */

    const onLoadedMetadata = () => {
      if (demo) return;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        store.getState().setDuration(audio.duration);
      }
      if (startAt > 0) {
        try {
          audio.currentTime = Math.min(startAt, audio.duration || startAt);
        } catch {
          /* ignore */
        }
        startAt = 0;
      }
      store.getState().setLoading(false);
    };
    const onTimeUpdate = () => {
      if (demo) return;
      const t = audio.currentTime;
      store.getState().setTime(t);
      const now = Date.now();
      if (now - lastPositionWrite > 2000) {
        lastPositionWrite = now;
        const cur = currentOf(store.getState().queue);
        if (cur) writeJSON(STORAGE_POSITION, { trackId: cur.id, time: t });
      }
    };
    const onEnded = () => {
      if (!demo) handleEnded();
    };
    const onWaiting = () => {
      if (!demo) store.getState().setLoading(true);
    };
    const onReady = () => {
      store.getState().setLoading(false);
    };
    const onError = () => {
      if (demo) return; // даже демо-звук не загрузился — просто молчим, таймлайн продолжит идти
      switchToDemo("Не удалось загрузить MP3. Включён демо-режим.");
    };

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("canplay", onReady);
    audio.addEventListener("playing", onReady);
    audio.addEventListener("error", onError);

    /* ------------------------------ демо-таймлайн ------------------------------ */

    const ticker = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastTick) / 1000;
      lastTick = now;
      if (!demo) return;
      const s = store.getState();
      if (!s.isPlaying || !currentOf(s.queue)) return;
      const t = s.currentTime + dt;
      if (s.duration > 0 && t >= s.duration) {
        handleEnded();
      } else {
        s.setTime(t);
        if (Date.now() - lastPositionWrite > 2000) {
          lastPositionWrite = Date.now();
          const cur = currentOf(s.queue);
          if (cur) writeJSON(STORAGE_POSITION, { trackId: cur.id, time: t });
        }
      }
    }, 250);

    /* ------------------------------ подписка на store ------------------------------ */

    let persistTimer: number | undefined;
    const unsubscribe = store.subscribe((state, prev) => {
      if (state.playToken !== prev.playToken) {
        // смена трека; loadCurrent сам запустит воспроизведение, если isPlaying
        loadCurrent();
      } else if (state.isPlaying !== prev.isPlaying) {
        if (state.isPlaying) {
          lastTick = performance.now();
          tryPlay();
        } else {
          audio.pause();
        }
      }

      if (state.volume !== prev.volume) audio.volume = state.volume;
      if (state.muted !== prev.muted) audio.muted = state.muted;
      if (state.seekRequest && state.seekRequest !== prev.seekRequest && !demo) {
        try {
          audio.currentTime = state.seekRequest.time;
        } catch {
          /* ignore */
        }
      }

      // сохранение настроек и очереди
      if (
        state.hydrated &&
        (state.volume !== prev.volume ||
          state.muted !== prev.muted ||
          state.shuffle !== prev.shuffle ||
          state.repeat !== prev.repeat)
      ) {
        const settings: SavedSettings = {
          volume: state.volume,
          muted: state.muted,
          shuffle: state.shuffle,
          repeat: state.repeat,
        };
        writeJSON(STORAGE_SETTINGS, settings);
      }
      if (state.hydrated && state.queue !== prev.queue) {
        window.clearTimeout(persistTimer);
        persistTimer = window.setTimeout(() => {
          writeJSON(STORAGE_QUEUE, state.queue);
          const cur = currentOf(state.queue);
          if (cur) writeJSON(STORAGE_POSITION, { trackId: cur.id, time: store.getState().currentTime });
        }, 300);
      }
    });

    /* ------------------------------ восстановление состояния ------------------------------ */

    const settings = readJSON<SavedSettings>(STORAGE_SETTINGS);
    const savedQueue = readJSON<Queue>(STORAGE_QUEUE);
    const savedPos = readJSON<{ trackId: string; time: number }>(STORAGE_POSITION);

    const validQueue =
      savedQueue &&
      Array.isArray(savedQueue.items) &&
      Array.isArray(savedQueue.order) &&
      typeof savedQueue.position === "number" &&
      savedQueue.order.every((i) => savedQueue.items[i]) &&
      currentOf(savedQueue)
        ? savedQueue
        : undefined;

    const resumeTrack = validQueue ? currentOf(validQueue) : undefined;
    const resumeTime =
      resumeTrack && savedPos && savedPos.trackId === resumeTrack.id && savedPos.time > 0 && savedPos.time < resumeTrack.duration - 2
        ? savedPos.time
        : 0;

    audio.volume = settings?.volume ?? store.getState().volume;
    audio.muted = settings?.muted ?? false;

    store.getState().hydrate({
      volume: settings?.volume,
      muted: settings?.muted,
      shuffle: settings?.shuffle,
      repeat: settings?.repeat,
      queue: validQueue,
      currentTime: resumeTime,
    });

    /* ------------------------------ Media Session ------------------------------ */

    const ms = typeof navigator !== "undefined" && "mediaSession" in navigator ? navigator.mediaSession : null;
    let msTrackId: string | null = null;

    const syncMediaSession = () => {
      if (!ms) return;
      const s = store.getState();
      const track = currentOf(s.queue);
      if (!track) {
        ms.metadata = null;
        ms.playbackState = "none";
        msTrackId = null;
        return;
      }
      if (msTrackId !== track.id) {
        msTrackId = track.id;
        try {
          ms.metadata = new MediaMetadata({
            title: track.title,
            artist: "Марк Эльбрин",
            album: track.albumTitle,
            artwork: artworkFor(track),
          });
        } catch {
          /* ignore */
        }
      }
      ms.playbackState = s.isPlaying ? "playing" : "paused";
      const now = Date.now();
      if (now - lastPositionState > 1000 && s.duration > 0) {
        lastPositionState = now;
        try {
          ms.setPositionState({
            duration: s.duration,
            playbackRate: 1,
            position: Math.min(s.currentTime, s.duration),
          });
        } catch {
          /* ignore */
        }
      }
    };
    const unsubMs = store.subscribe(syncMediaSession);

    if (ms) {
      const set = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
        try {
          ms.setActionHandler(action, handler);
        } catch {
          /* действие не поддерживается */
        }
      };
      set("play", () => store.getState().play());
      set("pause", () => store.getState().pause());
      set("previoustrack", () => store.getState().prev());
      set("nexttrack", () => store.getState().next());
      set("seekbackward", (d) => store.getState().seekBy(-(d.seekOffset ?? 10)));
      set("seekforward", (d) => store.getState().seekBy(d.seekOffset ?? 10));
      set("seekto", (d) => {
        if (d.seekTime !== undefined) store.getState().seek(d.seekTime);
      });
      set("stop", () => store.getState().pause());
    }

    /* ------------------------------ клавиатура ------------------------------ */

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      // в полях ввода и на слайдерах клавиши работают штатно
      if (isFormField(e.target)) return;
      const s = store.getState();
      if (!currentOf(s.queue)) return;
      switch (e.code) {
        case "Space":
          // на кнопках и ссылках Space сохраняет своё штатное действие (доступность)
          if (isActivatable(e.target)) return;
          e.preventDefault();
          s.togglePlay();
          break;
        case "ArrowRight":
          e.preventDefault();
          s.seekBy(5);
          break;
        case "ArrowLeft":
          e.preventDefault();
          s.seekBy(-5);
          break;
        case "KeyM":
          s.toggleMute();
          break;
        default:
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearInterval(ticker);
      window.clearTimeout(persistTimer);
      unsubscribe();
      unsubMs();
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("canplay", onReady);
      audio.removeEventListener("playing", onReady);
      audio.removeEventListener("error", onError);
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      if (ms) {
        (["play", "pause", "previoustrack", "nexttrack", "seekbackward", "seekforward", "seekto", "stop"] as MediaSessionAction[]).forEach(
          (a) => {
            try {
              ms.setActionHandler(a, null);
            } catch {
              /* ignore */
            }
          },
        );
      }
    };
  }, []);

  return null;
}
