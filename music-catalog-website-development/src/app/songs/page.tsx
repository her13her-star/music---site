import SongsExplorer from "@/components/SongsExplorer";
import { getAllTracks } from "@/lib/catalog";
import { countLabel } from "@/lib/format";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Все песни",
  description: "Полный список песен: поиск по названию трека и альбома, сортировка, мгновенное воспроизведение.",
  path: "/songs",
});

export default function SongsPage() {
  const tracks = getAllTracks();
  return (
    <>
      <header className="mb-8">
        <h1 className="text-4xl font-extrabold sm:text-5xl">Все песни</h1>
        <p className="mt-2 text-lg text-muted">{countLabel(tracks.length, ["песня", "песни", "песен"])} из всех альбомов</p>
      </header>
      <SongsExplorer tracks={tracks} />
    </>
  );
}
