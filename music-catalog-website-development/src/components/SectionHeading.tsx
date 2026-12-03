import Link from "next/link";
import { ArrowRightIcon } from "@/components/Icons";

interface SectionHeadingProps {
  id: string;
  title: string;
  subtitle?: string;
  href?: string;
  hrefLabel?: string;
}

export default function SectionHeading({ id, title, subtitle, href, hrefLabel }: SectionHeadingProps) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 id={id} className="text-2xl font-extrabold sm:text-3xl">
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-full text-sm font-semibold text-accent-text focus-ring hover:underline"
        >
          {hrefLabel ?? "Смотреть все"}
          <ArrowRightIcon width={16} height={16} className="transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
