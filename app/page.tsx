import Link from "next/link";
import AlbumActions from "@/components/AlbumActions";
import AlbumCard from "@/components/AlbumCard";
import Cover from "@/components/Cover";
import { ArrowRightIcon } from "@/components/Icons";
import SectionHeading from "@/components/SectionHeading";
import TrackList from "@/components/TrackList";
import { getAuthor, getFeaturedAlbums, getFeaturedTracks, getLatestAlbums, getStats } from "@/lib/catalog";
import { countLabel, formatTotal } from "@/lib/format";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/", title: `${SITE_NAME} — каталог музыки`, description: SITE_DESCRIPTION },
};

export default function HomePage() {
  const author = getAuthor();
  const stats = getStats();
  const latest = getLatestAlbums(6);
  const newest = latest[0];
  const latestIds = new Set(latest.map((a) => a.id));
  const featuredAlbums = getFeaturedAlbums(20)
    .filter((a) => !latestIds.has(a.id))
    .slice(0, 6);
  const featuredTracks = getFeaturedTracks(8);

  return (
    <div className="space-y-20">
      {/* HERO */}
      <section aria-labelledby="hero-title" className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="animate-rise">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-1 text-xs font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-text" aria-hidden="true" />
            Авторская музыка · {stats.firstYear}–{stats.lastYear}
          </p>
          <h1 id="hero-title" className="text-balance text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Музыка {author.name}
            <span className="block bg-gradient-to-r from-accent-text to-[hsl(330,90%,70%)] bg-clip-text text-transparent">
              в одном каталоге
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">{author.tagline} Слушайте альбомы целиком — плеер не прерывается при переходе между страницами.</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <AlbumActions tracks={newest.tracks} albumId={newest.id} playLabel="Слушать новинку" showShuffle={false} />
            <Link
              href="/albums"
              className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-5 py-3 font-semibold transition hover:bg-surface-2 focus-ring"
            >
              Все альбомы
              <ArrowRightIcon width={18} height={18} className="transition group-hover:translate-x-0.5" />
            </Link>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
            <div>
              <dt className="text-xs text-muted">Альбомов</dt>
              <dd className="font-display text-2xl font-extrabold">{stats.albums}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Песен</dt>
              <dd className="font-display text-2xl font-extrabold">{stats.tracks}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Музыки</dt>
              <dd className="font-display text-2xl font-extrabold">{formatTotal(stats.totalDuration)}</dd>
            </div>
          </dl>
        </div>

        {/* Коллаж из обложек */}
        <div className="relative mx-auto aspect-square w-full max-w-md animate-fade" aria-hidden="true">
          <div className="absolute left-0 top-[8%] w-[58%] -rotate-6 transition duration-500 hover:-rotate-3">
            <Cover cover={latest[2].cover} alt="" priority sizes="(min-width: 1024px) 22vw, 50vw" className="rounded-3xl shadow-2xl shadow-black/50 ring-1 ring-white/10" />
          </div>
          <div className="absolute right-0 top-0 w-[52%] rotate-6 transition duration-500 hover:rotate-3">
            <Cover cover={latest[1].cover} alt="" priority sizes="(min-width: 1024px) 20vw, 45vw" className="rounded-3xl shadow-2xl shadow-black/50 ring-1 ring-white/10" />
          </div>
          <div className="absolute bottom-0 left-[22%] w-[62%] transition duration-500 hover:scale-[1.02]">
            <Cover cover={newest.cover} alt="" priority sizes="(min-width: 1024px) 24vw, 55vw" className="rounded-3xl shadow-2xl shadow-black/60 ring-1 ring-white/10" />
          </div>
        </div>
      </section>

      {/* ПОСЛЕДНИЕ РЕЛИЗЫ */}
      <section aria-labelledby="latest-title">
        <SectionHeading id="latest-title" title="Новые релизы" subtitle="Последние альбомы по году выхода" href="/albums" hrefLabel="Все альбомы" />
        <ul className="stagger grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-6">
          {latest.map((album) => (
            <li key={album.id}>
              <AlbumCard album={album} sizes="(min-width: 1024px) 16vw, (min-width: 640px) 31vw, 47vw" />
            </li>
          ))}
        </ul>
      </section>

      {/* ИЗБРАННЫЕ ТРЕКИ */}
      <section aria-labelledby="tracks-title">
        <SectionHeading
          id="tracks-title"
          title="Избранные песни"
          subtitle={`Выбор автора — ${countLabel(featuredTracks.length, ["трек", "трека", "треков"])} из разных альбомов`}
          href="/songs"
          hrefLabel="Все песни"
        />
        <div className="rounded-2xl border border-line bg-surface/50 p-1 sm:p-2">
          <TrackList tracks={featuredTracks} showCover showAlbum label="Избранные песни" />
        </div>
      </section>

      {/* ИЗБРАННЫЕ АЛЬБОМЫ */}
      {featuredAlbums.length > 0 && (
        <section aria-labelledby="featured-title">
          <SectionHeading id="featured-title" title="Избранные альбомы" subtitle="С чего стоит начать знакомство" href="/albums" />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-6">
            {featuredAlbums.map((album) => (
              <li key={album.id}>
                <AlbumCard album={album} sizes="(min-width: 1024px) 16vw, (min-width: 640px) 31vw, 47vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* CTA */}
      <section
        aria-labelledby="cta-title"
        className="relative overflow-hidden rounded-3xl border border-line bg-surface p-8 sm:p-12"
        style={{ backgroundImage: "radial-gradient(40rem 20rem at 100% 0%, color-mix(in oklab, var(--accent) 30%, transparent), transparent 70%)" }}
      >
        <h2 id="cta-title" className="max-w-xl text-3xl font-extrabold sm:text-4xl">
          {countLabel(stats.albums, ["альбом", "альбома", "альбомов"])} ждут вас
        </h2>
        <p className="mt-3 max-w-xl text-muted">Ищите по названию, фильтруйте по году и собирайте свою очередь воспроизведения.</p>
        <Link
          href="/albums"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-fg shadow-lg shadow-accent/30 transition hover:bg-accent-strong focus-ring"
        >
          Открыть каталог
          <ArrowRightIcon width={18} height={18} />
        </Link>
      </section>
    </div>
  );
}
