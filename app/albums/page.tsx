import AlbumsExplorer from "@/components/AlbumsExplorer";
import { getAlbums, getYears } from "@/lib/catalog";
import { countLabel } from "@/lib/format";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Альбомы",
  description: "Все альбомы автора: поиск по названию, сортировка и фильтр по году выхода.",
  path: "/albums",
});

export default function AlbumsPage() {
  const albums = getAlbums();
  const years = getYears();

  return (
    <>
      <header className="mb-8">
        <h1 className="text-4xl font-extrabold sm:text-5xl">Альбомы</h1>
        <p className="mt-2 text-lg text-muted">
          {countLabel(albums.length, ["альбом", "альбома", "альбомов"])} · {years[years.length - 1]}–{years[0]}
        </p>
      </header>
      <AlbumsExplorer albums={albums} years={years} />
    </>
  );
}
