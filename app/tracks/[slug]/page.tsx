import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cover from "@/components/Cover";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/Icons";
import TrackActions from "@/components/TrackActions";
import TrackList from "@/components/TrackList";
import { getAllTracks, getAuthor, getTrackPage } from "@/lib/catalog";
import { formatTime } from "@/lib/format";
import { getSiteUrl, pageMetadata } from "@/lib/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTracks().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = getTrackPage(slug);
  if (!data) return {};
  const { track } = data;
  return pageMetadata({
    title: `${track.title} — ${track.albumTitle}`,
    description: `Песня «${track.title}» из альбома «${track.albumTitle}» (${track.albumYear}), ${formatTime(track.duration)}.${
      data.lyrics ? " Текст песни и онлайн-прослушивание." : " Онлайн-прослушивание."
    }`,
    path: `/tracks/${track.slug}`,
    type: "music.song",
  });
}

export default async function TrackPage({ params }: PageProps) {
  const { slug } = await params;
  const data = getTrackPage(slug);
  if (!data) notFound();

  const { track, album, lyrics, prev, next } = data;
  const author = getAuthor();
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    name: track.title,
    url: `${siteUrl}/tracks/${track.slug}`,
    duration: `PT${Math.floor(track.duration / 60)}M${track.duration % 60}S`,
    byArtist: { "@type": "Person", name: author.name },
    inAlbum: { "@type": "MusicAlbum", name: album.title, url: `${siteUrl}/albums/${album.slug}` },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <Link
        href={`/albums/${album.slug}`}
        className="mb-6 inline-flex items-center gap-2 rounded-full text-sm text-muted transition hover:text-fg focus-ring"
      >
        <ArrowLeftIcon width={16} height={16} />
        {album.title}
      </Link>

      <header className="grid items-end gap-8 md:grid-cols-[minmax(0,16rem)_1fr] lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-12">
        <div className="mx-auto w-full max-w-xs animate-rise md:mx-0">
          <Cover
            cover={track.cover}
            alt={`Обложка альбома «${album.title}»`}
            priority
            sizes="(min-width: 1024px) 20rem, 80vw"
            className="rounded-3xl shadow-2xl shadow-black/50 ring-1 ring-white/10"
          />
        </div>
        <div className="animate-rise" style={{ animationDelay: "60ms" }}>
          <p className="text-sm font-semibold uppercase tracking-widest text-accent-text">
            Трек {track.trackNumber} из {album.tracks.length}
          </p>
          <h1 className="mt-2 text-balance text-4xl font-extrabold leading-tight sm:text-6xl">{track.title}</h1>
          <p className="mt-4 text-muted">
            <span className="font-semibold text-fg">{author.name}</span> ·{" "}
            <Link href={`/albums/${album.slug}`} className="rounded hover:text-fg hover:underline focus-ring">
              {album.title}
            </Link>{" "}
            · {album.year} · {formatTime(track.duration)}
          </p>
          <div className="mt-6">
            <TrackActions album={album.tracks} track={track} />
          </div>
        </div>
      </header>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_minmax(0,26rem)]">
        <section aria-labelledby="lyrics-title">
          <h2 id="lyrics-title" className="mb-4 text-2xl font-extrabold">
            Текст песни
          </h2>
          {lyrics ? (
            <div className="whitespace-pre-line rounded-2xl border border-line bg-surface/50 p-6 text-lg leading-8 sm:p-8">{lyrics}</div>
          ) : (
            <p className="rounded-2xl border border-dashed border-line p-6 text-muted">
              У этого трека нет текста — это инструментальная композиция.
            </p>
          )}

          <nav aria-label="Соседние треки" className="mt-6 flex flex-wrap gap-3">
            {prev && (
              <Link
                href={`/tracks/${prev.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm transition hover:bg-surface-2 focus-ring"
              >
                <ArrowLeftIcon width={16} height={16} />
                {prev.title}
              </Link>
            )}
            {next && (
              <Link
                href={`/tracks/${next.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm transition hover:bg-surface-2 focus-ring"
              >
                {next.title}
                <ArrowRightIcon width={16} height={16} />
              </Link>
            )}
          </nav>
        </section>

        <aside aria-labelledby="album-tracks-title">
          <h2 id="album-tracks-title" className="mb-4 text-2xl font-extrabold">
            Из этого альбома
          </h2>
          <div className="rounded-2xl border border-line bg-surface/50 p-1 sm:p-2">
            <TrackList tracks={album.tracks} useTrackNumber label={`Треки альбома «${album.title}»`} />
          </div>
        </aside>
      </div>
    </article>
  );
}
