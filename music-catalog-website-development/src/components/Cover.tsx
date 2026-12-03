"use client";

import Image from "next/image";
import { useState } from "react";
import type { CoverInfo } from "@/types";

interface CoverProps {
  cover: CoverInfo;
  alt: string;
  /** Атрибут sizes для next/image */
  sizes?: string;
  priority?: boolean;
  className?: string;
}

function Pattern({ variant }: { variant: number }) {
  const common = { fill: "none", stroke: "rgba(255,255,255,0.45)", strokeWidth: 0.8 } as const;
  switch (variant % 6) {
    case 0:
      return (
        <g {...common}>
          {[44, 36, 28, 20, 12].map((r) => (
            <circle key={r} cx="50" cy="50" r={r} />
          ))}
          <circle cx="50" cy="50" r="4" fill="rgba(255,255,255,0.8)" stroke="none" />
        </g>
      );
    case 1:
      return (
        <g {...common}>
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M-5 ${15 + i * 10} Q 25 ${5 + i * 10} 50 ${15 + i * 10} T 105 ${15 + i * 10}`} />
          ))}
        </g>
      );
    case 2:
      return (
        <g>
          <circle cx="30" cy="70" r="34" fill="rgba(255,255,255,0.22)" />
          <circle cx="30" cy="70" r="20" fill="rgba(255,255,255,0.3)" />
          <path d="M0 82 Q 25 70 50 82 T 100 80 V100 H0Z" fill="rgba(0,0,0,0.28)" />
        </g>
      );
    case 3:
      return (
        <g fill="rgba(255,255,255,0.55)">
          {Array.from({ length: 49 }, (_, i) => {
            const x = 14 + (i % 7) * 12;
            const y = 14 + Math.floor(i / 7) * 12;
            const r = 0.8 + ((i * 7) % 5) * 0.45;
            return <circle key={i} cx={x} cy={y} r={r} />;
          })}
        </g>
      );
    case 4:
      return (
        <g {...common} strokeWidth={1.4}>
          {[18, 30, 42, 54, 66].map((r) => (
            <path key={r} d={`M${50 - r} 78 A ${r} ${r} 0 0 1 ${50 + r} 78`} />
          ))}
        </g>
      );
    default:
      return (
        <g>
          <path d="M0 100 L28 42 L52 80 L70 54 L100 100Z" fill="rgba(0,0,0,0.25)" />
          <path d="M0 100 L18 70 L40 100Z" fill="rgba(255,255,255,0.18)" />
          <circle cx="76" cy="24" r="9" fill="rgba(255,255,255,0.7)" />
        </g>
      );
  }
}

export default function Cover({ cover, alt, sizes = "(min-width: 1024px) 20vw, 50vw", priority, className = "" }: CoverProps) {
  const [failed, setFailed] = useState(false);
  const h = cover.hue;
  const showImage = Boolean(cover.src) && !failed;

  return (
    <div
      className={`relative aspect-square overflow-hidden bg-surface-2 ${className}`}
      style={{
        backgroundImage: `radial-gradient(120% 90% at 20% 10%, hsl(${h} 85% 68% / 0.55), transparent 55%), linear-gradient(145deg, hsl(${h} 68% 50%), hsl(${(h + 48) % 360} 62% 20%))`,
      }}
      role="img"
      aria-label={alt}
    >
      {showImage ? (
        <Image
          src={cover.src as string}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
          <Pattern variant={cover.variant} />
        </svg>
      )}
    </div>
  );
}
