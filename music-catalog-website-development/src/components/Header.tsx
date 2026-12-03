import Link from "next/link";
import NavLinks from "@/components/NavLinks";
import ThemeToggle from "@/components/ThemeToggle";
import { SITE_NAME } from "@/lib/site";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 sm:px-6 md:flex-nowrap md:py-3">
        <Link href="/" className="flex items-center gap-2.5 rounded-lg focus-ring" aria-label={`${SITE_NAME} — на главную`}>
          <span
            className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-accent-fg shadow-lg shadow-accent/30"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M5 10v4M9 6v12M13 3v18M17 8v8M21 11v2" />
            </svg>
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">{SITE_NAME}</span>
        </Link>

        <div className="order-3 w-full md:order-none md:w-auto md:flex-1 md:pl-4">
          <NavLinks />
        </div>

        <ThemeToggle />
      </div>
    </header>
  );
}
