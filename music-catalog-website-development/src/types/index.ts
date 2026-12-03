/**
 * Базовые типы каталога и плеера.
 *
 * Слой "сырых" данных (Author / Album / Track) лежит в /src/data и редактируется вручную.
 * Слой "представлений" (CoverInfo / PlayerTrack / AlbumView) собирается в /src/lib/catalog.ts
 * на этапе сборки: там же проверяется, какие реальные файлы (MP3 и обложки) уже загружены.
 */

export interface AuthorLink {
  label: string;
  href: string;
}

export interface Author {
  name: string;
  /** Название проекта / сайта */
  projectName: string;
  tagline: string;
  location: string;
  bio: string[];
  /** Путь к фото в /public, например "/author.jpg". Если файла нет — показывается плейсхолдер */
  photo?: string;
  links: AuthorLink[];
  email?: string;
}

export interface Track {
  id: string;
  slug: string;
  title: string;
  albumId: string;
  /** Длительность в секундах */
  duration: number;
  /** Путь внутри /public, например /audio/album-01/track-01.mp3 */
  audioSrc: string;
  lyrics?: string;
  trackNumber: number;
  isFeatured?: boolean;
}

export interface Album {
  id: string;
  slug: string;
  title: string;
  year: number;
  description: string;
  genre?: string;
  /** Путь внутри /public, например /covers/album-01.jpg (jpg/png/webp/avif определяются автоматически) */
  cover: string;
  /** Оттенок (0–360) для градиента-плейсхолдера, пока нет реальной обложки */
  coverHue: number;
  isFeatured?: boolean;
  tracks: Track[];
}

/* ------------------------------------------------------------------ */
/* Представления для UI                                                */
/* ------------------------------------------------------------------ */

export interface CoverInfo {
  /** Путь к реальной обложке; undefined — используем градиент-плейсхолдер */
  src?: string;
  hue: number;
  variant: number;
}

/** Плоское описание трека — всё, что нужно плееру и спискам, без текста песни */
export interface PlayerTrack {
  id: string;
  slug: string;
  title: string;
  trackNumber: number;
  duration: number;
  audioSrc: string;
  /** true — MP3 найден в /public на этапе сборки */
  audioAvailable: boolean;
  isFeatured?: boolean;
  hasLyrics: boolean;
  albumId: string;
  albumSlug: string;
  albumTitle: string;
  albumYear: number;
  cover: CoverInfo;
}

export interface AlbumView {
  id: string;
  slug: string;
  title: string;
  year: number;
  description: string;
  genre?: string;
  isFeatured?: boolean;
  cover: CoverInfo;
  tracks: PlayerTrack[];
  totalDuration: number;
}

/* ------------------------------------------------------------------ */
/* Плеер                                                               */
/* ------------------------------------------------------------------ */

export type RepeatMode = "off" | "all" | "one";

/** Плейлист — произвольный упорядоченный набор треков (альбом, подборка, результат поиска) */
export interface Playlist {
  id: string;
  title: string;
  tracks: PlayerTrack[];
}

/**
 * Очередь воспроизведения.
 * items — исходный список, order — порядок проигрывания (индексы в items),
 * position — позиция в order. Благодаря этому shuffle не меняет исходный список.
 */
export interface Queue {
  items: PlayerTrack[];
  order: number[];
  position: number;
}

export interface SeekRequest {
  time: number;
  nonce: number;
}

export interface PlayerState {
  queue: Queue;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  /** Текст ошибки загрузки MP3 (если была) */
  error: string | null;
  /** true — реальный MP3 недоступен, играет демо-звук, а таймлайн идёт по данным каталога */
  demoMode: boolean;
  isQueueOpen: boolean;
  hydrated: boolean;
  /** Увеличивается при каждой смене текущего трека — сигнал движку перезагрузить источник */
  playToken: number;
  seekRequest: SeekRequest | null;
}
