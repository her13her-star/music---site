import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AlbumActions from "@/components/AlbumActions";
import AlbumCard from "@/components/AlbumCard";
import Cover from "@/components/Cover";
import { ArrowLeftIcon } from "@/components/Icons";
import SectionHeading from "@/components/SectionHeading";
import TrackList from "@/components/TrackList";
import { getAlbumBySlug, getAlbums, getAuthor } from "@/lib/catalog";
import { countLabel, formatTotal } from "@/lib/format";
import { getSiteUrl, pageMetadata } from "@/lib/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getAlbums().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const album = getAlbumBySlug(slug);
  if (!album) return {};
  return pageMetadata({
    title: `${album.title} (${album.year})`,
    description: `${album.description} ${countLabel(album.tracks.length, ["трек", "трека", "треков"])}, ${formatTotal(album.totalDuration)}.`,
    path: `/albums/${album.slug}`,
    type: "music.album",
  });
}

export default async function AlbumPage({ params }: PageProps) {
  const { slug } = await params;
  const album = getAlbumBySlug(slug);
  if (!album) notFound();

  const author = getAuthor();
  const all = getAlbums();
  const index = all.findIndex((a) => a.id === album.id);
  // соседние альбомы по хронологии для блока «Ещё альбомы»
  const related = [all[index - 2], all[index - 1], all[index + 1], all[index + 2]].filter(Boolean).slice(0, 4);

  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MusicAlbum",
    name: album.title,
    url: `${siteUrl}/albums/${album.slug}`,
    datePublished: String(album.year),
    genre: album.genre,
    byArtist: { "@type": "Person", name: author.name },
    numTracks: album.tracks.length,
    track: album.tracks.map((t, i) => ({
      "@type": "MusicRecording",
      position: i + 1,
      name: t.title,
      url: `${siteUrl}/tracks/${t.slug}`,
      duration: `PT${Math.floor(t.duration / 60)}M${t.duration % 60}S`,
    })),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <Link
        href="/albums"
        className="mb-6 inline-flex items-center gap-2 rounded-full text-sm text-muted transition hover:text-fg focus-ring"
      >
        <ArrowLeftIcon width={16} height={16} />
        Все альбомы
      </Link>

      <header className="grid items-end gap-8 md:grid-cols-[minmax(0,18rem)_1fr] lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-12">
        <div className="mx-auto w-full max-w-sm animate-rise md:mx-0">
          <Cover
            cover={album.cover}
            alt={`Обложка альбома «${album.title}»`}
            priority
            sizes="(min-width: 1024px) 22rem, (min-width: 768px) 18rem, 90vw"
            className="rounded-3xl shadow-2xl shadow-black/50 ring-1 ring-white/10"
          />
        </div>
        <div className="animate-rise" style={{ animationDelay: "60ms" }}>
          <p className="text-sm font-semibold uppercase tracking-widest text-accent-text">Альбом</p>
          <h1 className="mt-2 text-balance text-4xl font-extrabold leading-tight sm:text-6xl">{album.title}</h1>
          <p className="mt-4 text-sm text-muted">
            <span className="font-semibold text-fg">{author.name}</span> · {album.year}
            {album.genre ? ` · ${album.genre}` : ""} · {countLabel(album.tracks.length, ["трек", "трека", "треков"])},{" "}
            {formatTotal(album.totalDuration)}
          </p>
          <p className="mt-4 max-w-2xl text-lg text-muted">{album.description}</p>
          <div className="mt-6">
            <AlbumActions tracks={album.tracks} albumId={album.id} />
          </div>
        </div>
      </header>

      <section aria-labelledby="tracklist" className="mt-12">
        <h2 id="tracklist" className="sr-only">
          Список треков
        </h2>
        <div className="rounded-2xl border border-line bg-surface/50 p-1 sm:p-2">
          <TrackList tracks={album.tracks} useTrackNumber label={`Треки альбома «${album.title}»`} />
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-20">
          <SectionHeading id="related" title="Ещё альбомы" href="/albums" />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {related.map((a) => (
              <li key={a.id}>
                <AlbumCard album={a} sizes="(min-width: 1024px) 23vw, 47vw" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
