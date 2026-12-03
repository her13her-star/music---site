"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Главная" },
  { href: "/albums", label: "Альбомы" },
  { href: "/songs", label: "Песни" },
  { href: "/about", label: "Об авторе" },
];

export default function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Основная навигация" className="-mx-1 overflow-x-auto">
      <ul className="flex items-center gap-1">
        {LINKS.map((l) => {
          const active = l.href === "/" ? pathname === "/" : pathname === l.href || pathname.startsWith(`${l.href}/`);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`block whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition focus-ring ${
                  active ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface-2/70 hover:text-fg"
                }`}
              >
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
