# Elbrin — каталог музыкальных релизов

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Zustand · HTML5 Audio.
Статическая генерация всех страниц, деплой на Vercel без внешних платных API.

## Запуск

```bash
npm install
npm run dev      # разработка
npm run build    # production-сборка (генерируются все страницы альбомов и треков)
```

## Структура

```
src/
  app/                  страницы: /, /albums, /albums/[slug], /songs, /tracks/[slug], /about, 404, sitemap, robots
  components/           UI (Cover, AlbumCard, TrackList, explorers …)
  components/player/    глобальный плеер: PlayerEngine (Audio, Media Session, клавиши), PlayerBar, QueuePanel
  store/player.ts       Zustand-стор плеера: очередь, shuffle, repeat, громкость …
  data/                 albums.ts (каталог), author.ts, demo.ts (генератор демо-данных)
  lib/catalog.ts        серверный слой: находит реальные MP3/обложки в /public на этапе сборки
  types/index.ts        Author, Album, Track, PlayerState, Queue, Playlist …
public/
  audio/                MP3 (+ placeholder.wav — демо-звук)
  covers/               обложки
```

## Как наполнить реальными файлами (без правки кода)

1. **MP3** — положите файлы по пути `public/audio/album-XX/track-YY.mp3`
   (`album-01` … `album-40`, `track-01` … `track-12`).
2. **Обложки** — `public/covers/album-XX.jpg` (подойдут также `.png`, `.webp`, `.avif`).
3. **Фото автора** — `public/author.jpg`.
4. Пересоберите сайт (`npm run build` / новый деплой на Vercel). Найденные файлы подхватываются автоматически,
   для остальных треков продолжает работать демо-режим (градиентная обложка + демо-мелодия).

Если MP3 существует, но не загрузился (битый файл, ошибка сети), плеер покажет сообщение и перейдёт в демо-режим, не ломая очередь.

> Длительность треков берётся из данных каталога (`duration`, секунды). При воспроизведении реального файла
> плеер показывает фактическую длительность из метаданных MP3.

## Свои данные вместо демо

Откройте `src/data/albums.ts` и замените `buildDemoAlbums()` на собственный массив `Album[]`
(или импортируйте JSON). Модель:

```ts
Album  { id, slug, title, year, description, genre?, cover, coverHue, isFeatured?, tracks }
Track  { id, slug, title, albumId, duration, audioSrc, lyrics?, trackNumber, isFeatured? }
```

Текст об авторе и ссылки — `src/data/author.ts`.

## Дизайн

Акцентный цвет задаётся CSS-переменными `--accent`, `--accent-strong`, `--accent-text` в `src/app/globals.css`
(отдельно для тёмной и светлой темы). Тема переключается кнопкой в шапке и запоминается в localStorage.

## Горячие клавиши

`Space` — пауза/воспроизведение · `←` / `→` — перемотка на 5 с · `M` — выключить звук.
Также работают медиаклавиши и системные элементы управления (Media Session API).

## Переменные окружения

`NEXT_PUBLIC_SITE_URL` — публичный адрес сайта для canonical, sitemap и OpenGraph
(на Vercel используется автоматически, если не задан).

## Пересоздать демо-звук

```bash
node scripts/generate-placeholder-audio.mjs
```
