import type { Album } from "@/types";
import { buildDemoAlbums } from "./demo";

/**
 * ГЛАВНЫЙ ФАЙЛ КАТАЛОГА.
 *
 * Сейчас здесь демо-данные (40 альбомов, 8–12 треков). Варианты наполнения:
 *
 * 1) Ничего не менять в коде — просто положить файлы по соглашению об именах:
 *      /public/audio/album-01/track-01.mp3
 *      /public/covers/album-01.jpg   (также .png / .webp / .avif)
 *    На этапе сборки сайт сам найдёт загруженные файлы и начнёт их использовать;
 *    для остальных треков продолжит работать демо-режим.
 *
 * 2) Заменить демо на свои данные: удалите вызов buildDemoAlbums() и опишите альбомы
 *    вручную (массив Album[]) или импортируйте JSON:
 *      import data from "./albums.json";
 *      export const albums = data as Album[];
 */
export const albums: Album[] = buildDemoAlbums();
