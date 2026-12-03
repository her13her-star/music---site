import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Страница не найдена",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="grid min-h-[50vh] place-items-center py-10 text-center">
      <div className="animate-rise">
        <p
          className="bg-gradient-to-br from-accent-text to-[hsl(330,90%,70%)] bg-clip-text font-display text-8xl font-extrabold text-transparent sm:text-9xl"
          aria-hidden="true"
        >
          404
        </p>
        <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">Здесь тишина</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">
          Такой страницы нет — возможно, альбом или трек переехал. Музыка при этом продолжает играть.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-accent px-6 py-3 font-semibold text-accent-fg shadow-lg shadow-accent/30 transition hover:bg-accent-strong focus-ring"
          >
            На главную
          </Link>
          <Link
            href="/albums"
            className="rounded-full border border-line bg-surface/60 px-6 py-3 font-semibold transition hover:bg-surface-2 focus-ring"
          >
            К альбомам
          </Link>
        </div>
      </div>
    </section>
  );
}
