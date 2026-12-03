import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 border-t border-line/70">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-muted sm:px-6 md:flex-row md:items-center md:justify-between">
        <p>
          © {year} {SITE_NAME}. Все песни, тексты и обложки принадлежат автору.
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          <li>
            <Link href="/albums" className="rounded hover:text-fg focus-ring">
              Альбомы
            </Link>
          </li>
          <li>
            <Link href="/songs" className="rounded hover:text-fg focus-ring">
              Все песни
            </Link>
          </li>
          <li>
            <Link href="/about" className="rounded hover:text-fg focus-ring">
              Об авторе
            </Link>
          </li>
        </ul>
      </div>
      <p className="mx-auto max-w-7xl px-4 pb-8 text-xs text-muted/80 sm:px-6">
        Горячие клавиши: <kbd className="rounded border border-line px-1.5">Space</kbd> — пауза,{" "}
        <kbd className="rounded border border-line px-1.5">←</kbd> <kbd className="rounded border border-line px-1.5">→</kbd> — перемотка на 5 секунд,{" "}
        <kbd className="rounded border border-line px-1.5">M</kbd> — выключить звук.
      </p>
    </footer>
  );
}
