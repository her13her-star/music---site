import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function base(props: IconProps): IconProps {
  return {
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true,
    focusable: false,
    ...props,
  };
}

export const PlayIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14Z" />
  </svg>
);
export const PauseIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="6" y="4.5" width="4.5" height="15" rx="1.2" />
    <rect x="13.5" y="4.5" width="4.5" height="15" rx="1.2" />
  </svg>
);
export const NextIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6 5.9v12.2a.9.9 0 0 0 1.4.75l8.2-6.1a.9.9 0 0 0 0-1.5L7.4 5.15A.9.9 0 0 0 6 5.9Z" />
    <rect x="17" y="5" width="2.6" height="14" rx="1.1" />
  </svg>
);
export const PrevIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M18 5.9v12.2a.9.9 0 0 1-1.4.75l-8.2-6.1a.9.9 0 0 1 0-1.5l8.2-6.1A.9.9 0 0 1 18 5.9Z" />
    <rect x="4.4" y="5" width="2.6" height="14" rx="1.1" />
  </svg>
);
export const ShuffleIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="M16 3h5v5" />
    <path d="M4 20 21 3" />
    <path d="M21 16v5h-5" />
    <path d="m15 15 6 6" />
    <path d="M4 4l5 5" />
  </svg>
);
export const RepeatIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="m17 2 4 4-4 4" />
    <path d="M3 11V9a3 3 0 0 1 3-3h15" />
    <path d="m7 22-4-4 4-4" />
    <path d="M21 13v2a3 3 0 0 1-3 3H3" />
  </svg>
);
export const RepeatOneIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="m17 2 4 4-4 4" />
    <path d="M3 11V9a3 3 0 0 1 3-3h15" />
    <path d="m7 22-4-4 4-4" />
    <path d="M21 13v2a3 3 0 0 1-3 3H3" />
    <path d="M11 10h1v4" />
  </svg>
);
export const VolumeIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="M11 5 6 9H2v6h4l5 4V5Z" fill="currentColor" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M18.5 5.5a9 9 0 0 1 0 13" />
  </svg>
);
export const VolumeLowIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="M11 5 6 9H2v6h4l5 4V5Z" fill="currentColor" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
  </svg>
);
export const VolumeMuteIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="M11 5 6 9H2v6h4l5 4V5Z" fill="currentColor" />
    <path d="m22 9-6 6" />
    <path d="m16 9 6 6" />
  </svg>
);
export const QueueIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="M3 6h13" />
    <path d="M3 12h13" />
    <path d="M3 18h8" />
    <path d="M19 15v6l-4-3 4-3Z" fill="currentColor" />
  </svg>
);
export const CloseIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", ...p })}>
    <path d="M6 6l12 12" />
    <path d="M18 6 6 18" />
  </svg>
);
export const SearchIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", ...p })}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);
export const SunIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", ...p })}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
export const MoonIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
  </svg>
);
export const PlusIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", ...p })}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const ArrowRightIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const ArrowLeftIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const ChevronIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);
export const ExternalIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);
export const AlertIcon = (p: IconProps) => (
  <svg {...base({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", ...p })}>
    <path d="M12 3 2 20h20L12 3Z" />
    <path d="M12 10v4M12 17.5v.01" />
  </svg>
);

/** Анимированный эквалайзер для активного трека */
export function Equalizer({ playing }: { playing: boolean }) {
  return (
    <span className="eq" data-playing={playing} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}
