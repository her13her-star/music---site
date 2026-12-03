import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ExternalIcon } from "@/components/Icons";
import { getAuthor, getStats } from "@/lib/catalog";
import { countLabel, formatTotal } from "@/lib/format";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Об авторе",
  description: "Биография автора, ссылки на соцсети и контакты. Вся музыка и обложки на сайте принадлежат автору.",
  path: "/about",
});

export default function AboutPage() {
  const author = getAuthor();
  const stats = getStats();
  const initials = author.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  return (
    <article className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-16">
      <div className="mx-auto w-full max-w-sm animate-rise lg:mx-0">
        <div
          className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-2xl shadow-black/50 ring-1 ring-white/10"
          style={{
            backgroundImage:
              "radial-gradient(90% 70% at 30% 10%, hsl(265 90% 70% / 0.6), transparent 60%), linear-gradient(160deg, hsl(265 70% 48%), hsl(215 70% 18%))",
          }}
        >
          {author.photo ? (
            <Image src={author.photo} alt={`Фотография: ${author.name}`} fill sizes="(min-width: 1024px) 22rem, 90vw" className="object-cover" priority />
          ) : (
            <div role="img" aria-label="Место для фотографии автора" className="absolute inset-0 grid place-items-center">
              <span className="font-display text-8xl font-extrabold text-white/80">{initials}</span>
              <span className="absolute bottom-4 text-xs text-white/60">Фото-плейсхолдер · public/author.jpg</span>
            </div>
          )}
        </div>
      </div>

      <div className="animate-rise" style={{ animationDelay: "60ms" }}>
        <p className="text-sm font-semibold uppercase tracking-widest text-accent-text">Об авторе</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-6xl">{author.name}</h1>
        <p className="mt-2 text-muted">{author.location}</p>

        <div className="mt-8 max-w-2xl space-y-4 text-lg leading-8">
          {author.bio.map((p, i) => (
            <p key={i} className={i === 0 ? "" : "text-muted"}>
              {p}
            </p>
          ))}
        </div>

        <dl className="mt-8 grid max-w-xl grid-cols-3 gap-4 rounded-2xl border border-line bg-surface/50 p-5">
          <div>
            <dt className="text-xs text-muted">Альбомов</dt>
            <dd className="font-display text-2xl font-extrabold">{stats.albums}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Песен</dt>
            <dd className="font-display text-2xl font-extrabold">{stats.tracks}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">С {stats.firstYear} года</dt>
            <dd className="font-display text-2xl font-extrabold">{formatTotal(stats.totalDuration)}</dd>
          </div>
        </dl>

        <section aria-labelledby="links-title" className="mt-10">
          <h2 id="links-title" className="mb-4 text-2xl font-extrabold">
            Ссылки
          </h2>
          <ul className="flex flex-wrap gap-3">
            {author.links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer me"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-5 py-2.5 font-medium transition hover:bg-surface-2 focus-ring"
                >
                  {l.label}
                  <ExternalIcon width={16} height={16} className="text-muted" />
                </a>
              </li>
            ))}
            {author.email && (
              <li>
                <a
                  href={`mailto:${author.email}`}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-5 py-2.5 font-medium transition hover:bg-surface-2 focus-ring"
                >
                  {author.email}
                </a>
              </li>
            )}
          </ul>
        </section>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/albums"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-fg shadow-lg shadow-accent/30 transition hover:bg-accent-strong focus-ring"
          >
            {countLabel(stats.albums, ["альбом", "альбома", "альбомов"])} в каталоге
            <ArrowRightIcon width={18} height={18} />
          </Link>
        </div>

        <p className="mt-10 max-w-2xl rounded-2xl border border-line bg-surface/50 p-5 text-sm text-muted">
          Все песни, тексты и обложки на сайте принадлежат автору или используются с его разрешения. Копирование и распространение
          материалов без согласия автора не допускается.
        </p>
      </div>
    </article>
  );
}
